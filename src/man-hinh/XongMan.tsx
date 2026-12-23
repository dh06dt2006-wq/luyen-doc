import { useEffect } from 'react'
import { doc } from '../am-thanh.ts'
import { BieuTuong } from './BieuTuong.tsx'

const LOI_SAO = ['Con được một sao', 'Con được hai sao', 'Con được ba sao']

/** Xong một màn: sao, kệ những thứ bé vừa làm được (chạm để nghe lại), sang màn sau hoặc chơi lại. */
export function XongMan(props: {
  id: number
  soMan: number
  sao: number
  sanPham: { hinh?: string; chu: string; loi: string }[]
  vao: (id: number) => void
  ve: () => void
}) {
  const { id, sao } = props
  const conMan = id < props.soMan
  useEffect(() => { doc(['Con giỏi lắm!', LOI_SAO[sao - 1], conMan ? 'Màn mới mở rồi' : '']) }, []) // eslint-disable-line react-hooks/exhaustive-deps
  const ke = props.sanPham.filter((x, i, ds) => ds.findIndex((y) => y.chu === x.chu) === i)
  const dai = ke.some((x) => x.chu.length > 12)
  return (
    <section className="hoan-thanh mg-xong">
      <p className="mg-sao to" role="img" aria-label={`${sao} trên 3 sao`}>{[1, 2, 3].map((i) => <i key={i} className={i <= sao ? 'co' : ''}>★</i>)}</p>
      <div className={`mg-ke ${dai ? 'dai' : ''}`}>
        {ke.map((t) => (
          <button key={t.chu} type="button" onClick={() => doc(t.loi)}>
            {t.hinh && <span aria-hidden>{t.hinh}</span>}<b className={t.hinh || dai ? '' : 'to'}>{t.chu}</b>
          </button>
        ))}
      </div>
      <div className="hang-nut">
        <button type="button" className="nut-chinh mg-phu" aria-label="Chơi lại màn này" onClick={() => props.vao(id)}><BieuTuong ten="choi-lai" /></button>
        {conMan
          ? <button type="button" className="nut-chinh" aria-label={`Sang màn ${id + 1}`} onClick={() => props.vao(id + 1)}>{id + 1} <BieuTuong ten="tiep" /></button>
          : <button type="button" className="nut-chinh" aria-label="Chọn màn" onClick={props.ve}><BieuTuong ten="xong" /></button>}
      </div>
    </section>
  )
}
