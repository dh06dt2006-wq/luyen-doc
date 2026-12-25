/**
 * Kệ việc của con (Montessori PR 7): trong lớp Montessori, bé tự chọn việc trên kệ
 * mà cô đã chuẩn bị sẵn, vừa sức. Ở đây trang chủ chỉ bày 3–4 "việc" app chọn theo
 * tiến độ của bé; bé tự chọn làm việc nào, làm bao lâu tuỳ bé (trong giờ học).
 * Các ô đầy đủ vẫn còn sau nút "Xem tất cả".
 */
import type { ManHinh } from '../App.tsx'
import type { BaiHoc } from '../engine/noi-dung.ts'
import { TOI_DA_ON } from './on-tap.ts'

export interface Viec {
  man: ManHinh
  bieuTuong: string
  ten: string
  /** Dòng nhỏ dưới tên, vd "Bài 12: m n". */
  phu?: string
  mau: string
}

/** Việc vui đổi theo ngày, để kệ không lúc nào cũng y hệt. */
const VIEC_XOAY: Viec[] = [
  { man: 'ghep-van', bieuTuong: '🧩', ten: 'Ghép vần', mau: 'var(--o-vang)' },
  { man: 'tro-choi', bieuTuong: '🎮', ten: 'Trò chơi', mau: 'var(--o-duong)' },
  { man: 'nghe-tim', bieuTuong: '👂', ten: 'Nghe và tìm', mau: 'var(--o-la)' },
  { man: 'bang-tieng', bieuTuong: '📋', ten: 'Bảng tiếng', mau: 'var(--o-cham)' },
  { man: 'thanh-dieu', bieuTuong: '🎵', ten: 'Dấu thanh', mau: 'var(--o-tim)' },
  { man: 'tro-am', bieuTuong: '🎧', ten: 'Trò chơi âm', mau: 'var(--o-cam)' },
  { man: 'bang-chu', bieuTuong: '🔠', ten: 'Bảng chữ', mau: 'var(--o-hong)' },
  { man: 'doc-truyen', bieuTuong: '📚', ten: 'Đọc truyện', mau: 'var(--o-bac-ha)' },
]

export function keViec(opts: { dsBai: BaiHoc[]; baiDaXong: number; soCanOn: number; ngay: Date; sachMoi?: string }): Viec[] {
  const { dsBai, baiDaXong, soCanOn, ngay } = opts
  const ke: Viec[] = []
  const baiKe = dsBai.find((b) => b.bai === baiDaXong + 1)
  const moi = baiKe ? [...new Set([...baiKe.chuMoi, ...baiKe.amDauMoi, ...baiKe.vanMoi])].slice(0, 3).join(' ') : ''
  ke.push(baiKe
    ? { man: 'hanh-trinh', bieuTuong: '🗺️', ten: 'Hành trình', phu: `Bài ${baiKe.bai}${moi ? `: ${moi}` : ''}`, mau: 'var(--o-do)' }
    : { man: 'hanh-trinh', bieuTuong: '🗺️', ten: 'Hành trình', phu: 'Học lại bài con thích', mau: 'var(--o-do)' })
  if (soCanOn > 0) ke.push({ man: 'on-tap', bieuTuong: '🔁', ten: 'Ôn tập', phu: `${Math.min(soCanOn, TOI_DA_ON)} chữ`, mau: 'var(--o-vang)' })
  ke.push({ man: 'tap-viet', bieuTuong: '✏️', ten: 'Tập viết', mau: 'var(--o-hong)' })
  const ngayThu = Math.floor(new Date(ngay.getFullYear(), ngay.getMonth(), ngay.getDate()).getTime() / 86_400_000)
  // Có sách vừa sức chưa đọc thì mời bé đọc, thay cho việc vui của ngày.
  if (opts.sachMoi) ke.push({ man: 'sach-nho', bieuTuong: '📗', ten: 'Sách của con', phu: opts.sachMoi, mau: 'var(--o-la)' })
  else ke.push(VIEC_XOAY[ngayThu % VIEC_XOAY.length])
  return ke.slice(0, 4)
}
