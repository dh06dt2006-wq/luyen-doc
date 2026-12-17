import { useEffect, useMemo, useRef, useState, type PointerEvent as PE } from 'react'
import { doc, loiKhen, rung } from '../am-thanh.ts'
import { chamNet, doiCho, LOI_NHAC, tinhDoDoi, tinhSao, type DoKho } from '../engine/cham-net.ts'
import { doDai, docPath, huongDau, khoangCach, layDeu, raiDoc, type Diem } from '../engine/net-viet.ts'
import { khungOLi, type BaiViet } from '../tap-viet/mau.ts'

/** 1 xem mẫu · 2 tô theo chấm · 3 tô mờ · 4 viết theo mẫu. */
export type MucViet = 1 | 2 | 3 | 4

type Khung = ReturnType<typeof khungOLi>

/** SVG hướng y xuống, toạ độ li hướng y lên: lật dấu y khi vẽ. */
function pathLat(d: string): string {
  const { dau, doan } = docPath(d)
  const p = (q: Diem) => `${q.x} ${-q.y}`
  return `M${p(dau)} ` + doan.map((s) => `${s.kieu}${s.p.map(p).join(' ')}`).join(' ')
}

const diemThanhD = (ds: Diem[]) => ds.map((q, i) => `${i ? 'L' : 'M'}${q.x.toFixed(3)} ${(-q.y).toFixed(3)}`).join(' ')

/** Ô li như vở lớp 1: kẻ ngang mỗi li, đậm ở dòng chân chữ, kẻ dọc mỗi ô 2 li. */
export function OLi(props: { khung: Khung }) {
  const { x0, x1, y0, y1 } = props.khung
  const ngang: number[] = []
  for (let y = y0; y <= y1; y++) ngang.push(y)
  const doc_: number[] = []
  for (let x = x0; x <= x1; x += 2) doc_.push(x)
  return (
    <g className="o-li" aria-hidden>
      <rect x={x0} y={-y1} width={x1 - x0} height={y1 - y0} className="nen-giay" />
      {ngang.map((y) => (
        <line key={`n${y}`} x1={x0} x2={x1} y1={-y} y2={-y}
          className={y === 0 ? 'ke-chan' : y % 2 === 0 ? 'ke-o' : 'ke-li'} />
      ))}
      {doc_.map((x) => <line key={`d${x}`} x1={x} x2={x} y1={-y1} y2={-y0} className="ke-o" />)}
    </g>
  )
}

/** Chấm bắt đầu, mũi tên chiều viết, số thứ tự nét. */
function DauNet(props: { diem: Diem[]; so: number; muiTen: boolean; diemCuoi: boolean; mo?: boolean; muiDoc?: boolean }) {
  const a = props.diem[0]
  // Nét chấm (chấm chữ i, dấu nặng): chỉ có chấm, không mũi tên.
  const laCham = doDai(props.diem) < 0.3
  const h = huongDau(props.diem)
  const vg = { x: -h.y, y: h.x } // vuông góc, lệch sang trái chiều đi
  const lech = 0.5
  const s = { x: a.x + h.x * 0.3 + vg.x * lech, y: a.y + h.y * 0.3 + vg.y * lech }
  const e = { x: a.x + h.x * 1.2 + vg.x * lech, y: a.y + h.y * 1.2 + vg.y * lech }
  const cuoi = props.diem[props.diem.length - 1]
  const so = { x: a.x - h.x * 0.55 - vg.x * 0.45, y: a.y - h.y * 0.55 - vg.y * 0.45 }
  return (
    <g className={props.mo ? 'dau-net mo' : 'dau-net'} aria-hidden>
      {props.diemCuoi && !laCham && <circle cx={cuoi.x} cy={-cuoi.y} r={0.2} className="cham-cuoi" />}
      {props.muiTen && !props.muiDoc && !laCham && (
        <path className="mui-ten-net" d={`M${s.x} ${-s.y} L${e.x} ${-e.y}`} markerEnd="url(#dau-mui-ten)" />
      )}
      <circle cx={a.x} cy={-a.y} r={0.3} className="cham-dau" />
      {(props.muiTen || props.muiDoc) && <text x={so.x} y={-so.y} className="so-net">{props.so}</text>}
    </g>
  )
}

/**
 * Đường chấm dọc nét để bé tô theo, kèm mũi tên nhỏ chỉ chiều viết
 * suốt dọc nét (cả nét cong lẫn nét thẳng).
 */
/** Khoảng cách giữa hai chấm dọc nét (li). */
const BUOC_CHAM = 0.5

function DuongCham(props: { diem: Diem[]; muiTen: boolean; dang: boolean; dan?: number }) {
  const cham = raiDoc(props.diem, BUOC_CHAM)
  const dan = props.dan
  // Mũi tên nằm giữa hai chấm (cứ 3 khoảng một mũi tên), không đè lên chấm.
  const mui: (Diem & { h: Diem })[] = []
  if (props.muiTen) {
    for (let i = 1; i < cham.length - 2; i += 3) {
      const a = cham[i], b = cham[i + 1]
      const hx = a.h.x + b.h.x, hy = a.h.y + b.h.y
      const l = Math.hypot(hx, hy) || 1
      mui.push({ x: (a.x + b.x) / 2, y: (a.y + b.y) / 2, h: { x: hx / l, y: hy / l } })
    }
    // Nét ngắn chỉ có 2–3 chấm: một mũi tên giữa nét.
    if (!mui.length && cham.length >= 2) {
      const m = cham[Math.floor((cham.length - 1) / 2)], n = cham[Math.floor((cham.length - 1) / 2) + 1] ?? m
      mui.push({ x: (m.x + n.x) / 2, y: (m.y + n.y) / 2, h: m.h })
    }
  }
  const f = (q: Diem) => `${q.x.toFixed(3)} ${(-q.y).toFixed(3)}`
  return (
    <g className={props.dang ? 'duong-cham dang' : 'duong-cham'} aria-hidden>
      {dan !== undefined && dan > 0 && (
        <path d={diemThanhD(cham.slice(0, dan))} className="vet-dan" />
      )}
      {cham.map((c, k) => (
        <circle key={k} cx={c.x} cy={-c.y} r={dan === k ? 0.22 : 0.1}
          className={dan === undefined ? 'cham-net' : k < dan ? 'cham-net qua' : k === dan ? 'cham-net toi' : 'cham-net'} />
      ))}
      {mui.map((m, k) => {
        const vg = { x: -m.h.y, y: m.h.x }
        const dinh = { x: m.x + m.h.x * 0.15, y: m.y + m.h.y * 0.15 }
        const c1 = { x: m.x - m.h.x * 0.1 + vg.x * 0.16, y: m.y - m.h.y * 0.1 + vg.y * 0.16 }
        const c2 = { x: m.x - m.h.x * 0.1 - vg.x * 0.16, y: m.y - m.h.y * 0.1 - vg.y * 0.16 }
        return <path key={k} className="mui-doc" d={`M${f(c1)} L${f(dinh)} L${f(c2)}`} />
      })}
    </g>
  )
}

/**
 * Mũi tên hướng dẫn chạy song song bên cạnh nét (bên trái chiều đi), uốn theo nét,
 * như chữ mẫu trong vở tập viết: nét cong có mũi tên cong, nét thẳng có mũi tên thẳng.
 */
function muiTenCanhNet(ds: Diem[], lechMuon: number, chu: Diem[]): { d: string; so: Diem } | undefined {
  const L = doDai(ds)
  if (L < 0.3) return undefined
  const deu = layDeu(ds, Math.max(8, Math.ceil(L / 0.08)))
  const n = deu.length - 1
  const tu = Math.round(n * (L < 1.5 ? 0.05 : 0.12))
  const den = Math.min(n, tu + Math.max(3, Math.round(n * Math.min(0.55, 3.5 / L))))
  const phap = (i: number) => {
    const a = deu[Math.max(0, i - 2)], b = deu[Math.min(n, i + 2)]
    const l = Math.hypot(b.x - a.x, b.y - a.y) || 1
    return { x: -(b.y - a.y) / l, y: (b.x - a.x) / l }
  }
  const lechDi = (lech: number) => {
    const ra: Diem[] = []
    for (let i = tu; i <= den; i++) {
      const v = phap(i)
      ra.push({ x: deu[i].x + v.x * lech, y: deu[i].y + v.y * lech })
    }
    return ra
  }
  // Chọn bên (trái hay phải chiều đi) mà mũi tên ít đè lên nét chữ nhất.
  const thoang = (ds2: Diem[]) => ds2.filter((q) => chu.every((c) => Math.hypot(c.x - q.x, c.y - q.y) > lechMuon * 0.75)).length
  const trai = lechDi(lechMuon), phai = lechDi(-lechMuon)
  const lech = thoang(phai) > thoang(trai) ? -lechMuon : lechMuon
  const ra = lech === lechMuon ? trai : phai
  // Số thứ tự: nét ngắn thì đặt trước điểm đầu, nét dài thì cạnh mũi tên (xa nét hơn).
  let so: Diem
  if (L < 1.5) {
    const h = huongDau(ds)
    so = { x: ds[0].x - h.x * 0.6, y: ds[0].y - h.y * 0.6 }
  } else {
    const j = Math.min(n, tu + Math.round((den - tu) * 0.4))
    const v = phap(j)
    so = { x: deu[j].x + v.x * lech * 2.1, y: deu[j].y + v.y * lech * 2.1 }
  }
  return { d: diemThanhD(ra), so }
}

/** Chữ hướng dẫn như vở mẫu: chữ màu, số thứ tự nét, mũi tên cạnh nét, vạch đứt chỗ đặt bút. */
function HuongDan(props: { bai: BaiViet; khung: Khung }) {
  const { bai, khung } = props
  // Vạch đứt dọc ở mép trái nét đầu, như vở mẫu, để bé căn chỗ đặt bút.
  const trai = bai.net[0] ? Math.min(...bai.net[0].diem.map((q) => q.x)) : undefined
  const tatCa = bai.net.flatMap((n) => layDeu(n.diem, Math.max(4, Math.ceil(doDai(n.diem) / 0.15))))
  const mui = bai.net.map((n) => muiTenCanhNet(n.diem, 0.5, tatCa))
  return (
    <g className="huong-dan" aria-hidden>
      <defs>
        <marker id="dau-huong-dan" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="3" markerHeight="3" orient="auto">
          <path d="M0 0 L10 5 L0 10 z" className="dau-huong-dan" />
        </marker>
      </defs>
      {trai !== undefined && <line x1={trai} x2={trai} y1={-khung.y0} y2={-khung.y1} className="vach-dat-but" />}
      {bai.net.map((n, i) => <path key={i} d={pathLat(n.d)} className="net-huong-dan" />)}
      {mui.map((m, i) => m && <path key={`m${i}`} d={m.d} className="mui-huong-dan" markerEnd="url(#dau-huong-dan)" />)}
      {bai.net.map((n, i) => {
        const m = mui[i]
        const q = m?.so ?? { x: n.diem[0].x - 0.5, y: n.diem[0].y + 0.5 }
        return <text key={`s${i}`} x={q.x} y={-q.y} className="so-huong-dan">{i + 1}</text>
      })}
    </g>
  )
}

/** Chữ mẫu ở góc trên bên trái bảng viết: chữ hướng dẫn trên ô li nhỏ. */
function MauGoc(props: { bai: BaiViet }) {
  const k = useMemo(() => khungOLi(props.bai), [props.bai])
  return (
    <svg className="mau-goc" viewBox={vienSvg(k)} role="img" aria-label={`Chữ mẫu ${props.bai.ten}`}>
      <OLi khung={k} />
      <HuongDan bai={props.bai} khung={k} />
    </svg>
  )
}

const DinhNghia = () => (
  <defs>
    <marker id="dau-mui-ten" viewBox="0 0 10 10" refX="6" refY="5" markerWidth="3.2" markerHeight="3.2" orient="auto-start-reverse">
      <path d="M0 0 L10 5 L0 10 z" className="dau-mui" />
    </marker>
  </defs>
)

function vienSvg(k: Khung) {
  return `${k.x0 - 0.2} ${-k.y1 - 0.2} ${k.x1 - k.x0 + 0.4} ${k.y1 - k.y0 + 0.4}`
}

/**
 * Mức 1: chấm sáng dần dọc từng nét theo thứ tự (như bút đang đi), có mũi tên chiều viết,
 * số thứ tự nét và chữ mẫu ở góc. Gọi `xong` khi đi hết các nét.
 */
export function XemMau(props: { bai: BaiViet; xong?: () => void; lan?: number }) {
  const khung = useMemo(() => khungOLi(props.bai), [props.bai])
  const chamCacNet = useMemo(() => props.bai.net.map((n) => raiDoc(n.diem, BUOC_CHAM)), [props.bai])
  const [i, setI] = useState(0)
  const [j, setJ] = useState(0)
  useEffect(() => { setI(0); setJ(0) }, [props.bai, props.lan])
  useEffect(() => {
    if (i >= props.bai.net.length) { props.xong?.(); return }
    const soCham = chamCacNet[i].length
    // Nét chấm (chấm chữ i, dấu nặng) không có hàng chấm: dừng một chút rồi sang nét sau.
    const h = j < soCham
      ? setTimeout(() => setJ(j + 1), j === 0 ? 500 : 110)
      : setTimeout(() => { setI(i + 1); setJ(0) }, 450)
    return () => clearTimeout(h)
  }, [i, j, props.bai, chamCacNet])
  const netDang = props.bai.net[i]
  return (
    <div className="bang-co-mau">
      <svg className="bang-ve" viewBox={vienSvg(khung)} role="img" aria-label={`Mẫu ${props.bai.ten}`}>
        <DinhNghia />
        <OLi khung={khung} />
        {props.bai.net.map((n, k) => <path key={`m${k}`} d={pathLat(n.d)} className="net-mo nhat" />)}
        {props.bai.net.map((n, k) => (
          <DuongCham key={`${props.lan ?? 0}-${k}`} diem={n.diem} muiTen={k === i} dang={k <= i}
            dan={k < i ? chamCacNet[k].length : k === i ? j : undefined} />
        ))}
        {netDang && <DauNet diem={netDang.diem} so={i + 1} muiTen diemCuoi muiDoc />}
      </svg>
      <MauGoc bai={props.bai} />
    </div>
  )
}

/** Đã thấy bút Apple Pencil thì bỏ qua chạm tay (lòng bàn tay tì lên màn hình). */
let daThayBut = false

/**
 * Mức 2–4: bé tô/viết từng nét, chấm ngay khi nhấc bút.
 * Viết xong cả bài thì gọi `xong(sao)`.
 */
export function BangVe(props: {
  bai: BaiViet; muc: 2 | 3 | 4; doKho: DoKho; xong: (sao: 1 | 2 | 3, netBe: Diem[][]) => void
  /** Chữ nhám (Montessori): không ô li, nét to có vân nhám, tô bằng hai ngón. */
  nham?: 'nguyen-am' | 'phu-am'
}) {
  const { bai, muc } = props
  const khung = useMemo(() => khungOLi(bai), [bai])
  const svgRef = useRef<SVGSVGElement>(null)
  const mucRef = useRef<SVGPathElement>(null)
  const dang = useRef<{ id: number; diem: Diem[]; inv: DOMMatrix } | null>(null)
  const [daViet, setDaViet] = useState<Diem[][]>([])
  const [diem, setDiem] = useState<number[]>([])
  const [netSai, setNetSai] = useState<string>()
  const [demo, setDemo] = useState<number>()
  const soSai = useRef(0)
  // Dắt từng chấm: bé chưa viết được nét thì đi theo từng chấm một, chạm tới chấm nào chấm đó xanh.
  const [dan, setDan] = useState<number>()
  const danRef = useRef<number | undefined>(undefined)
  const danVet = useRef<Diem[]>([])
  const datDan = (v: number | undefined) => { danRef.current = v; setDan(v) }
  const tongSai = useRef(0)
  const doDoi = useRef<Diem>({ x: 0, y: 0 })
  const daXong = useRef(false)

  const lamLai = () => {
    setDaViet([]); setDiem([]); setNetSai(undefined); setDemo(undefined); datDan(undefined); danVet.current = []
    soSai.current = 0; tongSai.current = 0; doDoi.current = { x: 0, y: 0 }; daXong.current = false
    mucRef.current?.setAttribute('d', '')
  }
  useEffect(lamLai, [bai, muc])

  const iNet = daViet.length
  const netDang = bai.net[iNet]
  // Mức tự viết: bé viết lệch chỗ so với mẫu (doDoi), nên chấm dắt đặt theo chỗ bé đang viết.
  const netDangCuaBe = useMemo(
    () => (netDang ? (muc === 4 ? doiCho(netDang.diem, -doDoi.current.x, -doDoi.current.y) : netDang.diem) : []),
    [netDang, muc],
  )
  const chamDang = useMemo(() => raiDoc(netDangCuaBe, BUOC_CHAM), [netDangCuaBe])
  const coTheDan = !props.nham && chamDang.length >= 2

  useEffect(() => {
    if (!netSai) return
    const h = setTimeout(() => setNetSai(undefined), 1000)
    return () => clearTimeout(h)
  }, [netSai])

  const doiToaDo = (e: { clientX: number; clientY: number }, inv: DOMMatrix): Diem => {
    const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(inv)
    return { x: p.x, y: -p.y }
  }

  const xuong = (e: PE<SVGSVGElement>) => {
    if (e.pointerType === 'pen') daThayBut = true
    else if (e.pointerType === 'touch' && daThayBut) return
    if (dang.current || !netDang || demo !== undefined || daXong.current) return
    const ctm = svgRef.current?.getScreenCTM()
    if (!ctm) return
    e.preventDefault()
    e.currentTarget.setPointerCapture(e.pointerId)
    const inv = ctm.inverse()
    const p0 = doiToaDo(e, inv)
    const k = danRef.current
    if (k !== undefined && chamDang[k] && khoangCach(p0, chamDang[k]) > 0.9) {
      doc('Con đặt bút vào chấm màu cam nhé')
      return
    }
    tienDan(p0)
    dang.current = { id: e.pointerId, diem: [p0], inv }
    mucRef.current?.setAttribute('d', diemThanhD(dang.current.diem))
  }

  /** Đang dắt từng chấm: bút chạm tới chấm kế (cho lướt qua tối đa 2 chấm) thì chấm đó xanh. */
  const tienDan = (p: Diem) => {
    let k = danRef.current
    if (k === undefined) return
    const dau = k
    for (let j = k; j < Math.min(k + 3, chamDang.length); j++) {
      if (khoangCach(p, chamDang[j]) < 0.45) k = j + 1
    }
    if (k !== dau) datDan(k)
  }

  const thanhCong = (netBe: Diem[], d: number) => {
    rung(15)
    soSai.current = 0
    datDan(undefined)
    danVet.current = []
    const moiDiem = [...diem, d]
    setDiem(moiDiem)
    setDaViet([...daViet, netBe])
    if (iNet + 1 === bai.net.length) {
      daXong.current = true
      const sao = tinhSao(moiDiem, tongSai.current)
      const tatCa = [...daViet, netBe]
      setTimeout(() => props.xong(sao, tatCa), 450)
    }
  }

  const di = (e: PE<SVGSVGElement>) => {
    const d = dang.current
    if (!d || d.id !== e.pointerId) return
    const cacSuKien = e.nativeEvent.getCoalescedEvents?.() ?? []
    for (const ev of cacSuKien.length ? cacSuKien : [e.nativeEvent]) {
      const p = doiToaDo(ev, d.inv)
      d.diem.push(p)
      tienDan(p)
    }
    mucRef.current?.setAttribute('d', diemThanhD(d.diem))
  }

  const len = (e: PE<SVGSVGElement>) => {
    const d = dang.current
    if (!d || d.id !== e.pointerId) return
    dang.current = null
    mucRef.current?.setAttribute('d', '')
    if (!netDang) return
    if (danRef.current !== undefined) {
      // Dắt từng chấm: nhấc bút giữa chừng thì giữ chỗ đã đi, bé đặt lại vào chấm cam để đi tiếp.
      danVet.current.push(...d.diem)
      if (danRef.current >= chamDang.length) {
        // Nét đầu ở mức tự viết đi theo chấm đặt đúng chỗ mẫu: bỏ độ dời tính từ các lần viết sai.
        if (muc === 4 && iNet === 0) doDoi.current = { x: 0, y: 0 }
        doc(loiKhen())
        thanhCong(danVet.current, 0.2)
      }
      return
    }
    let be = d.diem
    if (muc === 4) {
      if (iNet === 0) doDoi.current = tinhDoDoi(be, netDang.diem)
      be = doiCho(be, doDoi.current.x, doDoi.current.y)
    }
    const kq = chamNet(be, netDang.diem, muc === 4 ? 'viet' : 'to', props.doKho)
    if (kq.dat) {
      thanhCong(d.diem, kq.diem)
      return
    }
    soSai.current++
    tongSai.current++
    setNetSai(diemThanhD(d.diem))
    rung([20, 60, 20])
    if (soSai.current >= 2 && coTheDan) {
      // Sai 2 lần cùng một nét: dắt bé đi theo từng chấm một (mức tự viết thì hiện chấm cho nét đó).
      soSai.current = 0
      danVet.current = []
      datDan(0)
      doc('Con đi theo từng chấm màu cam nhé')
    } else if (soSai.current >= 3) {
      // Sai 3 lần cùng một nét: vẽ mẫu nét đó cho bé xem rồi làm lại, không khoá bé.
      soSai.current = 0
      doc('Con xem lại nhé')
      setDemo(iNet)
    } else doc(LOI_NHAC[kq.lyDo ?? 'hinh'])
  }

  const xoaNet = () => {
    if (!daViet.length || daXong.current) return
    datDan(undefined)
    danVet.current = []
    setDaViet(daViet.slice(0, -1))
    setDiem(diem.slice(0, -1))
  }

  const hienMau = muc !== 4
  const bang = (
    <svg ref={svgRef} className="bang-ve viet-duoc" viewBox={vienSvg(khung)}
      onPointerDown={xuong} onPointerMove={di} onPointerUp={len} onPointerCancel={len}
      role="application" aria-label={`Viết ${bai.ten}`}>
      <DinhNghia />
      {props.nham ? (
        <>
          <defs>
            <pattern id="van-nham" width="0.3" height="0.3" patternUnits="userSpaceOnUse">
              <rect width="0.3" height="0.3" className="nen-nham" />
              <circle cx="0.08" cy="0.1" r="0.045" className="hat-nham" />
              <circle cx="0.22" cy="0.2" r="0.035" className="hat-nham" />
              <circle cx="0.16" cy="0.04" r="0.025" className="hat-nham" />
            </pattern>
          </defs>
          <rect x={khung.x0} y={-khung.y1} width={khung.x1 - khung.x0} height={khung.y1 - khung.y0} rx={0.8}
            className={`bang-nham ${props.nham}`} />
          {bai.net.map((n, k) => <path key={k} d={pathLat(n.d)} className="net-nham" />)}
        </>
      ) : (
        <>
          <OLi khung={khung} />
          {hienMau && bai.net.map((n, k) => <path key={k} d={pathLat(n.d)} className="net-mo nhat" />)}
          {!hienMau && dan !== undefined && (
            <>
              <path d={diemThanhD(netDangCuaBe)} className="net-mo nhat" />
              <DuongCham diem={netDangCuaBe} muiTen dang dan={dan} />
            </>
          )}
          {hienMau && bai.net.map((n, k) => k >= iNet && (
            <DuongCham key={`c${k}`} diem={n.diem} muiTen={k === iNet} dang={k === iNet} dan={k === iNet ? dan : undefined} />
          ))}
        </>
      )}
      {demo !== undefined && (
        <path key={`demo-${demo}`} d={pathLat(bai.net[demo].d)} className="net-mau-dam dang-ve" pathLength={1}
          onAnimationEnd={() => setDemo(undefined)} />
      )}
      {daViet.map((ds, k) => <path key={k} d={diemThanhD(ds)} className="net-be xong" />)}
      {netSai && <path d={netSai} className="net-be sai" />}
      <path ref={mucRef} className="net-be" />
      {netDang && demo === undefined && (
        <DauNet diem={netDang.diem} so={iNet + 1} muiTen={muc === 2} diemCuoi={muc === 2 && !props.nham} mo={muc === 4} muiDoc={hienMau && !props.nham} />
      )}
    </svg>
  )

  return (
    <div className="khu-viet">
      {muc === 4 ? (
        <div className="hai-bang">
          <XemTinh bai={bai} />
          {bang}
        </div>
      ) : (
        <div className="bang-co-mau">
          {bang}
          {!props.nham && <MauGoc bai={bai} />}
        </div>
      )}
      <div className="nut-viet">
        <button type="button" className="nut-tron" aria-label="Xoá nét vừa viết" onClick={xoaNet}>↩️</button>
        <button type="button" className="nut-tron" aria-label="Viết lại từ đầu" onClick={lamLai}>🧽</button>
        <button type="button" className="nut-tron" aria-label="Xem lại mẫu" onClick={() => setDemo(netDang ? iNet : 0)}>👀</button>
      </div>
    </div>
  )
}

/** Mẫu đứng yên (mức 4, ô bên trái). */
function XemTinh(props: { bai: BaiViet }) {
  const khung = useMemo(() => khungOLi(props.bai), [props.bai])
  return (
    <svg className="bang-ve mau-tinh" viewBox={vienSvg(khung)} role="img" aria-label={`Mẫu ${props.bai.ten}`}>
      <DinhNghia />
      <OLi khung={khung} />
      <HuongDan bai={props.bai} khung={khung} />
    </svg>
  )
}
