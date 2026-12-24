import { useEffect, useId, useMemo, useRef, useState, type ReactNode } from 'react'
import { doc } from '../am-thanh.ts'
import type { DuLieuApp } from '../du-lieu.ts'
import { khoaAnhHinh, taiAnh } from '../logic/anh-nguoi-dung.ts'
import { oTrong, type NguCanh, type O } from '../logic/kho-noi-dung.ts'
import { KY_NANG } from '../logic/ky-nang.ts'
import type { MucDe } from '../logic/lop-de.ts'
import { cauDeDoc, HINH, tachCau, TEN_CANH } from '../logic/truyen.ts'
import { BieuTuong } from './BieuTuong.tsx'
import { CO_HINH, HinhKyNang } from './HinhKyNang.tsx'

/** Ảnh ba mẹ vừa chọn (chưa lưu), `null` là bỏ ảnh đang có. */
export type AnhMoi = Blob | null | undefined

interface ChungO {
  dl: DuLieuApp
  nc: NguCanh
  /** Cả mục đang sửa (để biết ô nào cần hiện, còn thiếu gì). */
  goc: MucDe
  id?: string
  anh: AnhMoi
  datAnh: (a: AnhMoi) => void
}

/** Các ô nhập của một mục, dựng theo khai báo trong kho-noi-dung.ts. */
export function CacO(props: ChungO & { o: readonly O[]; m: MucDe; dat: (m: MucDe) => void }) {
  const { o: cacO, m, dat, ...chung } = props
  return <>{cacO.filter((o) => !o.khi || o.khi(props.goc)).map((o) => <MotO key={o.khoa} {...chung} o={o} gt={m[o.khoa]} dat={(v) => dat({ ...m, [o.khoa]: v })} />)}</>
}

function MotO(props: ChungO & { o: O; gt: unknown; dat: (v: unknown) => void }) {
  const { o, dat } = props
  const id = useId()
  const nhan = <label htmlFor={id}>{o.nhan}{o.tuyY === true && <span className="ql-tuy-y"> (không bắt buộc)</span>}</label>
  const khung = (con: ReactNode) => <div className="ql-o">{nhan}{con}{o.goiY && <p className="ql-goi-y">{o.goiY}</p>}</div>

  switch (o.loai) {
    case 'chu': {
      const s = String(props.gt ?? '')
      const o1 = o.dai
        ? <textarea id={id} rows={3} value={s} onChange={(e) => dat(e.target.value)} />
        : <input id={id} type="text" value={s} onChange={(e) => dat(e.target.value)} />
      return khung(o.nghe ? <div className="ql-hang">{o1}<Nghe chu={[s]} /></div> : o1)
    }
    case 'emoji': return khung(<OEmoji id={id} dl={props.dl} nhieu={o.nhieu} gt={String(props.gt ?? '')} dat={dat} />)
    case 'chon': return khung(
      <select id={id} value={String(props.gt ?? '')} onChange={(e) => dat(e.target.value)}>
        <option value="" disabled>Chọn…</option>
        {o.luaChon(props.nc).map((l) => <option key={l.gt} value={l.gt}>{l.nhan}</option>)}
      </select>,
    )
    case 'bat': return <label className="ql-bat"><input type="checkbox" checked={props.gt === true} onChange={(e) => dat(e.target.checked)} /> {o.nhan}</label>
    case 'cac-dong': return khung(<OCacDong id={id} o={o} ds={(props.gt as string[] | undefined) ?? []} dat={dat} tranh={(props.goc.tranh ?? {}) as Record<string, string>} />)
    case 'hinh-ky-nang': return <div className="ql-o"><OHinhKyNang dl={props.dl} gt={String(props.gt ?? '')} dat={dat} /></div>
    case 'anh': return <OAnh {...props} nhan={o.nhan} goiY={o.goiY} />
    case 'thieu': {
      const gt = (props.gt ?? {}) as Record<string, string>
      // Hiện cả khoá đã điền để sửa lại được.
      const can = o.can(props.goc)
      if (!can.length) return null
      return (
        <fieldset className="ql-nhom">
          <legend>{o.nhan}</legend>
          {can.map((k) => (
            <div key={k} className="ql-o">
              <label htmlFor={`${id}-${k}`}>{k}</label>
              {o.cua === 'emoji'
                ? <OEmoji id={`${id}-${k}`} dl={props.dl} gt={gt[k] ?? ''} dat={(v) => dat({ ...gt, [k]: v })} goi={k} />
                : <input id={`${id}-${k}`} type="text" value={gt[k] ?? ''} onChange={(e) => dat({ ...gt, [k]: e.target.value })} />}
            </div>
          ))}
        </fieldset>
      )
    }
    case 'nhom': return <ONhom {...props} o={o} />
  }
}

function Nghe(props: { chu: string[] }) {
  const ds = props.chu.map((c) => c.trim()).filter(Boolean)
  return <button type="button" className="ql-nut-loa" aria-label="Nghe thử" disabled={!ds.length} onClick={() => doc(ds.map(cauDeDoc))}><BieuTuong ten="loa" /></button>
}

/** Danh sách mục con (trang, bước): thêm, xoá, đổi chỗ. */
function ONhom(props: ChungO & { o: Extract<O, { loai: 'nhom' }>; gt: unknown; dat: (v: unknown) => void }) {
  const { o, dat, gt, ...chung } = props
  const ds = (gt ?? []) as MucDe[]
  const doi = (i: number, j: number) => { const m = [...ds]; [m[i], m[j]] = [m[j], m[i]]; dat(m) }
  return (
    <section className="ql-ds-con" aria-label={o.nhan}>
      <h3>{o.nhan}</h3>
      {ds.map((x, i) => (
        <fieldset key={i} className="ql-nhom">
          <legend>{o.mot} {i + 1}</legend>
          <CacO {...chung} o={o.o} m={x} dat={(y) => dat(ds.map((z, j) => (j === i ? y : z)))} />
          <div className="hang-nut-nl">
            <button type="button" disabled={i === 0} onClick={() => doi(i, i - 1)}>↑ Lên</button>
            <button type="button" disabled={i === ds.length - 1} onClick={() => doi(i, i + 1)}>↓ Xuống</button>
            <button type="button" className="nut-xoa" onClick={() => dat(ds.filter((_, j) => j !== i))}>Xoá {o.mot.toLowerCase()} {i + 1}</button>
          </div>
        </fieldset>
      ))}
      {ds.length < o.toiDa && <button type="button" className="nut-phu" onClick={() => dat([...ds, Object.fromEntries(o.o.map((y) => [y.khoa, oTrong(y)]))])}>+ Thêm {o.mot.toLowerCase()}</button>}
    </section>
  )
}

function OCacDong(props: { id: string; o: Extract<O, { loai: 'cac-dong' }>; ds: string[]; dat: (v: string[]) => void; tranh: Record<string, string> }) {
  const { o, ds, dat } = props
  const chu = useRef<HTMLTextAreaElement>(null)
  /** Bọc chữ đang chọn (hoặc chữ ở chỗ con trỏ) trong [ngoặc] để thành tranh. */
  const boc = () => {
    const el = chu.current
    if (!el) return
    const s = el.value
    let [a, b] = [el.selectionStart, el.selectionEnd]
    if (a === b) {
      const laChu = (c: string | undefined) => !!c && /\p{L}/u.test(c)
      while (laChu(s[a - 1])) a--
      while (laChu(s[b])) b++
    }
    const [dau, giua, cuoi] = [s.slice(0, a), s.slice(a, b), s.slice(b)]
    if (!giua.trim() || /[[\]\n]/.test(giua)) return
    dat(`${dau}${giua.match(/^\s*/)![0]}[${giua.trim()}]${giua.match(/\s*$/)![0]}${cuoi}`.split('\n'))
  }
  return (
    <>
      <textarea ref={chu} id={props.id} rows={Math.max(2, ds.length + (o.tranh ? 0 : 1))} value={ds.join('\n')} onChange={(e) => dat(e.target.value.split('\n'))} />
      {o.tranh && ds.some((c) => c.includes('[')) && (
        <p className="ql-xem" aria-label="Bé sẽ thấy">{ds.map((c, i) => <span key={i}>{tachCau(c, props.tranh).map((m) => (m.loai === 'hinh' ? m.hinh : m.chu)).join(' ').replace(/ ([.,!?:;”])/g, '$1').replace(/“ /g, '“')}</span>)}</p>
      )}
      <div className="hang-nut-nl">
        {o.tranh && <button type="button" onPointerDown={(e) => e.preventDefault()} onClick={boc}>🖼️ Đổi từ đang chọn thành tranh</button>}
        {o.nghe && <Nghe chu={ds} />}
      </div>
    </>
  )
}

const boDau = (s: string) => s.toLowerCase().normalize('NFD').replace(/\p{M}/gu, '').replace(/đ/g, 'd')

/** Tìm hình bằng tên tiếng Việt, từ các tranh app đang có. */
function useTimHinh(dl: DuLieuApp) {
  const kho = useMemo(() => {
    const ds = [...Object.entries(HINH), ...dl.tuCoHinh.map((t) => [t.tu, t.hinh] as const), ...Object.entries(TEN_CANH).map(([h, t]) => [t, h] as const)]
    return ds.map(([ten, hinh]) => ({ ten, hinh, khongDau: boDau(ten) }))
  }, [dl.tuCoHinh])
  return (tim: string): { ten: string; hinh: string }[] => {
    const t = tim.trim().toLowerCase().normalize('NFC')
    if (!t) return []
    const kd = boDau(t)
    // Đúng dấu đứng trước, rồi tới gõ không dấu.
    const xep = [...kho.filter((x) => x.ten.toLowerCase().includes(t)), ...kho.filter((x) => x.khongDau.includes(kd))]
    const co = new Set<string>()
    return xep.filter((x) => !co.has(x.hinh) && co.add(x.hinh)).slice(0, 18)
  }
}

function OEmoji(props: { id: string; dl: DuLieuApp; gt: string; dat: (v: string) => void; nhieu?: boolean; goi?: string }) {
  const tim = useTimHinh(props.dl)
  const [chu, setChu] = useState(props.goi ?? '')
  const kq = tim(chu)
  return (
    <div className="ql-emoji">
      <div className="ql-hang">
        <input id={props.id} type="text" className={props.nhieu ? '' : 'o-emoji'} placeholder="🙂" value={props.gt} onChange={(e) => props.dat(e.target.value)} />
        <input type="text" aria-label="Tìm hình theo tên" placeholder="Tìm hình: mèo, cây…" value={chu} onChange={(e) => setChu(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter') e.preventDefault() }} />
      </div>
      {kq.length > 0 && (
        <div className="ql-goi-hinh">
          {kq.map((x) => <button key={x.hinh} type="button" aria-label={x.ten} title={x.ten} onClick={() => props.dat(props.nhieu ? props.gt + x.hinh : x.hinh)}>{x.hinh}</button>)}
        </div>
      )}
      {chu.trim() && !kq.length && <p className="ql-goi-y">Chưa có hình tên này. Ba mẹ chọn emoji từ bàn phím nhé.</p>}
    </div>
  )
}

/** Tên của từng hình vẽ sẵn, lấy theo bước đang dùng hình đó. */
const TEN_HINH_VE = new Map(KY_NANG.flatMap((k) => k.buoc.map((b) => [b.id, b.ten] as const)))

function OHinhKyNang(props: { dl: DuLieuApp; gt: string; dat: (v: string) => void }) {
  const [mo, setMo] = useState(false)
  const id = useId()
  return (
    <>
      <div className="ql-hang">
        <span className="ql-hinh-buoc">{props.gt ? <HinhKyNang id={props.gt} ten={TEN_HINH_VE.get(props.gt) ?? props.gt} /> : '?'}</span>
        <button type="button" className="nut-phu" aria-expanded={mo} onClick={() => setMo(!mo)}>{props.gt ? 'Đổi hình' : 'Chọn hình'}</button>
      </div>
      {mo && (
        <>
          <div className="ql-luoi-hinh">
            {[...CO_HINH].map((h) => (
              <button key={h} type="button" aria-label={TEN_HINH_VE.get(h) ?? h} aria-pressed={h === props.gt} onClick={() => { props.dat(h); setMo(false) }}><HinhKyNang id={h} ten="" /></button>
            ))}
          </div>
          <label htmlFor={id}>Hoặc dùng emoji</label>
          <OEmoji id={id} dl={props.dl} gt={CO_HINH.has(props.gt) ? '' : props.gt} dat={props.dat} />
        </>
      )}
    </>
  )
}

function OAnh(props: ChungO & { nhan: string; goiY?: string; gt: unknown; dat: (v: unknown) => void }) {
  const { anh, id } = props
  const co = props.gt === true
  const [cu, setCu] = useState<string>()
  useEffect(() => { if (id) taiAnh(khoaAnhHinh(id)).then(setCu) }, [id])
  const [moi, setMoi] = useState<string>()
  useEffect(() => {
    if (!(anh instanceof Blob)) { setMoi(undefined); return }
    const u = URL.createObjectURL(anh)
    setMoi(u)
    return () => URL.revokeObjectURL(u)
  }, [anh])
  const url = co ? moi ?? cu : undefined
  return (
    <div className="ql-o">
      <span>{props.nhan}<span className="ql-tuy-y"> (không bắt buộc)</span></span>
      {url && <img className="ql-anh" src={url} alt="Ảnh đang chọn" />}
      <div className="hang-nut-nl">
        <label className="nut-file">📷 {url ? 'Đổi ảnh' : 'Chọn hoặc chụp ảnh'}
          <input type="file" accept="image/*" onChange={(e) => { const f = e.target.files?.[0]; if (f) { props.datAnh(f); props.dat(true) } e.target.value = '' }} />
        </label>
        {co && <button type="button" className="nut-xoa" onClick={() => { props.datAnh(null); props.dat(false) }}>Bỏ ảnh</button>}
      </div>
      {props.goiY && <p className="ql-goi-y">{props.goiY}</p>}
    </div>
  )
}
