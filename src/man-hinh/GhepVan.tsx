import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { doc, loiKhen, rung } from '../am-thanh.ts'
import type { DuLieuApp } from '../du-lieu.ts'
import { tachTieng, type Tieng } from '../engine/noi-dung.ts'
import type { ThanhId } from '../engine/thanh.ts'
import { chayMayGhep, goiYGan, loiKetQua } from '../logic/may-ghep.ts'
import { docDuoc, phamViGhep, type DaMo, type PhamViGhep } from '../logic/mo-khoa.ts'
import { ghiTraLoi, useTienDo } from '../logic/tien-do.ts'
import { DauThanh, KhungMan, NutLoa, NutVeGhepVan, type Di } from './chung.tsx'
import { BieuTuong } from './BieuTuong.tsx'
import { MiengNoi } from './MiengNoi.tsx'

type Lan = 'amDau' | 'van' | 'thanh'
type Chon = { amDau?: string; van?: string; thanh?: ThanhId }
const SO_NHIEM_VU = 5

/**
 * Module 2: máy ghép vần.
 * - Tự do: ba làn âm đầu + vần + thanh → tiếng. Tiếng có nghĩa thì đọc kèm từ ví dụ và hiện tranh;
 *   tiếng chỉ đúng chính tả mà không dùng thì nhắc nhẹ và gợi ý tiếng gần đó.
 * - Nghe rồi ghép: nghe một tiếng có nghĩa ("gà, con gà") rồi ghép lại.
 * - Nhìn tranh ghép: thấy tranh (🐔), tự nghĩ ra tiếng rồi ghép; nút loa là gợi ý.
 * Làn chỉ hiện những gì đã học tới bài đang học; mỗi làn hiện sẵn vài nút mới nhất, còn lại mở bằng nút "＋".
 */
export function GhepVan(props: { dl: DuLieuApp; di: Di; cheDo: 'tu-do' | 'nghe' | 'tranh'; lui?: () => void }) {
  const pv = usePhamViGhep(props.dl)
  return props.cheDo === 'tu-do'
    ? <TuDo dl={props.dl} di={props.di} pv={pv} lui={props.lui} />
    : <NhiemVu key={props.cheDo} dl={props.dl} di={props.di} pv={pv} tranh={props.cheDo === 'tranh'} lui={props.lui} />
}

export function usePhamViGhep(dl: DuLieuApp): PhamViGhep {
  const td = useTienDo()
  const dsBai = dl.loTrinh[td.loTrinh] ?? []
  return useMemo(() => phamViGhep(dsBai, td.baiDaXong), [dsBai, td.baiDaXong])
}

function TuDo(props: { dl: DuLieuApp; di: Di; pv: PhamViGhep; lui?: () => void }) {
  const { dl, pv } = props
  const [chon, setChon] = useState<Chon>({})
  const [nhayLan, setNhayLan] = useState<Lan>()
  const lanCuoi = useRef('')
  const { amDau, van, thanh } = chon

  const ketQua = amDau !== undefined && van && thanh ? chayMayGhep(dl, amDau, van, thanh) : undefined
  const goiY = useMemo(
    () => (ketQua?.hopLe && ketQua.muc !== 'thong_dung' && amDau !== undefined && van ? goiYGan(dl, amDau, van, pv.mo) : []),
    [dl, ketQua, amDau, van, pv.mo],
  )

  useEffect(() => {
    if (!ketQua) return
    const khoa = `${amDau}|${van}|${thanh}`
    if (khoa === lanCuoi.current) return
    lanCuoi.current = khoa
    if (ketQua.hopLe) {
      setNhayLan(ketQua.muc === 'khong' ? 'thanh' : undefined)
      if (ketQua.muc === 'khong') rung([20, 40, 20])
      doc(loiKetQua(ketQua, loiKhen()))
    } else {
      setNhayLan(ketQua.goiY.lan)
      rung([20, 40, 20])
      doc(ketQua.loiNhac)
    }
  }, [ketQua, amDau, van, thanh])

  const chonTieng = (t: Tieng) => { lanCuoi.current = ''; setChon({ amDau: t.amDau, van: t.van, thanh: t.thanh }) }

  return (
    <KhungMan di={props.di} tieuDe="Ghép tự do" ben={<NutVeGhepVan di={props.di} />}
      lui={props.lui && { nhan: 'Chọn màn', ve: props.lui }}>
      <BaLan dl={dl} pv={pv} chon={chon} nhayLan={nhayLan}
        doi={{
          amDau: (a) => { setChon((c) => ({ ...c, amDau: a })); doc(dl.amDau.find((x) => x.am === a)?.tenDoc || 'không có âm đầu') },
          van: (v) => { setChon((c) => ({ ...c, van: v })); doc(v) },
          thanh: (t) => { setChon((c) => ({ ...c, thanh: t })); doc(dl.thanh.find((x) => x.id === t)!.ten) },
        }} />
      <section className={`ket-qua-be ${ketQua ? (ketQua.hopLe && ketQua.muc !== 'khong' ? 'dung' : 'chua') : ''}`} aria-live="polite">
        <MiengNoi />
        {!ketQua && <span className="goi-y-be" aria-hidden>{amDau !== undefined ? amDau || '◌' : '?'} + {van ?? '?'} + {thanh ? <DauThanh thanh={thanh} /> : '?'}</span>}
        {ketQua?.hopLe && ketQua.muc !== 'khong' && (
          <>
            {ketQua.hinh && <span className="hinh-ket-qua pop" aria-hidden key={`h${ketQua.tieng}`}>{ketQua.hinh}</span>}
            <div className="cot-ket-qua">
              <span className={`tieng-lon pop ${ketQua.muc === 'it_gap' ? 'it-gap' : ''}`} key={ketQua.tieng}>{ketQua.tieng}</span>
              {ketQua.viDu && <span className="vi-du">{ketQua.viDu}</span>}
            </div>
            <NutLoa noiDung={[...ketQua.nhipVan, ...ketQua.nhip, ketQua.viDu ?? '']} />
          </>
        )}
        {ketQua?.hopLe && ketQua.muc === 'khong' && (
          <div className="cot-ket-qua">
            <span className="tieng-lon khong-dung" aria-label={`${ketQua.tieng}: tiếng này mình không dùng`}>{ketQua.tieng} <span aria-hidden>🤔</span></span>
          </div>
        )}
        {ketQua && !ketQua.hopLe && <span className="bieu-tuong-lon" aria-label={ketQua.loiNhac}>🤔</span>}
      </section>
      {goiY.length > 0 && (
        <nav className="hang-goi-y" aria-label="Thử tiếng này">
          {goiY.map((t) => (
            <button key={t.tieng} type="button" className="chip goi-y" onClick={() => chonTieng(t)}>
              {t.hinh && <span aria-hidden>{t.hinh} </span>}{t.tieng}
            </button>
          ))}
        </nav>
      )}
    </KhungMan>
  )
}

/** Tiếng thông dụng bé đọc được; ít quá thì nới ra mọi tiếng thông dụng thanh ngang. */
function ungVienNhiemVu(dl: DuLieuApp, mo: DaMo): Tieng[] {
  const ds = dl.tieng.filter((t) => t.muc === 'thong_dung' && docDuoc(t, mo))
  return ds.length >= 3 ? ds : dl.tieng.filter((t) => t.muc === 'thong_dung' && t.thanh === 'ngang' && mo.van.has(t.van))
}

/** Tiếng một tiếng có tranh riêng (gà 🐔, cá 🐟) bé ghép được; ít quá thì lấy mọi tiếng có tranh với vần đã học. */
function ungVienTranh(dl: DuLieuApp, mo: DaMo): Tieng[] {
  const tra = new Map(dl.tieng.map((t) => [t.tieng, t]))
  const coTranh: Tieng[] = []
  for (const t of dl.tuCoHinh) {
    const x = tachTieng(t.tu).length === 1 ? tra.get(t.tu) : undefined
    if (x) coTranh.push({ ...x, hinh: t.hinh })
  }
  const ds = coTranh.filter((t) => docDuoc(t, mo))
  if (ds.length >= 3) return ds
  const nho = coTranh.filter((t) => mo.van.has(t.van))
  return nho.length >= 3 ? nho : coTranh
}

function NhiemVu(props: { dl: DuLieuApp; di: Di; pv: PhamViGhep; tranh: boolean; lui?: () => void }) {
  const { dl, pv, tranh } = props
  const tieuDe = tranh ? 'Nhìn tranh ghép' : 'Nghe rồi ghép'
  const huongDan = { hinh: tranh ? '🖼️' : '👂', loi: tranh ? ['Con nhìn tranh', 'rồi ghép tiếng gọi tên tranh nhé'] : ['Con nghe tiếng', 'rồi ghép lại tiếng đó nhé'] }
  const lui = props.lui && { nhan: 'Chọn màn', ve: props.lui }
  const ungVien = useMemo(() => (tranh ? ungVienTranh(dl, pv.mo) : ungVienNhiemVu(dl, pv.mo)), [dl, pv.mo, tranh])
  const chonDich = (tru?: string): Tieng | undefined => {
    // Ưu tiên tiếng có âm, vần của mấy bài gần đây.
    const moi = ungVien.filter((t) => t.tieng !== tru && (pv.ganDay.van.includes(t.van) || pv.ganDay.amDau.includes(t.amDau)))
    const ds = moi.length >= 3 && Math.random() < 0.7 ? moi : ungVien.filter((t) => t.tieng !== tru)
    return ds[Math.floor(Math.random() * ds.length)]
  }
  const [dich, setDich] = useState<Tieng | undefined>(() => chonDich())
  const [so, setSo] = useState(0)
  const [chon, setChon] = useState<Chon>({})
  const [nhayLan, setNhayLan] = useState<Lan>()
  const [lanSai, setLanSai] = useState(0)
  const [dung, setDung] = useState(false)

  const mau = useMemo(() => (dich ? chayMayGhep(dl, dich.amDau, dich.van, dich.thanh) : undefined), [dl, dich])
  const nhipDanhVan = mau?.hopLe ? [...mau.nhipVan, ...mau.nhip] : []
  const loiDe = dich ? [dich.tieng, dich.viDu ?? ''].filter(Boolean) : []
  useEffect(() => {
    if (dich) doc(tranh ? ['Đây là gì?', 'Con ghép tiếng đó nhé'] : ['Con ghép tiếng', ...loiDe])
  }, [dich]) // eslint-disable-line react-hooks/exhaustive-deps

  if (!dich || so >= SO_NHIEM_VU) {
    return (
      <KhungMan di={props.di} tieuDe={tieuDe} huongDan={huongDan} lui={lui} ben={<NutVeGhepVan di={props.di} />}>
        <section className="hoan-thanh">
          <p className="sao-lon">{dich ? '⭐'.repeat(SO_NHIEM_VU) : '📖'}</p>
          {dich && <button type="button" className="nut-chinh" aria-label="Chơi lại" onClick={() => { setSo(0); setDich(chonDich()) }}><BieuTuong ten="choi-lai" /></button>}
        </section>
      </KhungMan>
    )
  }

  const kiemTra = (c: Chon) => {
    if (c.amDau === undefined || !c.van || !c.thanh || dung) return
    const saiLan = (['amDau', 'van', 'thanh'] as Lan[]).filter((l) => c[l] !== dich[l])
    if (saiLan.length === 0) {
      setDung(true); setNhayLan(undefined)
      ghiTraLoi(`tieng:${dich.tieng}`, lanSai === 0)
      doc([...nhipDanhVan, dich.viDu ?? '', loiKhen()]).then(() => {
        setDung(false); setLanSai(0); setChon({}); setSo((s) => s + 1); setDich(chonDich(dich.tieng))
      })
    } else {
      // Giữ phần đúng, chỉ bỏ chọn làn sai. Sai rồi thì đánh vần mẫu cho bé nghe.
      const giu = { ...c }
      saiLan.forEach((l) => { delete giu[l] })
      setChon(giu); setNhayLan(saiLan[0]); setLanSai((n) => n + 1)
      rung([20, 40, 20])
      doc(['Con nghe đánh vần nhé', ...nhipDanhVan])
    }
  }

  // Sai 3 lần thì làm mờ các lựa chọn sai ở làn còn trống (gợi ý dần).
  const goiY = lanSai >= 3 ? dich : undefined
  const chonMoi = (lan: Lan, gt: string) => {
    const c = { ...chon, [lan]: gt }
    setChon(c)
    kiemTra(c)
  }

  return (
    <KhungMan di={props.di} tieuDe={tieuDe} huongDan={huongDan} lui={lui} ben={<NutVeGhepVan di={props.di} />}>
      <p className="tien-do">{'⭐'.repeat(so)}<span className="mo">{'☆'.repeat(SO_NHIEM_VU - so)}</span></p>
      <BaLan dl={dl} pv={pv} chon={chon} nhayLan={nhayLan} goiY={goiY} batBuoc={dich}
        doi={{
          amDau: (a) => { doc(dl.amDau.find((x) => x.am === a)?.tenDoc || 'không có âm đầu'); chonMoi('amDau', a) },
          van: (v) => { doc(v); chonMoi('van', v) },
          thanh: (t) => { doc(dl.thanh.find((x) => x.id === t)!.ten); chonMoi('thanh', t) },
        }} />
      <section className={`ket-qua-be ${dung ? 'dung' : ''}`} aria-live="polite">
        <MiengNoi />
        {dich.hinh && <span className={`hinh-ket-qua ${tranh ? 'hinh-de' : ''}`} aria-hidden>{dich.hinh}</span>}
        {dung ? <span className="tieng-lon pop">{dich.tieng}</span> : <NutLoa noiDung={lanSai ? [...loiDe, ...nhipDanhVan] : loiDe} nhan="Nghe lại" />}
      </section>
    </KhungMan>
  )
}

function BaLan(props: {
  dl: DuLieuApp
  pv: PhamViGhep
  chon: Chon
  nhayLan?: Lan
  goiY?: Tieng
  /** Tiếng đích (chế độ nhiệm vụ): luôn hiện sẵn phần của nó dù không nằm trong nhóm gần đây. */
  batBuoc?: Tieng
  doi: { amDau: (a: string) => void; van: (v: string) => void; thanh: (t: ThanhId) => void }
}) {
  const { dl, pv, chon } = props
  const mo = (lan: Lan, id: string) => !!props.goiY && chon[lan] === undefined && props.goiY[lan] !== id
  const amDau = dl.amDau.filter((a) => pv.mo.amDau.has(a.am))
  const van = dl.van.filter((v) => pv.mo.van.has(v.van))
  const thanh = dl.thanh.filter((t) => pv.mo.thanh.has(t.id))
  const san = (ganDay: string[], lan: 'amDau' | 'van') =>
    [...ganDay, chon[lan], props.batBuoc?.[lan]].filter((x): x is string => x !== undefined)
  return (
    <section className="ba-lan">
      <LanChon ten="Âm đầu" nhay={props.nhayLan === 'amDau'} chon={chon.amDau} san={san(pv.ganDay.amDau, 'amDau')}
        luaChon={amDau.map((a) => ({ id: a.am, nhan: a.am || '◌', tat: mo('amDau', a.am) }))}
        doi={(a) => { rung(); props.doi.amDau(a) }} />
      <div className="dau-cong" aria-hidden>+</div>
      <LanChon ten="Vần" nhay={props.nhayLan === 'van'} chon={chon.van} san={san(pv.ganDay.van, 'van')}
        luaChon={van.map((v) => ({ id: v.van, nhan: v.van, tat: mo('van', v.van) }))}
        doi={(v) => { rung(); props.doi.van(v) }} />
      <div className="dau-cong" aria-hidden>+</div>
      <LanChon ten="Thanh" nhay={props.nhayLan === 'thanh'} chon={chon.thanh}
        luaChon={thanh.map((t) => ({ id: t.id, nhan: <DauThanh thanh={t.id} />, tat: mo('thanh', t.id) }))}
        doi={(t) => { rung(); props.doi.thanh(t as ThanhId) }} />
    </section>
  )
}

function LanChon(props: {
  ten: string
  luaChon: { id: string; nhan: ReactNode; tat?: boolean }[]
  /** Các nút hiện sẵn; còn lại ẩn sau nút "＋". Không truyền = hiện hết. */
  san?: string[]
  chon?: string
  doi: (id: string) => void
  nhay?: boolean
}) {
  const [moRong, setMoRong] = useState(false)
  const conAn = props.san ? props.luaChon.filter((o) => !props.san!.includes(o.id)).length : 0
  const hien = props.san && !moRong ? props.luaChon.filter((o) => props.san!.includes(o.id)) : props.luaChon
  return (
    <fieldset className={`lan-be ${props.nhay ? 'nhay' : ''}`}>
      <legend className="an">{props.ten}</legend>
      <div className={`cuon ${moRong ? 'mo-rong' : ''}`}>
        {hien.map((o) => (
          <button key={o.id} type="button" aria-pressed={o.id === props.chon} aria-label={o.id === '' ? 'Không có âm đầu' : undefined}
            disabled={o.tat}
            className={`chip ${o.id === props.chon ? 'dang-chon' : ''} ${(props.chon !== undefined && o.id !== props.chon) || o.tat ? 'mo' : ''}`}
            onClick={() => props.doi(o.id)}>
            {o.nhan}
          </button>
        ))}
        {conAn > 0 && (
          <button type="button" className="chip nut-them" aria-label={moRong ? 'Thu gọn' : `Thêm ${conAn} lựa chọn`}
            onClick={() => setMoRong((m) => !m)}>{moRong ? '－' : '＋'}</button>
        )}
      </div>
    </fieldset>
  )
}
