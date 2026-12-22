import { useEffect, useRef, type ReactNode } from 'react'

/**
 * Hộp thoại nổi dùng chung: chạm ra ngoài hoặc bấm Esc để đóng, đưa con trỏ bàn phím/VoiceOver
 * vào trong hộp rồi trả lại chỗ cũ khi đóng.
 */
export function HopThoai(props: { nhan: string; dong: () => void; lop?: string; children: ReactNode }) {
  const hop = useRef<HTMLDivElement>(null)
  const dong = useRef(props.dong)
  dong.current = props.dong
  useEffect(() => {
    const truoc = document.activeElement as HTMLElement | null
    if (!hop.current?.contains(truoc)) hop.current?.focus({ preventScroll: true })
    const phim = (e: KeyboardEvent) => { if (e.key === 'Escape') dong.current() }
    addEventListener('keydown', phim)
    return () => { removeEventListener('keydown', phim); truoc?.focus?.({ preventScroll: true }) }
  }, [])
  return (
    <div className="modal-nen" onClick={props.dong}>
      <div ref={hop} tabIndex={-1} className={`modal-hop ${props.lop ?? ''}`} role="dialog" aria-modal="true" aria-label={props.nhan}
        onClick={(e) => e.stopPropagation()}>
        {props.children}
      </div>
    </div>
  )
}
