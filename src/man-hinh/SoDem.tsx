import { useState } from 'react'
import { doc, dungDoc, rung } from '../am-thanh.ts'
import { docSo, NHOM_SO } from '../logic/doc-so.ts'
import { KhungMan, type Di } from './chung.tsx'

/**
 * Số đếm 1–100, chia 10 nhóm theo chục (1–10, 11–20, …, 91–100).
 * Chạm một số là nghe đọc ("hai mươi mốt"); nút loa đếm cả nhóm, tô sáng từng số.
 */
export function SoDem(props: { di: Di }) {
  const [iNhom, setINhom] = useState(0)
  const [dangChon, setDangChon] = useState<number>()
  const nhom = NHOM_SO[iNhom]

  const chamSo = (n: number) => {
    setDangChon(n)
    rung()
    doc(docSo(n))
  }

  const chonNhom = (i: number) => {
    dungDoc()
    setINhom(i)
    setDangChon(undefined)
  }

  const demCaNhom = () => {
    rung()
    doc(nhom.so.map(docSo), { khiDocNhip: (i) => setDangChon(nhom.so[i]) })
  }

  return (
    <KhungMan di={props.di} tieuDe="Số đếm"
      ben={<button type="button" className="nut-tron" aria-label={`Đếm từ ${nhom.so[0]} đến ${nhom.so[9]}`} onClick={demCaNhom}>🔊</button>}>
      <nav className="hang-nhom-so" aria-label="Chọn nhóm số">
        {NHOM_SO.map((n, i) => (
          <button key={n.ten} type="button" className={`chip ${i === iNhom ? 'dang-chon' : ''}`}
            aria-pressed={i === iNhom}
            onClick={(e) => { chonNhom(i); e.currentTarget.scrollIntoView({ inline: 'center', block: 'nearest', behavior: 'smooth' }) }}>
            {n.ten}
          </button>
        ))}
      </nav>
      <section className="luoi-so" aria-label={`Các số ${nhom.ten}`}>
        {nhom.so.map((n) => (
          <button key={n} type="button" className={`o-so ${dangChon === n ? 'dang-chon' : ''}`}
            aria-label={docSo(n)} onClick={() => chamSo(n)}>
            <span className="so">{n}</span>
            <span className="chu-so">{docSo(n)}</span>
          </button>
        ))}
      </section>
    </KhungMan>
  )
}
