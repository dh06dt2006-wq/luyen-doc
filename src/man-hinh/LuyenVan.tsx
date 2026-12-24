import { useEffect, useMemo, useState } from 'react'
import { doc, loiKhen, rung } from '../am-thanh.ts'
import type { ManHinh } from '../App.tsx'
import type { DuLieuApp } from '../du-lieu.ts'
import { tachTieng, taoTraCuu, type Tieng, type TuCoHinh } from '../engine/noi-dung.ts'
import {
  cauDocDuoc, docDuocHet, luaChonBac, phanKhac, taoCauDocTu, taoCauTach, taoCauTimVan, taoThang, tiengLuyen, toVanTrongTu, vanTimDuoc,
  type CauDocTu, type CauTach, type CauTimVan, type Phan,
} from '../logic/luyen-van.ts'
import { chayMayGhep } from '../logic/may-ghep.ts'
import { ghiTraLoi } from '../logic/tien-do.ts'
import { tron } from '../logic/tro-choi.ts'
import { HoanThanh, KhungMan, NutLoa, nutLui, NutVeGhepVan, type Di } from './chung.tsx'
import { usePhamViGhep } from './GhepVan.tsx'
import { MiengNoi } from './MiengNoi.tsx'

const O: { man: ManHinh; bieuTuong: string; ten: string; mau: string }[] = [
  { man: 'bang-chu', bieuTuong: '🔠', ten: 'Bảng chữ di động', mau: 'var(--o-duong)' },
  { man: 'may-ghep', bieuTuong: '🧩', ten: 'Máy ghép vần', mau: 'var(--o-vang)' },
  { man: 'nghe-ghep', bieuTuong: '👂', ten: 'Nghe rồi ghép', mau: 'var(--o-la)' },
  { man: 'tranh-ghep', bieuTuong: '🖼️', ten: 'Nhìn tranh ghép', mau: 'var(--o-cam)' },
  { man: 'tach-tieng', bieuTuong: '✂️', ten: 'Tách tiếng', mau: 'var(--o-troi)' },
  { man: 'thang-chu', bieuTuong: '🪜', ten: 'Thang chữ', mau: 'var(--o-tim)' },
  { man: 'tim-van', bieuTuong: '🔎', ten: 'Tìm vần', mau: 'var(--o-cham)' },
  { man: 'doc-tu', bieuTuong: '📖', ten: 'Đọc từ và câu', mau: 'var(--o-do)' },
]

/** Module 2: các trò luyện ghép vần. */
export function LuyenVan(props: { di: Di }) {
  return (
    <KhungMan di={props.di} tieuDe="Ghép vần">
      <nav className="luoi-o">
        {O.map((o) => (
          <button key={o.man} type="button" className="o-lon" style={{ background: o.mau }}
            onClick={() => { doc(o.ten); props.di(o.man) }}>
            <span className="bieu-tuong" aria-hidden>{o.bieuTuong}</span>
            <span className="ten-o">{o.ten}</span>
          </button>
        ))}
      </nav>
    </KhungMan>
  )
}

/** Dữ liệu chung cho các trò: phạm vi đã học, tra cứu, tiếng luyện được. */
function useLuyen(dl: DuLieuApp) {
  const pv = usePhamViGhep(dl)
  const traCuu = useMemo(() => taoTraCuu(dl.tieng), [dl])
  const ds = useMemo(() => tiengLuyen(dl.tieng, pv.mo), [dl, pv.mo])
  return { pv, traCuu, ds }
}

function nhipDanhVan(dl: DuLieuApp, t: Tieng): string[] {
  const kq = chayMayGhep(dl, t.amDau, t.van, t.thanh)
  return kq?.hopLe ? [...kq.nhipVan, ...kq.nhip] : [t.tieng]
}

function tenAm(dl: DuLieuApp, am: string): string {
  return dl.amDau.find((a) => a.am === am)?.tenDoc || am
}

function TienDoSao(props: { so: number; tong: number }) {
  return <p className="tien-do">{'⭐'.repeat(props.so)}<span className="mo">{'☆'.repeat(Math.max(0, props.tong - props.so))}</span></p>
}

function ChuaDuNoiDung(props: { di: Di; tieuDe: string; lui?: () => void }) {
  return (
    <KhungMan di={props.di} tieuDe={props.tieuDe} lui={nutLui(props.lui)} ben={<NutVeGhepVan di={props.di} />}>
      <section className="hoan-thanh"><p className="sao-lon" aria-label="Con học thêm bài rồi chơi nhé">📖</p></section>
    </KhungMan>
  )
}

// ---------- Tách tiếng ----------

const SO_CAU_TACH = 5

/** Nghe một tiếng (kèm tranh, ví dụ), chọn âm đầu rồi chọn vần, như mô hình hai ô trong sách. */
export function TachTieng(props: { dl: DuLieuApp; di: Di; lui?: () => void }) {
  const { dl } = props
  const { ds } = useLuyen(dl)
  const [cau, setCau] = useState<CauTach | undefined>(() => taoCauTach(ds))
  const [so, setSo] = useState(0)
  const [da, setDa] = useState<{ amDau?: string; van?: string }>({})
  const [lac, setLac] = useState<string>()
  const [sai, setSai] = useState(false)

  const dich = cau?.dich
  const loiDe = dich ? [dich.tieng, dich.viDu ?? ''].filter(Boolean) : []
  useEffect(() => { if (dich) doc(['Tiếng', ...loiDe, 'Con tìm âm đầu']) }, [dich]) // eslint-disable-line react-hooks/exhaustive-deps

  const tieuDe = 'Tách tiếng'
  if (!cau || !dich) return <ChuaDuNoiDung di={props.di} tieuDe={tieuDe} lui={props.lui} />
  if (so >= SO_CAU_TACH) {
    return <HoanThanh di={props.di} tieuDe={tieuDe} lui={nutLui(props.lui)} sao={so} ben={<NutVeGhepVan di={props.di} />}
      choiLai={() => { setSo(0); setDa({}); setCau(taoCauTach(ds)) }} />
  }

  const buoc: 'amDau' | 'van' = da.amDau === undefined ? 'amDau' : 'van'
  const chon = (x: string) => {
    if (da.van) return
    if (x === dich[buoc]) {
      const moi = { ...da, [buoc]: x }
      setDa(moi)
      if (buoc === 'amDau') doc([tenAm(dl, x), 'Đúng rồi', 'Con tìm vần'])
      else {
        ghiTraLoi(`tieng:${dich.tieng}`, !sai)
        doc([...nhipDanhVan(dl, dich), loiKhen()]).then(() => {
          setSo((s) => s + 1); setDa({}); setSai(false); setCau(taoCauTach(ds, Math.random, dich.tieng))
        })
      }
    } else {
      setLac(x); setSai(true); rung([30, 40, 30])
      doc([buoc === 'amDau' ? tenAm(dl, x) : x, 'Chưa đúng', 'Con nghe lại nhé', dich.tieng])
      setTimeout(() => setLac(undefined), 500)
    }
  }
  const luaChon = buoc === 'amDau' ? cau.amDau : cau.van

  return (
    <KhungMan di={props.di} tieuDe={tieuDe} lui={nutLui(props.lui)} ben={<NutVeGhepVan di={props.di} />}>
      <TienDoSao so={so} tong={SO_CAU_TACH} />
      <section className="de-tach">
        {dich.hinh && <span className="hinh-ket-qua" aria-hidden>{dich.hinh}</span>}
        <span className="tieng-lon">{dich.tieng}</span>
        <NutLoa noiDung={loiDe} />
      </section>
      <section className="mo-hinh-tieng" aria-label="Âm đầu và vần">
        <span className={`o-mo-hinh ${buoc === 'amDau' ? 'dang' : 'da'}`}>{da.amDau ?? '?'}</span>
        <span className={`o-mo-hinh rong ${buoc === 'van' && !da.van ? 'dang' : ''} ${da.van ? 'da' : ''}`}>{da.van ?? '?'}</span>
      </section>
      <section className={`luoi-lua-chon so-${luaChon.length}`}>
        {luaChon.map((x) => (
          <button key={buoc + x} type="button" onClick={() => chon(x)}
            className={`o-chu to ${lac === x ? 'lac' : ''} ${da[buoc] === x ? 'dung' : ''}`}>{x}</button>
        ))}
      </section>
    </KhungMan>
  )
}

// ---------- Thang chữ ----------

const DO_DAI_THANG = 6
const LOI_DOI: Record<Phan, string> = { amDau: 'Đổi âm đầu', van: 'Đổi vần', thanh: 'Đổi dấu' }

/** Leo thang: mỗi bậc đổi một phần (âm đầu, vần hoặc dấu) để ra tiếng mới. ba → bà → cà → cá. */
export function ThangChu(props: { dl: DuLieuApp; di: Di; lui?: () => void }) {
  const { ds } = useLuyen(props.dl)
  const taoMoi = () => taoThang(ds, DO_DAI_THANG)
  const [thang, setThang] = useState<Tieng[]>(taoMoi)
  const [bac, setBac] = useState(1)
  const [lac, setLac] = useState<string>()
  const [dung, setDung] = useState<string>()

  const hienTai = thang[bac - 1]
  const dich = thang[bac] as Tieng | undefined
  const luaChon = useMemo(() => (hienTai && dich ? luaChonBac(hienTai, dich, ds) : []), [hienTai, dich, ds])
  const phan = hienTai && dich ? phanKhac(hienTai, dich) : undefined
  const loiDe = dich && phan ? [LOI_DOI[phan], `${hienTai.tieng} thành ${dich.tieng}`] : []
  useEffect(() => { if (loiDe.length) doc(loiDe) }, [bac, thang]) // eslint-disable-line react-hooks/exhaustive-deps

  const tieuDe = 'Thang chữ'
  if (thang.length < 3) return <ChuaDuNoiDung di={props.di} tieuDe={tieuDe} lui={props.lui} />
  if (!dich) {
    return <HoanThanh di={props.di} tieuDe={tieuDe} lui={nutLui(props.lui)} sao={thang.length - 1} ben={<NutVeGhepVan di={props.di} />}
      choiLai={() => { setThang(taoMoi()); setBac(1) }} />
  }

  const chon = (t: Tieng) => {
    if (dung) return
    if (t.tieng === dich.tieng) {
      setDung(t.tieng)
      doc([t.tieng, loiKhen()]).then(() => { setDung(undefined); setBac((b) => b + 1) })
    } else {
      setLac(t.tieng); rung([30, 40, 30])
      doc(['Đây là', t.tieng, 'Con tìm', dich.tieng])
      setTimeout(() => setLac(undefined), 500)
    }
  }

  return (
    <KhungMan di={props.di} tieuDe={tieuDe} lui={nutLui(props.lui)} ben={<NutVeGhepVan di={props.di} />}>
      <ol className="bac-thang" aria-label="Các bậc đã leo">
        {thang.slice(0, bac).map((t, i) => (
          <li key={t.tieng} className={i === bac - 1 ? 'dang' : ''}>{t.tieng}</li>
        ))}
        <li className="trong" aria-hidden>?</li>
      </ol>
      <p className="loi-doi">{phan && LOI_DOI[phan]} <NutLoa noiDung={loiDe} /></p>
      <section className={`luoi-lua-chon so-${luaChon.length}`}>
        {luaChon.map((t) => (
          <button key={t.tieng} type="button" onClick={() => chon(t)}
            className={`o-chu to ${lac === t.tieng ? 'lac' : ''} ${dung === t.tieng ? 'dung' : ''}`}>{t.tieng}</button>
        ))}
      </section>
    </KhungMan>
  )
}

// ---------- Tìm vần ----------

const SO_CAU_TIM = 4

/** Nghe một vần, chạm mọi tranh có tiếng chứa vần đó. */
export function TimVan(props: { dl: DuLieuApp; di: Di; lui?: () => void }) {
  const { dl } = props
  const { pv, traCuu } = useLuyen(dl)
  const vanDuoc = useMemo(() => {
    const ganDay = vanTimDuoc(pv.ganDay.van, dl.tuCoHinh, traCuu)
    return ganDay.length >= 2 ? ganDay : vanTimDuoc(dl.van.filter((v) => pv.mo.van.has(v.van)).map((v) => v.van), dl.tuCoHinh, traCuu)
  }, [dl, pv, traCuu])
  const taoCau = (tru?: string) => {
    const ds = vanDuoc.filter((v) => v !== tru)
    const van = tron(ds.length ? ds : vanDuoc)[0]
    return van ? taoCauTimVan(van, dl.tuCoHinh, traCuu) : undefined
  }
  const [cau, setCau] = useState<CauTimVan | undefined>(() => taoCau())
  const [so, setSo] = useState(0)
  const [daChon, setDaChon] = useState<Set<string>>(new Set())
  // Tranh bé đã chạm (đúng hay sai): hiện chữ dưới tranh, tranh đúng tô màu phần vần.
  const [daCham, setDaCham] = useState<Set<string>>(new Set())
  const [lac, setLac] = useState<string>()

  useEffect(() => { setDaCham(new Set()); if (cau) doc(['Con tìm tranh có vần', cau.van]) }, [cau])

  const tieuDe = 'Tìm vần'
  if (!cau) return <ChuaDuNoiDung di={props.di} tieuDe={tieuDe} lui={props.lui} />
  if (so >= SO_CAU_TIM) {
    return <HoanThanh di={props.di} tieuDe={tieuDe} lui={nutLui(props.lui)} sao={so} ben={<NutVeGhepVan di={props.di} />}
      choiLai={() => { setSo(0); setDaChon(new Set()); setCau(taoCau()) }} />
  }
  const canTim = cau.o.filter((o) => o.dung).length

  const chon = (o: TuCoHinh & { dung: boolean }) => {
    if (daChon.has(o.tu) || daChon.size >= canTim) return
    setDaCham((d) => new Set(d).add(o.tu))
    if (o.dung) {
      const moi = new Set(daChon).add(o.tu)
      setDaChon(moi)
      if (moi.size >= canTim) {
        doc([o.tu, loiKhen()]).then(() => { setSo((s) => s + 1); setDaChon(new Set()); setCau(taoCau(cau.van)) })
      } else doc([o.tu, 'có vần', cau.van])
    } else {
      setLac(o.tu); rung([30, 40, 30])
      doc([o.tu, 'không có vần', cau.van])
      setTimeout(() => setLac(undefined), 500)
    }
  }

  return (
    <KhungMan di={props.di} tieuDe={tieuDe} lui={nutLui(props.lui)} ben={<NutVeGhepVan di={props.di} />}>
      <TienDoSao so={so} tong={SO_CAU_TIM} />
      <p className="dong-hoi"><span className="van-lon">{cau.van}</span><NutLoa noiDung={['Con tìm tranh có vần', cau.van]} /></p>
      <section className="luoi-hinh">
        {cau.o.map((o) => {
          const doc_ = docDuocHet(o.tu, traCuu, pv.mo)
          const cham = daCham.has(o.tu)
          return (
            <button key={o.tu} type="button" onClick={() => chon(o)} aria-label={o.tu}
              className={`o-hinh ${lac === o.tu ? 'lac' : ''} ${daChon.has(o.tu) ? 'dung' : ''} ${cham && !o.dung ? 'da-sai' : ''}`}>
              <span className="hinh" aria-hidden>{o.hinh}</span>
              {cham && o.dung ? (
                <span className="chu-tu">
                  {toVanTrongTu(o.tu, cau.van, traCuu).map((d, i) => d.dam ? <b key={i} className="van-to">{d.chu}</b> : <span key={i}>{d.chu}</span>)}
                </span>
              ) : (doc_ || cham) && <span className="chu-tu">{o.tu}</span>}
            </button>
          )
        })}
      </section>
    </KhungMan>
  )
}

// ---------- Đọc từ và câu ----------

const SO_TU = 4
const SO_CAU_DOC = 2

/** Bé tự đọc từ rồi chọn tranh đúng; sau đó đọc câu ngắn, chạm từng tiếng để nghe. */
export function DocTu(props: { dl: DuLieuApp; di: Di; lui?: () => void }) {
  const { dl } = props
  const { pv, traCuu } = useLuyen(dl)
  const tuDoc = useMemo(() => {
    const duoc = dl.tuCoHinh.filter((t) => docDuocHet(t.tu, traCuu, pv.mo))
    return duoc.length >= 4 ? duoc : dl.tuCoHinh
  }, [dl, traCuu, pv.mo])
  const dsCau = useMemo(() => cauDocDuoc(dl, traCuu, pv.mo), [dl, traCuu, pv.mo])
  const chonCau = () => tron(dsCau.slice(0, 40)).slice(0, SO_CAU_DOC)

  const [buoc, setBuoc] = useState(0)
  const [cauTu, setCauTu] = useState<CauDocTu | undefined>(() => taoCauDocTu(tuDoc, dl.tuCoHinh))
  const [cauDoc, setCauDoc] = useState<string[]>(chonCau)
  const [lac, setLac] = useState<string>()
  const [dung, setDung] = useState<string>()
  const [dangDoc, setDangDoc] = useState<number>()

  const tong = SO_TU + cauDoc.length
  const tieuDe = 'Đọc từ và câu'
  useEffect(() => {
    if (buoc < SO_TU && cauTu) doc('Con đọc rồi chọn tranh nhé')
    else if (buoc < tong) doc('Con đọc câu này nhé')
  }, [buoc]) // eslint-disable-line react-hooks/exhaustive-deps

  if (!cauTu) return <ChuaDuNoiDung di={props.di} tieuDe={tieuDe} lui={props.lui} />
  if (buoc >= tong) {
    return <HoanThanh di={props.di} tieuDe={tieuDe} lui={nutLui(props.lui)} sao={tong} ben={<NutVeGhepVan di={props.di} />}
      choiLai={() => { setBuoc(0); setCauTu(taoCauDocTu(tuDoc, dl.tuCoHinh)); setCauDoc(chonCau()) }} />
  }

  if (buoc < SO_TU) {
    const chon = (t: TuCoHinh) => {
      if (dung) return
      if (t.tu === cauTu.dich.tu) {
        setDung(t.tu)
        doc([t.tu, loiKhen()]).then(() => {
          setDung(undefined); setBuoc((b) => b + 1); setCauTu(taoCauDocTu(tuDoc, dl.tuCoHinh, Math.random, t.tu))
        })
      } else {
        setLac(t.tu); rung([30, 40, 30])
        doc(['Tranh này là', t.tu, 'Con đọc lại nhé'])
        setTimeout(() => setLac(undefined), 500)
      }
    }
    return (
      <KhungMan di={props.di} tieuDe={tieuDe} lui={nutLui(props.lui)} ben={<NutVeGhepVan di={props.di} />}>
        <TienDoSao so={buoc} tong={tong} />
        <section className="the-tieng co-mat">
          <MiengNoi />
          <span className="tieng-lon tu-doc">{cauTu.dich.tu}</span>
          <NutLoa noiDung={tachTieng(cauTu.dich.tu).length > 1 ? [...tachTieng(cauTu.dich.tu), cauTu.dich.tu] : cauTu.dich.tu} nhan="Nghe gợi ý" />
        </section>
        <section className="luoi-hinh">
          {cauTu.luaChon.map((t) => (
            <button key={t.tu} type="button" onClick={() => chon(t)} aria-label={`Tranh ${t.hinh}`}
              className={`o-hinh ${lac === t.tu ? 'lac' : ''} ${dung === t.tu ? 'dung' : ''}`}>
              <span className="hinh" aria-hidden>{t.hinh}</span>
            </button>
          ))}
        </section>
      </KhungMan>
    )
  }

  const cau = cauDoc[buoc - SO_TU]
  const tieng = tachTieng(cau)
  return (
    <KhungMan di={props.di} tieuDe={tieuDe} lui={nutLui(props.lui)} ben={<NutVeGhepVan di={props.di} />}>
      <TienDoSao so={buoc} tong={tong} />
      <MiengNoi lop="to" />
      <p className="cau-lon">
        {cau.split(/\s+/).map((tu, i) => (
          <button key={i} type="button" className={`tieng-cau ${dangDoc === i ? 'dang-doc' : ''}`} onClick={() => doc(tieng[i])}>{tu}</button>
        ))}
      </p>
      <div className="hang-nut-doc">
        <NutLoa noiDung={[tieng]} nhan="Nghe cả câu" />
        <button type="button" className="nut-chinh" aria-label="Con đọc xong rồi"
          onClick={() => doc([tieng], { khiDocNhip: setDangDoc }).then(() => { setDangDoc(undefined); doc(loiKhen()); setBuoc((b) => b + 1) })}>✅</button>
      </div>
    </KhungMan>
  )
}
