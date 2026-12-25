import { useEffect, useRef, useState } from 'react'
import { doc } from '../am-thanh.ts'
import { useCaiDat } from '../logic/cai-dat.ts'
import type { SachNho } from '../logic/sach-nho.ts'
import { gomCum, tachCau } from '../logic/truyen.ts'
import { CanhTruyen } from './CanhTruyen.tsx'

/** Câu bé tự đọc, chữ to: chạm chữ nào nghe chữ đó. */
export function CauDoc(props: { cau: string[] }) {
  const cd = useCaiDat()
  const [sang, setSang] = useState<number>()
  const lan = useRef(0)
  useEffect(() => () => { lan.current++ }, [])
  const docChu = (i: number, chu: string) => {
    const cuaToi = ++lan.current
    setSang(i)
    doc(chu.toLowerCase(), { tocDo: Math.min(cd.tocDoDoc, 0.65) }).then(() => { if (cuaToi === lan.current) setSang(undefined) })
  }
  return (
    <p className="sn-cau">
      {props.cau.flatMap((c) => gomCum(tachCau(c))).map(({ truoc, m, sau }, i) => {
        const chu = m.loai === 'chu' ? m.chu : m.tu
        return (
          <span key={i} className="dt-cum">
            {truoc && <span className="dt-dau-cau">{truoc}</span>}
            <button type="button" className={`dt-tu ${sang === i ? 'sang' : ''}`} onClick={() => docChu(i, chu)}>{chu}</button>
            {sau && <span className="dt-dau-cau">{sau}</span>}
          </span>
        )
      })}
    </p>
  )
}

/**
 * Một trang sách nhỏ: tranh trên, câu chữ to dưới.
 * `khoa`: đang thu hoặc đang nghe giọng bé, chạm vào không phát tiếng khác. Đặt `key` theo số trang.
 */
export function TrangSach(props: { sach: SachNho; so: number; khoa?: boolean }) {
  const { sach, khoa } = props
  const trang = sach.trang[props.so]
  return (
    <section className={`dt-trang sn-trang ${khoa ? 'khoa' : ''}`} inert={khoa}>
      <CanhTruyen truyen={sach} trang={trang} khiCham={() => {}} />
      <CauDoc cau={trang.cau} />
    </section>
  )
}
