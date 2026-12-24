import { useEffect, useState } from 'react'
import { theoDoiNoi } from '../am-thanh.ts'
import { useCaiDat } from '../logic/cai-dat.ts'
import { KHAU_HINH, lichDang, NGHI, type Dang } from '../logic/phat-am.ts'
import { KhuonMat } from './KhuonMat.tsx'

const MOI_HINH: Dang[] = KHAU_HINH.map((hinh) => ({ ...NGHI, hinh }))

/**
 * Khuôn mặt nói theo mọi thứ app đang đọc, đặt cạnh chữ trong các phần đọc để bé nhìn miệng.
 * Tự ẩn khi ba mẹ tắt "Khuôn mặt đọc theo".
 */
export function MiengNoi(props: { lop?: string }) {
  const { matNoiTheo } = useCaiDat()
  return matNoiTheo ? <MatDangNoi lop={props.lop} /> : null
}

function MatDangNoi(props: { lop?: string }) {
  const { giamHoatAnh } = useCaiDat()
  const [dang, setDang] = useState<Dang>(NGHI)
  useEffect(() => {
    let hen: ReturnType<typeof setTimeout>[] = []
    const thoi = () => { hen.forEach(clearTimeout); hen = [] }
    const huy = theoDoiNoi((n) => {
      thoi()
      if (!n) { setDang(NGHI); return }
      // Yên tĩnh: mỗi tiếng chỉ một khẩu hình, mặt không đổi liên tục.
      const lich = lichDang(n.cau, n.ms, giamHoatAnh ? 260 : undefined)
      const daQua = performance.now() - n.luc
      const dangO = lich.findLastIndex((x) => x.luc <= daQua)
      if (dangO >= 0) setDang(lich[dangO].dang)
      hen = lich.slice(dangO + 1).map((x) => setTimeout(() => setDang(x.dang), x.luc - daQua))
    })
    return () => { huy(); thoi() }
  }, [giamHoatAnh])
  return <div className={`mieng-noi ${props.lop ?? ''}`}><KhuonMat dang={dang} goc="front" taiTruoc={MOI_HINH} /></div>
}
