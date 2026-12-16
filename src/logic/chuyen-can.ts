/**
 * Lịch chuyên cần: mỗi ngày bé học đủ mục tiêu (phút) thì được một nhãn dán.
 * Không phạt khi lỡ ngày: không có "chuỗi bị đứt", chỉ đếm số ngày đã đạt
 * để mở huy hiệu, và số ngày đạt trong tuần này.
 * Hàm thuần, test được.
 */

/** Khoá ngày theo giờ trên máy ("YYYY-MM-DD"), không theo UTC: ở Việt Nam 6 giờ sáng vẫn là hôm nay. */
export function ngayKhoa(d: Date = new Date()): string {
  const y = d.getFullYear()
  const m = String(d.getMonth() + 1).padStart(2, '0')
  const n = String(d.getDate()).padStart(2, '0')
  return `${y}-${m}-${n}`
}

/** Nhãn dán của từng ngày: cố định theo ngày để mở lại app vẫn thấy đúng nhãn cũ. */
export const NHAN_DAN = ['🐣', '🦋', '🐞', '🌻', '🍓', '🐬', '🦊', '🐢', '🌈', '🍉', '🐝', '🦄', '🐼', '🍀', '🐠', '🦁', '🚀', '🎈', '🐸', '🌸', '🍒']

export function nhanCuaNgay(khoa: string): string {
  let h = 0
  for (const c of khoa) h = (h * 31 + c.charCodeAt(0)) >>> 0
  return NHAN_DAN[h % NHAN_DAN.length]
}

export interface NgayTrongTuan {
  khoa: string
  /** "T2" … "CN" */
  thu: string
  phut: number
  dat: boolean
  laHomNay: boolean
  /** Ngày chưa tới (trong tuần này). */
  chuaToi: boolean
}

const TEN_THU = ['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN']

/** 7 ngày của tuần chứa `homNay`, Thứ Hai trước. */
export function tuanNay(phutTheoNgay: Record<string, number>, mucTieu: number, homNay = new Date()): NgayTrongTuan[] {
  const thuHai = new Date(homNay.getFullYear(), homNay.getMonth(), homNay.getDate() - ((homNay.getDay() + 6) % 7))
  const kHomNay = ngayKhoa(homNay)
  return TEN_THU.map((thu, i) => {
    const d = new Date(thuHai.getFullYear(), thuHai.getMonth(), thuHai.getDate() + i)
    const khoa = ngayKhoa(d)
    const phut = phutTheoNgay[khoa] ?? 0
    return { khoa, thu, phut, dat: phut >= mucTieu, laHomNay: khoa === kHomNay, chuaToi: khoa > kHomNay }
  })
}

/** Tất cả các ngày đã đạt mục tiêu, cũ trước. */
export function cacNgayDat(phutTheoNgay: Record<string, number>, mucTieu: number): string[] {
  return Object.entries(phutTheoNgay).filter(([, p]) => p >= mucTieu).map(([k]) => k).sort()
}

export interface HuyHieu {
  soNgay: number
  hinh: string
  ten: string
}

/** Huy hiệu mở theo TỔNG số ngày đạt (không cần liên tiếp). */
export const HUY_HIEU: HuyHieu[] = [
  { soNgay: 1, hinh: '🌱', ten: 'Ngày đầu tiên' },
  { soNgay: 3, hinh: '🌿', ten: '3 ngày chăm chỉ' },
  { soNgay: 7, hinh: '🌳', ten: '7 ngày chăm chỉ' },
  { soNgay: 14, hinh: '🏅', ten: '14 ngày chăm chỉ' },
  { soNgay: 30, hinh: '🏆', ten: '30 ngày chăm chỉ' },
  { soNgay: 60, hinh: '👑', ten: '60 ngày chăm chỉ' },
  { soNgay: 100, hinh: '💎', ten: '100 ngày chăm chỉ' },
]

export function huyHieuDaCo(soNgay: number): HuyHieu[] {
  return HUY_HIEU.filter((h) => soNgay >= h.soNgay)
}

export function huyHieuKeTiep(soNgay: number): HuyHieu | undefined {
  return HUY_HIEU.find((h) => soNgay < h.soNgay)
}

/** Vừa cộng phút này thì hôm nay mới chạm mục tiêu (để khen đúng một lần). */
export function vuaDat(phutTruoc: number, phutSau: number, mucTieu: number): boolean {
  return phutTruoc < mucTieu && phutSau >= mucTieu
}
