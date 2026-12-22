import { useEffect, useMemo, useState } from 'react'
import { doc, loiKhen, rung } from '../am-thanh.ts'
import type { DuLieuApp } from '../du-lieu.ts'
import { useDaHoc } from '../logic/dung-chung.ts'
import { theDenHan } from '../logic/leitner.ts'
import { ghiTraLoi, layTienDo } from '../logic/tien-do.ts'
import { taoBoThe, type TheLat } from '../logic/tro-choi.ts'
import { KhungMan, type Di } from './chung.tsx'
import { NutVeTroChoi } from './TroChoi.tsx'
import { BieuTuong } from './BieuTuong.tsx'

/** Lật thẻ: tìm cặp chữ – hình (hoặc hình – hình khi bé chưa đọc được từ đó). 3 cặp, thắng thì thêm 1, tối đa 6. */
export function LatThe(props: { dl: DuLieuApp; di: Di }) {
  const { tuCoHinh } = useDaHoc(props.dl)
  const [soCap, setSoCap] = useState(3)
  const [van, setVan] = useState(0)
  const bo = useMemo(() => {
    const denHan = theDenHan(layTienDo().the, Date.now(), 'tieng').map((k) => k.slice(6))
    return taoBoThe(tuCoHinh, soCap, Math.random, denHan)
  }, [tuCoHinh, soCap, van])
  const [mo, setMo] = useState<number[]>([])
  const [xong, setXong] = useState<Set<string>>(new Set())
  const [soLat, setSoLat] = useState(0)

  useEffect(() => { setMo([]); setXong(new Set()); setSoLat(0); doc('Con tìm hai thẻ giống nhau nhé') }, [bo])

  const lat = (t: TheLat) => {
    if (mo.length >= 2 || mo.includes(t.id) || xong.has(t.cap)) return
    rung()
    doc(t.cap)
    const moMoi = [...mo, t.id]
    setMo(moMoi)
    if (moMoi.length < 2) return
    setSoLat((n) => n + 1)
    const [a, b] = moMoi.map((id) => bo.find((x) => x.id === id)!)
    if (a.cap === b.cap) {
      const xongMoi = new Set(xong).add(a.cap)
      setTimeout(() => {
        setXong(xongMoi); setMo([])
        ghiTraLoi(`tieng:${a.cap}`, true)
        if (xongMoi.size === soCap) doc(loiKhen())
      }, 500)
    } else {
      setTimeout(() => setMo([]), 1100)
    }
  }

  const thang = xong.size === soCap && soCap > 0
  return (
    <KhungMan di={props.di} tieuDe="Lật thẻ" ben={<NutVeTroChoi di={props.di} />}>
      {thang ? (
        <section className="hoan-thanh">
          <p className="sao-lon">{soLat <= soCap + 2 ? '⭐⭐⭐' : soLat <= soCap * 2 ? '⭐⭐' : '⭐'}</p>
          <button type="button" className="nut-chinh" aria-label="Chơi tiếp" onClick={() => { setSoCap((n) => Math.min(6, n + 1)); setVan((v) => v + 1) }}><BieuTuong ten="tiep" /></button>
        </section>
      ) : (
        <section className={`luoi-the so-${bo.length}`}>
          {bo.map((t) => {
            const lo = mo.includes(t.id) || xong.has(t.cap)
            return (
              <button key={t.id} type="button" aria-label={lo ? t.cap : 'Thẻ úp'} onClick={() => lat(t)}
                className={`the-lat ${lo ? 'lo' : ''} ${xong.has(t.cap) ? 'dung' : ''}`}>
                <span className={t.kieu === 'chu' ? 'mat-chu' : 'mat-hinh'}>{lo ? t.noiDung : '❓'}</span>
              </button>
            )
          })}
        </section>
      )}
    </KhungMan>
  )
}
