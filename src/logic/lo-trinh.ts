/**
 * Học theo lộ trình: bé chưa xong bài trước thì chưa vào được bài sau.
 * Áp dụng cho Hành trình, Tập viết (trừ chữ cái) và trò Nối điểm, Hình học. Bảng tiếng, Chữ cái, Chữ nhám luôn mở hết.
 * Ba mẹ tắt được ở khu người lớn (cài đặt `hocTheoLoTrinh`); tắt thì mọi thứ mở, tiến độ giữ nguyên.
 * Hàm thuần, test được.
 */
import type { BaiHoc } from '../engine/noi-dung.ts'

/** Bài lớn nhất bé được vào: bài đã xong + 1 (bài đang học). Tắt khoá thì không giới hạn. */
export function baiMoToi(baiDaXong: number, theoLoTrinh: boolean): number {
  return theoLoTrinh ? baiDaXong + 1 : Number.POSITIVE_INFINITY
}

/** Bài số `bai` đã mở chưa. `bai` không thuộc bài nào (undefined) thì luôn mở. */
export function baiDaMo(bai: number | undefined, baiDaXong: number, theoLoTrinh: boolean): boolean {
  return bai === undefined || bai <= baiMoToi(baiDaXong, theoLoTrinh)
}

/**
 * Danh sách không gắn với bài học (nét cơ bản, chữ số, tranh nối điểm): mục đầu luôn mở,
 * mục sau mở khi mục ngay trước đã xong. Mục bé đã làm xong từ trước luôn mở (không mất tiến độ).
 * Trả về mảng mở/khoá cùng độ dài.
 */
export function moTheoThuTu<T>(ds: readonly T[], daXong: (x: T) => boolean, theoLoTrinh: boolean): boolean[] {
  return ds.map((x, i) => !theoLoTrinh || i === 0 || daXong(x) || daXong(ds[i - 1]))
}

/** Bài đầu tiên dạy dấu thanh này (huyền, sắc…). */
export function baiDayThanh(loTrinh: BaiHoc[], thanh: string): number | undefined {
  return loTrinh.find((b) => (b.thanhMoi as string[]).includes(thanh))?.bai
}

/** Bài đầu tiên dạy vần này (vần một chữ như "a" cũng tính). */
export function baiDayVan(loTrinh: BaiHoc[], van: string): number | undefined {
  return loTrinh.find((b) => b.vanMoi.includes(van) || b.chuMoi.includes(van))?.bai
}

/** Bài đầu tiên dạy âm đầu này ("" = không có âm đầu, luôn mở). */
export function baiDayAmDau(loTrinh: BaiHoc[], am: string): number | undefined {
  if (am === '') return undefined
  return loTrinh.find((b) => b.amDauMoi.includes(am) || b.chuMoi.includes(am))?.bai
}

/** Lời nhắc khi bé chạm vào thứ chưa mở. */
export function loiChuaMo(bai?: number): string[] {
  return bai ? ['Cái này chưa mở', `Con học tới bài ${bai} nhé`] : ['Cái này chưa mở', 'Con làm xong cái trước nhé']
}
