import { useEffect, useMemo, useState } from 'react'
import '../to-mau.css'
import { doc, dungDoc, loiKhen, rung } from '../am-thanh.ts'
import { BANG_MAU, buocDangLam, cacBuoc, loiBuoc, mauTheoId, tenMau, TRANH_TO, type DaTo, type TranhTo } from '../logic/to-mau.ts'
import { KhungMan, NutLoa, type Di } from './chung.tsx'
import { NutVeTroChoi } from './TroChoi.tsx'
import { BieuTuong } from './BieuTuong.tsx'

type CheDo = 'nghe' | 'tu-do'

/** Vẽ một tranh tô màu. `daTo` = vùng → id màu. */
function Tranh(props: {
  tranh: TranhTo; daTo: DaTo; dangTo?: string[]; lac?: string
  chamVung?: (id: string) => void; nho?: boolean
}) {
  const { tranh } = props
  return (
    <svg viewBox="0 0 200 200" className={props.nho ? 'tranh-to nho' : 'tranh-to'} role="img" aria-label={tranh.ten}>
      {tranh.vung.map((v) => {
        const mau = props.daTo[v.id]
        const lop = ['vung-to', props.dangTo?.includes(v.id) && !mau ? 'dang-to' : '', props.lac === v.id ? 'lac' : ''].join(' ')
        return (
          <path key={v.id} d={v.d} className={lop} fill={mau ? mauTheoId(mau).ma : '#fff'}
            onClick={props.chamVung ? () => props.chamVung!(v.id) : undefined} />
        )
      })}
      {tranh.nen?.map((n, i) => <path key={i} d={n.d} fill={n.ma} className="net-nen" />)}
      {tranh.net?.map((d, i) => <path key={i} d={d} className="net-ve" />)}
    </svg>
  )
}

/** Tô màu: học tên màu. Chế độ "nghe và tô" (app đọc màu, bé tìm) và "tô tự do". */
export function ToMau(props: { di: Di }) {
  const [tranh, setTranh] = useState<TranhTo>()
  const ben = <NutVeTroChoi di={props.di} />
  if (!tranh) {
    return (
      <KhungMan di={props.di} tieuDe="Tô màu" ben={ben}>
        <nav className="luoi-tranh">
          {TRANH_TO.map((t) => (
            <button key={t.id} type="button" className="o-tranh" aria-label={t.ten}
              onClick={() => { doc(t.ten); setTranh(t) }}>
              <Tranh tranh={t} daTo={Object.fromEntries(t.vung.map((v) => [v.id, v.mau]))} nho />
            </button>
          ))}
        </nav>
      </KhungMan>
    )
  }
  return <BangTo key={tranh.id} tranh={tranh} di={props.di} veDanhSach={() => { dungDoc(); setTranh(undefined) }} />
}

function BangTo(props: { tranh: TranhTo; di: Di; veDanhSach: () => void }) {
  const { tranh } = props
  const buoc = useMemo(() => cacBuoc(tranh), [tranh])
  const [cheDo, setCheDo] = useState<CheDo>('nghe')
  const [daTo, setDaTo] = useState<DaTo>({})
  const [chon, setChon] = useState<string>()
  const [saiMau, setSaiMau] = useState(0)
  const [lac, setLac] = useState<string>()

  const iBuoc = buocDangLam(buoc, daTo)
  const b = cheDo === 'nghe' && iBuoc >= 0 ? buoc[iBuoc] : undefined
  const xong = cheDo === 'nghe' && iBuoc < 0

  // Đọc lời nhắc khi sang bước mới (lần đầu vào tranh: sau tên tranh đọc ở danh sách).
  useEffect(() => {
    if (!b) return
    const h = setTimeout(() => doc(loiBuoc(b)), iBuoc === 0 ? 900 : 0)
    return () => clearTimeout(h)
  }, [b?.nhom, cheDo])

  const lacVung = (id: string) => { setLac(id); setTimeout(() => setLac(undefined), 450) }

  const chonMau = (id: string) => {
    rung()
    setChon(id)
    doc(tenMau(id))
  }

  const chamVung = (id: string) => {
    if (cheDo === 'tu-do') {
      if (!chon) { doc('Con chọn màu trước nhé'); return }
      rung()
      setDaTo((d) => ({ ...d, [id]: chon }))
      return
    }
    if (!b) return
    if (!b.vung.includes(id)) {
      if (daTo[id]) return
      lacVung(id)
      doc(loiBuoc(b))
      return
    }
    if (daTo[id] === b.mau) return
    if (!chon) { doc(['Con chọn', tenMau(b.mau), 'trước nhé']); return }
    if (chon !== b.mau) {
      lacVung(id)
      setSaiMau((n) => n + 1)
      doc([`Đây là ${tenMau(chon)}`, `Con tìm ${tenMau(b.mau)} nhé`])
      return
    }
    rung()
    const moi = { ...daTo, [id]: chon }
    setDaTo(moi)
    setSaiMau(0)
    const conLai = b.vung.filter((v) => moi[v] !== b.mau).length
    if (conLai === 0) {
      if (buocDangLam(buoc, moi) < 0) doc([loiKhen(), `${tranh.ten} đẹp quá`])
      else doc(loiKhen())
    }
  }

  const doiCheDo = () => {
    dungDoc()
    const moi = cheDo === 'nghe' ? 'tu-do' : 'nghe'
    setCheDo(moi)
    setDaTo({})
    setChon(undefined)
    setSaiMau(0)
    if (moi === 'tu-do') doc('Con tô màu tùy thích')
  }

  const ben = (
    <>
      <button type="button" className="nut-tron" aria-label={cheDo === 'nghe' ? 'Tô tự do' : 'Nghe và tô'} onClick={doiCheDo}>
        {cheDo === 'nghe' ? '🖌️' : '👂'}
      </button>
      <button type="button" className="nut-tron" aria-label="Tranh khác" onClick={props.veDanhSach}>🖼️</button>
    </>
  )

  return (
    <KhungMan di={props.di} tieuDe={tranh.ten} ben={ben} lop="man-to-mau"
      huongDan={{ hinh: '🎨', loi: ['Con chọn màu', 'rồi chạm vào tranh để tô nhé'] }}>
      <div className="khu-to">
        <div className="khung-tranh">
          <Tranh tranh={tranh} daTo={daTo} dangTo={b?.vung} lac={lac} chamVung={xong ? undefined : chamVung} />
          {xong && (
            <div className="xong-to">
              <p className="sao-lon">🌟🌟🌟</p>
              <div className="hang-nut">
                <button type="button" className="nut-chinh" aria-label="Tô lại" onClick={() => { setDaTo({}); setChon(undefined) }}><BieuTuong ten="choi-lai" /></button>
                <button type="button" className="nut-chinh" aria-label="Tranh khác" onClick={props.veDanhSach}>🖼️</button>
              </div>
            </div>
          )}
        </div>
        <div className="bang-mau" role="radiogroup" aria-label="Bảng màu">
          {b && <NutLoa noiDung={loiBuoc(b)} />}
          {BANG_MAU.map((m) => (
            <button key={m.id} type="button" role="radio" aria-checked={chon === m.id} aria-label={tenMau(m.id)}
              className={`o-mau ${chon === m.id ? 'dang-chon' : ''} ${b && saiMau >= 2 && m.id === b.mau ? 'goi-y' : ''}`}
              style={{ background: m.ma }} onClick={() => chonMau(m.id)} />
          ))}
        </div>
      </div>
    </KhungMan>
  )
}
