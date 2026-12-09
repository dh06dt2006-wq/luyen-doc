import { useMemo, useState } from 'react'
import { KhungMan, type Di } from './chung.tsx'

/** Cổng phụ huynh: một phép nhân, bé 5 tuổi chưa làm được. */
export function CongPhuHuynh(props: { di: Di }) {
  const [a, b] = useMemo(() => [6 + Math.floor(Math.random() * 4), 6 + Math.floor(Math.random() * 4)], [])
  const [nhap, setNhap] = useState('')
  const [sai, setSai] = useState(false)

  const gui = () => {
    if (Number(nhap) === a * b) props.di('nguoi-lon')
    else { setSai(true); setNhap('') }
  }

  return (
    <KhungMan di={props.di} tieuDe="Dành cho người lớn">
      <form className="cong" onSubmit={(e) => { e.preventDefault(); gui() }}>
        <label htmlFor="cong-tra-loi">Bố mẹ trả lời để vào phần cài đặt: {a} × {b} = ?</label>
        <input id="cong-tra-loi" inputMode="numeric" pattern="[0-9]*" autoComplete="off" value={nhap}
          onChange={(e) => { setNhap(e.target.value.replace(/\D/g, '')); setSai(false) }} />
        <button type="submit" className="nut-chinh">Vào</button>
        {sai && <p className="bao" role="alert">Chưa đúng, thử lại nhé.</p>}
      </form>
    </KhungMan>
  )
}
