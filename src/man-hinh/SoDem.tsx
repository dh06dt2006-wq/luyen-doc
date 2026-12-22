import { useState, type ReactNode } from 'react'
import '../so-dem.css'
import { doc, dungDoc, rung } from '../am-thanh.ts'
import { docSo, NHOM_SO } from '../logic/doc-so.ts'
import { KhungMan, type Di } from './chung.tsx'
import { DemHinh } from './DemHinh.tsx'
import { CongTru } from './CongTru.tsx'
import { BieuTuong } from './BieuTuong.tsx'

export type CheDoSo = 'bang' | 'dem' | 'tinh'

const CHE_DO: { id: CheDoSo; hinh: string; chu: string; ten: string }[] = [
  { id: 'bang', hinh: '🔢', chu: '1–100', ten: 'Bảng số' },
  { id: 'dem', hinh: '🌸', chu: 'Đếm', ten: 'Đếm hình' },
  { id: 'tinh', hinh: '➕', chu: 'Cộng trừ', ten: 'Cộng trừ' },
]

/** Hàng chọn phần trong Số đếm: Bảng số, Đếm hình, Cộng trừ. */
export function ChonCheDoSo(props: { dang: CheDoSo; doi: (m: CheDoSo) => void }) {
  return (
    <nav className="so-che-do" aria-label="Chọn phần">
      {CHE_DO.map((m) => (
        <button key={m.id} type="button" className={`so-che-do-nut ${m.id === props.dang ? 'dang-chon' : ''}`}
          aria-pressed={m.id === props.dang} aria-label={m.ten}
          onClick={() => { rung(); doc(m.ten); if (m.id !== props.dang) props.doi(m.id) }}>
          <span aria-hidden>{m.hinh}</span> {m.chu}
        </button>
      ))}
    </nav>
  )
}

/**
 * Số đếm, ba phần:
 * - Bảng số 1–100: chạm một số là nghe đọc, loa đếm cả nhóm.
 * - Đếm hình: số nào có bấy nhiêu đồ vật, bé chạm đếm từ 1 rồi chọn số.
 * - Cộng trừ: phép tính bằng hình, từng bước có → thêm/bớt → đếm → kết quả.
 */
export function SoDem(props: { di: Di }) {
  const [cheDo, setCheDo] = useState<CheDoSo>('bang')
  const doi = (m: CheDoSo) => { setCheDo(m) }
  const nav = <ChonCheDoSo dang={cheDo} doi={doi} />
  if (cheDo === 'dem') return <DemHinh di={props.di} nav={nav} />
  if (cheDo === 'tinh') return <CongTru di={props.di} nav={nav} />
  return <BangSo di={props.di} nav={nav} />
}

/** Số đếm 1–100, chia 10 nhóm theo chục (1–10, 11–20, …, 91–100). */
function BangSo(props: { di: Di; nav: ReactNode }) {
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
      ben={<button type="button" className="nut-tron" aria-label={`Đếm từ ${nhom.so[0]} đến ${nhom.so[9]}`} onClick={demCaNhom}><BieuTuong ten="loa" /></button>}>
      {props.nav}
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
