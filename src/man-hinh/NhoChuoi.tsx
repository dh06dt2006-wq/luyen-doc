import { useCallback, useEffect, useMemo, useState } from 'react'
import { doc, loiKhen, rung } from '../am-thanh.ts'
import type { DuLieuApp } from '../du-lieu.ts'
import { useDaHoc } from '../logic/dung-chung.ts'
import { doDaiTiepTheo, kiemTraChuoi, taoChuoi, taoNutChuoi } from '../logic/tro-choi.ts'
import { KhungMan, NutLoa, type Di } from './chung.tsx'
import { NutVeTroChoi } from './TroChoi.tsx'
import { BieuTuong } from './BieuTuong.tsx'

const SO_LUOT = 8

/** Nhớ chuỗi: nghe 2–5 âm, chạm lại đúng thứ tự (rèn trí nhớ làm việc). */
export function NhoChuoi(props: { dl: DuLieuApp; di: Di }) {
  const { chuDaHoc } = useDaHoc(props.dl)
  const kho = useMemo(() => chuDaHoc.map((c) => c.chu), [chuDaHoc])
  const tenAm = useCallback((chu: string) => chuDaHoc.find((c) => c.chu === chu)?.tenAm ?? chu, [chuDaHoc])

  const [doDai, setDoDai] = useState(2)
  const [dungLienTiep, setDungLienTiep] = useState(0)
  const [luot, setLuot] = useState(0)
  const [sao, setSao] = useState(0)
  const [chuoi, setChuoi] = useState(() => taoChuoi(kho, 2))
  const [daBam, setDaBam] = useState<string[]>([])
  const [dangNghe, setDangNghe] = useState(true)
  const [lac, setLac] = useState<string>()
  const nut = useMemo(() => taoNutChuoi(chuoi, kho, chuoi.length <= 3 ? 4 : 6), [chuoi, kho])

  const docChuoi = useCallback(() => {
    setDangNghe(true)
    doc(chuoi.map(tenAm), { nghi: 400 }).then(() => setDangNghe(false))
  }, [chuoi, tenAm])
  useEffect(() => { setDaBam([]); docChuoi() }, [docChuoi])

  const sangLuot = (dung: boolean) => {
    const dlt = dung ? dungLienTiep + 1 : 0
    const moi = doDaiTiepTheo(doDai, dlt, dung)
    setDungLienTiep(dlt); setDoDai(moi); setLuot((n) => n + 1)
    if (dung) setSao((n) => n + 1)
    setTimeout(() => setChuoi(taoChuoi(kho, moi)), 900)
  }

  const bam = (chu: string) => {
    if (dangNghe) return
    rung()
    const moi = [...daBam, chu]
    const kq = kiemTraChuoi(chuoi, moi)
    if (kq === 'sai') {
      setLac(chu); setTimeout(() => setLac(undefined), 500)
      doc(['Mình nghe lại nhé']).then(() => sangLuot(false))
      setDaBam([])
      return
    }
    setDaBam(moi)
    doc(tenAm(chu))
    if (kq === 'xong') setTimeout(() => { doc(loiKhen()); sangLuot(true) }, 400)
  }

  if (luot >= SO_LUOT) {
    return (
      <KhungMan di={props.di} tieuDe="Nhớ chuỗi" ben={<NutVeTroChoi di={props.di} />}>
        <section className="hoan-thanh">
          <p className="sao-lon">{'⭐'.repeat(sao) || '💪'}</p>
          <button type="button" className="nut-chinh" aria-label="Chơi lại" onClick={() => { setLuot(0); setSao(0); setChuoi(taoChuoi(kho, doDai)) }}><BieuTuong ten="choi-lai" /></button>
        </section>
      </KhungMan>
    )
  }

  return (
    <KhungMan di={props.di} tieuDe="Nhớ chuỗi" ben={<NutVeTroChoi di={props.di} />}>
      <p className="tien-do">{'⭐'.repeat(sao)}<span className="mo">{'☆'.repeat(Math.max(0, SO_LUOT - luot))}</span></p>
      <div className="dong-hoi"><NutLoa noiDung={chuoi.map(tenAm)} /></div>
      <div className="o-chuoi" aria-label="Các ô đã chạm">
        {chuoi.map((_, i) => <span key={i} className={`o-trong-chuoi ${daBam[i] ? 'da' : ''}`}>{daBam[i] ?? ''}</span>)}
      </div>
      <section className={`luoi-lua-chon so-${nut.length}`}>
        {nut.map((c) => (
          <button key={c} type="button" disabled={dangNghe} onClick={() => bam(c)}
            className={`o-chu to ${lac === c ? 'lac' : ''} ${dangNghe ? 'mo' : ''}`}>{c}</button>
        ))}
      </section>
    </KhungMan>
  )
}
