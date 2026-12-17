/**
 * Giờ học lành mạnh (Montessori PR 1).
 *
 * WHO (2019): trẻ 2–4 tuổi xem màn hình tối đa 1 giờ/ngày, ít hơn càng tốt, và cần
 * ít nhất 180 phút vận động. Vì vậy ngoài giới hạn mỗi phiên (đã có), app có thêm
 * giới hạn CẢ NGÀY, và khi nghỉ thì giao cho bé một "nhiệm vụ ngoài màn hình"
 * gắn với âm vừa học (kiểu trò I Spy của Montessori) cùng một việc vận động.
 */
import type { DuLieuApp } from '../du-lieu.ts'
import type { BaiHoc } from '../engine/noi-dung.ts'

/** Các mức giới hạn cả ngày (phút) ba mẹ chọn được; 0 = không giới hạn. */
export const MUC_PHUT_MOI_NGAY = [10, 15, 20, 30, 45, 60, 0] as const
export const PHUT_MOI_NGAY_MAC_DINH = 20

/** Giờ (theo máy) bé được học lại sau khi đã học đủ giới hạn của ngày (mặc định). */
export const GIO_HOC_LAI = 6
/** Các giờ học lại ba mẹ chọn được. */
export const MUC_GIO_HOC_LAI = [5, 6, 7, 8, 9, 10] as const

/** Các mức phút học mỗi phiên ba mẹ chọn được; 0 = không giới hạn. */
export const MUC_PHUT_MOI_PHIEN = [5, 10, 15, 20, 30, 45, 0] as const
/** Các mức phút nghỉ sau mỗi phiên ba mẹ chọn được. */
export const MUC_PHUT_NGHI = [5, 10, 15, 20, 30, 45, 60, 90, 120] as const
export const PHUT_NGHI_MAC_DINH = 60

/**
 * Khung giờ được học trong ngày, theo giờ máy: từ `tu` giờ đến trước `den` giờ.
 * tu = 0 và den = 24 là cả ngày (không giới hạn). Luôn tu < den (không qua nửa đêm).
 */
export const MUC_GIO_TU = [0, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17] as const
export const MUC_GIO_DEN = [12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 24] as const

export function coKhungGio(tu: number, den: number): boolean {
  return tu > 0 || den < 24
}

/** Lúc này có nằm trong khung giờ được học không. */
export function trongKhungGio(tu: number, den: number, bayGio = new Date()): boolean {
  if (!coKhungGio(tu, den)) return true
  const h = bayGio.getHours() + bayGio.getMinutes() / 60
  return h >= tu && h < den
}

/** Lần tới khung giờ mở (giờ `tu` hôm nay nếu chưa tới, không thì sáng mai). */
export function khungMoKeTiep(tu: number, bayGio = new Date()): number {
  const homNay = new Date(bayGio.getFullYear(), bayGio.getMonth(), bayGio.getDate(), tu, 0, 0, 0)
  if (homNay.getTime() > bayGio.getTime()) return homNay.getTime()
  return new Date(bayGio.getFullYear(), bayGio.getMonth(), bayGio.getDate() + 1, tu, 0, 0, 0).getTime()
}

/** Học đủ giới hạn của ngày chưa. */
export function hetGioNgay(phutHomNay: number, phutMoiNgay: number): boolean {
  return phutMoiNgay > 0 && phutHomNay >= phutMoiNgay
}

/** Thời điểm `gio` giờ sáng hôm sau (theo giờ máy), mặc định 6 giờ. */
export function sangMai(bayGio = new Date(), gio: number = GIO_HOC_LAI): number {
  const d = new Date(bayGio.getFullYear(), bayGio.getMonth(), bayGio.getDate() + 1, gio, 0, 0, 0)
  return d.getTime()
}

export interface GioHoc {
  phutMoiNgay: number
  gioHocLai: number
  gioTu: number
  gioDen: number
  nghiDen: number
  boQuaDen?: number
}

/**
 * Có cần khoá app vì giới hạn cả ngày hoặc ngoài khung giờ học không.
 * Trả thời điểm được học lại và lý do; undefined = không khoá.
 * Đang nghỉ sẵn, hoặc ba mẹ vừa cho học tiếp (boQuaDen) → không khoá thêm.
 */
export function canKhoa(t: GioHoc, phutHomNay: number, bayGio = new Date()): { den: number; lyDo: 'ngay' | 'khung' } | undefined {
  const ms = bayGio.getTime()
  if (t.nghiDen > ms || (t.boQuaDen ?? 0) > ms) return undefined
  if (hetGioNgay(phutHomNay, t.phutMoiNgay)) return { den: sangMai(bayGio, Math.max(t.gioHocLai, t.gioTu)), lyDo: 'ngay' }
  if (!trongKhungGio(t.gioTu, t.gioDen, bayGio)) return { den: khungMoKeTiep(t.gioTu, bayGio), lyDo: 'khung' }
  return undefined
}

/** "7 giờ", "20 giờ", 24 → "nửa đêm". */
export function tenGio(h: number): string {
  return h >= 24 ? 'nửa đêm' : `${h} giờ`
}

export interface AmDeTim {
  /** Âm đầu như viết ("m", "ch"). */
  am: string
  /** Cách đọc âm ("mờ", "chờ"). */
  tenDoc: string
  /** Vài từ có hình bắt đầu bằng âm này, để ba mẹ gợi ý. */
  viDu: { tu: string; hinh: string }[]
}

/** Âm đầu của tiếng đầu tiên trong một từ, theo bảng tiếng. */
export function amDauCuaTu(dl: Pick<DuLieuApp, 'tieng'>, tu: string, traCuu?: Map<string, string>): string | undefined {
  const dau = tu.trim().split(/\s+/)[0]?.toLowerCase()
  if (!dau) return undefined
  if (traCuu) return traCuu.get(dau)
  return dl.tieng.find((t) => t.tieng === dau)?.amDau
}

/** Bảng tiếng → âm đầu, dùng khi cần tra nhiều lần. */
export function bangAmDau(dl: Pick<DuLieuApp, 'tieng'>): Map<string, string> {
  return new Map(dl.tieng.map((t) => [t.tieng, t.amDau]))
}

/**
 * Âm để bé đi tìm: âm đầu mới nhất bé đã học (hoặc đang học) theo lộ trình.
 * Chưa học âm đầu nào (mới bài 1) → undefined.
 */
export function amDeTim(dl: Pick<DuLieuApp, 'amDau' | 'tieng' | 'tuCoHinh'>, dsBai: BaiHoc[], baiDaXong: number): AmDeTim | undefined {
  const daHoc = dsBai.filter((b) => b.bai <= baiDaXong + 1 && b.amDauMoi.length)
  const bai = daHoc[daHoc.length - 1]
  if (!bai) return undefined
  const am = bai.amDauMoi[bai.amDauMoi.length - 1]
  const tenDoc = dl.amDau.find((a) => a.am === am)?.tenDoc
  if (!tenDoc) return undefined
  const tra = bangAmDau(dl)
  const viDu = dl.tuCoHinh.filter((t) => amDauCuaTu(dl, t.tu, tra) === am).slice(0, 3)
  return { am, tenDoc, viDu }
}

/** Việc vận động ngắn, không cần dụng cụ, làm trong nhà được. */
export const VIEC_VAN_DONG: readonly { hinh: string; loi: string }[] = [
  { hinh: '🐸', loi: 'Con nhảy như ếch 10 cái' },
  { hinh: '🐻', loi: 'Con bò như gấu một vòng quanh phòng' },
  { hinh: '🦩', loi: 'Con đứng một chân như con cò, đếm tới 10' },
  { hinh: '🚦', loi: 'Con chơi đèn xanh đèn đỏ với ba mẹ' },
  { hinh: '🙆', loi: 'Con vươn tay lên cao, rồi cúi chạm ngón chân 5 lần' },
  { hinh: '🪟', loi: 'Con nhìn ra cửa sổ, kể cho ba mẹ 3 thứ con thấy' },
  { hinh: '💧', loi: 'Con đi uống một ngụm nước nhé' },
]

export interface NhiemVu {
  /** Câu app đọc cho bé. */
  loi: string[]
  /** Dòng chữ hiện trên màn nghỉ. */
  dong: { hinh: string; chu: string }[]
}

/**
 * Nhiệm vụ ngoài màn hình cho lúc nghỉ: một việc tìm đồ vật theo âm (nếu đã học âm đầu)
 * và một việc vận động. `chon` chọn việc vận động (mặc định theo giờ, đổi mỗi lần nghỉ).
 */
export function nhiemVuNgoai(am: AmDeTim | undefined, chon = Math.floor(Date.now() / 60_000)): NhiemVu {
  const vd = VIEC_VAN_DONG[((chon % VIEC_VAN_DONG.length) + VIEC_VAN_DONG.length) % VIEC_VAN_DONG.length]
  const loi: string[] = []
  const dong: NhiemVu['dong'] = []
  if (am) {
    const goiY = am.viDu.map((v) => v.tu)
    loi.push(`Con đi tìm 3 đồ vật có âm ${am.tenDoc}`)
    if (goiY.length) loi.push(`Như là ${goiY.join(', ')}`)
    dong.push({ hinh: am.viDu.map((v) => v.hinh).join('') || '🔎', chu: `Tìm 3 đồ vật có âm “${am.tenDoc}” (${am.am})` })
  }
  loi.push(vd.loi)
  dong.push({ hinh: vd.hinh, chu: vd.loi })
  return { loi, dong }
}
