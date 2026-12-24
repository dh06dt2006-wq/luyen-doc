import { useEffect, useMemo, useState } from 'react'
import type { DuLieuApp } from '../du-lieu.ts'
import { taoTraCuu } from '../engine/noi-dung.ts'
import { thuNhoAnh } from '../lib/thu-nho-anh.ts'
import { khoaAnhHinh, luuAnh, xoaAnh } from '../logic/anh-nguoi-dung.ts'
import { datCaiDat, layCaiDat } from '../logic/cai-dat.ts'
import {
  CAC_BO, chuanHoaMuc, docLop, fileBaMe, kiemTraMuc, luuYMuc, oTrong, vietLop, type BoNoiDung, type MucGoc, type NguCanh,
} from '../logic/kho-noi-dung.ts'
import { laIdRieng, taoIdRieng, type LopDe, type MucDe } from '../logic/lop-de.ts'
import { layNhap, luuNhap, xoaNhap } from '../logic/noi-dung-nhap.ts'
import { BieuTuong } from './BieuTuong.tsx'
import { CacO, type AnhMoi } from './ONhap.tsx'

/** Lớp ba mẹ đang có của một loại: bản nháp trên máy này, không thì bản đã xuất bản. */
export function lopDangCo(dl: DuLieuApp, bo: string): LopDe {
  const n = layNhap(fileBaMe(bo))
  try { if (n !== undefined) return docLop(fileBaMe(bo), n) } catch { /* nháp hỏng: dùng bản web */ }
  return dl.baMe?.[bo] ?? {}
}

function ghiLop(dl: DuLieuApp, bo: string, lop: LopDe): void {
  const f = fileBaMe(bo)
  const web = vietLop(dl.baMe?.[bo] ?? {})
  const moi = vietLop(lop)
  if (moi === web) xoaNhap(f)
  else luuNhap(f, moi, web)
}

/** Đếm mục ba mẹ đã thêm, sửa, ẩn. */
export function demLop(lop: LopDe): { them: number; sua: number; an: number } {
  const ds = Object.entries(lop)
  const an = ds.filter(([, o]) => o === null).length
  const them = ds.filter(([id, o]) => o && laIdRieng(id)).length
  return { them, an, sua: ds.length - an - them }
}

type TrangThai = 'moi' | 'sua' | 'an' | undefined
interface Hang extends MucGoc { tt: TrangThai; goc?: MucDe }
const NHAN_TT = { moi: 'Mới', sua: 'Đã sửa', an: 'Đang ẩn' } as const

const MOI_LAN = 60

/**
 * Quản lý một loại nội dung: danh sách (tìm, lọc) và màn thêm/sửa.
 * `dl` là dữ liệu gốc trên web, chưa đè chỗ ba mẹ sửa.
 */
export function QuanLyMuc(props: {
  dl: DuLieuApp; bo: BoNoiDung
  /** Mục đang mở: id, hoặc 'moi' khi thêm mới. */
  mo?: string; datMo: (id: string | undefined) => void
  /** Báo cho khung biết có chỗ sửa chưa lưu, để hỏi lại khi ba mẹ bấm lùi. */
  datDo: (chuaLuu: boolean) => void
  khiLuu: () => void
}) {
  const { dl, bo } = props
  const [lop, setLop] = useState(() => lopDangCo(dl, bo.id))
  const [goc, setGoc] = useState<Record<string, MucGoc[]>>()
  const [loiTai, setLoiTai] = useState(false)
  const [tim, setTim] = useState('')
  const [nhom, setNhom] = useState('')
  const [chiCuaToi, setChiCuaToi] = useState(false)
  const [hienToi, setHienToi] = useState(MOI_LAN)
  const [bao, setBao] = useState<string>()

  // Tải danh sách gốc của loại này, và của loại chứa lựa chọn cho nó (kệ, chủ đề).
  useEffect(() => {
    let song = true
    Promise.all(CAC_BO.filter((b) => [bo.id, 'ke-truyen', 'hinh-chu-de'].includes(b.id) && (b.id !== 'hinh-chu-de' || bo.id === 'nhin-hinh' || bo.id === b.id)).map(async (b) => [b.id, await b.goc(dl)] as const))
      .then((x) => { if (song) setGoc(Object.fromEntries(x)) }, () => { if (song) setLoiTai(true) })
    return () => { song = false }
  }, [dl, bo.id])

  const nc: NguCanh | undefined = useMemo(() => goc && {
    tra: taoTraCuu(dl.tieng), goc,
    lop: Object.fromEntries(CAC_BO.map((b) => [b.id, b.id === bo.id ? lop : lopDangCo(dl, b.id)])),
  }, [dl, goc, lop, bo.id])

  const hang: Hang[] = useMemo(() => {
    const ds = (goc?.[bo.id] ?? []).map((m): Hang => {
      const o = lop[m.id]
      return o === undefined ? { ...m, tt: undefined, goc: m.o } : { id: m.id, o: o ?? m.o, goc: m.o, tt: o ? 'sua' : 'an' }
    })
    const moi = Object.entries(lop).flatMap(([id, o]): Hang[] => (o && laIdRieng(id) ? [{ id, o, tt: 'moi' }] : []))
    return [...moi.reverse(), ...ds]
  }, [goc, lop, bo.id])

  if (loiTai) return <p className="bao" role="alert">Chưa tải được danh sách. Kiểm tra mạng rồi mở lại nhé.</p>
  if (!goc || !nc) return <p aria-busy="true">⏳</p>

  /** Ghi lại lớp với một mục đổi. `undefined`: bỏ chỗ sửa của ba mẹ. */
  const ghi = (id: string, o: MucDe | null | undefined): boolean => {
    const moi = { ...lop }
    if (o === undefined) delete moi[id]
    else moi[id] = o
    try { ghiLop(dl, bo.id, moi) } catch { setBao('Máy hết chỗ lưu. Xoá bớt ảnh hoặc bản thu cũ rồi thử lại nhé.'); return false }
    setLop(moi)
    props.khiLuu()
    return true
  }

  if (props.mo !== undefined) {
    const h = hang.find((x) => x.id === props.mo)
    return (
      <SuaMuc key={props.mo} dl={dl} bo={bo} nc={nc} hang={h} datDo={props.datDo} baoLoi={bao}
        nhomSan={bo.loc && nhom ? { [bo.loc]: nhom } : undefined}
        luu={async (o, anh) => {
          const id = h?.id ?? taoIdRieng()
          if (anh instanceof Blob) {
            try { await luuAnh(khoaAnhHinh(id), await thuNhoAnh(anh)) } catch { setBao('Chưa lưu được ảnh, máy có thể đã đầy.'); return }
          } else if (anh === null) await xoaAnh(khoaAnhHinh(id)).catch(() => {})
          const nhuGoc = h?.goc && JSON.stringify(chuanHoaMuc(bo.o, h.goc)) === JSON.stringify(o)
          if (!ghi(id, nhuGoc ? undefined : o)) return
          if (!h && bo.id === 'ky-nang') datCaiDat({ kyNangBat: [...layCaiDat().kyNangBat, id] })
          setBao(`Đã lưu "${bo.ten1(o, id)}".${!h && bo.id === 'ky-nang' ? ' Việc này đã bật cho bé.' : ''}`)
          props.datMo(undefined)
        }}
        an={() => { if (ghi(h!.id, null)) { setBao(`Đã ẩn "${bo.ten1(h!.o, h!.id)}". Bé không thấy nữa.`); props.datMo(undefined) } }}
        veGoc={() => { if (ghi(h!.id, undefined)) { setBao(`"${bo.ten1(h!.goc!, h!.id)}" đã về bản có sẵn.`); props.datMo(undefined) } }}
        xoa={async () => {
          // Kệ, chủ đề còn mục bên trong mà xoá thì các mục đó mất chỗ hiện.
          const dung = CAC_BO.filter((b) => ({ 'ke-truyen': 'truyen', 'hinh-chu-de': 'nhin-hinh' } as Record<string, string>)[bo.id] === b.id)
            .flatMap((b) => Object.entries(lopDangCo(dl, b.id)).filter(([, o]) => o && b.loc && o[b.loc] === h!.id).map(([id, o]) => b.ten1(o!, id)))
          if (dung.length) { setBao(`Chưa xoá được: còn ${dung.slice(0, 3).join(', ')} ở trong. Chuyển sang ${bo.mot} khác trước nhé.`); return }
          if (!ghi(h!.id, undefined)) return
          await xoaAnh(khoaAnhHinh(h!.id)).catch(() => {})
          if (bo.id === 'ky-nang') datCaiDat({ kyNangBat: layCaiDat().kyNangBat.filter((x) => x !== h!.id) })
          setBao(`Đã xoá "${bo.ten1(h!.o, h!.id)}".`)
          props.datMo(undefined)
        }} />
    )
  }

  const t = tim.trim().toLowerCase().normalize('NFC')
  const khop = hang.filter((h) => (!t || bo.ten1(h.o, h.id).toLowerCase().includes(t)) && (!nhom || !bo.loc || h.o[bo.loc] === nhom) && (!chiCuaToi || h.tt))
  const oLoc = bo.o.find((o) => o.khoa === bo.loc)
  const mo = (id: string) => { setBao(undefined); props.datMo(id) }
  return (
    <>
      <p>{bo.moTa}</p>
      {bao && <p className="bao" role="status">{bao}</p>}
      {bo.them && <button type="button" className="nut-chinh ql-them" onClick={() => mo('moi')}>+ Thêm {bo.mot}</button>}
      <div className="ql-loc">
        <input type="text" aria-label={`Tìm ${bo.mot}`} placeholder={`Tìm ${bo.mot}…`} value={tim} onChange={(e) => { setTim(e.target.value); setHienToi(MOI_LAN) }} />
        {oLoc?.loai === 'chon' && (
          <select aria-label={oLoc.nhan} value={nhom} onChange={(e) => { setNhom(e.target.value); setHienToi(MOI_LAN) }}>
            <option value="">{oLoc.nhan}: tất cả</option>
            {oLoc.luaChon(nc).map((l) => <option key={l.gt} value={l.gt}>{l.nhan}</option>)}
          </select>
        )}
      </div>
      <label><input type="checkbox" checked={chiCuaToi} onChange={(e) => setChiCuaToi(e.target.checked)} /> Chỉ mục ba mẹ đã thêm, sửa, ẩn</label>
      <div className="nhom-cai-dat">
        {khop.slice(0, hienToi).map((h) => (
          <div key={h.id} className="hang-ho-so">
            <button type="button" className="hang-muc" onClick={() => mo(h.id)}>
              {bo.hinh1 && <span className="ql-hinh" aria-hidden>{bo.hinh1(h.o, h.id)}</span>}
              <span className={`ten-muc ${h.tt === 'an' ? 'ql-an' : ''}`}>{bo.ten1(h.o, h.id)}</span>
              {h.tt && <span className={`ql-the ${h.tt}`}>{NHAN_TT[h.tt]}</span>}
              <span className="mui-muc" aria-hidden><BieuTuong ten="lui" /></span>
            </button>
          </div>
        ))}
        {!khop.length && <p className="ghi-chu-nmo">Không có {bo.mot} nào khớp.</p>}
      </div>
      {khop.length > hienToi && <button type="button" className="nut-phu" onClick={() => setHienToi((n) => n + MOI_LAN)}>Hiện thêm (còn {khop.length - hienToi})</button>}
    </>
  )
}

function SuaMuc(props: {
  dl: DuLieuApp; bo: BoNoiDung; nc: NguCanh; hang?: Hang; nhomSan?: MucDe; baoLoi?: string
  datDo: (d: boolean) => void
  luu: (o: MucDe, anh: AnhMoi) => Promise<void>
  an: () => void; veGoc: () => void; xoa: () => Promise<void>
}) {
  const { bo, nc, hang } = props
  const [m, setM] = useState<MucDe>(() => {
    if (hang) return chuanHoaMuc(bo.o, hang.o)
    const x: MucDe = { ...Object.fromEntries(bo.o.map((o) => [o.khoa, oTrong(o)])), ...props.nhomSan }
    // Mục mới có sẵn một trang / bước trống để điền ngay.
    for (const o of bo.o) if (o.loai === 'nhom') x[o.khoa] = [Object.fromEntries(o.o.map((y) => [y.khoa, oTrong(y)]))]
    return x
  })
  const [anh, setAnh] = useState<AnhMoi>()
  const [loi, setLoi] = useState<string[]>([])
  const [dang, setDang] = useState(false)
  useEffect(() => () => props.datDo(false), []) // eslint-disable-line react-hooks/exhaustive-deps

  const id = hang?.id ?? taoIdRieng()
  const gon = useMemo(() => chuanHoaMuc(bo.o, m), [bo, m])
  const luuY = useMemo(() => luuYMuc(bo, gon, nc), [bo, gon, nc])
  const sua = (x: MucDe) => { setM(x); props.datDo(true); if (loi.length) setLoi([]) }

  const luu = async () => {
    const l = kiemTraMuc(bo, gon, id, nc)
    setLoi(l)
    if (l.length || dang) return
    setDang(true)
    await props.luu(gon, anh)
    setDang(false)
  }

  return (
    <form className="ql-form" onSubmit={(e) => { e.preventDefault(); void luu() }}>
      {hang?.tt === 'an' && <p className="bao">{bo.mot[0].toUpperCase() + bo.mot.slice(1)} này đang ẩn, bé không thấy. Bấm "Hiện lại" ở dưới để bé thấy.</p>}
      <CacO dl={props.dl} nc={nc} goc={gon} id={hang?.id} anh={anh} datAnh={setAnh} o={bo.o} m={m} dat={sua} />
      {luuY.length > 0 && <ul className="ql-luu-y">{luuY.map((l) => <li key={l}>{l}</li>)}</ul>}
      {(loi.length > 0 || props.baoLoi) && (
        <div className="bao" role="alert">
          {loi.length > 0 ? <><strong>Còn thiếu một chút:</strong><ul>{loi.slice(0, 10).map((l) => <li key={l}>{l}</li>)}</ul></> : props.baoLoi}
        </div>
      )}
      <div className="ql-nut-luu"><button type="submit" className="nut-chinh" disabled={dang}>{dang ? 'Đang lưu…' : 'Lưu'}</button></div>
      {hang && (
        <div className="hang-nut-nl">
          {hang.tt === 'moi' && <button type="button" className="nut-xoa" onClick={() => { if (confirm(`Xoá "${bo.ten1(hang.o, hang.id)}"? Không lấy lại được.`)) void props.xoa() }}>Xoá {bo.mot} này</button>}
          {hang.goc && hang.tt !== 'an' && bo.an && <button type="button" className="nut-xoa" onClick={props.an}>Ẩn khỏi app</button>}
          {hang.tt === 'an' && <button type="button" onClick={props.veGoc}>Hiện lại</button>}
          {hang.tt === 'sua' && <button type="button" onClick={() => { if (confirm('Bỏ chỗ ba mẹ đã sửa ở mục này, về bản có sẵn?')) props.veGoc() }}>Về bản có sẵn</button>}
        </div>
      )}
      {hang?.tt !== 'an' && <p className="ghi-chu-nmo">Câu mới đọc bằng giọng máy. Muốn giọng của app thì vào Tạo giọng đọc, hoặc tự thu ở Phòng thu.</p>}
    </form>
  )
}
