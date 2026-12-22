import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react'
import { doc, loiKhen, rung } from '../am-thanh.ts'
import { docSo } from '../logic/doc-so.ts'
import {
  cacLuaChon, doVatTiep, loiCo, loiHoiDem, loiPhepTinh, loiThemBot, nhipDem, phamViDaLuu, taoPhepTinh,
  type Dau, type DoVat, type PhamVi, type PhepTinh,
} from '../logic/dem-hinh.ts'
import { HoanThanh, KhungMan, type Di } from './chung.tsx'
import { ChonPhamVi, VatDem } from './DemHinh.tsx'
import { BieuTuong } from './BieuTuong.tsx'

const SO_LUOT = 5

type LoaiPhep = Dau | 'ca-hai'

const LOAI: { id: LoaiPhep; chu: string; ten: string }[] = [
  { id: '+', chu: '+', ten: 'Phép cộng' },
  { id: '-', chu: '−', ten: 'Phép trừ' },
  { id: 'ca-hai', chu: '+ −', ten: 'Cả cộng và trừ' },
]

interface Luot { p: PhepTinh; vat: DoVat; chon: number[] }

function taoLuot(loai: LoaiPhep, max: number, truoc?: Luot): Luot {
  const dau: Dau = loai === 'ca-hai' ? (Math.random() < 0.5 ? '+' : '-') : loai
  const p = taoPhepTinh(dau, max, Math.random, truoc?.p)
  return { p, vat: doVatTiep(truoc?.vat), chon: cacLuaChon(p.kq, max) }
}

/** Bước của một phép tính: 0 có, 1 thêm/bớt, 2 đếm, 3 chọn kết quả. */
type Buoc = 0 | 1 | 2 | 3

/** Số cột cho một nhóm đồ vật: ≤4 một hàng, nhiều hơn thì chia hai hàng. */
const cotHienThi = (n: number) => n <= 4 ? n : Math.ceil(n / 2)
const cot = (n: number) => ({ '--cot': cotHienThi(n) }) as CSSProperties

const hoiBangMay = (p: PhepTinh) => `${docSo(p.a)} ${p.dau === '+' ? 'cộng' : 'trừ'} ${docSo(p.b)} bằng mấy?`

/**
 * Cộng trừ bằng hình, đi từng bước để bé thấy phép tính "làm" gì:
 * 1. Có: hiện a đồ vật, app đếm và nói "Có ba quả táo".
 * 2. Thêm / Bớt: cộng thì b đồ vật mới bay vào nhóm thứ hai; trừ thì b đồ vật bị gạch, dời sang ô "bớt đi".
 * 3. Đếm: cộng thì gộp hai nhóm lại, bé đếm tất cả; trừ thì bé đếm số còn lại.
 * 4. Kết quả: bé chọn số, phép tính hiện đủ và app đọc "Ba cộng hai bằng năm".
 * Phép tính ở trên lớn dần theo bước: 3 → 3 + 2 → 3 + 2 = ? → 3 + 2 = 5.
 */
export function CongTru(props: { di: Di; nav: ReactNode }) {
  const [phamVi, setPhamVi] = useState<PhamVi>(phamViDaLuu)
  const [loai, setLoai] = useState<LoaiPhep>('+')
  const [iLuot, setILuot] = useState(0)
  const [luot, setLuot] = useState<Luot>(() => taoLuot('+', phamVi))
  const [buoc, setBuoc] = useState<Buoc>(0)
  const [sang, setSang] = useState<number>()
  const [dem, setDem] = useState<number[]>([])
  const [sai, setSai] = useState(0)
  const [sao, setSao] = useState(0)
  const [lac, setLac] = useState<number>()
  const [xong, setXong] = useState(false)
  const lanLuot = useRef(0)

  const { p, vat } = luot

  // Bước 1 tự chạy khi có phép tính mới: đếm nhóm đầu, tô sáng từng đồ vật.
  useEffect(() => {
    const cua = lanLuot.current
    doc([...nhipDem(luot.p.a), loiCo(luot.p.a, luot.vat)], {
      khiDocNhip: (i) => { if (cua === lanLuot.current) setSang(i < luot.p.a ? i : undefined) },
    }).then(() => { if (cua === lanLuot.current) setSang(undefined) })
  }, [luot])

  const moiLuot = (l: Luot) => {
    lanLuot.current++
    setBuoc(0); setDem([]); setSai(0); setXong(false); setSang(undefined); setLac(undefined)
    setLuot(l)
  }

  const batDau = (lp: LoaiPhep, pv: PhamVi) => {
    setILuot(0); setSao(0)
    moiLuot(taoLuot(lp, pv, luot))
  }

  if (iLuot >= SO_LUOT) {
    return <HoanThanh di={props.di} tieuDe="Cộng trừ" sao={sao} choiLai={() => batDau(loai, phamVi)} />
  }

  // Đồ vật nào bé đếm ở bước 3: cộng thì tất cả, trừ thì những cái còn lại (0..kq-1).
  const soDem = p.kq
  const demXong = dem.length >= soDem

  const tiep = () => {
    rung()
    if (xong) {
      const moi = iLuot + 1
      setILuot(moi)
      if (moi < SO_LUOT) moiLuot(taoLuot(loai, phamVi, luot))
      return
    }
    lanLuot.current++
    setSang(undefined)
    if (buoc === 0) { setBuoc(1); doc(loiThemBot(p, vat)) }
    else if (buoc === 1) { setBuoc(2); doc(loiHoiDem(p, vat)) }
  }

  const chamVat = (i: number) => {
    if (buoc < 2 || xong) return
    if (i >= soDem) { doc(p.dau === '-' ? `${vat.ten[0].toUpperCase()}${vat.ten.slice(1)} này bớt đi rồi` : vat.ten); return }
    const vt = dem.indexOf(i)
    if (vt >= 0) { doc(docSo(vt + 1)); return }
    rung()
    const moi = [...dem, i]
    setDem(moi)
    if (moi.length === soDem) { setBuoc(3); doc([docSo(soDem), hoiBangMay(p)]) }
    else doc(docSo(moi.length))
  }

  const demCung = () => {
    if (xong) return
    rung()
    if (buoc < 2) { setBuoc(2) }
    setDem([])
    lanLuot.current++
    doc([...nhipDem(soDem), hoiBangMay(p)], {
      khiDocNhip: (i) => {
        if (i < soDem) setDem(Array.from({ length: i + 1 }, (_, k) => k))
        if (i === soDem) setBuoc(3)
      },
    })
  }

  const chonSo = (x: number) => {
    if (xong) return
    if (x === p.kq) {
      rung([10, 40, 10])
      setXong(true)
      if (sai === 0) setSao((s) => s + 1)
      doc([loiKhen(), loiPhepTinh(p)])
      return
    }
    setSai((s) => s + 1)
    setLac(x)
    setTimeout(() => setLac(undefined), 450)
    doc([`Đây là số ${docSo(x)}`, `Con nhìn số ở ${vat.ten} cuối cùng nhé`])
  }

  const docPhep = () => {
    if (xong) doc(loiPhepTinh(p))
    else if (buoc >= 2) doc(hoiBangMay(p))
    else if (buoc === 1) doc(`${docSo(p.a)} ${p.dau === '+' ? 'cộng' : 'trừ'} ${docSo(p.b)}`)
    else doc(docSo(p.a))
  }

  const cuoi = dem[dem.length - 1]
  const vatO = (i: number, lopThem = '', tre?: number) => {
    const vt = dem.indexOf(i)
    const lop = [lopThem, sang === i ? 'sang' : '', xong && i < soDem ? 'dung' : '', sai > 0 && !xong && i === cuoi ? 'goi-y' : ''].join(' ')
    return (
      <VatDem key={`${iLuot}-${i}`} vat={vat} so={vt >= 0 ? vt + 1 : undefined} lop={lop} tre={tre}
        nhan={vt >= 0 ? `${vat.ten} số ${vt + 1}` : vat.ten} onClick={() => chamVat(i)} />
    )
  }

  const chiSo = (tu: number, den: number) => Array.from({ length: den - tu }, (_, k) => tu + k)
  let canh: ReactNode
  if (p.dau === '+') {
    canh = (
      <div className={`ct-canh ${buoc >= 2 ? 'gop' : ''}`}>
        <div className="ct-nhom nhom-a" style={cot(p.a)}>{chiSo(0, p.a).map((i) => vatO(i))}</div>
        {buoc >= 1 && <span className="ct-dau" aria-hidden>+</span>}
        {buoc >= 1 && <div className="ct-nhom nhom-b" style={cot(p.b)}>{chiSo(p.a, p.kq).map((i, k) => vatO(i, buoc === 1 ? 'bay-vao' : '', k * 180))}</div>}
      </div>
    )
  } else {
    const conLai = buoc >= 1 ? p.kq : p.a
    canh = (
      <div className="ct-canh">
        <div className="ct-nhom nhom-a" style={cot(conLai)}>{chiSo(0, conLai).map((i) => vatO(i))}</div>
        {buoc >= 1 && <span className="ct-dau mui-ten" aria-hidden>➜</span>}
        {buoc >= 1 && (
          <div className="ct-nhom nhom-bot" style={cot(p.b)} aria-label={`Bớt đi ${p.b}`}>
            {chiSo(p.kq, p.a).map((i, k) => vatO(i, buoc === 1 ? 'bay-ra' : '', k * 180))}
          </div>
        )}
      </div>
    )
  }

  const kyHieu = p.dau === '+' ? '+' : '−'
  const BUOC: { icon: string; chu: string; loi: string }[] = [
    { icon: '👀', chu: 'Có', loi: loiCo(p.a, vat) },
    { icon: p.dau === '+' ? '➕' : '➖', chu: p.dau === '+' ? 'Thêm' : 'Bớt', loi: loiThemBot(p, vat) },
    { icon: '👆', chu: 'Đếm', loi: loiHoiDem(p, vat)[0] },
    { icon: '✅', chu: 'Bằng', loi: xong ? loiPhepTinh(p) : 'Con chọn số đúng nhé' },
  ]
  const iBuoc = xong ? 4 : buoc

  return (
    <KhungMan di={props.di} tieuDe="Cộng trừ" lop="man-so-nc"
      ben={<button type="button" className="nut-tron" aria-label="Đếm cùng con" onClick={demCung}><BieuTuong ten="loa" /></button>}>
      {props.nav}
      <div className="dong-hoi so-dong-hoi">
        <span className="so-pham-vi" role="group" aria-label="Loại phép tính">
          {LOAI.map((l) => (
            <button key={l.id} type="button" className={l.id === loai ? 'dang-chon' : ''} aria-pressed={l.id === loai} aria-label={l.ten}
              onClick={() => { if (l.id !== loai) { setLoai(l.id); batDau(l.id, phamVi) } }}>{l.chu}</button>
          ))}
        </span>
        <span className="tien-do nho" aria-label={`Phép tính ${iLuot + 1} trên ${SO_LUOT}`}>
          {Array.from({ length: SO_LUOT }, (_, i) => i < iLuot ? '●' : '○').join('')}
        </span>
        <ChonPhamVi phamVi={phamVi} doi={(pv) => { setPhamVi(pv); batDau(loai, pv) }} />
      </div>

      <ol className="ct-buoc" aria-label={`Bước ${Math.min(iBuoc + 1, 4)} trên 4`}>
        {BUOC.map((b, i) => (
          <li key={i} className={i < iBuoc ? 'xong' : i === iBuoc ? 'dang' : ''}>
            <button type="button" onClick={() => doc([b.chu, b.loi])} aria-label={b.chu}>
              <span aria-hidden>{b.icon}</span> {b.chu}
            </button>
          </li>
        ))}
      </ol>

      <button type="button" className="ct-phep" onClick={docPhep} aria-label="Nghe phép tính">
        <span className="so-a">{p.a}</span>
        {buoc >= 1 && <><span className="dau">{kyHieu}</span><span className="so-b">{p.b}</span></>}
        {buoc >= 2 && <><span className="dau">=</span><span className={xong ? 'so-kq' : 'hoi'}>{xong ? p.kq : '?'}</span></>}
      </button>

      <section className={`ct-san ${p.dau === '+' ? 'cong' : 'tru'}`} style={{ '--tong': Math.max(cotHienThi(p.a) + cotHienThi(p.b), 3) } as CSSProperties} aria-label="Hình minh hoạ">{canh}</section>

      <div className="ct-duoi">
        {buoc < 2 && <button type="button" className="nut-chinh" aria-label="Bước tiếp" onClick={tiep}><BieuTuong ten="tiep" /></button>}
        {buoc === 2 && !demXong && <p className="ct-goi-y" aria-hidden>👆 {p.dau === '+' ? 'Đếm tất cả' : 'Đếm phần còn lại'}</p>}
        {buoc === 3 && !xong && (
          <div className="dh-chon">
            {luot.chon.map((x) => {
              const lop = [lac === x ? 'lac' : '', sai >= 2 && x === p.kq ? 'goi-y' : ''].join(' ')
              return <button key={x} type="button" className={`o-so-chon ${lop}`} aria-label={`Số ${docSo(x)}`} onClick={() => chonSo(x)}>{x}</button>
            })}
          </div>
        )}
        {xong && <button type="button" className="nut-chinh" aria-label="Phép tính mới" onClick={tiep}><BieuTuong ten="tiep" /></button>}
      </div>
    </KhungMan>
  )
}
