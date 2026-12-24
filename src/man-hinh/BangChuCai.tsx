import { useEffect, useState } from 'react'
import { doc, rung } from '../am-thanh.ts'
import type { DuLieuApp } from '../du-lieu.ts'
import { viTriChu } from '../engine/vi-tri-chu.ts'
import { useCaiDat } from '../logic/cai-dat.ts'
import { ChoDocLai } from './ChoDocLai.tsx'
import { KhungMan, type Di } from './chung.tsx'
import { MiengNoi } from './MiengNoi.tsx'

interface MucChu { khoa: string; chu: string; hoa: string; tenAm: string; tenChu?: string; viDu: string; hinh: string }

/** Cách đọc chấp nhận khi bé đọc lại một chữ: tên âm (bờ), tên chữ (bê), chữ (b); "gờ kép" nhận cả "gờ". */
function dapAnChu(m: MucChu): string[] {
  return [...new Set([m.tenAm, m.tenAm.split(' ')[0], m.tenChu, m.chu].filter((x): x is string => !!x))]
}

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

  const { choBeDocLai } = useCaiDat()
  /** Chữ đang chờ bé đọc lại: các chữ khác bị khoá tới khi bé đọc đúng. */
  const [choDoc, setChoDoc] = useState<string>()
  const [lac, setLac] = useState<string>()

  const chuDon: MucChu[] = props.dl.chuCai.map((c) => ({ khoa: c.chu, chu: c.chu, hoa: c.hoa, tenAm: c.tenAm, tenChu: c.tenChu, viDu: c.viDu, hinh: c.hinh }))
  const chuGhep: MucChu[] = props.dl.amDau.filter((a) => a.loai === 'ghep').map((a) => ({
    khoa: `ghep-${a.am}`, chu: a.am, hoa: a.am[0].toUpperCase() + a.am.slice(1), tenAm: a.tenDoc, viDu: a.tuViDu, hinh: a.hinh,
  }))

  const tatCa = [...chuDon, ...chuGhep]
  const docMau = (m: MucChu) => doc([m.tenAm, m.viDu])

  // Tắt chế độ chờ trong khu người lớn thì bỏ khoá ngay.
  useEffect(() => { if (choBeDocLai === 0) setChoDoc(undefined) }, [choBeDocLai])

  const cham = (m: MucChu) => {
    if (choDoc && choDoc !== m.khoa) {
      // Đang chờ bé đọc lại chữ khác: lắc nhẹ, không đổi chữ.
      setLac(m.khoa); rung([10, 30, 10]); setTimeout(() => setLac(undefined), 400)
      return
    }
    setDangChon(m.khoa)
    rung()
    docMau(m)
    if (choBeDocLai !== 0) setChoDoc(m.khoa)
  }

  /** Bé đọc đúng: sang chữ kế tiếp, tự đọc mẫu và cuộn tới. */
  const sangChuKe = (m: MucChu) => {
    const ke = tatCa[tatCa.findIndex((x) => x.khoa === m.khoa) + 1]
    if (!ke) { setChoDoc(undefined); return }
    setDangChon(ke.khoa)
    setChoDoc(ke.khoa)
    docMau(ke)
    requestAnimationFrame(() => document.getElementById(`chu-${ke.khoa}`)?.scrollIntoView({ behavior: 'smooth', block: 'start' }))
  }

  const hang = (m: MucChu) => {
    const chon = dangChon === m.khoa
    const khoa = choDoc !== undefined && choDoc !== m.khoa
    return (
      <div key={m.khoa} id={`chu-${m.khoa}`} className="o-hang-chu">
        <button type="button" className={`hang-chu ${chon ? 'dang-chon' : ''} ${khoa ? 'bi-khoa' : ''} ${lac === m.khoa ? 'lac' : ''}`}
          aria-label={`${m.chu}, ${m.viDu}`} aria-expanded={chon} aria-disabled={khoa} onClick={() => cham(m)}>
          <span className="chu-to">{hoa ? m.hoa : m.chu}</span>
          {chon && m.viDu && (
            <span className="the-vi-du">
              <MiengNoi />
              <span className="vi-du-tu">
                <span className="hinh-vi-du" aria-hidden>{m.hinh}</span>
                <TuViDu tu={m.viDu} chu={m.chu} />
              </span>
            </span>
          )}
        </button>
        {choDoc === m.khoa && (
          <ChoDocLai key={m.khoa} chu={hoa ? m.hoa : m.chu} dapAn={dapAnChu(m)} docMau={() => docMau(m)} khiDung={() => sangChuKe(m)} />
        )}
      </div>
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
