/**
 * Kệ việc của con (Montessori PR 7): trong lớp Montessori, bé tự chọn việc trên kệ
 * mà cô đã chuẩn bị sẵn, vừa sức. Ở đây trang chủ chỉ bày 3–4 "việc" app chọn theo
 * tiến độ của bé; bé tự chọn làm việc nào, làm bao lâu tuỳ bé (trong giờ học).
 * 11 ô đầy đủ vẫn còn sau nút "Xem tất cả".
 */
import type { ManHinh } from '../App.tsx'
import type { BaiHoc } from '../engine/noi-dung.ts'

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
  { man: 'ghep-van', bieuTuong: '🧩', ten: 'Ghép vần', mau: '#fdffb6' },
  { man: 'tro-choi', bieuTuong: '🎮', ten: 'Trò chơi', mau: '#a0c4ff' },
  { man: 'nghe-tim', bieuTuong: '👂', ten: 'Nghe và tìm', mau: '#caffbf' },
  { man: 'bang-tieng', bieuTuong: '📋', ten: 'Bảng tiếng', mau: '#bdb2ff' },
  { man: 'thanh-dieu', bieuTuong: '🎵', ten: 'Dấu thanh', mau: '#ffc6ff' },
  { man: 'tro-am', bieuTuong: '🎧', ten: 'Trò chơi âm', mau: '#ffd6a5' },
  { man: 'bang-chu', bieuTuong: '🔠', ten: 'Bảng chữ', mau: '#ffe5ec' },
  { man: 'doc-truyen', bieuTuong: '📚', ten: 'Đọc truyện', mau: '#b5ead7' },
]

export function keViec(opts: { dsBai: BaiHoc[]; baiDaXong: number; soCanOn: number; ngay: Date }): Viec[] {
  const { dsBai, baiDaXong, soCanOn, ngay } = opts
  const ke: Viec[] = []
  const baiKe = dsBai.find((b) => b.bai === baiDaXong + 1)
  const moi = baiKe ? [...new Set([...baiKe.chuMoi, ...baiKe.amDauMoi, ...baiKe.vanMoi])].slice(0, 3).join(' ') : ''
  ke.push(baiKe
    ? { man: 'bai-hoc', bieuTuong: '📖', ten: 'Bài mới', phu: `Bài ${baiKe.bai}${moi ? `: ${moi}` : ''}`, mau: '#ffadad' }
    : { man: 'bai-hoc', bieuTuong: '📖', ten: 'Bài học', phu: 'Học lại bài con thích', mau: '#ffadad' })
  if (soCanOn > 0) ke.push({ man: 'on-tap', bieuTuong: '🔁', ten: 'Ôn tập', phu: `${Math.min(soCanOn, 8)} chữ`, mau: '#ffe8a3' })
  ke.push({ man: 'tap-viet', bieuTuong: '✏️', ten: 'Tập viết', mau: '#ffd6e8' })
  const ngayThu = Math.floor(new Date(ngay.getFullYear(), ngay.getMonth(), ngay.getDate()).getTime() / 86_400_000)
  ke.push(VIEC_XOAY[ngayThu % VIEC_XOAY.length])
  return ke.slice(0, 4)
}
