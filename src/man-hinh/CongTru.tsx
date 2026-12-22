import { useEffect, useState, type CSSProperties, type ReactNode } from 'react'
import { doc, loiKhen, rung } from '../am-thanh.ts'
import { docSo } from '../logic/doc-so.ts'
import {
  cacLuaChon, cacPhanDem, doVatTiep, LOI_PHAN_KE, LOI_PHAN_NAY, loiChamSai, loiCo, loiHoiDem, loiPhepTinh, loiThemBot,
  loiThuTu, nhipDem, phamViDaLuu, taoPhepTinh,
  type Dau, type DoVat, type PhamVi, type PhepTinh,
} from '../logic/dem-hinh.ts'
import { HoanThanh, KhungMan, type Di } from './chung.tsx'
import { ChonPhamVi, useNhacKe, VatDem } from './DemHinh.tsx'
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

/** Số cột cho một nhóm đồ vật: ≤3 một hàng, nhiều hơn thì chia hai hàng. */
const cotHienThi = (n: number) => n <= 3 ? n : Math.ceil(n / 2)
const cot = (n: number) => ({ '--cot': cotHienThi(n) }) as CSSProperties

/** Dòng nhắc dưới hình khi bé đang đếm, theo bước. */
const CHU_DEM: Record<Dau, string[]> = {
  '+': ['Đếm phần đầu', 'Đếm phần thêm', 'Đếm tất cả'],
  '-': ['Đếm tất cả', 'Đếm phần bớt đi', 'Đếm phần còn lại'],
}

const hoiBangMay = (p: PhepTinh) => `${docSo(p.a)} ${p.dau === '+' ? 'cộng' : 'trừ'} ${docSo(p.b)} bằng mấy?`

/**
 * Cộng trừ bằng hình, đi từng bước để bé thấy phép tính "làm" gì:
 * 1. Có: hiện a đồ vật, bé đếm rồi app nói "Có ba quả táo".
 * 2. Thêm / Bớt: cộng thì b đồ vật mới bay vào nhóm thứ hai; trừ thì b đồ vật bị gạch, dời sang ô "bớt đi". Bé đếm nhóm này.
 * 3. Đếm: cộng thì gộp hai nhóm lại, bé đếm hết nhóm đầu rồi mới đếm tiếp nhóm thêm; trừ thì bé đếm số còn lại.
 * 4. Kết quả: bé chọn số, phép tính hiện đủ và app đọc "Ba cộng hai bằng năm".
 * Mỗi bước phải đếm xong mới sang bước sau; trong một nhóm đếm từ trái qua phải, trên xuống dưới (xem cacPhanDem).
 * Phép tính ở trên lớn dần theo bước: 3 → 3 + 2 → 3 + 2 = ? → 3 + 2 = 5.
 */
export function CongTru(props: { di: Di; nav: ReactNode }) {
  const [phamVi, setPhamVi] = useState<PhamVi>(phamViDaLuu)
  const [loai, setLoai] = useState<LoaiPhep>('+')
  const [iLuot, setILuot] = useState(0)
  const [luot, setLuot] = useState<Luot>(() => taoLuot('+', phamVi))
  const [buoc, setBuoc] = useState<Buoc>(0)
  const [dem, setDem] = useState(0)
  const [sai, setSai] = useState(0)
  const [sao, setSao] = useState(0)
  const [lac, setLac] = useState<number>()
  const [xong, setXong] = useState(false)
  const [nhac, batNhac] = useNhacKe(`${iLuot}-${buoc}-${dem}`)

  const { p, vat } = luot

  useEffect(() => {
    doc([`Có mấy ${luot.vat.ten}?`, ...loiThuTu(luot.p.a, cotHienThi(luot.p.a))])
  }, [luot])

  const moiLuot = (l: Luot) => {
    setBuoc(0); setDem(0); setSai(0); setXong(false); setLac(undefined)
    setLuot(l)
  }

  const batDau = (lp: LoaiPhep, pv: PhamVi) => {
    setILuot(0); setSao(0)
    moiLuot(taoLuot(lp, pv, luot))
  }

  if (iLuot >= SO_LUOT) {
    return <HoanThanh di={props.di} tieuDe="Cộng trừ" sao={sao} choiLai={() => batDau(loai, phamVi)} />
  }

  // Các đồ vật phải đếm ở bước này luôn liền nhau: dau, dau + 1, …
  const phan = cacPhanDem(p, buoc)
  const dau = phan[0].tu
  const soDem = phan[phan.length - 1].den - dau
  const demXong = dem >= soDem
  const ke = dau + dem
  const phanDang = demXong ? undefined : phan.find((x) => ke < x.den)

  /** Lời nói ngay khi vừa đếm xong bước này. */
  const loiXongBuoc = buoc === 0 ? loiCo(p.a, vat) : buoc === 1 ? loiThemBot(p, vat) : hoiBangMay(p)

  const tiep = () => {
    rung()
    if (xong) {
      const moi = iLuot + 1
      setILuot(moi)
      if (moi < SO_LUOT) moiLuot(taoLuot(loai, phamVi, luot))
      return
    }
    setDem(0)
    if (buoc === 0) { setBuoc(1); doc([loiThemBot(p, vat), 'Con chạm để đếm nhé']) }
    else if (buoc === 1) { setBuoc(2); doc(loiHoiDem(p, vat)) }
  }

  const chamVat = (i: number) => {
    if (xong) return
    if (i >= dau && i < ke) { doc(docSo(i - dau + 1)); return }
    if (p.dau === '-' && buoc >= 2 && i >= p.kq) { doc(`${vat.ten[0].toUpperCase()}${vat.ten.slice(1)} này bớt đi rồi`); return }
    if (!phanDang) { doc(vat.ten); return }
    if (i !== ke) {
      batNhac()
      const cungPhan = i >= phanDang.tu && i < phanDang.den
      doc(cungPhan ? loiChamSai(i - phanDang.tu, ke - phanDang.tu, cotHienThi(phanDang.den - phanDang.tu)) : LOI_PHAN_NAY)
      return
    }
    rung()
    const moi = dem + 1
    setDem(moi)
    if (moi === soDem) {
      if (buoc === 2) setBuoc(3)
      doc([docSo(moi), loiXongBuoc])
    } else if (ke + 1 === phanDang.den) doc([docSo(moi), LOI_PHAN_KE])
    else doc(docSo(moi))
  }

  const demCung = () => {
    if (xong) return
    rung()
    setDem(0)
    doc([...nhipDem(soDem), loiXongBuoc], {
      khiDocNhip: (i) => {
        if (i < soDem) setDem(i + 1)
        if (i === soDem && buoc === 2) setBuoc(3)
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

  // Cái đầu mỗi hàng của phần đang đếm luôn được chỉ sẵn.
  const chiKe = phanDang !== undefined && (nhac || (ke - phanDang.tu) % cotHienThi(phanDang.den - phanDang.tu) === 0)
  const lopPhan = (tu: number) => phanDang === undefined ? '' : phanDang.tu === tu ? 'dang-dem' : ke > tu ? '' : 'cho-dem'
  const vatO = (i: number, lopThem = '', tre?: number) => {
    const daDem = i >= dau && i < ke
    const lop = [
      lopThem, i === ke && chiKe ? 'ke-tiep' : '', xong && i < soDem ? 'dung' : '', sai > 0 && !xong && i === ke - 1 ? 'goi-y' : '',
    ].join(' ')
    return (
      <VatDem key={`${iLuot}-${i}`} vat={vat} so={daDem ? i - dau + 1 : undefined} lop={lop} tre={tre}
        nhan={daDem ? `${vat.ten} số ${i - dau + 1}` : vat.ten} onClick={() => chamVat(i)} />
    )
  }

  const chiSo = (tu: number, den: number) => Array.from({ length: den - tu }, (_, k) => tu + k)
  let canh: ReactNode
  if (p.dau === '+') {
    canh = (
      <div className={`ct-canh ${buoc >= 2 ? 'gop' : ''}`}>
        <div className={`ct-nhom nhom-a ${lopPhan(0)}`} style={cot(p.a)}>{chiSo(0, p.a).map((i) => vatO(i))}</div>
        {buoc >= 1 && <span className="ct-dau" aria-hidden>+</span>}
        {buoc >= 1 && <div className={`ct-nhom nhom-b ${lopPhan(p.a)}`} style={cot(p.b)}>{chiSo(p.a, p.kq).map((i, k) => vatO(i, buoc === 1 ? 'bay-vao' : '', k * 180))}</div>}
      </div>
    )
  } else {
    const conLai = buoc >= 1 ? p.kq : p.a
    canh = (
      <div className="ct-canh">
        <div className={`ct-nhom nhom-a ${lopPhan(0)}`} style={cot(conLai)}>{chiSo(0, conLai).map((i) => vatO(i))}</div>
        {buoc >= 1 && <span className="ct-dau mui-ten" aria-hidden>➜</span>}
        {buoc >= 1 && (
          <div className={`ct-nhom nhom-bot ${buoc === 1 ? lopPhan(p.kq) : ''}`} style={cot(p.b)} aria-label={`Bớt đi ${p.b}`}>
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

      <section className={`ct-san ${p.dau === '+' ? 'phep-cong' : 'phep-tru'}`} style={{ '--tong': Math.max(cotHienThi(p.a) + cotHienThi(p.b), 3) } as CSSProperties} aria-label="Hình minh hoạ">{canh}</section>

      <div className="ct-duoi">
        {buoc < 2 && demXong && <button type="button" className="nut-chinh" aria-label="Bước tiếp" onClick={tiep}><BieuTuong ten="tiep" /></button>}
        {buoc < 3 && !demXong && <p className="ct-goi-y" aria-hidden>👆 {CHU_DEM[p.dau][buoc]}</p>}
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
