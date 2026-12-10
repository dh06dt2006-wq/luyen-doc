/**
 * Báo cáo theo kỹ năng (GĐ5.2) — các hàm thuần, test được.
 * Chuẩn đầu ra cho bảng IEP và CSV.
 */
import type { The } from './leitner.ts'
import { daThanhThao } from './leitner.ts'

export interface DongBaoCao {
  khoa: string
  the: The
}

export function theTheoKho(bo: Record<string, The>): DongBaoCao[] {
  return Object.entries(bo).map(([khoa, the]) => ({ khoa, the }))
}

/** Đang quên trước: hộp thấp trước, sai nhiều trước. */
export function theoSaiGiam(ds: DongBaoCao[]): DongBaoCao[] {
  return [...ds].sort((a, b) => a.the.hop - b.the.hop || b.the.sai - a.the.sai)
}

/** Chỉ hiện thẻ có hoạt động (đang học hoặc đã từng trả lời). */
export function dangQuanTam(the: The): boolean {
  return the.dung + the.sai > 0
}

/** Ký hiệu 10 lượt gần nhất: ● độc lập, ◐ có nhắc/theo mẫu, ○ sai. */
export function chuoiGanNhat(the: The): string {
  return the.ganNhat.map((k) => (k === 'doc-lap' ? '●' : k === 'sai' ? '○' : '◐')).join('')
}

export function thanhThao(the: The): boolean {
  return daThanhThao(the)
}
