import '../phat-am.css'
import { useEffect, useId, useRef, useState } from 'react'
import { hinhCat, type TheCat } from '../logic/hinh-cat.ts'
import { NGHI, type Dang } from '../logic/phat-am.ts'
import { anhMieng, VeMieng, type GocNhin } from '../lib/ve-mieng.ts'
import { useCaiDat } from '../logic/cai-dat.ts'

/** Thời gian đổi từ khẩu hình này sang khẩu hình kia. */
const DOI_MS = 150
const muot = (t: number) => t * t * (3 - 2 * t)
const TEN_THE: Record<string, string> = { front: 'Khuôn mặt nhìn thẳng', side: 'Hình cắt nhìn nghiêng thấy lưỡi và đường hơi' }

/**
 * Khuôn mặt theo khẩu hình `dang`; đổi `dang` thì môi, hàm, lưỡi chuyển động tới đó.
 * goc "front": nhìn thẳng. "side": nhìn nghiêng, cắt ngang thấy lưỡi, răng và luồng hơi.
 */
export function KhuonMat(props: { dang: Dang; goc: GocNhin; taiTruoc?: readonly Dang[] }) {
  const { dang, goc } = props
  const { giamHoatAnh } = useCaiDat()
  const canvas = useRef<HTMLCanvasElement>(null)
  const svg = useRef<SVGSVGElement>(null)
  const may = useRef<VeMieng>(undefined)
  const [sanSang, setSanSang] = useState(0)
  /** Canvas đã có hình; trước đó hiện ảnh tĩnh để khung không trống. */
  const [daVe, setDaVe] = useState(false)
  const [khongWebgl, setKhongWebgl] = useState(false)
  const tu = useRef<Dang>(dang)
  const id = useId()

  useEffect(() => {
    let song = true
    let v: VeMieng | undefined
    VeMieng.tao(canvas.current!, goc).then((x) => {
      if (!song) { x.huy(); return }
      v = may.current = x
      setSanSang((n) => n + 1)
    }, () => { if (song) setKhongWebgl(true) })
    return () => { song = false; v?.huy(); may.current = undefined }
  }, [goc])

  const canTai = (props.taiTruoc ?? []).map((d) => d.hinh).join(' ')
  useEffect(() => { for (const h of new Set([NGHI.hinh, ...canTai.split(' ').filter(Boolean)])) may.current?.tai(h).catch(() => {}) }, [sanSang, canTai])

  useEffect(() => {
    const dau = tu.current
    let khung = 0
    let bat: number | undefined
    let song = true
    let xong = false
    const doiMs = dang.giu ? Math.min(DOI_MS, dang.giu * 0.9) : DOI_MS
    const ve = (t: number) => {
      may.current?.ve(dau.hinh, dang.hinh, t).then(() => { if (song) setDaVe(true) }).catch(() => { if (song) setKhongWebgl(true) })
      if (svg.current) veCat(svg.current, dau, dang, t)
    }
    const chay = (luc: number) => {
      bat ??= luc
      const t = Math.min(1, (luc - bat) / doiMs)
      ve(muot(t))
      if (t < 1) khung = requestAnimationFrame(chay)
      else { xong = true; tu.current = dang }
    }
    const khongDoi = dau.hinh === dang.hinh && dau.luoi === dang.luoi && dau.hoi === dang.hoi
    const yenTinh = giamHoatAnh || matchMedia('(prefers-reduced-motion: reduce)').matches
    if (khongDoi || yenTinh) { ve(1); tu.current = dang }
    // Chờ có ảnh rồi mới chuyển, để không nhảy cóc khi mạng chậm.
    else Promise.all([may.current?.tai(dau.hinh), may.current?.tai(dang.hinh)]).catch(() => {}).then(() => { if (song) khung = requestAnimationFrame(chay) })
    return () => { song = false; cancelAnimationFrame(khung); if (!xong) tu.current = dang }
  }, [dang, goc, sanSang, giamHoatAnh])

  return (
    <div className={`khuon-mat ${goc}`} role="img" aria-label={TEN_THE[goc]}>
      <div className="km-trong">
        {(khongWebgl || !daVe) && <img src={anhMieng(goc, khongWebgl ? dang.hinh : NGHI.hinh)} alt="" />}
        {!khongWebgl && <canvas ref={canvas} width={720} height={720} />}
        {goc === 'side' && (
          <svg ref={svg} viewBox="0 0 100 100" aria-hidden>
            <defs>
              <filter id={`${id}m`} x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="2.2" /></filter>
              <mask id={`${id}k`}><rect x="14" y="26" width="110" height="60" rx="10" fill="#fff" filter={`url(#${id}m)`} /></mask>
              <linearGradient id={`${id}l`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#f0878c" /><stop offset="1" stopColor="#b84a55" /></linearGradient>
              <linearGradient id={`${id}t`} x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#d98d80" /><stop offset="1" stopColor="#f0b6a3" /></linearGradient>
            </defs>
            <g mask={`url(#${id}k)`}>
              <path data-p="thit" fill={`url(#${id}t)`} />
              <path data-p="mui" fill="#c67f7a" />
              <path data-p="khoang" fill="#5b1a20" />
              <path data-p="vom" className="km-vom" />
              <path data-p="mem" className="km-mem" />
              <path data-p="luoi" fill={`url(#${id}l)`} stroke="#8e333f" strokeWidth=".5" />
              <path data-p="rangTren" className="km-rang" />
              <path data-p="rangDuoi" className="km-rang" />
            </g>
            <path data-p="hoi" className={`km-hoi ${dang.hoi} ${goc}`} />
            {dang.rung && <g className="km-rung"><path d="M20 87q2 -2 0 -4M23 89q4 -4 0 -8M26 91q6 -6 0 -12" /></g>}
          </svg>
        )}
      </div>
    </div>
  )
}

function veCat(svg: SVGSVGElement, tu: TheCat, toi: TheCat, t: number) {
  const h = hinhCat(tu, toi, t)
  for (const p of svg.querySelectorAll<SVGPathElement>('[data-p]')) p.setAttribute('d', h[p.dataset.p as keyof typeof h])
}
