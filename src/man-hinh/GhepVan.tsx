import { useEffect, useMemo, useRef, useState } from 'react'
import { doc, loiKhen, rung } from '../am-thanh.ts'
import type { DuLieuApp } from '../du-lieu.ts'
import type { Tieng } from '../engine/noi-dung.ts'
import type { ThanhId } from '../engine/thanh.ts'
import { chayMayGhep } from '../logic/may-ghep.ts'
import { daMoToiBai, docDuoc, type DaMo } from '../logic/mo-khoa.ts'
import { ghiTraLoi, useTienDo } from '../logic/tien-do.ts'
import { KhungMan, KY_HIEU_THANH, NutLoa, type Di } from './chung.tsx'

type Lan = 'amDau' | 'van' | 'thanh'
const SO_NHIEM_VU = 5

/**
 * Module 2: máy ghép vần.
 * - Tự do: ba làn âm đầu + vần + thanh → tiếng, có đánh vần.
 * - Nhiệm vụ: nghe đánh vần mẫu rồi ghép lại.
 * Làn chỉ hiện những gì đã học (chưa học bài nào thì mở các vần học kỳ 1 để bé khám phá).
 */
export function GhepVan(props: { dl: DuLieuApp; di: Di }) {
  const { dl } = props
  const td = useTienDo()
  const dsBai = dl.loTrinh[td.loTrinh] ?? []
  const mo: DaMo = useMemo(() => {
    if (td.baiDaXong > 0) return daMoToiBai(dsBai, td.baiDaXong)
    return {
      chu: new Set(), amDau: new Set(dl.amDau.map((a) => a.am)),
      van: new Set(dl.van.filter((v) => v.hocKy === 1).map((v) => v.van)), thanh: new Set(dl.thanh.map((t) => t.id)),
    }
  }, [dl, dsBai, td.baiDaXong])

  const [cheDo, setCheDo] = useState<'tu-do' | 'nhiem-vu'>('tu-do')
  return cheDo === 'tu-do'
    ? <TuDo dl={dl} di={props.di} mo={mo} doiCheDo={() => setCheDo('nhiem-vu')} />
    : <NhiemVu dl={dl} di={props.di} mo={mo} doiCheDo={() => setCheDo('tu-do')} />
}

function useLuaChon(dl: DuLieuApp, mo: DaMo) {
  return useMemo(() => ({
    amDau: dl.amDau.filter((a) => mo.amDau.has(a.am)),
    van: dl.van.filter((v) => mo.van.has(v.van)),
    thanh: dl.thanh.filter((t) => mo.thanh.has(t.id)),
  }), [dl, mo])
}

function TuDo(props: { dl: DuLieuApp; di: Di; mo: DaMo; doiCheDo: () => void }) {
  const { dl } = props
  const lc = useLuaChon(dl, props.mo)
  const [amDau, setAmDau] = useState<string>()
  const [van, setVan] = useState<string>()
  const [thanh, setThanh] = useState<ThanhId>()
  const [nhayLan, setNhayLan] = useState<Lan>()
  const lanCuoi = useRef('')

  const ketQua = amDau !== undefined && van && thanh ? chayMayGhep(dl, amDau, van, thanh) : undefined

  useEffect(() => {
    if (!ketQua) return
    const khoa = `${amDau}|${van}|${thanh}`
    if (khoa === lanCuoi.current) return
    lanCuoi.current = khoa
    if (ketQua.hopLe) {
      setNhayLan(undefined)
      doc([...ketQua.nhipVan, ...ketQua.nhip, loiKhen()])
    } else {
      setNhayLan(ketQua.goiY.lan)
      rung([20, 40, 20])
      doc(ketQua.loiNhac)
    }
  }, [ketQua, amDau, van, thanh])

  return (
    <KhungMan di={props.di} tieuDe="Ghép vần"
      ben={<button type="button" className="nut-tron" aria-label="Nghe rồi ghép" onClick={props.doiCheDo}>🎲</button>}>
      <BaLan dl={dl} lc={lc} chon={{ amDau, van, thanh }} nhayLan={nhayLan}
        doi={{
          amDau: (a) => { setAmDau(a); if (a) doc(dl.amDau.find((x) => x.am === a)!.tenDoc) },
          van: (v) => { setVan(v); doc(v) },
          thanh: (t) => { setThanh(t); doc(dl.thanh.find((x) => x.id === t)!.ten) },
        }} />
      <section className={`ket-qua-be ${ketQua ? (ketQua.hopLe ? 'dung' : 'chua') : ''}`} aria-live="polite">
        {!ketQua && <span className="goi-y-be" aria-hidden>{amDau !== undefined ? amDau || '◌' : '?'} + {van ?? '?'} + {thanh ? KY_HIEU_THANH[thanh] : '?'}</span>}
        {ketQua?.hopLe && (
          <>
            <span className="tieng-lon pop" key={ketQua.tieng}>{ketQua.tieng}</span>
            <NutLoa noiDung={[...ketQua.nhipVan, ...ketQua.nhip]} />
          </>
        )}
        {ketQua && !ketQua.hopLe && <span className="bieu-tuong-lon" aria-label={ketQua.loiNhac}>🤔</span>}
      </section>
    </KhungMan>
  )
}

function NhiemVu(props: { dl: DuLieuApp; di: Di; mo: DaMo; doiCheDo: () => void }) {
  const { dl } = props
  const lc = useLuaChon(dl, props.mo)
  const ungVien = useMemo(() => {
    const coNghia = dl.tieng.filter((t) => t.coTrongNoiDung && docDuoc(t, props.mo))
    return coNghia.length >= 3 ? coNghia : dl.tieng.filter((t) => docDuoc(t, props.mo) && t.thanh === 'ngang')
  }, [dl, props.mo])

  const chonDich = (tru?: string): Tieng | undefined => {
    const ds = ungVien.filter((t) => t.tieng !== tru)
    return ds[Math.floor(Math.random() * ds.length)]
  }
  const [dich, setDich] = useState<Tieng | undefined>(() => chonDich())
  const [so, setSo] = useState(0)
  const [chon, setChon] = useState<{ amDau?: string; van?: string; thanh?: ThanhId }>({})
  const [nhayLan, setNhayLan] = useState<Lan>()
  const [lanSai, setLanSai] = useState(0)
  const [dung, setDung] = useState(false)

  const mau = useMemo(() => (dich ? chayMayGhep(dl, dich.amDau, dich.van, dich.thanh) : undefined), [dl, dich])
  const nhipMau = mau?.hopLe ? [...mau.nhipVan, ...mau.nhip] : []
  useEffect(() => { if (nhipMau.length) doc(['Con nghe rồi ghép lại nhé', ...nhipMau]) }, [dich]) // eslint không dùng

  if (!dich || so >= SO_NHIEM_VU) {
    return (
      <KhungMan di={props.di} tieuDe="Nghe rồi ghép"
        ben={<button type="button" className="nut-tron" aria-label="Ghép tự do" onClick={props.doiCheDo}>🧩</button>}>
        <section className="hoan-thanh">
          <p className="sao-lon">{dich ? '⭐'.repeat(SO_NHIEM_VU) : '📖'}</p>
          {dich && <button type="button" className="nut-chinh" aria-label="Chơi lại" onClick={() => { setSo(0); setDich(chonDich()) }}>🔁</button>}
        </section>
      </KhungMan>
    )
  }

  const kiemTra = (c: typeof chon) => {
    if (c.amDau === undefined || !c.van || !c.thanh || dung) return
    const saiLan: Lan[] = []
    if (c.amDau !== dich.amDau) saiLan.push('amDau')
    if (c.van !== dich.van) saiLan.push('van')
    if (c.thanh !== dich.thanh) saiLan.push('thanh')
    if (saiLan.length === 0) {
      setDung(true); setNhayLan(undefined)
      ghiTraLoi(`tieng:${dich.tieng}`, lanSai === 0)
      doc([dich.tieng, loiKhen()]).then(() => {
        setDung(false); setLanSai(0); setChon({}); setSo((s) => s + 1); setDich(chonDich(dich.tieng))
      })
    } else {
      // Giữ phần đúng, chỉ bỏ chọn làn sai.
      const giu = { ...c }
      saiLan.forEach((l) => { delete giu[l] })
      setChon(giu); setNhayLan(saiLan[0]); setLanSai((n) => n + 1)
      rung([20, 40, 20])
      doc(['Con nghe lại nhé', ...nhipMau])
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
    <KhungMan di={props.di} tieuDe="Nghe rồi ghép"
      ben={<button type="button" className="nut-tron" aria-label="Ghép tự do" onClick={props.doiCheDo}>🧩</button>}>
      <p className="tien-do">{'⭐'.repeat(so)}<span className="mo">{'☆'.repeat(SO_NHIEM_VU - so)}</span></p>
      <BaLan dl={dl} lc={lc} chon={chon} nhayLan={nhayLan} goiY={goiY}
        doi={{
          amDau: (a) => { if (a) doc(dl.amDau.find((x) => x.am === a)!.tenDoc); chonMoi('amDau', a) },
          van: (v) => { doc(v); chonMoi('van', v) },
          thanh: (t) => { doc(dl.thanh.find((x) => x.id === t)!.ten); chonMoi('thanh', t) },
        }} />
      <section className={`ket-qua-be ${dung ? 'dung' : ''}`} aria-live="polite">
        {dung ? <span className="tieng-lon pop">{dich.tieng}</span> : <NutLoa noiDung={nhipMau} nhan="Nghe mẫu" />}
      </section>
    </KhungMan>
  )
}

function BaLan(props: {
  dl: DuLieuApp
  lc: ReturnType<typeof useLuaChon>
  chon: { amDau?: string; van?: string; thanh?: ThanhId }
  nhayLan?: Lan
  goiY?: Tieng
  doi: { amDau: (a: string) => void; van: (v: string) => void; thanh: (t: ThanhId) => void }
}) {
  const mo = (lan: Lan, id: string) => !!props.goiY && props.chon[lan] === undefined && props.goiY[lan] !== id
  return (
    <section className="ba-lan">
      <LanChon ten="Âm đầu" nhay={props.nhayLan === 'amDau'} chon={props.chon.amDau}
        luaChon={props.lc.amDau.map((a) => ({ id: a.am, nhan: a.am || '◌', tat: mo('amDau', a.am) }))}
        doi={(a) => { rung(); props.doi.amDau(a) }} />
      <div className="dau-cong" aria-hidden>+</div>
      <LanChon ten="Vần" nhay={props.nhayLan === 'van'} chon={props.chon.van}
        luaChon={props.lc.van.map((v) => ({ id: v.van, nhan: v.van, tat: mo('van', v.van) }))}
        doi={(v) => { rung(); props.doi.van(v) }} />
      <div className="dau-cong" aria-hidden>+</div>
      <LanChon ten="Thanh" nhay={props.nhayLan === 'thanh'} chon={props.chon.thanh}
        luaChon={props.lc.thanh.map((t) => ({ id: t.id, nhan: KY_HIEU_THANH[t.id], tat: mo('thanh', t.id) }))}
        doi={(t) => { rung(); props.doi.thanh(t as ThanhId) }} />
    </section>
  )
}

function LanChon(props: {
  ten: string
  luaChon: { id: string; nhan: string; tat?: boolean }[]
  chon?: string
  doi: (id: string) => void
  nhay?: boolean
}) {
  return (
    <fieldset className={`lan-be ${props.nhay ? 'nhay' : ''}`}>
      <legend className="an">{props.ten}</legend>
      <div className="cuon">
        {props.luaChon.map((o) => (
          <button key={o.id} type="button" aria-pressed={o.id === props.chon} aria-label={o.id === '' ? 'Không có âm đầu' : undefined}
            disabled={o.tat}
            className={`chip ${o.id === props.chon ? 'dang-chon' : ''} ${(props.chon !== undefined && o.id !== props.chon) || o.tat ? 'mo' : ''}`}
            onClick={() => props.doi(o.id)}>
            {o.nhan}
          </button>
        ))}
      </div>
    </fieldset>
  )
}
