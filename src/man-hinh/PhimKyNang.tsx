import '../phat-am.css'
import { useEffect, useRef, useState } from 'react'
import { doc, dungDoc, rung } from '../am-thanh.ts'
import type { BuocKyNang, KyNang } from '../logic/ky-nang.ts'
import { khoaCuaBuoc, useCacDoan, useDoan } from '../logic/nguoi-than.ts'
import { BieuTuong } from './BieuTuong.tsx'
import { HinhKyNang } from './HinhKyNang.tsx'

/** Mỗi bước hiện ít nhất chừng này để động tác chạy trọn một vòng rưỡi. */
const MOI_BUOC = 4800
/** Giọng máy có khi không báo đọc xong: quá lâu thì cứ sang bước sau. */
const CHO_DOC = 9000

/**
 * Phim mẫu của một kỹ năng: chạy lần lượt mọi bước, app đọc tên bước, hình cử động.
 * Bước nào ba mẹ đã quay thì chiếu video của nhà mình (tắt tiếng, để lời app đọc rõ).
 */
export function PhimKyNang(props: { kn: KyNang; xong: (daXem: boolean) => void }) {
  const { kn } = props
  const [i, setI] = useState(0)
  /** Tăng lên mỗi lần xem lại, để chạy lại cả khi đang ở bước đầu. */
  const [lan, setLan] = useState(0)
  const [dang, setDang] = useState(true)
  const [het, setHet] = useState(false)
  const co = useCacDoan()
  const b = kn.buoc[i]
  const khoa = khoaCuaBuoc(kn.id, b.id)
  const video = useDoan(co.has(khoa) ? khoa : undefined)
  const v = useRef<HTMLVideoElement>(null)

  useEffect(() => {
    if (!dang) return
    let song = true
    let cho = 0
    const ngu = (ms: number) => new Promise<void>((r) => { cho = window.setTimeout(r, ms) })
    const lau = ngu(MOI_BUOC)
    const noi = doc(i === 0 ? [kn.ten, b.ten] : b.ten).catch(() => {})
    void Promise.all([lau, Promise.race([noi, new Promise((r) => setTimeout(r, CHO_DOC))])]).then(() => {
      if (!song) return
      if (i < kn.buoc.length - 1) setI(i + 1)
      else { setDang(false); setHet(true) }
    })
    // Không dừng tiếng ở đây: khi sang chặng sau, câu mới đã bắt đầu đọc rồi.
    return () => { song = false; clearTimeout(cho) }
  }, [i, dang, lan, kn, b])

  useEffect(() => { if (dang) v.current?.play().catch(() => {}); else v.current?.pause() }, [dang, video])

  const cham = () => {
    rung()
    if (het) { setHet(false); setI(0); setLan(lan + 1); setDang(true) } else { if (dang) dungDoc(); setDang(!dang) }
  }
  return (
    <section className="kn-buoc">
      <button type="button" className="kn-xem kn-phim" aria-label={dang ? 'Dừng phim' : het ? 'Xem lại phim' : 'Xem tiếp phim'} onClick={cham}>
        <span className={`kn-khung${dang ? '' : ' kn-dung'}`}>
          {video
            ? <video key={video} ref={v} src={video} muted loop playsInline autoPlay />
            : <HinhKyNang key={`${lan}-${i}`} id={b.id} ten="" song />}
        </span>
        {!dang && <span className="pa-phat" aria-hidden><BieuTuong ten={het ? 'choi-lai' : 'tiep'} /></span>}
        <span className="kn-loi">{b.ten}</span>
      </button>
      <div className="kn-ben">
        <p className="kn-cham" role="img" aria-label={`Bước ${i + 1} trên ${kn.buoc.length}`}>{kn.buoc.map((x, j) => <span key={x.id} className={j <= i ? 'dang' : ''} />)}</p>
        <button type="button" className="nut-chinh" onClick={() => props.xong(het)}>{het ? 'Tập thôi' : 'Bỏ qua'} <BieuTuong ten="toi" /></button>
      </div>
    </section>
  )
}

/**
 * Hình lớn của một bước, chạm để nghe và xem lại. `dong`: hình tự cử động; không thì đứng yên
 * (lúc làm thật, cho bé bớt xao lãng) và chạm vào mới cử động hai vòng.
 */
export function HinhNghe(props: { kn: KyNang; buoc: BuocKyNang; dong?: boolean }) {
  const { buoc } = props
  const [cham, setCham] = useState(0)
  const co = useCacDoan()
  const khoa = khoaCuaBuoc(props.kn.id, buoc.id)
  const video = useDoan(co.has(khoa) ? khoa : undefined)
  const v = useRef<HTMLVideoElement>(null)
  useEffect(() => {
    if (!cham) return
    const id = setTimeout(() => setCham(0), 6400)
    return () => clearTimeout(id)
  }, [cham])
  useEffect(() => { setCham(0) }, [buoc])
  const song = props.dong || cham > 0
  const xemLai = () => {
    rung()
    doc(buoc.ten)
    setCham(cham + 1)
    if (v.current) { v.current.currentTime = 0; v.current.play().catch(() => {}) }
  }
  return (
    <button type="button" className="kn-xem kn-phim" aria-label={`${buoc.ten}. Nghe và xem lại`} onClick={xemLai}>
      <span className="kn-khung">
        {video
          ? <video key={video} ref={v} src={`${video}#t=0.1`} muted playsInline autoPlay={props.dong} preload="auto" />
          : <HinhKyNang key={`${buoc.id}-${cham}`} id={buoc.id} ten="" song={song} />}
      </span>
      <span className="kn-loi">{buoc.ten} <BieuTuong ten="loa" /></span>
    </button>
  )
}
