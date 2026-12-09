import { useEffect } from 'react'
import { doc } from '../am-thanh.ts'
import type { Di } from './chung.tsx'

/** Hết giờ học: màn hình nghỉ. Chỉ người lớn (qua cổng) mới cho học thêm. */
export function Nghi(props: { di: Di; nghiDen: number }) {
  useEffect(() => { doc(['Con giỏi lắm!', 'Mình nghỉ mắt một chút nhé.', 'Lát nữa học tiếp nha.']) }, [])
  const gio = new Date(props.nghiDen).toLocaleTimeString('vi', { hour: '2-digit', minute: '2-digit' })
  return (
    <main className="man nghi">
      <p className="bieu-tuong-nghi" aria-hidden>🌙😴</p>
      <p className="loi-nghi">Con giỏi lắm! Nghỉ mắt nhé.</p>
      <p className="ghi-chu-nho">Học tiếp lúc {gio}.</p>
      <button type="button" className="nut-tron nho" aria-label="Dành cho người lớn" onClick={() => props.di('cong')}>⚙️</button>
    </main>
  )
}
