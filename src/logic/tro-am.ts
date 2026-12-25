/**
 * Trò chơi âm (Montessori PR 2): kiểu "I Spy" của lớp Montessori, chỉ có TRANH và TIẾNG,
 * không có chữ. Bé luyện nghe âm đầu và vần trước khi (hoặc song song với) học mặt chữ.
 * Nghiên cứu: nhận thức âm vị ở mẫu giáo dự báo khả năng giải mã cuối lớp 1 của trẻ
 * Việt Nam (Pham & Snow 2020); luyện âm cùng chữ có hiệu quả (NRP 2000).
 *
 * Lưu ý tiếng Việt:
 *  - Cùng một âm có thể viết khác nhau: c/k/q (cờ), g/gh (gờ), ng/ngh (ngờ).
 *  - Nhiều vùng (nhất là miền Nam) đọc lẫn d/gi/r/v, s/x, tr/ch, l/n, và các vần
 *    an/ang, at/ac, in/inh… Những cặp này KHÔNG bao giờ được đặt cạnh nhau làm
 *    lựa chọn, để bé không bị bắt phân biệt thứ mà giọng nhà bé không phân biệt.
 */
import type { DuLieuApp } from '../du-lieu.ts'
import type { BaiHoc } from '../engine/noi-dung.ts'

export interface HinhAm {
  tu: string
  hinh: string
  /** Âm đầu đã quy về một cách viết (k, q → c; gh → g; ngh → ng). */
  am: string
  /** Âm đầu đúng như viết trong tiếng đầu (k, gh, ngh…), để tô chữ. */
  amViet: string
  /** Vần của tiếng đầu tiên (không kèm thanh). */
  van: string
  /** Từ chỉ có một tiếng (dùng cho trò cùng vần). */
  motTieng: boolean
}

const CUNG_AM: Record<string, string> = { k: 'c', q: 'c', gh: 'g', ngh: 'ng' }
export function quyAm(am: string): string {
  return CUNG_AM[am] ?? am
}

/** Nhóm âm đầu dễ lẫn theo vùng miền. */
const NHOM_LAN: string[][] = [['d', 'gi', 'r', 'v'], ['s', 'x'], ['tr', 'ch'], ['l', 'n'], ['c', 'qu']]
export function amDeLan(a: string, b: string): boolean {
  const x = quyAm(a), y = quyAm(b)
  return x === y || NHOM_LAN.some((n) => n.includes(x) && n.includes(y))
}

/** Hai vần nghe giống nhau ở nhiều vùng (an/ang, at/ac, in/inh, ưu/iu…). */
export function vanDeLan(a: string, b: string): boolean {
  const quy = (v: string) => v.replace(/ng$|nh$/, 'n').replace(/ch$|c$/, 't').replace(/y/g, 'i').replace(/^ă/, 'a')
  return quy(a) === quy(b)
}

/** Từ chỉ loại đứng đầu ("cái cưa", "con mèo"): bé gọi tranh bằng tiếng sau nên bỏ. */
const TU_CHI_LOAI = new Set(['cái', 'con', 'quả', 'trái', 'chiếc', 'bông', 'đôi', 'cục'])

/** Kho tranh cho trò chơi âm: từ có hình, âm đầu là phụ âm. */
export function khoHinhAm(dl: Pick<DuLieuApp, 'tieng' | 'tuCoHinh'>): HinhAm[] {
  const tra = new Map(dl.tieng.map((t) => [t.tieng, t]))
  const kq: HinhAm[] = []
  const daCo = new Set<string>()
  for (const h of dl.tuCoHinh) {
    const cacTieng = h.tu.trim().toLowerCase().split(/\s+/)
    const t = tra.get(cacTieng[0])
    if (!t || !t.amDau || daCo.has(h.tu) || (cacTieng.length > 1 && TU_CHI_LOAI.has(cacTieng[0]))) continue
    daCo.add(h.tu)
    kq.push({ tu: h.tu, hinh: h.hinh, am: quyAm(t.amDau), amViet: t.amDau, van: t.van, motTieng: cacTieng.length === 1 })
  }
  return kq
}

/** Các âm đầu để chơi: âm của bài đang học và 2 bài tới, đủ tranh; quá ít thì lấy mọi âm. */
export function amDeChoi(kho: HinhAm[], dsBai: BaiHoc[], baiDaXong: number): string[] {
  const dem = new Map<string, number>()
  for (const h of kho) dem.set(h.am, (dem.get(h.am) ?? 0) + 1)
  const du = (a: string) => (dem.get(a) ?? 0) >= 2
  const theoBai = [...new Set(dsBai.filter((b) => b.bai <= baiDaXong + 3).flatMap((b) => b.amDauMoi.map(quyAm)))].filter(du)
  return theoBai.length >= 3 ? theoBai : [...dem.keys()].filter(du)
}

export type LoaiCau = 'am-dau' | 'khac-am' | 'cung-van'

export interface CauAm {
  loai: LoaiCau
  /** am-dau: âm cần tìm. khac-am: âm chung của các tranh còn lại. */
  am?: string
  /** cung-van: tranh mẫu. */
  mau?: HinhAm
  luaChon: HinhAm[]
  dapAn: string
}

type Rng = () => number
function tron<T>(ds: T[], rng: Rng): T[] {
  const a = [...ds]
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1))
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a
}
const mot = <T,>(ds: T[], rng: Rng): T | undefined => ds[Math.floor(rng() * ds.length)]

export interface TuyChonCau {
  /** Tranh đã làm đáp án trong lượt này: tránh hỏi lại cho đỡ chán. */
  daHoi?: ReadonlySet<string>
  /** Âm bé vừa chọn sai: câu âm đầu kế tiếp hỏi lại âm này. */
  amOn?: string
}

/** Lấy một tranh, ưu tiên tranh chưa làm đáp án; hết thì lấy lại. */
function motMoi(ds: HinhAm[], daHoi: ReadonlySet<string> | undefined, rng: Rng): HinhAm | undefined {
  const moi = daHoi ? ds.filter((h) => !daHoi.has(h.tu)) : ds
  return mot(moi.length ? moi : ds, rng)
}

/** Tạo một câu hỏi; không tạo được (thiếu tranh) thì undefined. */
export function taoCauAm(kho: HinhAm[], cacAm: string[], loai: LoaiCau, soLuaChon: number, rng: Rng = Math.random, tc: TuyChonCau = {}): CauAm | undefined {
  const n = Math.max(2, Math.min(4, soLuaChon))
  const { daHoi } = tc
  if (loai === 'am-dau') {
    const chuaHoi = cacAm.filter((a) => kho.some((h) => h.am === a && !daHoi?.has(h.tu)))
    const am = tc.amOn && cacAm.includes(tc.amOn) ? tc.amOn : mot(chuaHoi.length ? chuaHoi : cacAm, rng)
    if (!am) return undefined
    const dung = motMoi(kho.filter((h) => h.am === am), daHoi, rng)
    const sai = tron(kho.filter((h) => !amDeLan(h.am, am)), rng)
    const chon: HinhAm[] = []
    for (const h of sai) if (chon.length < n - 1 && !chon.some((c) => amDeLan(c.am, h.am))) chon.push(h)
    if (!dung || chon.length < n - 1) return undefined
    return { loai, am, luaChon: tron([dung, ...chon], rng), dapAn: dung.tu }
  }
  if (loai === 'khac-am') {
    const k = Math.max(3, n)
    const am = mot(cacAm.filter((a) => kho.filter((h) => h.am === a).length >= k - 1), rng)
    if (!am) return undefined
    const giong = tron(kho.filter((h) => h.am === am), rng).slice(0, k - 1)
    const khac = motMoi(kho.filter((h) => !amDeLan(h.am, am)), daHoi, rng)
    if (!khac) return undefined
    return { loai, am, luaChon: tron([...giong, khac], rng), dapAn: khac.tu }
  }
  // cung-van: chỉ dùng từ một tiếng để vần rõ ràng.
  const don = kho.filter((h) => h.motTieng)
  const cacCap = tron(don, rng).flatMap((a) => don.filter((b) => b.tu !== a.tu && b.van === a.van && b.am !== a.am).map((b) => [a, b] as const))
  const c = cacCap.find(([, b]) => !daHoi?.has(b.tu)) ?? cacCap[0]
  if (!c) return undefined
  const [mau, dung] = c
  const chon: HinhAm[] = []
  for (const h of tron(don, rng)) {
    if (chon.length >= n - 1) break
    if (h.tu === mau.tu || vanDeLan(h.van, mau.van) || chon.some((x) => vanDeLan(x.van, h.van))) continue
    chon.push(h)
  }
  if (chon.length < n - 1) return undefined
  return { loai, mau, luaChon: tron([dung, ...chon], rng), dapAn: dung.tu }
}

export interface MauChu { chu: string; dam: boolean }

/**
 * Chữ hiện dưới tranh SAU khi bé đã chạm (nối tiếng với chữ, như Tìm vần):
 * câu âm đầu / khác âm tô âm đầu của tiếng đầu; câu cùng vần tô phần vần.
 */
export function toChuTranh(h: HinhAm, loai: LoaiCau): MauChu[] {
  const tu = h.tu.normalize('NFC')
  const cach = tu.search(/\s/)
  const dau = cach < 0 ? tu : tu.slice(0, cach)
  const sau = cach < 0 ? '' : tu.slice(cach)
  const n = dau.slice(0, h.amViet.length).toLowerCase() === h.amViet ? h.amViet.length : 0
  // "gì" (gi + i): không tách được vần thì tô cả tiếng.
  const [a, b] = n > 0 && n < dau.length ? [dau.slice(0, n), dau.slice(n)] : loai === 'cung-van' ? ['', dau] : [dau, '']
  const kq: MauChu[] = loai === 'cung-van'
    ? [{ chu: a, dam: false }, { chu: b, dam: true }, { chu: sau, dam: false }]
    : [{ chu: a, dam: true }, { chu: b + sau, dam: false }]
  return kq.filter((x) => x.chu)
}

/** Thứ tự loại câu trong một lượt 10 câu: âm đầu nhiều nhất, rồi khác âm, cùng vần. */
export const THU_TU_LOAI: LoaiCau[] = ['am-dau', 'am-dau', 'khac-am', 'am-dau', 'cung-van', 'am-dau', 'khac-am', 'am-dau', 'cung-van', 'khac-am']

/** Câu app đọc khi hỏi. `tenDoc` đổi âm đầu ra cách đọc ("m" → "mờ"). */
/** Từ nhịp thứ mấy của loiHoi trở đi là tên các tranh: câu "cùng vần với … " có thêm nhịp đọc từ mẫu. */
export const nhipTranh = (loai: LoaiCau) => (loai === 'cung-van' ? 2 : 1)

export function loiHoi(c: CauAm, tenDoc: (am: string) => string): string[] {
  const ten = c.luaChon.map((h) => h.tu)
  if (c.loai === 'am-dau') return [`Hình nào bắt đầu bằng âm ${tenDoc(c.am!)}?`, ...ten]
  if (c.loai === 'khac-am') return ['Hình nào có âm đầu khác?', ...ten]
  return ['Tiếng nào cùng vần với', c.mau!.tu, ...ten]
}
