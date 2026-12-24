/**
 * "Ôn tập hôm nay": một buổi ôn ngắn gồm các chữ/tiếng/vần đã tới hạn ôn (lịch Leitner
 * trong leitner.ts), ôn bằng HÌNH và ÂM THANH. Mỗi mục đi qua các bước nhỏ, mỗi màn một việc:
 *   👂 Nghe (hình to, app đọc) → 👉 Chỉ (hai hình, bé chạm hình vừa nghe) → 🗣️ Nói theo.
 * Bé không phải tìm chữ hay tiếng giữa các ô chữ; chữ chỉ hiện kèm hình ở bước nghe và nói.
 * Hàm thuần, test được; màn hình ở man-hinh/OnTap.tsx và man-hinh/OnHinh.tsx.
 */
import { tachTieng, type Tieng, type TuCoHinh } from '../engine/noi-dung.ts'
import { theDenHan, type KhoaThe, type The } from './leitner.ts'
import { chuaDonVi } from './mo-khoa.ts'
import { tron, type Rng } from './tro-choi.ts'

/** Một buổi ôn tối đa bấy nhiêu mục (mỗi mục 3 bước, cả buổi khoảng 2–3 phút). */
export const TOI_DA_ON = 4

export type LoaiThe = 'chu' | 'tieng' | 'van'
export type BuocOn = 'nghe' | 'chi' | 'noi'

export interface MucOn {
  /** Khoá thẻ Leitner, vd "chu:b", "tieng:bà". */
  khoa: KhoaThe
  loai: LoaiThe
  /** Chữ ghi dưới hình. */
  hien: string
  /** Lời đọc (với chữ là tên âm "bờ"; với tiếng/vần là chính nó). */
  doc: string
}

export interface CauOn {
  dich: MucOn
  /** Từ có hình đại diện cho mục ôn. Không có thì chỉ nghe rồi nói theo, không có bước chỉ hình. */
  tu?: TuCoHinh
  /** Hai hình để bé chỉ (gồm `tu`); rỗng khi không có hình. */
  luaChon: TuCoHinh[]
}

export interface KhoOn {
  /** chữ → tên âm, vd "b" → "bờ", "ng" → "ngờ". */
  tenAm: Map<string, string>
  tuCoHinh: TuCoHinh[]
  traCuu: Map<string, Tieng>
}

function loaiCua(khoa: string): LoaiThe | undefined {
  const l = khoa.slice(0, khoa.indexOf(':'))
  return l === 'chu' || l === 'tieng' || l === 'van' ? l : undefined
}

export function mucCua(khoa: string, kho: KhoOn): MucOn | undefined {
  const loai = loaiCua(khoa)
  const hien = khoa.slice(khoa.indexOf(':') + 1)
  if (!loai || !hien) return undefined
  return { khoa: khoa as KhoaThe, loai, hien, doc: loai === 'chu' ? kho.tenAm.get(hien) ?? hien : hien }
}

/** Số thẻ đang chờ ôn (để hiện trên trang chủ và cho phụ huynh). */
export function soCanOn(bo: Record<string, The>, bayGio: number): number {
  return theDenHan(bo, bayGio).filter((k) => loaiCua(k)).length
}

/** Từ có hình này có chứa chữ/vần/tiếng đang ôn không. */
function coMuc(tu: string, m: MucOn, kho: KhoOn): boolean {
  if (m.loai === 'tieng') return tu === m.hien || (!m.hien.includes(' ') && tachTieng(tu).includes(m.hien))
  const donVi = m.loai === 'van' ? { amDau: [], van: [m.hien], chu: [] } : { amDau: [m.hien], van: [], chu: [m.hien] }
  return tachTieng(tu).some((x) => { const t = kho.traCuu.get(x); return !!t && chuaDonVi(t, x, donVi) })
}

/** Các hình trông gần giống nhau hoặc có thể gọi cùng một tên: không đặt cạnh nhau cho bé chọn. */
const HINH_DE_NHAM = [
  '👵👶👨👩👩‍🏫👴🧒🧑‍⚕️👩‍⚕️👮🧑‍🚒🧑‍🌾🧑‍🍳', '🐖🐷', '🐮🐄🐃', '🐟🐠🐬🐋🦈', '🐔🐥🐓', '🐯🐅🦁', '🐻🐼🧸', '🐸🐊', '🐎🦓', '🐇🐿️🐭🦔',
  '🐦🕊️🦆🦢🦜🦉🦅', '🐜🦗🐞🐛🕷️', '🌿🍃☘️🌳🌲🌴🌵', '🌸🌹🌼🪷🌻', '🍐🍎🍑🍊🍋', '🫘🥜🌰', '🍚🍙🍜🍝🥣', '🥛💧🍵☕🧃', '🍬🍭', '🍦🎂',
  '🚗🚌🚚🚒🚑🚓', '🚲🛵', '🚢⛵🚤', '✈️🚁🚀', '🏠🏤🏫🏥⛪🏰', '👟🩴🧦', '🧢👒', '🎒👜🧺', '✏️🖍️', '📚📒', '💻📺📱', '⭐☀️🌙', '☁️🌧️❄️🌬️', '🚩🏅🏆', '🎈⚽🏀', '👄👅🦷', '✋🦵🦶', '🔑🔒', '🪨⛰️', '💡🕯️🔥',
].map((h) => new Set(Array.from(new Intl.Segmenter('vi').segment(h), (x) => x.segment)))
const deNham = (a: string, b: string) => a === b || HINH_DE_NHAM.some((n) => n.has(a) && n.has(b))

/** Các từ đầu danh sách tu-khoa.csv là từ gần gũi, hình dễ nhận nhất (bà, bé, cá, mèo…). */
const SO_TU_GAN_GUI = 60

/**
 * Hình đại diện: đúng từ đó trước, rồi từ bé đã học, rồi từ gần gũi, rồi từ ngắn.
 * `daDung`: hình đã hiện trong buổi, tránh lặp lại nếu còn hình khác.
 */
function chonTu(m: MucOn, kho: KhoOn, daHoc: ReadonlySet<string>, rng: Rng, daDung: ReadonlySet<string>): TuCoHinh | undefined {
  const ganGui = new Set(kho.tuCoHinh.slice(0, SO_TU_GAN_GUI))
  const diem = (t: TuCoHinh) => (t.tu === m.hien ? 0 : daDung.has(t.hinh) ? 40 : daHoc.has(t.tu) ? 10 : ganGui.has(t) ? 20 : 30) + tachTieng(t.tu).length
  return tron(kho.tuCoHinh.filter((t) => coMuc(t.tu, m, kho)), rng).sort((a, b) => diem(a) - diem(b))[0]
}

/** Dựng câu ôn cho một mục: hình đại diện và một hình khác hẳn để so sánh. */
export function taoCauOn(m: MucOn, kho: KhoOn, daHoc: ReadonlySet<string> = new Set(), rng: Rng = Math.random, daDung: ReadonlySet<string> = new Set()): CauOn {
  const tu = chonTu(m, kho, daHoc, rng, daDung)
  if (!tu) return { dich: m, luaChon: [] }
  const tiengDich = tachTieng(tu.tu)
  // Hình kia không chung tiếng, không chung chữ/vần đang ôn → bé nghe là phân biệt được ngay.
  const khac = tron(kho.tuCoHinh.filter((t) => !deNham(t.hinh, tu.hinh) && !coMuc(t.tu, m, kho)
    && !tachTieng(t.tu).some((x) => tiengDich.includes(x))), rng)
  const kia = khac.find((t) => daHoc.has(t.tu)) ?? khac.find((t) => tachTieng(t.tu).length === tiengDich.length) ?? khac[0]
  return { dich: m, tu, luaChon: kia ? tron([tu, kia], rng) : [] }
}

/** Tạo câu ôn cho một danh sách khoá thẻ. */
export function taoCacCau(khoa: string[], bo: Record<string, The>, kho: KhoOn, rng: Rng = Math.random): CauOn[] {
  const daHoc = new Set(Object.keys(bo).filter((k) => k.startsWith('tieng:')).map((k) => k.slice(6)))
  const daDung = new Set<string>()
  return khoa.map((k) => mucCua(k, kho)).filter((m): m is MucOn => !!m).map((m) => {
    const c = taoCauOn(m, kho, daHoc, rng, daDung)
    if (c.tu) daDung.add(c.tu.hinh)
    return c
  })
}

/**
 * Tạo buổi ôn từ thẻ đến hạn, hộp thấp (đang quên) trước. Ưu tiên mục có hình; mục không
 * có hình (vd vần "oăng") mỗi buổi chỉ một mục, để cuối, cho khỏi bị bỏ quên.
 */
export function taoBuoiOn(bo: Record<string, The>, bayGio: number, kho: KhoOn, rng: Rng = Math.random, toiDa = TOI_DA_ON): CauOn[] {
  const cau = taoCacCau(theDenHan(bo, bayGio), bo, kho, rng)
  const coHinh = cau.filter((c) => c.tu)
  const khongHinh = cau.filter((c) => !c.tu).slice(0, Math.max(1, toiDa - coHinh.length))
  return [...coHinh.slice(0, toiDa - khongHinh.length), ...khongHinh]
}

/** Các bước của một câu: không có hình thì bỏ bước chỉ, bé chưa nói thì bỏ bước nói. */
export function cacBuocOn(c: CauOn, chuaNoi: boolean): BuocOn[] {
  return ['nghe', ...(c.luaChon.length > 1 ? ['chi' as const] : []), ...(chuaNoi ? [] : ['noi' as const])]
}

/** Lời đọc mẫu: "bờ, bà" (chữ/vần rồi tới từ); tiếng trùng tên hình thì chỉ đọc một lần. */
export function loiMau(c: CauOn): string[] {
  return c.tu && c.tu.tu !== c.dich.doc ? [c.dich.doc, c.tu.tu] : [c.dich.doc]
}
