import { useMemo, useRef, useState, type PointerEvent as PE } from 'react'
import { docPath, khungBao, netTayThanhPath, pathThanhDiem, vietPath, type Diem } from '../engine/net-viet.ts'
import { capNhatNet, khungOLi, netGoc, TAT_CA_BAI, timBai, type BaiViet } from '../tap-viet/mau.ts'
import { docBanSua, ghiBanSua } from '../tap-viet/sua-net.ts'
import { OLi, XemMau } from './BangVe.tsx'

type CheDo = 'sua' | 've-lai' | 'them'

/** Path → toạ độ SVG (lật y). */
function lat(d: string): string {
  try {
    const p = docPath(d)
    const q = (x: Diem) => `${x.x} ${-x.y}`
    return `M${q(p.dau)} ` + p.doan.map((s) => `${s.kieu}${s.p.map(q).join(' ')}`).join(' ')
  } catch {
    return ''
  }
}

/** Các điểm kéo được của một path: [chỉ số đoạn (-1 = điểm đầu), chỉ số điểm trong đoạn, là điểm neo]. */
function diemKeo(d: string): { doan: number; k: number; neo: boolean; p: Diem }[] {
  const p = docPath(d)
  const ra = [{ doan: -1, k: 0, neo: true, p: p.dau }]
  p.doan.forEach((s, i) => s.p.forEach((q, k) => ra.push({ doan: i, k, neo: k === s.p.length - 1, p: q })))
  return ra
}

function doiDiem(d: string, doan: number, k: number, moi: Diem): string {
  const p = docPath(d)
  if (doan < 0) p.dau = moi
  else p.doan[doan].p[k] = moi
  return vietPath(p)
}

/**
 * Xưởng nét (khu Quản trị): người lớn xem và sửa nét mẫu của từng nét/chữ.
 * Kéo chấm để chỉnh, hoặc vẽ lại cả nét bằng tay/bút; lưu trên máy này và xuất file .json.
 */
export function XuongNet() {
  const [id, setId] = useState(TAT_CA_BAI[0].id)
  const [net, setNet] = useState<string[]>(() => TAT_CA_BAI[0].net.map((n) => n.d))
  const [iNet, setINet] = useState(0)
  const [cheDo, setCheDo] = useState<CheDo>('sua')
  const [xem, setXem] = useState(0)
  const [banSua, setBanSua] = useState(docBanSua)
  const [bao, setBao] = useState<string>()
  const svgRef = useRef<SVGSVGElement>(null)
  const keo = useRef<{ doan: number; k: number; pid: number; inv: DOMMatrix } | null>(null)
  const veTay = useRef<{ pid: number; inv: DOMMatrix; ds: Diem[] } | null>(null)
  const [netTam, setNetTam] = useState<Diem[]>()

  const goc = useMemo(() => timBai(id), [id])
  const baiTam: BaiViet = useMemo(() => ({ id, ten: goc?.ten ?? id, net: net.map((d) => ({ ten: '', d, diem: pathThanhDiem(d) })) }), [id, net, goc])
  const khung = useMemo(() => {
    const k = khungOLi(baiTam)
    return { ...k, x1: k.x1 + 2, y1: Math.max(k.y1, 6), y0: Math.min(k.y0, -4) }
  }, [baiTam])

  const chon = (moiId: string) => {
    const b = timBai(moiId)
    if (!b) return
    setId(moiId); setNet(b.net.map((n) => n.d)); setINet(0); setCheDo('sua'); setBao(undefined)
  }

  const toaDo = (e: { clientX: number; clientY: number }, inv: DOMMatrix): Diem => {
    const q = new DOMPoint(e.clientX, e.clientY).matrixTransform(inv)
    return { x: Math.round(q.x * 20) / 20, y: Math.round(-q.y * 20) / 20 }
  }
  const inv = () => svgRef.current?.getScreenCTM()?.inverse()

  const xuongDiem = (e: PE<SVGCircleElement>, doan: number, k: number) => {
    const m = inv()
    if (!m || cheDo !== 'sua') return
    e.stopPropagation()
    svgRef.current?.setPointerCapture(e.pointerId)
    keo.current = { doan, k, pid: e.pointerId, inv: m }
  }
  const xuongBang = (e: PE<SVGSVGElement>) => {
    if (cheDo === 'sua') return
    const m = inv()
    if (!m) return
    e.currentTarget.setPointerCapture(e.pointerId)
    veTay.current = { pid: e.pointerId, inv: m, ds: [toaDo(e, m)] }
    setNetTam(veTay.current.ds)
  }
  const di = (e: PE<SVGSVGElement>) => {
    const k = keo.current
    if (k && k.pid === e.pointerId) {
      const moi = [...net]
      moi[iNet] = doiDiem(net[iNet], k.doan, k.k, toaDo(e, k.inv))
      setNet(moi)
      return
    }
    const v = veTay.current
    if (v && v.pid === e.pointerId) {
      const q = new DOMPoint(e.clientX, e.clientY).matrixTransform(v.inv)
      v.ds.push({ x: q.x, y: -q.y })
      setNetTam([...v.ds])
    }
  }
  const len = (e: PE<SVGSVGElement>) => {
    if (keo.current?.pid === e.pointerId) { keo.current = null; return }
    const v = veTay.current
    if (!v || v.pid !== e.pointerId) return
    veTay.current = null
    setNetTam(undefined)
    const d = netTayThanhPath(v.ds)
    if (cheDo === 'them') { setNet([...net, d]); setINet(net.length) }
    else { const moi = [...net]; moi[iNet] = d; setNet(moi) }
    setCheDo('sua')
  }

  const doiCho = (huong: -1 | 1) => {
    const j = iNet + huong
    if (j < 0 || j >= net.length) return
    const moi = [...net]
    ;[moi[iNet], moi[j]] = [moi[j], moi[iNet]]
    setNet(moi); setINet(j)
  }
  const xoaNet = () => {
    if (net.length <= 1) return
    setNet(net.filter((_, i) => i !== iNet)); setINet(Math.max(0, iNet - 1))
  }
  const luu = () => {
    setBanSua(ghiBanSua(id, net))
    capNhatNet(id, net)
    setBao('Đã lưu trên máy này. Bé dùng bản sửa ngay.')
  }
  const veGoc = () => {
    const g = netGoc(id)
    if (!g) return
    setBanSua(ghiBanSua(id, undefined))
    capNhatNet(id, g)
    setNet(g); setINet(0)
    setBao('Đã về bản gốc.')
  }
  const xuat = () => {
    const noiDung = JSON.stringify({ ghiChu: 'Bản sửa nét mẫu từ Xưởng nét. Toạ độ li như content/tap-viet/*.json.', sua: banSua }, null, 1)
    const url = URL.createObjectURL(new Blob([noiDung], { type: 'application/json' }))
    const a = document.createElement('a')
    a.href = url
    a.download = `sua-net-${new Date().toISOString().slice(0, 10)}.json`
    a.click()
    setTimeout(() => URL.revokeObjectURL(url), 5000)
  }

  let diem: ReturnType<typeof diemKeo> = []
  try { diem = net[iNet] ? diemKeo(net[iNet]) : [] } catch { /* path hỏng */ }
  const k0 = khungBao(baiTam.net.flatMap((n) => n.diem))
  const daSua = Object.keys(banSua)

  return (
    <div className="xuong-net">
      <p className="ghi-chu-nmo">
        Chọn nét hoặc chữ, kéo chấm cam để chỉnh (chấm đặc là điểm nét đi qua, chấm rỗng là tay nắm độ cong),
        hoặc bấm Vẽ lại rồi viết nét đó bằng tay hay bút. Viết đúng chiều tay viết của bé.
      </p>
      <div className="hang-nut-nl">
        <label htmlFor="xn-chon">Bài: </label>
        <select id="xn-chon" value={id} onChange={(e) => chon(e.target.value)}>
          {TAT_CA_BAI.map((b) => <option key={b.id} value={b.id}>{b.ten}{banSua[b.id] ? ' (đã sửa)' : ''}</option>)}
        </select>
      </div>
      <div className="hang-nut-nl">
        {net.map((_, i) => (
          <button key={i} type="button" aria-pressed={i === iNet} className={i === iNet ? 'dang-chon' : ''} onClick={() => { setINet(i); setCheDo('sua') }}>Nét {i + 1}</button>
        ))}
        <button type="button" onClick={() => doiCho(-1)} disabled={iNet === 0}>⬅️ Viết sớm hơn</button>
        <button type="button" onClick={() => doiCho(1)} disabled={iNet >= net.length - 1}>Viết muộn hơn ➡️</button>
      </div>
      <div className="hang-nut-nl">
        <button type="button" className={cheDo === 've-lai' ? 'dang-chon' : ''} onClick={() => setCheDo(cheDo === 've-lai' ? 'sua' : 've-lai')}>✏️ Vẽ lại nét {iNet + 1}</button>
        <button type="button" className={cheDo === 'them' ? 'dang-chon' : ''} onClick={() => setCheDo(cheDo === 'them' ? 'sua' : 'them')}>➕ Thêm nét</button>
        <button type="button" onClick={xoaNet} disabled={net.length <= 1}>🗑️ Xoá nét {iNet + 1}</button>
        <button type="button" onClick={() => setXem(xem + 1)}>👀 Xem bé sẽ thấy</button>
      </div>
      {cheDo !== 'sua' && <p className="bao" role="status">Viết nét {cheDo === 'them' ? 'mới' : iNet + 1} lên ô li bên dưới.</p>}
      <svg ref={svgRef} className="bang-ve viet-duoc xuong" viewBox={`${khung.x0 - 0.2} ${-khung.y1 - 0.2} ${khung.x1 - khung.x0 + 0.4} ${khung.y1 - khung.y0 + 0.4}`}
        onPointerDown={xuongBang} onPointerMove={di} onPointerUp={len} onPointerCancel={len}>
        <OLi khung={khung} />
        {net.map((d, i) => <path key={i} d={lat(d)} className={i === iNet ? 'net-xuong dang' : 'net-xuong'} />)}
        {netTam && <polyline points={netTam.map((p) => `${p.x},${-p.y}`).join(' ')} className="net-be" />}
        {cheDo === 'sua' && diem.map((q, j) => (
          <circle key={j} cx={q.p.x} cy={-q.p.y} r={q.neo ? 0.2 : 0.12} className={q.neo ? 'diem-neo' : 'diem-tay'}
            onPointerDown={(e) => xuongDiem(e, q.doan, q.k)} />
        ))}
      </svg>
      <p className="ghi-chu-nmo">Cao {Math.round(k0.y1 * 10) / 10} li trên dòng kẻ, xuống {Math.round(-Math.min(0, k0.y0) * 10) / 10} li dưới dòng kẻ.</p>
      {xem > 0 && <div className="xem-thu-xuong"><XemMau bai={baiTam} lan={xem} /></div>}
      <div className="hang-nut-nl">
        <button type="button" className="nut-chinh" onClick={luu}>💾 Lưu</button>
        <button type="button" onClick={veGoc} disabled={!banSua[id]}>↩️ Về bản gốc</button>
        <button type="button" onClick={xuat} disabled={!daSua.length}>⬇️ Xuất file sửa (.json)</button>
      </div>
      {bao && <p className="bao" role="status">{bao}</p>}
      <p className="ghi-chu-nmo">
        Bản sửa lưu trong trình duyệt của máy này ({daSua.length} mục). Muốn đưa vào app cho mọi máy,
        xuất file .json rồi gửi cho người giữ mã nguồn.
      </p>
    </div>
  )
}
