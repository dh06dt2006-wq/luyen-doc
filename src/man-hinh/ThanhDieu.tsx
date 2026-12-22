import { useState } from 'react'
import { doc, rung } from '../am-thanh.ts'
import type { DuLieuApp } from '../du-lieu.ts'
import { tenThanh } from '../engine/danh-van.ts'
import { datDauThanh, type ThanhId } from '../engine/thanh.ts'
import { KhungMan, type Di } from './chung.tsx'
import { BieuTuong } from './BieuTuong.tsx'

const TIENG_GOC = [
  { amDau: 'm', van: 'a' },
  { amDau: 'b', van: 'a' },
  { amDau: 'c', van: 'o' },
  { amDau: 'l', van: 'a' },
]

/** Module 1: một tiếng + 6 thanh. Chạm dấu để nghe tiếng thay đổi. */
export function ThanhDieu(props: { dl: DuLieuApp; di: Di }) {
  const [goc, setGoc] = useState(0)
  const [thanh, setThanh] = useState<ThanhId>('ngang')
  const g = TIENG_GOC[goc]
  const tieng = g.amDau + datDauThanh(g.van, thanh, props.dl.kieuDatDau)

  const chon = (t: ThanhId) => {
    setThanh(t)
    rung()
    const moi = g.amDau + datDauThanh(g.van, t, props.dl.kieuDatDau)
    doc(t === 'ngang' ? moi : [g.amDau + g.van, tenThanh(t), moi])
  }

  return (
    <KhungMan di={props.di} tieuDe="Dấu thanh"
      ben={<button type="button" className="nut-tron" aria-label="Đổi tiếng" onClick={() => { setGoc((goc + 1) % TIENG_GOC.length); setThanh('ngang') }}><BieuTuong ten="doi" /></button>}>
      <section className="the-tieng">
        <button type="button" className="tieng-lon" onClick={() => doc(tieng)}>{tieng}</button>
      </section>
      <section className="hang-thanh">
        {props.dl.thanh.map((t) => (
          <button key={t.id} type="button" className={`o-thanh ${thanh === t.id ? 'dang-chon' : ''}`}
            aria-label={t.ten} onClick={() => chon(t.id)}>
            {g.amDau + datDauThanh(g.van, t.id, props.dl.kieuDatDau)}
          </button>
        ))}
      </section>
    </KhungMan>
  )
}
