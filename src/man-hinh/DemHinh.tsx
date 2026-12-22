import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react'
import { doc, loiKhen, rung } from '../am-thanh.ts'
import { docSo } from '../logic/doc-so.ts'
import {
  cacLuaChon, daySoDem, doVatTiep, loiChamSai, loiCo, loiThuTu, luuPhamVi, nhipDem, phamViDaLuu, soCotDem,
  type DoVat, type PhamVi,
} from '../logic/dem-hinh.ts'
import { HoanThanh, KhungMan, NutLoa, type Di } from './chung.tsx'
import { BieuTuong } from './BieuTuong.tsx'

const SO_LUOT = 8

/** Một đồ vật để đếm. Đã đếm thì có huy hiệu số thứ tự (1, 2, 3…). */
export function VatDem(props: {
  vat: DoVat; so?: number; lop?: string; nhan: string; onClick?: () => void; tre?: number
}) {
  return (
    <button type="button" className={`vat-dem ${props.so ? 'da-dem' : ''} ${props.lop ?? ''}`}
      aria-label={props.nhan} onClick={props.onClick}
      style={props.tre !== undefined ? { animationDelay: `${props.tre}ms` } : undefined}>
      <span className="vat-hinh" aria-hidden>{props.vat.emoji}</span>
      {props.so !== undefined && <span className="vat-so" aria-hidden>{props.so}</span>}
    </button>
  )
}

/**
 * Nhắc cái phải đếm kế tiếp: bật khi bé chạm sai thứ tự, hoặc bé dừng lâu chưa đếm tiếp.
 * Đổi `khoa` (đếm thêm một cái, sang bước, sang lượt) thì tắt và chờ lại từ đầu.
 */
export function useNhacKe(khoa: string, choMs = 5000): [boolean, () => void] {
  const [nhac, setNhac] = useState('')
  useEffect(() => {
    const h = setTimeout(() => setNhac(khoa), choMs)
    return () => clearTimeout(h)
  }, [khoa, choMs])
  return [nhac === khoa, () => setNhac(khoa)]
}

/** Chọn phạm vi số: đến 5 hay đến 10. */
export function ChonPhamVi(props: { phamVi: PhamVi; doi: (p: PhamVi) => void }) {
  return (
    <span className="so-pham-vi" role="group" aria-label="Phạm vi số">
      {([5, 10] as const).map((p) => (
        <button key={p} type="button" className={p === props.phamVi ? 'dang-chon' : ''} aria-pressed={p === props.phamVi}
          aria-label={`Các số đến ${docSo(p)}`}
          onClick={() => { if (p !== props.phamVi) { luuPhamVi(p); props.doi(p) } }}>
          1–{p}
        </button>
      ))}
    </span>
  )
}

interface Luot { n: number; cot: number; vat: DoVat; chon: number[] }

function taoLuot(n: number, max: number, truoc?: DoVat): Luot {
  return { n, cot: soCotDem(n), vat: doVatTiep(truoc), chon: cacLuaChon(n, max) }
}

const loiHoi = (l: Luot) => [`Có mấy ${l.vat.ten}?`, ...loiThuTu(l.n, l.cot)]

/**
 * Đếm hình: số n có n đồ vật. Bé chạm từng đồ vật để đếm từ 1 (mỗi đồ vật hiện số thứ tự),
 * theo đúng thứ tự trái qua phải, trên xuống dưới; chạm nhảy cóc thì không tính và được nhắc.
 * Đếm xong mới chọn số. Chọn sai: app nhắc nhìn số ở đồ vật cuối cùng (số cuối cùng đếm
 * được chính là số đồ vật).
 */
export function DemHinh(props: { di: Di; nav: ReactNode }) {
  const [phamVi, setPhamVi] = useState<PhamVi>(phamViDaLuu)
  const [day, setDay] = useState(() => daySoDem(SO_LUOT, phamVi))
  const [iLuot, setILuot] = useState(0)
  const [luot, setLuot] = useState<Luot>(() => taoLuot(day[0], phamVi))
  const [dem, setDem] = useState(0)
  const [sai, setSai] = useState(0)
  const [sao, setSao] = useState(0)
  const [lac, setLac] = useState<number>()
  const [dung, setDung] = useState(false)
  const lanLuot = useRef(0)

  const [nhac, batNhac] = useNhacKe(`${iLuot}-${dem}`)

  useEffect(() => { doc(loiHoi(luot)) }, [luot])

  const batDau = (pv: PhamVi) => {
    const d = daySoDem(SO_LUOT, pv)
    lanLuot.current++
    setDay(d); setILuot(0); setSao(0); setSai(0); setDem(0); setDung(false)
    setLuot(taoLuot(d[0], pv, luot.vat))
  }

  const sangLuot = () => {
    const moi = iLuot + 1
    lanLuot.current++
    setILuot(moi); setSai(0); setDem(0); setDung(false)
    if (moi < SO_LUOT) setLuot(taoLuot(day[moi], phamVi, luot.vat))
  }

  if (iLuot >= SO_LUOT) {
    return <HoanThanh di={props.di} tieuDe="Đếm hình" sao={sao} choiLai={() => batDau(phamVi)} />
  }

  const { n, cot, vat } = luot
  const demXong = dem >= n

  const chamVat = (i: number) => {
    if (dung) return
    if (i < dem) { doc(docSo(i + 1)); return }
    if (i > dem) { batNhac(); doc(loiChamSai(i, dem, cot)); return }
    rung()
    const moi = dem + 1
    setDem(moi)
    if (moi === n) doc([docSo(n), `Có mấy ${vat.ten}?`, 'Con chạm vào số đúng nhé'])
    else doc(docSo(moi))
  }

  const demCung = () => {
    if (dung) return
    rung()
    setDem(0)
    doc([...nhipDem(n), 'Con chạm vào số đúng nhé'], {
      khiDocNhip: (i) => { if (i < n) setDem(i + 1) },
    })
  }

  const chonSo = (x: number) => {
    if (dung) return
    if (!demXong) { batNhac(); doc([`Con đếm hết các ${vat.ten} trước nhé`]); return }
    if (x === n) {
      rung([10, 40, 10])
      setDung(true)
      if (sai === 0) setSao((s) => s + 1)
      const cua = lanLuot.current
      doc([loiKhen(), loiCo(n, vat)]).then(() => setTimeout(() => { if (cua === lanLuot.current) sangLuot() }, 500))
      return
    }
    setSai((s) => s + 1)
    setLac(x)
    setTimeout(() => setLac(undefined), 450)
    doc([`Đây là số ${docSo(x)}`, `Con nhìn số ở ${vat.ten} cuối cùng nhé`])
  }

  // Cái đầu mỗi hàng luôn được chỉ sẵn để bé biết bắt đầu từ đâu.
  const chiKe = dem % cot === 0 || nhac
  const soHang = Math.ceil(n / cot)
  const ben = (
    <button type="button" className="nut-tron" aria-label="Đếm cùng con" onClick={demCung}><BieuTuong ten="loa" /></button>
  )

  return (
    <KhungMan di={props.di} tieuDe="Đếm hình" ben={ben} lop="man-so-nc">
      {props.nav}
      <div className="dong-hoi so-dong-hoi">
        <NutLoa noiDung={loiHoi(luot)} />
        <span className="tien-do nho" aria-label={`Lượt ${iLuot + 1} trên ${SO_LUOT}`}>
          {Array.from({ length: SO_LUOT }, (_, i) => i < iLuot ? '●' : '○').join('')}
        </span>
        <ChonPhamVi phamVi={phamVi} doi={(p) => { setPhamVi(p); batDau(p) }} />
      </div>
      <section className="dh-vat" style={{ '--cot': cot } as CSSProperties} aria-label={`Các ${vat.ten}`}>
        {cot > 1 && Array.from({ length: soHang }, (_, h) => (
          <span key={`hang-${h}`} style={{ gridRow: h + 1 }} aria-hidden
            className={`dh-hang ${demXong || h < Math.floor(dem / cot) ? 'xong' : h === Math.floor(dem / cot) ? 'dang' : ''}`}>
            <BieuTuong ten="tiep" />
          </span>
        ))}
        {Array.from({ length: n }, (_, i) => {
          const daDem = i < dem
          const lop = [
            dung ? 'dung' : '', sai > 0 && !dung && i === dem - 1 ? 'goi-y' : '', i === dem && chiKe ? 'ke-tiep' : '',
          ].join(' ')
          return (
            <div key={`${iLuot}-${i}`} style={{ gridRow: Math.floor(i / cot) + 1, gridColumn: (i % cot) + (cot > 1 ? 2 : 1) }}>
              <VatDem vat={vat} so={daDem ? i + 1 : undefined} lop={lop}
                nhan={daDem ? `${vat.ten} số ${i + 1}` : vat.ten} onClick={() => chamVat(i)} />
            </div>
          )
        })}
      </section>
      <div className={`dh-chon ${demXong ? '' : 'cho'}`}>
        {luot.chon.map((x) => {
          const lop = [lac === x ? 'lac' : '', dung && x === n ? 'dung' : '', sai >= 2 && !dung && x === n ? 'goi-y' : ''].join(' ')
          return (
            <button key={x} type="button" className={`o-so-chon ${lop}`} aria-label={`Số ${docSo(x)}`} onClick={() => chonSo(x)}>
              {x}
            </button>
          )
        })}
      </div>
    </KhungMan>
  )
}
