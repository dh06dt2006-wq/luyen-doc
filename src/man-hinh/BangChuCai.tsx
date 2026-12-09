import { useState } from 'react'
import { doc, rung } from '../am-thanh.ts'
import type { DuLieuApp } from '../du-lieu.ts'
import { KhungMan, type Di } from './chung.tsx'

/** Module 1: bảng chữ cái tương tác. Chạm là nghe âm, chữ phóng to. */
export function BangChuCai(props: { dl: DuLieuApp; di: Di }) {
  const [hoa, setHoa] = useState(false)
  const [dangChon, setDangChon] = useState<string>()
  const chuGhep = props.dl.amDau.filter((a) => a.loai === 'ghep')

  const cham = (chu: string, tenAm: string, viDu?: string) => {
    setDangChon(chu)
    rung()
    doc(viDu ? [tenAm, viDu] : tenAm)
  }

  const chuViDu = (chu: string) => props.dl.amDau.find((a) => a.am === chu)?.tuViDu

  return (
    <KhungMan di={props.di} tieuDe="Chữ cái"
      ben={<button type="button" className="nut-tron" aria-label={hoa ? 'Chữ thường' : 'Chữ hoa'} onClick={() => setHoa(!hoa)}>{hoa ? 'a' : 'A'}</button>}>
      <section className="luoi-chu" aria-label="29 chữ cái">
        {props.dl.chuCai.map((c) => (
          <button key={c.chu} type="button" className={`o-chu ${dangChon === c.chu ? 'phong-to' : ''}`}
            onClick={() => cham(c.chu, c.tenAm, c.loai === 'phu_am' ? chuViDu(c.chu) : undefined)}>
            {hoa ? c.hoa : c.chu}
          </button>
        ))}
      </section>
      <section className="luoi-chu ghep" aria-label="Chữ ghép">
        {chuGhep.map((a) => (
          <button key={a.am} type="button" className={`o-chu ${dangChon === a.am ? 'phong-to' : ''}`}
            onClick={() => cham(a.am, a.tenDoc, a.tuViDu)}>
            {hoa ? a.am[0].toUpperCase() + a.am.slice(1) : a.am}
          </button>
        ))}
      </section>
    </KhungMan>
  )
}
