/**
 * Khu Dấu thanh: lời giới thiệu từng dấu và các trò nhận mặt dấu, chọn dấu, đặt dấu đúng chỗ.
 * Hàm thuần, có test. Dấu luôn hiện đứng riêng, không kèm chữ a.
 */
import type { DuLieuApp } from '../du-lieu.ts'
import type { BaiHoc, Tieng } from '../engine/noi-dung.ts'
import { CAC_THANH, datDauThanh, type ThanhId } from '../engine/thanh.ts'
import { boDauThanh } from './bang-chu.ts'
import { moTheoThuTu } from './lo-trinh.ts'
import { tron, type Rng } from './tro-choi.ts'

export interface GioiThieuDau {
  /** Tên dấu như app đọc. */
  ten: string
  /** Dấu trông thế nào. */
  hinh: string
  /** Giọng đi thế nào. */
  giong: string
  /** Đặt ở đâu (thanh ngang không có dấu nên không có). */
  cho?: string
  /** Đường đi của giọng, vẽ trong khung 120 × 60. */
  duong: string
  /** Ba tiếng ví dụ, đều có hình trong content/tu-khoa.csv. */
  viDu: string[]
}

export const DAU: Record<ThanhId, GioiThieuDau> = {
  ngang: { ten: 'không dấu', hinh: 'Tiếng không có dấu nào', giong: 'Giọng đi ngang', duong: 'M10 30 L110 30', viDu: ['ba', 'bê', 'xe'] },
  huyen: { ten: 'dấu huyền', hinh: 'Là một nét xiên trái', giong: 'Giọng đi xuống', cho: 'Dấu nằm trên đầu chữ', duong: 'M10 20 C45 24 80 34 110 48', viDu: ['bà', 'gà', 'cờ'] },
  sac: { ten: 'dấu sắc', hinh: 'Là một nét xiên phải', giong: 'Giọng đi lên', cho: 'Dấu nằm trên đầu chữ', duong: 'M10 44 C50 42 85 30 110 10', viDu: ['bé', 'cá', 'lá'] },
  hoi: { ten: 'dấu hỏi', hinh: 'Cong như cái móc câu', giong: 'Giọng đi xuống rồi đi lên', cho: 'Dấu nằm trên đầu chữ', duong: 'M10 22 C35 56 70 58 110 20', viDu: ['cỏ', 'hổ', 'thỏ'] },
  nga: { ten: 'dấu ngã', hinh: 'Uốn lượn như làn sóng', giong: 'Nghe gần giống dấu hỏi', cho: 'Dấu nằm trên đầu chữ', duong: 'M10 26 C35 54 70 54 110 12', viDu: ['mũ', 'mũi', 'sữa'] },
  nang: { ten: 'dấu nặng', hinh: 'Là một chấm tròn', giong: 'Giọng nặng xuống thấp', cho: 'Dấu nằm dưới chân chữ', duong: 'M10 26 C30 34 50 48 72 52', viDu: ['mẹ', 'kẹo', 'vịt'] },
}

/** Thứ tự làm quen: thanh ngang, rồi các dấu theo bài học trong lộ trình. */
export function thuTuDau(loTrinh: readonly BaiHoc[]): ThanhId[] {
  return [...new Set<ThanhId>(['ngang', ...loTrinh.flatMap((b) => b.thanhMoi), ...CAC_THANH])]
}

export interface TrangThaiDau { thuTu: ThanhId[]; daQuen: Set<ThanhId>; mo: Set<ThanhId> }

/** Dấu bé đã quen (đã xem ở đây, hoặc đã học trong Bài học) và dấu được mở để xem. */
export function trangThaiDau(loTrinh: readonly BaiHoc[], baiDaXong: number, dauDaQuen: Record<string, number>, theoLoTrinh: boolean): TrangThaiDau {
  const thuTu = thuTuDau(loTrinh)
  const daHoc = new Set(loTrinh.filter((b) => b.bai <= baiDaXong).flatMap((b) => b.thanhMoi))
  const quen = (t: ThanhId) => daHoc.has(t) || (dauDaQuen[t] ?? 0) > 0
  const mo = moTheoThuTu(thuTu, quen, theoLoTrinh)
  return { thuTu, daQuen: new Set(thuTu.filter(quen)), mo: new Set(thuTu.filter((_, i) => mo[i])) }
}

/** Dấu dùng trong trò chơi (bỏ thanh ngang). Tắt học theo lộ trình thì dùng cả 5 dấu. */
export function dauDeChoi(tt: TrangThaiDau, theoLoTrinh: boolean): ThanhId[] {
  return tt.thuTu.filter((t) => t !== 'ngang' && (!theoLoTrinh || tt.daQuen.has(t)))
}

/** Cần quen ít nhất hai dấu mới có cái để chọn. */
export const DU_DAU = 2

/**
 * Giọng miền Nam đọc hỏi và ngã gần như nhau: không bao giờ bắt bé chọn giữa hai dấu này
 * khi chỉ có tai để dựa vào.
 */
export function nhamKhiNghe(a: ThanhId, b: ThanhId): boolean {
  return a !== b && [a, b].every((t) => t === 'hoi' || t === 'nga')
}

export interface TuDau { tu: string; hinh: string; tieng: Tieng; thanh: ThanhId; khongDau: string; viTri: number }

/** Vị trí chữ mang dấu trong tiếng ("mèo" → 1); -1 nếu không có dấu. */
export function viTriDau(tieng: string): number {
  const co = [...tieng.normalize('NFC')]
  const khong = [...boDauThanh(tieng)]
  return co.findIndex((c, i) => c !== khong[i])
}

/** Các tiếng có hình và có dấu. Bỏ tiếng mà hai kiểu đặt dấu khác nhau (khoá/khóa). */
export function khoTuDau(dl: DuLieuApp): TuDau[] {
  const tra = new Map(dl.tieng.map((t) => [t.tieng, t]))
  return dl.tuCoHinh.flatMap(({ tu, hinh }) => {
    const tieng = tra.get(tu)
    if (!tieng || tieng.thanh === 'ngang') return []
    if (datDauThanh(tieng.van, tieng.thanh, 'moi') !== datDauThanh(tieng.van, tieng.thanh, 'cu')) return []
    return [{ tu, hinh, tieng, thanh: tieng.thanh, khongDau: boDauThanh(tu), viTri: viTriDau(tu) }]
  })
}

/** Dãy dấu cần hỏi: rải đều các dấu, không hỏi một dấu hai lần liền (khi có từ 2 dấu). */
export function dayDau(dau: readonly ThanhId[], soLuot: number, rng: Rng = Math.random): ThanhId[] {
  const ra: ThanhId[] = []
  while (dau.length && ra.length < soLuot) {
    const dot = tron(dau, rng)
    if (dot.length > 1 && dot[0] === ra.at(-1)) dot.push(dot.shift()!)
    ra.push(...dot)
  }
  return ra.slice(0, soLuot)
}

export const SO_LUOT = 8

export type CauTim =
  | { kieu: 'dau'; dich: ThanhId; luaChon: ThanhId[] }
  | { kieu: 'tu'; dich: ThanhId; tu: TuDau[] }

/** Tìm dấu: nửa đầu tìm dấu đứng riêng, nửa sau tìm dấu đó trong tiếng có hình. */
export function taoTimDau(dau: readonly ThanhId[], kho: readonly TuDau[], rng: Rng = Math.random): CauTim[] {
  return dayDau(dau, SO_LUOT, rng).map((dich, i): CauTim => {
    const khac = tron(dau.filter((t) => t !== dich), rng)
    if (i < SO_LUOT / 2) return { kieu: 'dau', dich, luaChon: tron([dich, ...khac.slice(0, 3)], rng) }
    const mot = (t: ThanhId) => tron(kho.filter((k) => k.thanh === t && [...k.tu].length <= 4), rng).slice(0, 1)
    return { kieu: 'tu', dich, tu: tron([dich, ...khac.slice(0, 2)].flatMap(mot), rng) }
  })
}

export interface CauChon { tu: TuDau; luaChon: ThanhId[] }

/** Bốc từ cho từng dấu, không lặp từ cho tới khi hết. */
function bocTu(day: readonly ThanhId[], khoLuot: (i: number) => readonly TuDau[], rng: Rng): TuDau[] {
  const daDung = new Set<string>()
  return day.flatMap((t, i) => {
    const ds = khoLuot(i).filter((k) => k.thanh === t)
    const moi = ds.filter((k) => !daDung.has(k.tu))
    const k = tron(moi.length ? moi : ds, rng)[0]
    if (!k) return []
    daDung.add(k.tu)
    return [k]
  })
}

/** Chọn dấu: nghe tiếng rồi chọn dấu còn thiếu (tối đa 3 dấu, không để hỏi cạnh ngã). */
export function taoChonDau(dau: readonly ThanhId[], kho: readonly TuDau[], rng: Rng = Math.random): CauChon[] {
  const nhieuCua = (t: ThanhId) => dau.filter((x) => x !== t && !nhamKhiNghe(x, t))
  const hoiDuoc = dau.filter((t) => nhieuCua(t).length > 0)
  const ngan = kho.filter((k) => [...k.tu].length <= 5)
  return bocTu(dayDau(hoiDuoc, SO_LUOT, rng), () => ngan, rng).map((tu) => {
    // Dấu gây nhiễu cũng không được gồm cả hỏi lẫn ngã: hai đáp án nghe như nhau thì bé rối.
    const nhieu: ThanhId[] = []
    for (const t of tron(nhieuCua(tu.thanh), rng)) if (nhieu.length < 2 && !nhieu.some((x) => nhamKhiNghe(x, t))) nhieu.push(t)
    return { tu, luaChon: tron([tu.thanh, ...nhieu], rng) }
  })
}

const NGUYEN_AM = /[aăâeêioôơuưy]/

/** Số nguyên âm trong tiếng: một nguyên âm thì dễ, từ hai trở lên thì bé phải chọn. */
export const soNguyenAm = (tu: TuDau) => [...tu.khongDau].filter((c) => NGUYEN_AM.test(c)).length

/** Đặt dấu: nửa đầu tiếng có một nguyên âm (bà, vịt), nửa sau có từ hai (mèo, muỗi). */
export function taoDatDau(dau: readonly ThanhId[], kho: readonly TuDau[], rng: Rng = Math.random): TuDau[] {
  const ngan = kho.filter((k) => [...k.tu].length <= 5)
  const de = ngan.filter((k) => soNguyenAm(k) === 1)
  const kho2 = ngan.filter((k) => soNguyenAm(k) > 1)
  return bocTu(dayDau(dau, SO_LUOT, rng), (i) => (i < SO_LUOT / 2 ? de : kho2), rng)
}

export type Phia = 'tren' | 'duoi'
export const phiaDung = (t: ThanhId): Phia => (t === 'nang' ? 'duoi' : 'tren')

export type KetQuaDat = 'dung' | 'sai-phia' | 'phu-am' | 'sai-chu'

export function chamDat(tu: TuDau, viTri: number, phia: Phia): KetQuaDat {
  if (!NGUYEN_AM.test([...tu.khongDau][viTri] ?? '')) return 'phu-am'
  if (phia !== phiaDung(tu.thanh)) return 'sai-phia'
  return viTri === tu.viTri ? 'dung' : 'sai-chu'
}

export const loiSaiDat = (kq: Exclude<KetQuaDat, 'dung'>, thanh: ThanhId): string =>
  kq === 'phu-am' ? 'Chữ này không mang dấu' : kq === 'sai-phia' ? DAU[thanh].cho! : 'Con thử đặt ở chữ bên cạnh nhé'

/** Tiếng gốc cho màn Đổi dấu: đổi dấu là ra tiếng khác nghĩa. */
export const TIENG_GOC: readonly { amDau: string; van: string }[] = [
  { amDau: 'b', van: 'a' }, { amDau: 'c', van: 'a' }, { amDau: 'c', van: 'o' }, { amDau: 'l', van: 'a' },
  { amDau: 'm', van: 'e' }, { amDau: 'v', van: 'e' }, { amDau: 'd', van: 'ưa' },
]

/** Các câu cố định của khu này, cho Phòng thu và Tạo giọng đọc. */
export const LOI_DAU_THANH: readonly string[] = [
  ...CAC_THANH.flatMap((t) => [DAU[t].ten, DAU[t].hinh, DAU[t].giong, ...(DAU[t].cho ? [DAU[t].cho!] : [])]),
  'Con chạm vào từng hình để nghe nhé', 'Con chọn dấu cho tiếng', 'Con đặt', 'vào tiếng', 'Chữ này không mang dấu', 'Con thử đặt ở chữ bên cạnh nhé',
  'Con làm quen thêm dấu rồi chơi nhé',
]
