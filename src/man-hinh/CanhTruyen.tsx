import { useRef, useState } from 'react'
import { doc } from '../am-thanh.ts'
import { layCaiDat } from '../logic/cai-dat.ts'
import { hinhTrongCanh, type TrangTruyen, type Truyen } from '../logic/truyen.ts'

/**
 * Tranh lớn đầu trang truyện: chạm vào từng hình để nghe rõ đó là ai, là cái gì,
 * và hiện tên dưới hình. Đặt `key` theo số trang để sang trang thì ẩn tên lại.
 */
export function CanhTruyen(props: { truyen: Pick<Truyen, 'trang' | 'tenCanh'>; trang: TrangTruyen; lop?: string; khiCham?: () => void }) {
  const [sang, setSang] = useState<number>()
  const [daCham, setDaCham] = useState<Set<number>>(new Set())
  const lan = useRef(0)

  const cham = (i: number, ten: string) => {
    const cuaToi = ++lan.current
    props.khiCham?.()
    setDaCham((s) => new Set(s).add(i))
    setSang(i)
    // Chạm hình khác khi hình trước chưa đọc xong: lần đọc cũ không được tắt sáng của hình mới.
    doc(ten, { tocDo: Math.min(layCaiDat().tocDoDoc, 0.65) }).then(() => { if (cuaToi === lan.current) setSang(undefined) })
  }

  return (
    <div className={`dt-canh ${props.lop ?? ''}`}>
      {hinhTrongCanh(props.truyen, props.trang).map(({ hinh, ten }, i) => (
        <button key={i} type="button" className={`dt-canh-hinh ${sang === i ? 'sang' : ''}`} aria-label={ten} onClick={() => cham(i, ten)}>
          <span aria-hidden>{hinh}</span>
          <span className={`dt-canh-ten ${daCham.has(i) ? 'hien' : ''}`} aria-hidden>{ten}</span>
        </button>
      ))}
    </div>
  )
}
