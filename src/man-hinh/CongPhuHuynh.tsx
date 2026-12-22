import { useMemo, useState } from 'react'
import { KhungMan, type Di } from './chung.tsx'

/** Câu hỏi phụ huynh: một phép nhân, bé 5 tuổi chưa làm được. */
export function HoiPhuHuynh(props: { loiHoi: string; khiDung: () => void }) {
  const [a, b] = useMemo(() => [6 + Math.floor(Math.random() * 4), 6 + Math.floor(Math.random() * 4)], [])
  const [nhap, setNhap] = useState('')
  const [sai, setSai] = useState(false)

  const gui = () => {
    if (Number(nhap) === a * b) props.khiDung()
    else { setSai(true); setNhap('') }
  }

  return (
    <form className="cong" onSubmit={(e) => { e.preventDefault(); gui() }}>
      <label htmlFor="cong-tra-loi">{props.loiHoi}:<br />{a} × {b} = ?</label>
      <input id="cong-tra-loi" inputMode="numeric" pattern="[0-9]*" autoComplete="off" value={nhap}
        onChange={(e) => { setNhap(e.target.value.replace(/\D/g, '')); setSai(false) }} />
      <button type="submit" className="nut-chinh">Vào</button>
      {sai && <p className="bao" role="alert">Chưa đúng, thử lại nhé.</p>}
    </form>
  )
}

/** Cổng phụ huynh trước khu người lớn. */
export function CongPhuHuynh(props: { di: Di }) {
  return (
    <KhungMan di={props.di} tieuDe="Dành cho người lớn" nguoiLon>
      <HoiPhuHuynh loiHoi="Ba mẹ trả lời để vào phần cài đặt" khiDung={() => props.di('nguoi-lon')} />
    </KhungMan>
  )
}
