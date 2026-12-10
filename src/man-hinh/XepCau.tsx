import { useEffect, useMemo, useState } from 'react'
import { doc, loiKhen, rung } from '../am-thanh.ts'
import type { DuLieuApp } from '../du-lieu.ts'
import { useDaHoc } from '../logic/dung-chung.ts'
import { dungThuTu, taoXepCau, tron, type TheTieng } from '../logic/tro-choi.ts'
import { KhungMan, NutLoa, type Di } from './chung.tsx'
import { NutVeTroChoi } from './TroChoi.tsx'

/** Xếp câu: chạm các thẻ tiếng theo đúng thứ tự để thành câu (bố / bé / có / bể / cá). */
export function XepCau(props: { dl: DuLieuApp; di: Di }) {
  const { cauDaHoc } = useDaHoc(props.dl)
  const dsCau = useMemo(() => tron(cauDaHoc), [cauDaHoc])
  const [iCau, setICau] = useState(0)
  const cau = dsCau[iCau % Math.max(1, dsCau.length)]
  const the = useMemo(() => (cau ? taoXepCau(cau) : []), [cau])
  const [daXep, setDaXep] = useState<TheTieng[]>([])
  const [lac, setLac] = useState(false)

  useEffect(() => { setDaXep([]); if (cau) doc(['Con xếp thành câu', ...cau.split(' ')], { nghi: 200 }) }, [cau])

  if (!cau) {
    return <KhungMan di={props.di} tieuDe="Xếp câu" ben={<NutVeTroChoi di={props.di} />}><section className="hoan-thanh"><p className="sao-lon">📖</p></section></KhungMan>
  }

  const conLai = the.filter((t) => !daXep.some((x) => x.id === t.id))
  const xong = daXep.length === the.length
  const dung = xong && dungThuTu(cau, daXep)

  const chon = (t: TheTieng) => {
    rung(); doc(t.tieng)
    const moi = [...daXep, t]
    setDaXep(moi)
    if (moi.length === the.length) {
      if (dungThuTu(cau, moi)) setTimeout(() => doc([...cau.split(' '), loiKhen()], { nghi: 150 }), 300)
      else { setLac(true); setTimeout(() => { setLac(false); setDaXep([]); doc(['Mình thử lại nhé', ...cau.split(' ')]) }, 900) }
    }
  }

  return (
    <KhungMan di={props.di} tieuDe="Xếp câu" ben={<NutVeTroChoi di={props.di} />}>
      <div className="dong-hoi"><NutLoa noiDung={cau.split(' ')} /></div>
      <p className={`khay-cau ${lac ? 'lac' : ''} ${dung ? 'dung' : ''}`} aria-label="Câu đang xếp">
        {daXep.map((t, i) => (
          <button key={t.id} type="button" className="the-xep" onClick={() => !xong && setDaXep(daXep.slice(0, i))}>
            {i === 0 ? t.tieng[0].toUpperCase() + t.tieng.slice(1) : t.tieng}
          </button>
        ))}
        {dung && <span className="cham-cau">.</span>}
      </p>
      <section className="hang-the-xep">
        {conLai.map((t) => <button key={t.id} type="button" className="the-xep to" onClick={() => chon(t)}>{t.tieng}</button>)}
      </section>
      {dung && <button type="button" className="nut-chinh giua" aria-label="Câu khác" onClick={() => setICau((i) => i + 1)}>▶️</button>}
    </KhungMan>
  )
}
