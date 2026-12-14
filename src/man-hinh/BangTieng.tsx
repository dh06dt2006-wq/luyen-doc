import { useEffect, useMemo, useRef, useState } from 'react'
import { doc } from '../am-thanh.ts'
import type { DuLieuApp } from '../du-lieu.ts'
import type { Tieng } from '../engine/noi-dung.ts'
import { CAC_THANH } from '../engine/thanh.ts'
import { useCaiDat } from '../logic/cai-dat.ts'
import { chayMayGhep } from '../logic/may-ghep.ts'
import { ChoDocLai } from './ChoDocLai.tsx'
import { DauThanh, KhungMan, type Di } from './chung.tsx'

/**
 * Module 2: bảng lưới tiếng như trong sách (ba bà bá bả bã bạ), chạm ô nào đọc ô đó.
 * Mặc định chỉ hiện tiếng có thật (tiếng ít gặp in nhạt); nút 👁 hiện thêm tiếng chỉ đúng chính tả.
 * Chạm một tiếng: hiện và đọc cách đánh vần (bà → bờ – a – ba – huyền – bà), nhịp đang đọc được tô sáng.
 * Sau mỗi lần chạm, các ô bị khoá theo cài đặt khoaBangTieng (đọc xong / n giây) để bé không chạm liên tục.
 * Bật choBeDocLai: khoá tới khi bé đọc lại đúng tiếng đó, rồi tự sang tiếng kế trong bảng.
 */
export function BangTieng(props: { dl: DuLieuApp; di: Di }) {
  const { dl } = props
  const dsVan = useMemo(() => dl.van.filter((v) => v.hocKy === 1), [dl])
  const [van, setVan] = useState('a')
  const [daNghe, setDaNghe] = useState<Set<string>>(new Set())
  const [hienHet, setHienHet] = useState(false)
  const [chon, setChon] = useState<Tieng>()
  const [dangDoc, setDangDoc] = useState<number>()
  const luotDoc = useRef(0)
  const { khoaBangTieng, choBeDocLai } = useCaiDat()
  /** Tiếng đang chờ bé đọc lại (bảng khoá tới khi bé đọc đúng). */
  const [choDoc, setChoDoc] = useState<Tieng>()
  useEffect(() => { if (choBeDocLai === 0) setChoDoc(undefined) }, [choBeDocLai])
  /** Lượt đọc đang khoá bảng (undefined = không khoá). */
  const [khoa, setKhoa] = useState<number>()
  const hen = useRef<ReturnType<typeof setTimeout>>(undefined)
  const moKhoa = (luot?: number) => {
    if (luot !== undefined && luot !== luotDoc.current) return
    clearTimeout(hen.current)
    setKhoa(undefined)
  }
  useEffect(() => () => clearTimeout(hen.current), [])

  const hang = useMemo(() => {
    const theoAm = new Map<string, Map<string, Tieng>>()
    for (const t of dl.tieng) {
      if (t.van !== van || (!hienHet && t.muc === 'khong')) continue
      if (!theoAm.has(t.amDau)) theoAm.set(t.amDau, new Map())
      theoAm.get(t.amDau)!.set(t.thanh, t)
    }
    return dl.amDau.filter((a) => theoAm.has(a.am)).map((a) => ({ am: a.am, o: theoAm.get(a.am)! }))
  }, [dl, van, hienHet])

  const dv = useMemo(() => (chon ? danhVanO(dl, chon) : undefined), [dl, chon])

  // Không có await trước doc(): Safari/iPhone chỉ cho đọc ngay trong lần chạm.
  const docDanhVan = (t: Tieng, nhip: { van: string[]; tieng: string[] }) => {
    const ds = [...nhip.van, ...nhip.tieng]
    const luot = ++luotDoc.current
    const neuConLuot = (i?: number) => { if (luot === luotDoc.current) setDangDoc(i) }
    doc([...ds, t.viDu ?? ''], { khiDocNhip: (i) => neuConLuot(i < ds.length ? i : undefined) })
      .finally(() => { neuConLuot(undefined); if (khoaBangTieng === -1) moKhoa(luot) })
    return luot
  }

  /** Khoá bảng sau khi chạm (gọi sau docDanhVan để lệnh đọc chạy trước). */
  const batKhoa = (luot: number) => {
    clearTimeout(hen.current)
    if (khoaBangTieng === 0) return
    setKhoa(luot)
    // "Đọc xong" vẫn có hạn 15 giây, phòng khi máy không báo đọc xong (giọng đọc treo).
    hen.current = setTimeout(() => moKhoa(luot), (khoaBangTieng > 0 ? khoaBangTieng : 15) * 1000)
  }

  const nghe = (t: Tieng, boQuaKhoa = false) => {
    if (!boQuaKhoa && choDoc && choDoc.tieng !== t.tieng) return
    if (!boQuaKhoa && !choDoc && khoa !== undefined) return
    const luot = docDanhVan(t, danhVanO(dl, t))
    if (choBeDocLai !== 0) { moKhoa(); setChoDoc(t) } else batKhoa(luot)
    setChon(t)
    setDaNghe((s) => new Set(s).add(t.tieng))
  }

  /** Các tiếng chạm được, theo thứ tự trong bảng (trái sang phải, trên xuống dưới). */
  const thuTu = useMemo(() => hang.flatMap((h) => CAC_THANH.map((th) => h.o.get(th)).filter((x): x is Tieng => !!x && x.muc !== 'khong')), [hang])

  /** Bé đọc đúng: sang tiếng kế tiếp trong bảng, hết bảng thì mở khoá. */
  const sangTiengKe = (t: Tieng) => {
    const ke = thuTu[thuTu.findIndex((x) => x.tieng === t.tieng) + 1]
    if (!ke) { setChoDoc(undefined); return }
    setChoDoc(ke)
    nghe(ke, true)
  }
  const dangKhoa = khoa !== undefined || choDoc !== undefined

  return (
    <KhungMan di={props.di} tieuDe="Bảng tiếng"
      ben={<button type="button" className="nut-tron" aria-pressed={hienHet} onClick={() => setHienHet((x) => !x)}
        aria-label={hienHet ? 'Chỉ hiện tiếng có nghĩa' : 'Hiện cả tiếng không dùng'}>{hienHet ? '🙈' : '👁'}</button>}>
      <nav className="hang-van" aria-label="Chọn vần">
        {dsVan.map((v) => (
          <button key={v.van} type="button" className={`chip ${v.van === van ? 'dang-chon' : ''}`}
            onClick={() => { doc(v.van); luotDoc.current++; moKhoa(); setChoDoc(undefined); setVan(v.van); setChon(undefined) }}>{v.van}</button>
        ))}
      </nav>
      <div className="o-danh-van" aria-live="polite">
        {chon && dv ? (
          <button type="button" className="nut-danh-van" aria-label={`Nghe lại đánh vần ${chon.tieng}`} onClick={() => docDanhVan(chon, dv)}>
            {khoa !== undefined && khoaBangTieng > 0 && (
              <span key={khoa} className="thanh-cho" style={{ animationDuration: `${khoaBangTieng}s` }} aria-hidden />
            )}
            <span className="danh-van-tieng">{chon.tieng}</span>
            {dv.van.length > 0 && <DongNhip nhip={dv.van} batDau={0} dangDoc={dangDoc} />}
            <DongNhip nhip={dv.tieng} batDau={dv.van.length} dangDoc={dangDoc} />
          </button>
        ) : <span className="goi-y-danh-van" aria-label="Chạm vào một tiếng để nghe đánh vần">👆 🔊</span>}
      </div>
      {choDoc && (
        <ChoDocLai key={choDoc.tieng} chu={choDoc.tieng} dapAn={[choDoc.tieng]}
          docMau={() => docDanhVan(choDoc, danhVanO(dl, choDoc))} khiDung={() => sangTiengKe(choDoc)} />
      )}
      <div className={`khung-bang ${dangKhoa ? 'dang-khoa' : ''}`}>
        <table className="bang-tieng">
          <thead>
            <tr>
              <th />
              {CAC_THANH.map((t) => <th key={t} scope="col"><DauThanh thanh={t} /></th>)}
              <th />
            </tr>
          </thead>
          <tbody>
            {hang.map((h) => {
              const caDong = CAC_THANH.map((t) => h.o.get(t)).filter((x): x is Tieng => !!x && x.muc !== 'khong').map((x) => x.tieng)
              return (
                <tr key={h.am}>
                  <th scope="row">{h.am || '◌'}</th>
                  {CAC_THANH.map((t) => {
                    const o = h.o.get(t)
                    return (
                      <td key={t}>
                        {!o && <span className="o-trong" aria-hidden />}
                        {o && o.muc === 'khong' && <span className="o-tieng khong-dung" aria-label={`${o.tieng}, không dùng`}>{o.tieng}</span>}
                        {o && o.muc !== 'khong' && (
                          <button type="button" className={`o-tieng ${o.muc === 'it_gap' ? 'it-gap' : ''} ${daNghe.has(o.tieng) ? 'da-nghe' : ''}`}
                            aria-pressed={chon?.tieng === o.tieng} aria-disabled={dangKhoa && chon?.tieng !== o.tieng} title={o.viDu} onClick={() => nghe(o)}>{o.tieng}</button>
                        )}
                      </td>
                    )
                  })}
                  <td>
                    <button type="button" className="nut-tron nho" aria-label="Nghe cả dòng" disabled={dangKhoa}
                      onClick={() => {
                        const luot = ++luotDoc.current
                        doc(caDong).finally(() => { if (khoaBangTieng === -1) moKhoa(luot) })
                        batKhoa(luot)
                        setDaNghe((s) => new Set([...s, ...caDong]))
                      }}>🔊</button>
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
    </KhungMan>
  )
}

/** Nhịp đánh vần của một ô: phần vần (nếu vần có âm cuối/âm đệm) rồi cả tiếng. */
function danhVanO(dl: DuLieuApp, t: Tieng): { van: string[]; tieng: string[] } {
  const kq = chayMayGhep(dl, t.amDau, t.van, t.thanh)
  return kq?.hopLe ? { van: kq.nhipVan, tieng: kq.nhip } : { van: [], tieng: [t.tieng] }
}

function DongNhip(props: { nhip: string[]; batDau: number; dangDoc?: number }) {
  return (
    <span className="dong-nhip">
      {props.nhip.map((n, i) => (
        <span key={i}>
          {i > 0 && <span className="gach-nhip" aria-hidden> – </span>}
          <span className={`nhip ${props.dangDoc === props.batDau + i ? 'dang-doc' : ''} ${i === props.nhip.length - 1 ? 'nhip-cuoi' : ''}`}>{n}</span>
        </span>
      ))}
    </span>
  )
}
