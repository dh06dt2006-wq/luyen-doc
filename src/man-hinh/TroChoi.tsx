import { doc } from '../am-thanh.ts'
import type { ManHinh } from '../App.tsx'
import { KhungMan, type Di } from './chung.tsx'

const O: { man: ManHinh; bieuTuong: string; ten: string; mau: string }[] = [
  { man: 'nhin-hinh', bieuTuong: '📷', ten: 'Nhìn hình đoán chữ', mau: '#d0f4de' },
  { man: 'lat-the', bieuTuong: '🃏', ten: 'Lật thẻ', mau: '#ffd6a5' },
  { man: 'nho-chuoi', bieuTuong: '🔢', ten: 'Nhớ chuỗi', mau: '#caffbf' },
  { man: 'xep-cau', bieuTuong: '🧱', ten: 'Xếp câu', mau: '#9bf6ff' },
  { man: 'sao-bang', bieuTuong: '🌠', ten: 'Sao băng chữ', mau: '#ffc6ff' },
  { man: 'to-mau', bieuTuong: '🎨', ten: 'Tô màu', mau: '#fdffb6' },
  { man: 'hinh-hoc', bieuTuong: '🔺', ten: 'Hình học', mau: '#bdb2ff' },
  { man: 'noi-diem', bieuTuong: '✏️', ten: 'Nối điểm', mau: '#ffadad' },
  { man: 'bong-bong', bieuTuong: '🎈', ten: 'Bắn bong bóng', mau: '#a0e7e5' },
]

/** Module 4: chọn trò chơi (trí nhớ, tô màu…). */
export function TroChoi(props: { di: Di }) {
  return (
    <KhungMan di={props.di} tieuDe="Trò chơi">
      <nav className="luoi-o">
        {O.map((o) => (
          <button key={o.man} type="button" className="o-lon" style={{ background: o.mau }}
            onClick={() => { doc(o.ten); props.di(o.man) }}>
            <span className="bieu-tuong" aria-hidden>{o.bieuTuong}</span>
            <span className="ten-o">{o.ten}</span>
          </button>
        ))}
      </nav>
    </KhungMan>
  )
}

/** Nút quay về danh sách trò chơi (thay cho nút nhà ở góc phải). */
export function NutVeTroChoi(props: { di: Di }) {
  return <button type="button" className="nut-tron" aria-label="Trò chơi khác" onClick={() => props.di('tro-choi')}>🎮</button>
}
