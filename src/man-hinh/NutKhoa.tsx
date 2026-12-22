import { useEffect, useRef, useState } from 'react'
import type { ManHinh } from '../App.tsx'
import { datKhoa } from '../logic/khoa-man.ts'
import { HoiPhuHuynh } from './CongPhuHuynh.tsx'
import { BieuTuong } from './BieuTuong.tsx'
import { HopThoai } from './HopThoai.tsx'

/** Giữ bao lâu thì khoá (bé bấm lướt không khoá nhầm). */
export const GIU_MS = 2000

type DocCu = Document & { webkitFullscreenElement?: Element; webkitFullscreenEnabled?: boolean; webkitExitFullscreen?: () => void }
type PhanTuCu = HTMLElement & { webkitRequestFullscreen?: () => void }

/** Đang chạy như app đã thêm vào màn hình chính (không có thanh địa chỉ để bé bấm ra ngoài). */
export function laAppDaCai(): boolean {
  return matchMedia?.('(display-mode: standalone)').matches || (navigator as Navigator & { standalone?: boolean }).standalone === true
}

/** Vào toàn màn hình (Android, máy tính, iPad Safari). iPhone Safari không hỗ trợ: bỏ qua. */
export function vaoToanManHinh(): void {
  const d = document as DocCu
  const el = document.documentElement as PhanTuCu
  if (laAppDaCai() || d.fullscreenElement || d.webkitFullscreenElement) return
  try {
    if (d.fullscreenEnabled && el.requestFullscreen) el.requestFullscreen({ navigationUI: 'hide' }).catch(() => {})
    else if (d.webkitFullscreenEnabled && el.webkitRequestFullscreen) el.webkitRequestFullscreen()
  } catch { /* không hỗ trợ */ }
}

function thoatToanManHinh(): void {
  const d = document as DocCu
  try {
    if (d.fullscreenElement && d.exitFullscreen) d.exitFullscreen().catch(() => {})
    else if (d.webkitFullscreenElement && d.webkitExitFullscreen) d.webkitExitFullscreen()
  } catch { /* bỏ qua */ }
}

/**
 * Nút khoá ở góc màn hình.
 * - Chưa khoá (🔓): ba mẹ GIỮ 2 giây để khoá bé trong chức năng đang mở.
 * - Đang khoá (🔒): chạm để hiện câu hỏi phụ huynh; trả lời đúng thì mở khoá.
 */
export function NutKhoa(props: { man: ManHinh; khoa: ManHinh | undefined }) {
  const [dangGiu, setDangGiu] = useState(false)
  const [nhac, setNhac] = useState(false)
  const [hoi, setHoi] = useState(false)
  const hen = useRef<ReturnType<typeof setTimeout>>(undefined)
  const henNhac = useRef<ReturnType<typeof setTimeout>>(undefined)

  useEffect(() => () => { clearTimeout(hen.current); clearTimeout(henNhac.current) }, [])

  const batDauGiu = () => {
    setDangGiu(true)
    hen.current = setTimeout(() => {
      setDangGiu(false)
      datKhoa(props.man)
      vaoToanManHinh()
      // Thêm một mục lịch sử để nút Back đầu tiên không đóng app.
      history.pushState(history.state, '', location.href)
    }, GIU_MS)
  }
  const buongTay = () => {
    if (!dangGiu) return
    clearTimeout(hen.current)
    setDangGiu(false)
    setNhac(true)
    clearTimeout(henNhac.current)
    henNhac.current = setTimeout(() => setNhac(false), 2500)
  }

  if (props.khoa) {
    return (
      <>
        <button key="dang-khoa" type="button" className="nut-khoa dang-khoa" aria-label="Mở khoá (dành cho người lớn)" onClick={() => setHoi(true)}><BieuTuong ten="khoa" /></button>
        {hoi && (
          <HopThoai nhan="Mở khoá" dong={() => setHoi(false)}>
            <HoiPhuHuynh loiHoi="Ba mẹ trả lời để mở khoá" khiDung={() => { setHoi(false); datKhoa(undefined); thoatToanManHinh() }} />
            <button type="button" className="nut-phu" onClick={() => setHoi(false)}>Đóng</button>
          </HopThoai>
        )}
      </>
    )
  }

  return (
    <>
      <button key="chua-khoa" type="button" className={`nut-khoa ${dangGiu ? 'dang-giu' : ''}`} aria-label="Khoá màn hình học: người lớn giữ 2 giây"
        style={{ ['--giu' as string]: `${GIU_MS}ms` }}
        onPointerDown={batDauGiu} onPointerUp={buongTay} onPointerLeave={buongTay} onPointerCancel={buongTay}
        onContextMenu={(e) => e.preventDefault()}>
        <BieuTuong ten="mo-khoa" />
      </button>
      {nhac && <p className="nhac-khoa" role="status">Ba mẹ giữ nút 2 giây để khoá bé ở màn này</p>}
    </>
  )
}
