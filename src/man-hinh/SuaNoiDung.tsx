import { useEffect, useLayoutEffect, useMemo, useState } from 'react'
import type { DuLieuApp } from '../du-lieu.ts'
import { tachNhieu, vietCsv } from '../engine/csv.ts'
import { tachTieng } from '../engine/noi-dung.ts'
import {
  cacFileSuaDuoc, dangDungNhap, datDungNhap, docBang, FILE_CAU, FILE_TRANH, FILE_TU_NGU, fileLoTrinh, giongNhau, goiNoiDung, kiemTraNhap, layNhap, luuNhap, nhanNoiDung, taiGoc, tatCaNhap, xoaNhap,
} from '../logic/noi-dung-nhap.ts'
import { CAC_BO } from '../logic/kho-noi-dung.ts'
import { BieuTuong } from './BieuTuong.tsx'
import { demLop, lopDangCo, QuanLyMuc } from './QuanLyMuc.tsx'

type Dong = Record<string, string>

/** Một bảng CSV đang sửa: đọc nháp (hoặc bản gốc), mỗi lần sửa ghi lại nháp ngay. */
function useBang(file: string, cotMacDinh: string[]) {
  const [bang, setBang] = useState<{ cot: string[]; dong: Dong[] }>()
  const [loi, setLoi] = useState<string>()
  const [coNhap, setCoNhap] = useState(layNhap(file) !== undefined)

  useEffect(() => {
    let huy = false
    const nhap = layNhap(file)
    taiGoc(file).catch(() => {})
    ;(nhap !== undefined ? Promise.resolve(nhap) : taiGoc(file))
      .then((t) => { if (!huy) { const b = docBang(t); setBang({ cot: b.cot.length ? b.cot : cotMacDinh, dong: b.dong }) } })
      .catch((e: Error) => { if (!huy) setLoi(e.message) })
    return () => { huy = true }
  }, [file])

  const dat = async (dong: Dong[]) => {
    if (!bang) return
    const cot = [...bang.cot]
    for (const c of cotMacDinh) if (!cot.includes(c)) cot.push(c)
    const t = vietCsv(cot, dong)
    // Sửa về đúng như bản gốc thì không giữ nháp nữa. Bản gốc đã tải lúc mở bảng nên có ngay.
    let goc: string | undefined
    try { goc = await taiGoc(file) } catch { /* mất mạng */ }
    if (goc !== undefined && giongNhau(goc, t)) { xoaNhap(file); setCoNhap(false) } else { luuNhap(file, t, goc); setCoNhap(true) }
    setBang({ cot, dong })
  }
  const boNhap = async () => {
    xoaNhap(file)
    setCoNhap(false)
    const b = docBang(await taiGoc(file))
    setBang({ cot: b.cot, dong: b.dong })
  }
  return { bang, loi, coNhap, dat, boNhap }
}

/** Lỗi kiểm tra của bộ nháp hiện tại, lọc theo file. */
function useLoi(dl: DuLieuApp, file: string, phienBan: unknown): string[] {
  return useMemo(() => {
    const files = tatCaNhap(dl)
    if (files[file] === undefined) return []
    const dau = file.startsWith('lo-trinh/') ? file.slice(9, -4) : file
    return kiemTraNhap(dl, files).filter((l) => l.startsWith(dau))
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [dl, file, phienBan])
}

/** Tiếng nào trong chữ này viết chưa đúng (không có trong bảng tiếng). */
function useKiemChu(dl: DuLieuApp) {
  const bo = useMemo(() => new Set(dl.tieng.map((t) => t.tieng)), [dl])
  return (chu: string) => tachTieng(chu).filter((t) => !bo.has(t))
}

function DauBang(props: { ten: string; coNhap: boolean; boNhap: () => void; loi: string[] }) {
  return (
    <>
      <p className="hang-nut-nl">
        {props.coNhap ? <span className="the-nhap">✏️ Đang có bản nháp {props.ten}</span> : <span className="ghi-chu-nmo">Chưa sửa gì.</span>}
        {props.coNhap && <button type="button" onClick={() => { if (confirm('Bỏ mọi chỗ đã sửa ở bảng này, quay về bản đang dùng?')) props.boNhap() }}>Bỏ nháp bảng này</button>}
      </p>
      {props.loi.length > 0 && (
        <div className="bao" role="alert">
          <strong>Cần sửa trước khi xuất bản ({props.loi.length}):</strong>
          <ul>{props.loi.slice(0, 12).map((l) => <li key={l}>{l}</li>)}</ul>
        </div>
      )}
    </>
  )
}

/** Bốn bảng có màn sửa riêng; các loại khác khai báo trong kho-noi-dung.ts và dùng chung QuanLyMuc. */
const BANG = [
  { id: 'lo-trinh', hinh: '🗺️', mau: 'cam', ten: 'Lộ trình bài học', Man: SuaLoTrinh, file: (dl: DuLieuApp) => fileLoTrinh(Object.keys(dl.loTrinh)[0]) },
  { id: 'tu', hinh: '🗃️', mau: 'la', ten: 'Từ ngữ', Man: SuaTuNgu, file: () => FILE_TU_NGU },
  { id: 'cau', hinh: '💬', mau: 'troi', ten: 'Câu', Man: SuaCau, file: () => FILE_CAU },
  { id: 'tranh', hinh: '🎨', mau: 'hong', ten: 'Tranh của từ (bài học, ôn tập, trò chơi)', Man: SuaTranh, file: () => FILE_TRANH },
] as const

/** Thanh tiêu đề do màn con đặt: tên màn và chỗ lùi về. */
export type DauMan = { tieuDe: string; nhan: string; ve: () => void } | undefined

/**
 * Kho nội dung: danh sách mọi phần ba mẹ thêm, sửa được.
 * `dl` là dữ liệu gốc trên web; `lamMoi` để app dùng ngay chỗ vừa sửa.
 */
export function SuaNoiDung(props: { dl: DuLieuApp; lamMoi: () => void; datDau: (d: DauMan) => void }) {
  const { dl, lamMoi, datDau } = props
  const [trang, setTrang] = useState<string>()
  const [mo, setMo] = useState<string>()
  const [chuaLuu, setChuaLuu] = useState(false)
  const bang = BANG.find((b) => b.id === trang)
  const bo = CAC_BO.find((b) => b.id === trang)
  const tieuDe = mo === 'moi' && bo ? `Thêm ${bo.mot}` : mo !== undefined && bo ? `Sửa ${bo.mot}` : (bang ?? bo)?.ten

  useEffect(() => {
    if (!tieuDe) { datDau(undefined); return }
    datDau({
      tieuDe,
      nhan: mo === undefined ? 'Thêm, sửa bài học' : 'Danh sách',
      ve: () => {
        if (mo === undefined) { lamMoi(); setTrang(undefined) }
        else if (!chuaLuu || confirm('Chỗ vừa sửa chưa lưu. Bỏ luôn?')) setMo(undefined)
      },
    })
  }, [tieuDe, mo, chuaLuu]) // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => () => { datDau(undefined); lamMoi() }, []) // eslint-disable-line react-hooks/exhaustive-deps
  useLayoutEffect(() => { window.scrollTo(0, 0) }, [trang, mo])

  if (bang) return <bang.Man dl={dl} />
  if (bo) return <QuanLyMuc key={bo.id} dl={dl} bo={bo} mo={mo} datMo={setMo} datDo={setChuaLuu} khiLuu={lamMoi} />
  return <KhoNoiDung dl={dl} mo={setTrang} lamMoi={lamMoi} />
}

function KhoNoiDung(props: { dl: DuLieuApp; mo: (id: string) => void; lamMoi: () => void }) {
  const { dl } = props
  const [dungNhap, setDungNhap] = useState(dangDungNhap())
  const [bao, setBao] = useState<string>()
  const coNhap = useFileCoNhap(dl, bao)
  const chep = async () => {
    const url = URL.createObjectURL(new Blob([await goiNoiDung(dl)], { type: 'application/json' }))
    const a = document.createElement('a')
    a.href = url
    a.download = `noi-dung-luyen-doc-${new Date().toISOString().slice(0, 10)}.json`
    a.click()
    setTimeout(() => URL.revokeObjectURL(url), 5000)
    setBao('Đã lưu gói nội dung. Mở gói này trên máy kia bằng nút "Nhận gói".')
  }
  const nhan = async (f: File) => {
    try { const n = await nhanNoiDung(dl, await f.text()); props.lamMoi(); setBao(n ? `Đã nhận nội dung của ${n} phần.` : 'Gói này không có gì để nhận.') }
    catch (e) { setBao((e as Error).message) }
  }
  return (
    <>
      <p>Chọn phần muốn thêm bài hoặc sửa. Lưu xong là bé dùng được ngay trên máy này; nội dung có sẵn của app luôn lấy lại được.</p>
      <nav className="nhom-cai-dat" aria-label="Bài học">
        {BANG.map((b) => <HangKho key={b.id} {...b} the={coNhap.includes(b.file(dl)) ? 'Đã sửa' : undefined} mo={() => props.mo(b.id)} />)}
      </nav>
      <nav className="nhom-cai-dat" aria-label="Các phần khác">
        {CAC_BO.map((b) => {
          const d = demLop(lopDangCo(dl, b.id))
          const the = [d.them && `${d.them} mới`, d.sua && `${d.sua} sửa`, d.an && `${d.an} ẩn`].filter(Boolean).join(', ')
          return <HangKho key={b.id} {...b} the={the || undefined} mo={() => props.mo(b.id)} />
        })}
      </nav>
      <div className="nhom-cai-dat">
        <div className="hang-cai-dat">
          <label htmlFor="kho-dung">Bé dùng nội dung ba mẹ sửa trên máy này</label>
          <input id="kho-dung" type="checkbox" checked={dungNhap} onChange={(e) => { datDungNhap(e.target.checked); setDungNhap(e.target.checked); props.lamMoi() }} />
        </div>
        <p className="ghi-chu-nmo">Tắt thì bé thấy bản trên web, chỗ ba mẹ sửa vẫn còn. Bảng đang có lỗi thì bé chưa thấy cho tới khi sửa xong.</p>
      </div>
      <h2>Chép sang máy khác</h2>
      <p>Để iPad và iPhone cùng có nội dung ba mẹ thêm, hoặc để giữ một bản phòng khi mất máy. Ảnh ba mẹ chọn không nằm trong gói.</p>
      <div className="hang-nut-nl">
        <button type="button" disabled={!coNhap.length} onClick={() => { chep().catch((e: Error) => setBao(e.message)) }}>⬇️ Lưu gói nội dung</button>
        <label className="nut-file">⬆️ Nhận gói
          <input type="file" accept=".json,application/json" onChange={(e) => { const f = e.target.files?.[0]; if (f) void nhan(f); e.target.value = '' }} />
        </label>
      </div>
      {bao && <p className="bao" role="status">{bao}</p>}
    </>
  )
}

function HangKho(props: { hinh: string; mau: string; ten: string; the?: string; mo: () => void }) {
  return (
    <button type="button" className="hang-muc" onClick={props.mo}>
      <span className="hinh-muc" style={{ background: `var(--o-${props.mau})` }} aria-hidden>{props.hinh}</span>
      <span className="ten-muc">{props.ten}</span>
      {props.the && <span className="ql-the sua">{props.the}</span>}
      <span className="mui-muc" aria-hidden><BieuTuong ten="lui" /></span>
    </button>
  )
}

function SuaTuNgu(props: { dl: DuLieuApp }) {
  const b = useBang(FILE_TU_NGU, ['nhom', 'tu', 'da_duyet'])
  const loi = useLoi(props.dl, FILE_TU_NGU, b.bang)
  const kiem = useKiemChu(props.dl)
  const [nhom, setNhom] = useState(0)
  const [moi, setMoi] = useState('')
  const [tenNhomMoi, setTenNhomMoi] = useState('')
  if (!b.bang) return <p>{b.loi ?? '⏳'}</p>
  const ds = b.bang.dong
  const n = ds[Math.min(nhom, ds.length - 1)]
  const tu = n ? tachNhieu(n.tu) : []
  const sua = (i: number, x: Dong) => b.dat(ds.map((d, j) => (j === i ? { ...d, ...x } : d)))
  const i = Math.min(nhom, ds.length - 1)
  const themTu = () => {
    const ds2 = moi.split(/[,;\n|]/).map((x) => x.trim().toLowerCase().normalize('NFC')).filter(Boolean).filter((x) => !tu.includes(x))
    if (!ds2.length || !n) return
    sua(i, { tu: [...tu, ...ds2].join('|'), da_duyet: 'co' })
    setMoi('')
  }
  const chuaDuyet = ds.filter((d) => d.da_duyet !== 'co').length
  return (
    <>
      <DauBang ten="Từ ngữ" coNhap={b.coNhap} boNhap={b.boNhap} loi={loi} />
      <p className="ghi-chu-nmo">{ds.length} nhóm, {ds.reduce((s, d) => s + tachNhieu(d.tu).length, 0)} từ. Còn {chuaDuyet} nhóm chưa duyệt. Từ ba mẹ tự thêm coi như đã duyệt cả nhóm.</p>
      <div className="hang-nut-nl">
        <label>Nhóm{' '}
          <select value={i} onChange={(e) => setNhom(Number(e.target.value))}>
            {ds.map((d, j) => <option key={j} value={j}>{d.da_duyet === 'co' ? '✓ ' : ''}{d.nhom} ({tachNhieu(d.tu).length})</option>)}
          </select>
        </label>
        <form onSubmit={(e) => { e.preventDefault(); const t = tenNhomMoi.trim(); if (!t) return; b.dat([...ds, { nhom: t, tu: '', da_duyet: 'co' }]); setNhom(ds.length); setTenNhomMoi('') }}>
          <input aria-label="Tên nhóm mới" placeholder="Nhóm mới…" value={tenNhomMoi} onChange={(e) => setTenNhomMoi(e.target.value)} />
          <button type="submit">+ Nhóm</button>
        </form>
      </div>
      {n && (
        <>
          <div className="hang-nut-nl">
            <label>Tên nhóm <input value={n.nhom} onChange={(e) => sua(i, { nhom: e.target.value.replace(/[|]/g, '') })} /></label>
            <label><input type="checkbox" checked={n.da_duyet === 'co'} onChange={(e) => sua(i, { da_duyet: e.target.checked ? 'co' : '' })} /> Đã duyệt nhóm này</label>
            {!tu.length && <button type="button" onClick={() => { b.dat(ds.filter((_, j) => j !== i)); setNhom(0) }}>Xoá nhóm trống</button>}
          </div>
          <ul className="chip-tu">
            {tu.map((x) => {
              const sai = kiem(x)
              return (
                <li key={x} className={sai.length ? 'sai' : ''} title={sai.length ? `Tiếng chưa đúng: ${sai.join(', ')}` : undefined}>
                  {x}<button type="button" aria-label={`Xoá ${x}`} onClick={() => sua(i, { tu: tu.filter((y) => y !== x).join('|') })}><BieuTuong ten="dong" /></button>
                </li>
              )
            })}
          </ul>
          <form className="hang-nut-nl" onSubmit={(e) => { e.preventDefault(); themTu() }}>
            <input aria-label="Thêm từ" placeholder="Thêm từ, cách nhau bằng dấu phẩy" value={moi} onChange={(e) => setMoi(e.target.value)} size={32} />
            <button type="submit">+ Thêm</button>
            {moi && kiem(moi).length > 0 && <span className="bao">Tiếng chưa đúng: {kiem(moi).join(', ')}</span>}
          </form>
        </>
      )}
    </>
  )
}

function SuaCau(props: { dl: DuLieuApp }) {
  const b = useBang(FILE_CAU, ['cau', 'da_duyet'])
  const loi = useLoi(props.dl, FILE_CAU, b.bang)
  const kiem = useKiemChu(props.dl)
  const [tim, setTim] = useState('')
  const [chiChuaDuyet, setChiChuaDuyet] = useState(false)
  const [moi, setMoi] = useState('')
  if (!b.bang) return <p>{b.loi ?? '⏳'}</p>
  const ds = b.bang.dong
  const sua = (i: number, x: Dong) => b.dat(ds.map((d, j) => (j === i ? { ...d, ...x } : d)))
  const hien = ds.map((d, i) => ({ d, i })).filter(({ d }) => (!tim || d.cau.includes(tim)) && (!chiChuaDuyet || d.da_duyet !== 'co'))
  return (
    <>
      <DauBang ten="Câu" coNhap={b.coNhap} boNhap={b.boNhap} loi={loi} />
      <p className="ghi-chu-nmo">{ds.length} câu, còn {ds.filter((d) => d.da_duyet !== 'co').length} câu chưa duyệt.</p>
      <div className="hang-nut-nl">
        <input aria-label="Tìm câu" placeholder="Tìm…" value={tim} onChange={(e) => setTim(e.target.value)} />
        <label><input type="checkbox" checked={chiChuaDuyet} onChange={(e) => setChiChuaDuyet(e.target.checked)} /> Chỉ câu chưa duyệt</label>
        {hien.some(({ d }) => d.da_duyet !== 'co') && (
          <button type="button" onClick={() => { const chon = new Set(hien.map((h) => h.i)); b.dat(ds.map((d, j) => (chon.has(j) ? { ...d, da_duyet: 'co' } : d))) }}>✓ Duyệt {hien.length} câu đang hiện</button>
        )}
      </div>
      <form className="hang-nut-nl" onSubmit={(e) => { e.preventDefault(); const c = moi.trim().normalize('NFC'); if (!c) return; b.dat([...ds, { cau: c, da_duyet: 'co' }]); setMoi('') }}>
        <input aria-label="Câu mới" placeholder="Câu mới…" value={moi} onChange={(e) => setMoi(e.target.value)} size={32} />
        <button type="submit">+ Thêm câu</button>
        {moi && kiem(moi).length > 0 && <span className="bao">Tiếng chưa đúng: {kiem(moi).join(', ')}</span>}
      </form>
      <ul className="ds-sua">
        {hien.slice(0, 200).map(({ d, i }) => (
          <li key={i} className={kiem(d.cau).length ? 'sai' : ''}>
            <label className="o-duyet"><input type="checkbox" aria-label="Đã duyệt" checked={d.da_duyet === 'co'} onChange={(e) => sua(i, { da_duyet: e.target.checked ? 'co' : '' })} /> ✓</label>
            <input value={d.cau} aria-label={`Câu ${i + 1}`} onChange={(e) => sua(i, { cau: e.target.value.normalize('NFC') })} />
            <button type="button" aria-label="Xoá câu" onClick={() => b.dat(ds.filter((_, j) => j !== i))}><BieuTuong ten="dong" /></button>
          </li>
        ))}
      </ul>
      {hien.length > 200 && <p className="ghi-chu-nmo">Đang hiện 200 câu đầu, dùng ô tìm để lọc.</p>}
    </>
  )
}

function SuaTranh(props: { dl: DuLieuApp }) {
  const b = useBang(FILE_TRANH, ['tu', 'hinh'])
  const loi = useLoi(props.dl, FILE_TRANH, b.bang)
  const kiem = useKiemChu(props.dl)
  const [tim, setTim] = useState('')
  const [tu, setTu] = useState('')
  const [hinh, setHinh] = useState('')
  if (!b.bang) return <p>{b.loi ?? '⏳'}</p>
  const ds = b.bang.dong
  const sua = (i: number, x: Dong) => b.dat(ds.map((d, j) => (j === i ? { ...d, ...x } : d)))
  const hien = ds.map((d, i) => ({ d, i })).filter(({ d }) => !tim || d.tu.includes(tim))
  return (
    <>
      <DauBang ten="Tranh" coNhap={b.coNhap} boNhap={b.boNhap} loi={loi} />
      <p className="ghi-chu-nmo">Tranh cho từ khoá đang là emoji. Ảnh thật của nhà mình (ảnh bà, ảnh con mèo nhà mình…) thêm ở mục "Ảnh của bé" trong khu Người lớn: ảnh đó chỉ ở trên máy, không xuất bản.
        Không dùng hình chụp hay chép từ sách.</p>
      <form className="hang-nut-nl" onSubmit={(e) => { e.preventDefault(); const t = tu.trim().toLowerCase().normalize('NFC'); if (!t || !hinh.trim()) return; b.dat([...ds, { tu: t, hinh: hinh.trim() }]); setTu(''); setHinh('') }}>
        <input aria-label="Từ" placeholder="Từ…" value={tu} onChange={(e) => setTu(e.target.value)} />
        <input aria-label="Emoji" placeholder="Emoji" value={hinh} onChange={(e) => setHinh(e.target.value)} size={4} />
        <button type="submit">+ Thêm</button>
        {tu && kiem(tu).length > 0 && <span className="bao">Tiếng chưa đúng: {kiem(tu).join(', ')}</span>}
      </form>
      <input aria-label="Tìm từ" placeholder="Tìm…" value={tim} onChange={(e) => setTim(e.target.value)} />
      <ul className="luoi-tranh">
        {hien.map(({ d, i }) => (
          <li key={i}>
            <input className="o-emoji" aria-label={`Hình của ${d.tu}`} value={d.hinh} onChange={(e) => sua(i, { hinh: e.target.value.trim() })} />
            <span>{d.tu}</span>
            <button type="button" aria-label={`Xoá ${d.tu}`} onClick={() => b.dat(ds.filter((_, j) => j !== i))}><BieuTuong ten="dong" /></button>
          </li>
        ))}
      </ul>
    </>
  )
}

const COT_LO_TRINH = ['bai', 'ten', 'chu_moi', 'am_dau_moi', 'van_moi', 'thanh_moi', 'tu_khoa', 'cau_doc']
const NHAN_LO_TRINH: Record<string, string> = {
  ten: 'Tên bài', chu_moi: 'Chữ mới', am_dau_moi: 'Âm đầu mới', van_moi: 'Vần mới', thanh_moi: 'Thanh mới (ngang, huyen, sac, hoi, nga, nang)',
  tu_khoa: 'Từ khoá', cau_doc: 'Câu đọc',
}

function SuaLoTrinh(props: { dl: DuLieuApp }) {
  const ids = Object.keys(props.dl.loTrinh)
  const [id] = useState(ids[0])
  const file = fileLoTrinh(id)
  const b = useBang(file, COT_LO_TRINH)
  const loi = useLoi(props.dl, file, b.bang)
  const [mo, setMo] = useState<number>()
  if (!b.bang) return <p>{b.loi ?? '⏳'}</p>
  const ds = b.bang.dong
  // Đánh lại số bài theo thứ tự sau mỗi lần thêm/xoá/đổi chỗ.
  const datDs = (moi: Dong[]) => b.dat(moi.map((d, j) => ({ ...d, bai: String(j + 1) })))
  const sua = (i: number, x: Dong) => b.dat(ds.map((d, j) => (j === i ? { ...d, ...x } : d)))
  const doi = (i: number, j: number) => { if (j < 0 || j >= ds.length) return; const m = [...ds]; [m[i], m[j]] = [m[j], m[i]]; datDs(m); setMo(j) }
  return (
    <>
      <DauBang ten="Lộ trình" coNhap={b.coNhap} boNhap={b.boNhap} loi={loi} />
      <p className="ghi-chu-nmo">Ô nhiều giá trị nối bằng dấu |, ví dụ "ca|cá|bà". Từ khoá và câu đọc chỉ nên dùng âm, vần bé đã học đến bài đó; app báo lỗi nếu chưa đúng.</p>
      <ol className="ds-bai">
        {ds.map((d, i) => (
          <li key={i}>
            <button type="button" className="ten-bai" aria-expanded={mo === i} onClick={() => setMo(mo === i ? undefined : i)}>Bài {d.bai}: {d.ten}</button>
            {mo === i && (
              <div className="form-bai">
                {COT_LO_TRINH.slice(1).map((c) => (
                  <label key={c}>{NHAN_LO_TRINH[c]}
                    <input value={d[c] ?? ''} onChange={(e) => sua(i, { [c]: e.target.value.normalize('NFC') })} />
                  </label>
                ))}
                <div className="hang-nut-nl">
                  <button type="button" onClick={() => doi(i, i - 1)} disabled={i === 0}>↑ Lên</button>
                  <button type="button" onClick={() => doi(i, i + 1)} disabled={i === ds.length - 1}>↓ Xuống</button>
                  <button type="button" onClick={() => { datDs([...ds.slice(0, i + 1), Object.fromEntries(COT_LO_TRINH.map((c) => [c, c === 'ten' ? 'Bài mới' : ''])), ...ds.slice(i + 1)]); setMo(i + 1) }}>+ Chèn bài sau</button>
                  <button type="button" onClick={() => { if (confirm(`Xoá bài ${d.bai}?`)) { datDs(ds.filter((_, j) => j !== i)); setMo(undefined) } }}>Xoá bài</button>
                </div>
              </div>
            )}
          </li>
        ))}
      </ol>
    </>
  )
}

/** Các file đang có nháp trên máy này. */
export function useFileCoNhap(dl: DuLieuApp, phienBan: unknown): string[] {
  // eslint-disable-next-line react-hooks/exhaustive-deps
  return useMemo(() => cacFileSuaDuoc(dl).filter((f) => layNhap(f) !== undefined), [dl, phienBan])
}
