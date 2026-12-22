import { useEffect, useMemo, useRef, useState, type PointerEvent as PE } from 'react'
import '../noi-diem.css'
import { doc, dungDoc, loiKhen, rung } from '../am-thanh.ts'
import { docSo } from '../logic/doc-so.ts'
import { chamTrung, duongHinh, ghiDaNoi, TRANH_NOI, tranhDaNoi, viTriSo, type Diem, type TranhNoi } from '../logic/noi-diem.ts'
import { useCaiDat } from '../logic/cai-dat.ts'
import { loiChuaMo, moTheoThuTu } from '../logic/lo-trinh.ts'
import { KhungMan, NutLoa, type Di } from './chung.tsx'
import { NutVeTroChoi } from './TroChoi.tsx'
import { BieuTuong } from './BieuTuong.tsx'

/** Bán kính chạm trúng chấm, tính bằng điểm ảnh trên màn hình (vừa ngón tay bé). */
const CHAM_PX = 30

const loiMoDau = (t: TranhNoi) => [`Con nối các số`, `từ một đến ${docSo(t.diem.length)}`]

/** Hình đã nối xong: tô màu và thêm nét trang trí. */
function HinhXong(props: { t: TranhNoi }) {
  const { t } = props
  return (
    <>
      <path d={duongHinh(t)} fill={t.mau} className="nd-hinh" />
      {t.them?.map((h, i) => <path key={i} d={h.d} fill={h.ma} className="nd-them" />)}
      {t.net?.map((d, i) => <path key={i} d={d} className="nd-net" />)}
    </>
  )
}

/** Nối điểm: nối chấm theo thứ tự số để hiện ra hình, tập đếm. */
export function NoiDiem(props: { di: Di }) {
  const [tranh, setTranh] = useState<TranhNoi>()
  const [daNoi, setDaNoi] = useState(tranhDaNoi)
  const { hocTheoLoTrinh } = useCaiDat()
  // Học theo lộ trình: tranh sau (nhiều chấm hơn) mở khi đã nối xong tranh trước.
  const mo = moTheoThuTu(TRANH_NOI, (t) => daNoi.includes(t.id), hocTheoLoTrinh)
  if (!tranh) {
    return (
      <KhungMan di={props.di} tieuDe="Nối điểm" ben={<NutVeTroChoi di={props.di} />}>
        <nav className="nd-luoi">
          {TRANH_NOI.map((t, i) => {
            const xong = daNoi.includes(t.id)
            const khoa = !mo[i]
            return (
              <button key={t.id} type="button" className={`nd-o ${xong ? 'xong' : ''} ${khoa ? 'chua-mo-lt' : ''}`}
                aria-label={xong ? `${t.ten}, từ 1 đến ${t.diem.length}` : `Từ 1 đến ${t.diem.length}${khoa ? ' (chưa mở)' : ''}`}
                onClick={() => { if (khoa) { doc(loiChuaMo()); return } doc(loiMoDau(t)); setTranh(t) }}>
                <svg viewBox="0 0 200 200" aria-hidden>
                  {xong ? <HinhXong t={t} /> : t.diem.map(([x, y], i) => <circle key={i} cx={x} cy={y} r={5} className="nd-cham-nho" />)}
                </svg>
                <span className="nd-so">1 → {t.diem.length}</span>
              </button>
            )
          })}
        </nav>
      </KhungMan>
    )
  }
  const sau = TRANH_NOI[(TRANH_NOI.indexOf(tranh) + 1) % TRANH_NOI.length]
  return (
    <BangNoi key={tranh.id} tranh={tranh} di={props.di}
      xong={() => { ghiDaNoi(tranh.id); setDaNoi(tranhDaNoi()) }}
      veDanhSach={() => { dungDoc(); setTranh(undefined) }}
      tiep={() => { doc(loiMoDau(sau)); setTranh(sau) }} />
  )
}

function BangNoi(props: { tranh: TranhNoi; di: Di; xong: () => void; veDanhSach: () => void; tiep: () => void }) {
  const { tranh } = props
  const n = tranh.diem.length
  const so = useMemo(() => viTriSo(tranh.diem), [tranh])
  /** Số chấm đã nối (chấm tiếp theo cần chạm là chấm thứ `da`, đếm từ 0). */
  const [da, setDa] = useState(0)
  const [ngon, setNgon] = useState<Diem>()
  const [sai, setSai] = useState(0)
  const [lac, setLac] = useState<number>()
  const svgRef = useRef<SVGSVGElement>(null)
  const keo = useRef(false)
  const xong = da >= n

  useEffect(() => {
    if (!xong) return
    rung([20, 60, 20])
    doc([docSo(n), loiKhen(), `Đó là ${tranh.ten}`])
    props.xong()
  }, [xong])

  const toaDo = (e: PE<SVGSVGElement>): { p: Diem; r: number } | undefined => {
    const svg = svgRef.current
    const m = svg?.getScreenCTM()
    if (!svg || !m) return undefined
    const pt = new DOMPoint(e.clientX, e.clientY).matrixTransform(m.inverse())
    // Trên màn nhỏ, bán kính không quá 12 đơn vị để không trúng nhầm chấm bên cạnh.
    return { p: [pt.x, pt.y], r: Math.min(CHAM_PX / m.a, 12) }
  }

  const noi = () => {
    rung()
    const moi = da + 1
    setDa(moi)
    setSai(0)
    // Chấm cuối: lời khen do effect đọc, ở đây chỉ đếm.
    doc(docSo(moi))
  }

  const xuong = (e: PE<SVGSVGElement>) => {
    if (xong) return
    const td = toaDo(e)
    if (!td) return
    e.currentTarget.setPointerCapture?.(e.pointerId)
    keo.current = true
    setNgon(td.p)
    const i = chamTrung(tranh.diem, td.p, td.r)
    if (i < 0) return
    if (i === da) { noi(); return }
    if (i < da) return
    setSai((s) => s + 1)
    setLac(i)
    setTimeout(() => setLac(undefined), 450)
    doc([`Đây là số ${docSo(i + 1)}`, `Con tìm số ${docSo(da + 1)}`])
  }

  const di = (e: PE<SVGSVGElement>) => {
    if (!keo.current || xong) return
    const td = toaDo(e)
    if (!td) return
    setNgon(td.p)
    // Kéo ngón qua đúng chấm tiếp theo cũng tính là nối (chấm sai khi kéo qua thì bỏ qua).
    if (chamTrung(tranh.diem, td.p, td.r) === da) noi()
  }

  const len = () => { keo.current = false; setNgon(undefined) }

  const daQua = tranh.diem.slice(0, da)
  const cuoi = daQua[daQua.length - 1]
  const ben = (
    <>
      <NutLoa noiDung={loiMoDau(tranh)} />
      <button type="button" className="nut-tron" aria-label="Hình khác" onClick={props.veDanhSach}>🖼️</button>
    </>
  )

  return (
    <KhungMan di={props.di} tieuDe={xong ? tranh.ten[0].toUpperCase() + tranh.ten.slice(1) : 'Nối điểm'} ben={ben} lop="man-noi-diem"
      huongDan={{ hinh: '✏️', loi: xong ? ['Con giỏi lắm'] : ['Con nối các chấm theo số', 'từ số một nhé'] }}>
      <div className="nd-khung">
        <svg ref={svgRef} viewBox="-6 -6 212 212" className="nd-bang" role="img"
          aria-label={xong ? tranh.ten : `Đã nối ${da} trên ${n} chấm`}
          onPointerDown={xuong} onPointerMove={di} onPointerUp={len} onPointerCancel={len}>
          {xong && <HinhXong t={tranh} />}
          {da > 1 && <polyline points={daQua.map((d) => d.join(',')).join(' ')} className="nd-day" />}
          {xong && <line x1={tranh.diem[n - 1][0]} y1={tranh.diem[n - 1][1]} x2={tranh.diem[0][0]} y2={tranh.diem[0][1]} className="nd-day" />}
          {!xong && cuoi && ngon && <line x1={cuoi[0]} y1={cuoi[1]} x2={ngon[0]} y2={ngon[1]} className="nd-day-tam" />}
          {!xong && tranh.diem.map(([x, y], i) => {
            const lop = ['nd-cham', i < da ? 'da' : '', i === da && (da === 0 || sai >= 2) ? 'goi-y' : '', lac === i ? 'lac' : ''].join(' ')
            return (
              <g key={i} className={lop}>
                <circle cx={x} cy={y} r={5.5} />
                <text x={so[i][0]} y={so[i][1]} dominantBaseline="central" textAnchor="middle">{i + 1}</text>
              </g>
            )
          })}
        </svg>
        {xong && (
          <div className="nd-xong">
            <button type="button" className="nut-chinh" aria-label="Nối lại" onClick={() => { dungDoc(); setDa(0) }}><BieuTuong ten="choi-lai" /></button>
            <button type="button" className="nut-chinh" aria-label="Hình tiếp theo" onClick={props.tiep}><BieuTuong ten="tiep" /></button>
          </div>
        )}
      </div>
    </KhungMan>
  )
}
