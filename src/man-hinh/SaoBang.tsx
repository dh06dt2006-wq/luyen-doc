import { useEffect, useMemo, useRef, useState } from 'react'
import { doc, loiKhen, rung } from '../am-thanh.ts'
import type { DuLieuApp } from '../du-lieu.ts'
import { useDaHoc } from '../logic/dung-chung.ts'
import { NHOM_DE_LAN } from '../logic/nghe-tim.ts'
import { ghiTraLoi } from '../logic/tien-do.ts'
import { chuBayTiep, thoiGianBay, tron } from '../logic/tro-choi.ts'
import { KhungMan, NutLoa, type Di } from './chung.tsx'
import { NutVeTroChoi } from './TroChoi.tsx'
import { BieuTuong } from './BieuTuong.tsx'

const SO_DICH = 10

interface ChuBay { id: number; chu: string; tren: number; ms: number }

/** Sao băng chữ: chữ bay ngang màn hình, chạm chữ có âm được đọc. Không đếm giờ; nhanh dần theo số lần đúng. */
export function SaoBang(props: { dl: DuLieuApp; di: Di }) {
  const { chuDaHoc } = useDaHoc(props.dl)
  const [dich, setDich] = useState(() => tron(chuDaHoc)[0])
  const [daTim, setDaTim] = useState(0)
  const [dungLienTiep, setDungLienTiep] = useState(0)
  const [bay, setBay] = useState<ChuBay[]>([])
  const [no, setNo] = useState<number>()
  const idTiep = useRef(0)

  const nhieu = useMemo(() => {
    const gan = new Set(NHOM_DE_LAN.filter((n) => n.includes(dich.chu)).flat())
    const ds = chuDaHoc.map((c) => c.chu).filter((c) => c !== dich.chu)
    return [...ds.filter((c) => gan.has(c)), ...ds].slice(0, 5)
  }, [dich, chuDaHoc])

  useEffect(() => { doc(['Con bắt chữ', dich.tenAm]) }, [dich])

  useEffect(() => {
    if (daTim >= SO_DICH) return
    const id = setInterval(() => {
      setBay((ds) => ds.length >= 5 ? ds : [...ds, {
        id: idTiep.current++, chu: chuBayTiep(dich.chu, nhieu), tren: 8 + Math.random() * 70, ms: thoiGianBay(dungLienTiep),
      }])
    }, 1300)
    return () => clearInterval(id)
  }, [dich, nhieu, dungLienTiep, daTim])

  const cham = (b: ChuBay) => {
    if (b.chu === dich.chu) {
      rung(); setNo(b.id)
      ghiTraLoi(`chu:${dich.chu}`, true)
      setDungLienTiep((n) => n + 1)
      const moi = daTim + 1
      setDaTim(moi)
      setTimeout(() => { setBay((ds) => ds.filter((x) => x.id !== b.id)); setNo(undefined) }, 250)
      if (moi % 3 === 0 && moi < SO_DICH) {
        doc(loiKhen())
        setTimeout(() => { setBay([]); setDich(tron(chuDaHoc.filter((c) => c.chu !== dich.chu))[0]) }, 800)
      } else doc(dich.tenAm)
    } else {
      setDungLienTiep(0)
      doc(['Chữ này là', props.dl.chuCai.find((c) => c.chu === b.chu)?.tenAm ?? b.chu])
    }
  }

  if (daTim >= SO_DICH) {
    return (
      <KhungMan di={props.di} tieuDe="Sao băng chữ" ben={<NutVeTroChoi di={props.di} />}>
        <section className="hoan-thanh">
          <p className="sao-lon">🌟🌟🌟</p>
          <button type="button" className="nut-chinh" aria-label="Chơi lại" onClick={() => { setDaTim(0); setDungLienTiep(0); setBay([]); setDich(tron(chuDaHoc)[0]) }}><BieuTuong ten="choi-lai" /></button>
        </section>
      </KhungMan>
    )
  }

  return (
    <KhungMan di={props.di} tieuDe="Sao băng chữ" ben={<NutVeTroChoi di={props.di} />}>
      <div className="dong-hoi">
        <span className="chu-dich" aria-label={`Chữ cần bắt: ${dich.chu}`}>{dich.chu}</span>
        <NutLoa noiDung={['Con bắt chữ', dich.tenAm]} />
        <span className="tien-do nho">{'⭐'.repeat(daTim)}</span>
      </div>
      <section className="bau-troi" aria-label="Bầu trời">
        {bay.map((b) => (
          <button key={b.id} type="button" className={`sao ${no === b.id ? 'no' : ''}`}
            style={{ top: `${b.tren}%`, ['--bay' as string]: `${b.ms}ms` }}
            onAnimationEnd={() => setBay((ds) => ds.filter((x) => x.id !== b.id))}
            onClick={() => cham(b)}>{b.chu}</button>
        ))}
      </section>
    </KhungMan>
  )
}
