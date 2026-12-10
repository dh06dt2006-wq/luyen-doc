import { useState } from 'react'
import { doc, rung } from '../am-thanh.ts'
import type { DuLieuApp } from '../du-lieu.ts'
import { viTriChu } from '../engine/vi-tri-chu.ts'
import { KhungMan, type Di } from './chung.tsx'

interface MucChu { khoa: string; chu: string; hoa: string; tenAm: string; viDu: string; hinh: string }

/** Từ ví dụ, tô màu chữ đang học (vd "anh trai" tô chữ a đầu tiên). */
function TuViDu(props: { tu: string; chu: string }) {
  const kt = [...props.tu]
  const vt = viTriChu(props.tu, props.chu)
  if (!vt) return <span className="tu-vi-du">{props.tu}</span>
  return (
    <span className="tu-vi-du">
      {kt.slice(0, vt[0]).join('')}<b>{kt.slice(vt[0], vt[1]).join('')}</b>{kt.slice(vt[1]).join('')}
    </span>
  )
}

/**
 * Module 1: bảng chữ cái tương tác. Mỗi hàng một chữ thật to, cuộn xuống để xem tiếp.
 * Chạm một chữ: nghe tên âm rồi từ ví dụ, hàng mở ra hình và từ (vd a → 👦 anh trai).
 */
export function BangChuCai(props: { dl: DuLieuApp; di: Di }) {
  const [hoa, setHoa] = useState(false)
  const [dangChon, setDangChon] = useState<string>()

  const chuDon: MucChu[] = props.dl.chuCai.map((c) => ({ khoa: c.chu, chu: c.chu, hoa: c.hoa, tenAm: c.tenAm, viDu: c.viDu, hinh: c.hinh }))
  const chuGhep: MucChu[] = props.dl.amDau.filter((a) => a.loai === 'ghep').map((a) => ({
    khoa: `ghep-${a.am}`, chu: a.am, hoa: a.am[0].toUpperCase() + a.am.slice(1), tenAm: a.tenDoc, viDu: a.tuViDu, hinh: a.hinh,
  }))

  const cham = (m: MucChu) => {
    setDangChon(m.khoa)
    rung()
    doc([m.tenAm, m.viDu])
  }

  const hang = (m: MucChu) => {
    const chon = dangChon === m.khoa
    return (
      <button key={m.khoa} type="button" className={`hang-chu ${chon ? 'dang-chon' : ''}`}
        aria-label={`${m.chu}, ${m.viDu}`} aria-expanded={chon} onClick={() => cham(m)}>
        <span className="chu-to">{hoa ? m.hoa : m.chu}</span>
        {chon && m.viDu && (
          <span className="the-vi-du">
            <span className="hinh-vi-du" aria-hidden>{m.hinh}</span>
            <TuViDu tu={m.viDu} chu={m.chu} />
          </span>
        )}
      </button>
    )
  }

  return (
    <KhungMan di={props.di} tieuDe="Chữ cái"
      ben={<button type="button" className="nut-tron" aria-label={hoa ? 'Chữ thường' : 'Chữ hoa'} onClick={() => setHoa(!hoa)}>{hoa ? 'a' : 'A'}</button>}>
      <section className="cot-chu" aria-label="29 chữ cái">{chuDon.map(hang)}</section>
      <section className="cot-chu ghep" aria-label="Chữ ghép">{chuGhep.map(hang)}</section>
    </KhungMan>
  )
}
