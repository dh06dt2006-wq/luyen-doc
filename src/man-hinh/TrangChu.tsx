import { doc } from '../am-thanh.ts'
import type { ManHinh } from '../App.tsx'
import type { Di } from './chung.tsx'

const O: { man: ManHinh; bieuTuong: string; ten: string; mau: string }[] = [
  { man: 'bai-hoc', bieuTuong: '📖', ten: 'Bài học', mau: '#ffadad' },
  { man: 'chu-cai', bieuTuong: '🔤', ten: 'Chữ cái', mau: '#ffd6a5' },
  { man: 'nghe-tim', bieuTuong: '👂', ten: 'Nghe và tìm', mau: '#caffbf' },
  { man: 'phan-biet', bieuTuong: '🔍', ten: 'Phân biệt chữ', mau: '#9bf6ff' },
  { man: 'thanh-dieu', bieuTuong: '🎵', ten: 'Dấu thanh', mau: '#ffc6ff' },
  { man: 'ghep-van', bieuTuong: '🧩', ten: 'Ghép vần', mau: '#fdffb6' },
  { man: 'bang-tieng', bieuTuong: '📋', ten: 'Bảng tiếng', mau: '#bdb2ff' },
  { man: 'tro-choi', bieuTuong: '🎮', ten: 'Trò chơi', mau: '#a0c4ff' },
]

export function TrangChu(props: { di: Di }) {
  return (
    <main className="man trang-chu">
      <header className="thanh-tren">
        <div />
        <h1 className="tieu-de lon">Luyện Đọc</h1>
        <button type="button" className="nut-tron nho" aria-label="Dành cho người lớn" onClick={() => props.di('cong')}>⚙️</button>
      </header>
      <nav className="luoi-o">
        {O.map((o) => (
          <button key={o.man} type="button" className="o-lon" style={{ background: o.mau }}
            onClick={() => { doc(o.ten); props.di(o.man) }}>
            <span className="bieu-tuong" aria-hidden>{o.bieuTuong}</span>
            <span className="ten-o">{o.ten}</span>
          </button>
        ))}
      </nav>
    </main>
  )
}
