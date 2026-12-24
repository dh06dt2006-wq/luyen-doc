import { useEffect, useMemo, useRef, useState } from 'react'
import { doc } from '../am-thanh.ts'
import type { DuLieuApp } from '../du-lieu.ts'
import type { Tieng } from '../engine/noi-dung.ts'
import { CAC_THANH } from '../engine/thanh.ts'
import { useCaiDat } from '../logic/cai-dat.ts'
import { baiDaMo, baiDayAmDau, baiDayVan, loiChuaMo } from '../logic/lo-trinh.ts'
import { chayMayGhep } from '../logic/may-ghep.ts'
import { useTienDo } from '../logic/tien-do.ts'
import { tuUngDung } from '../logic/tu-ung-dung.ts'
import { ChoDocLai } from './ChoDocLai.tsx'
import { DauThanh, KhungMan, type Di } from './chung.tsx'
import { BieuTuong } from './BieuTuong.tsx'
import { MiengNoi } from './MiengNoi.tsx'

/**
 * Module 2: bảng lưới tiếng như trong sách (ba bà bá bả bã bạ), chạm ô nào đọc ô đó.
 * Mặc định chỉ hiện tiếng có thật (tiếng ít gặp in nhạt); nút 👁 hiện thêm tiếng chỉ đúng chính tả.
 * Chạm một tiếng: hiện và đọc cách đánh vần (bà → bờ – a – ba – huyền – bà), nhịp đang đọc được tô sáng.
 * Sau mỗi lần chạm, các ô bị khoá theo cài đặt khoaBangTieng (đọc xong / n giây) để bé không chạm liên tục.
 * Bật choBeDocLai: khoá tới khi bé đọc lại đúng tiếng đó, rồi tự sang tiếng kế trong bảng.
 * Hai cách xem: theo vần (hàng = chữ đầu) hoặc theo chữ đầu như trang sách (ph: hàng = a e ê i o…, cột = dấu).
 * Cột mỗi dấu một màu; dưới bảng là từ ứng dụng và câu có tiếng trong bảng.
 * Bố cục vừa iPhone/iPad: chỉ bảng cuộn, ô đánh vần luôn thấy; màn ngang chia hai cột.
 * Học theo lộ trình: vần, chữ đầu của bài chưa học bị khoá, bảng chỉ hiện hàng đã học.
 */
export function BangTieng(props: { dl: DuLieuApp; di: Di }) {
  const { dl } = props
  const dsVan = useMemo(() => dl.van.filter((v) => v.hocKy === 1), [dl])
  const dsAm = useMemo(() => dl.amDau.filter((a) => a.am !== ''), [dl])
  const dsNguyenAm = useMemo(() => dsVan.filter((v) => v.nhom === 'nguyen_am'), [dsVan])
  const [cach, setCach] = useState<'van' | 'am'>('van')
  const [van, setVan] = useState('a')
  const [am, setAm] = useState('b')
  const [daNghe, setDaNghe] = useState<Set<string>>(new Set())
  const [hienHet, setHienHet] = useState(false)
  const [chon, setChon] = useState<Tieng>()
  const [dangDoc, setDangDoc] = useState<number>()
  const luotDoc = useRef(0)
  const { khoaBangTieng, choBeDocLai, hocTheoLoTrinh } = useCaiDat()
  const td = useTienDo()
  const loTrinh = dl.loTrinh[td.loTrinh] ?? []
  /** Bài dạy vần / chữ đầu này; chưa tới bài đó thì khoá (khi học theo lộ trình). */
  const baiCuaVan = (v: string) => baiDayVan(loTrinh, v)
  const baiCuaAm = (a: string) => baiDayAmDau(loTrinh, a)
  const moVan = (v: string) => baiDaMo(baiCuaVan(v), td.baiDaXong, hocTheoLoTrinh)
  const moAm = (a: string) => baiDaMo(baiCuaAm(a), td.baiDaXong, hocTheoLoTrinh)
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

  /** Các hàng của bảng: theo vần thì mỗi hàng một chữ đầu, theo chữ đầu thì mỗi hàng một nguyên âm. */
  const hang = useMemo(() => {
    const giu = (t: Tieng) => hienHet || t.muc !== 'khong'
    const nhom = new Map<string, Map<string, Tieng>>()
    for (const t of dl.tieng) {
      if (!giu(t)) continue
      const k = cach === 'van' ? (t.van === van ? t.amDau : undefined) : (t.amDau === am ? t.van : undefined)
      if (k === undefined) continue
      if (!nhom.has(k)) nhom.set(k, new Map())
      nhom.get(k)!.set(t.thanh, t)
    }
    const khoa = cach === 'van' ? dl.amDau.map((a) => a.am) : dsNguyenAm.map((v) => v.van)
    return khoa.filter((k) => nhom.has(k) && (cach === 'van' ? moAm(k) : moVan(k))).map((k) => ({ k, nhan: k || '◌', o: nhom.get(k)! }))
  }, [dl, cach, van, am, hienHet, dsNguyenAm, td.baiDaXong, hocTheoLoTrinh])

  const ungDung = useMemo(
    () => tuUngDung(hang.flatMap((h) => [...h.o.values()].filter((t) => t.muc !== 'khong').map((t) => t.tieng)), dl.tuNgu, dl.cau),
    [hang, dl])

  /** Đổi bảng (vần, chữ đầu, cách xem): dừng đọc, mở khoá, về đầu bảng. */
  const khungBang = useRef<HTMLDivElement>(null)
  const doiBang = (doi: () => void, docTen?: string) => {
    if (docTen) doc(docTen)
    luotDoc.current++
    moKhoa(); setChoDoc(undefined); setChon(undefined)
    doi()
    khungBang.current?.scrollTo({ top: 0 })
  }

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

  const dsChip = cach === 'van' ? dsVan.map((v) => v.van) : dsAm.map((a) => a.am)
  const dangChip = cach === 'van' ? van : am
  const chipMo = (x: string) => (cach === 'van' ? moVan(x) : moAm(x))
  // Chip đang chọn bị khoá (vd mới vào, bé chưa học "b"): chọn chip mở đầu tiên.
  useEffect(() => {
    if (chipMo(dangChip)) return
    const dau = dsChip.find(chipMo)
    if (dau) (cach === 'van' ? setVan : setAm)(dau)
  }, [cach, dangChip, td.baiDaXong, hocTheoLoTrinh])
  const hangChip = useRef<HTMLElement>(null)
  useEffect(() => {
    hangChip.current?.querySelector('.dang-chon')?.scrollIntoView({ block: 'nearest', inline: 'center', behavior: 'smooth' })
  }, [cach, dangChip])

  return (
    <KhungMan di={props.di} tieuDe="Bảng tiếng" lop="man-bang-tieng"
      ben={<button type="button" className="nut-tron" aria-pressed={hienHet} onClick={() => setHienHet((x) => !x)}
        aria-label={hienHet ? 'Chỉ hiện tiếng có nghĩa' : 'Hiện cả tiếng không dùng'}>{hienHet ? '🙈' : '👁'}</button>}>
      <div className="bt-chon">
        <div className="bt-cach" role="group" aria-label="Cách xem bảng">
          <button type="button" aria-pressed={cach === 'van'} onClick={() => doiBang(() => setCach('van'))}>
            <span className="bt-mau">b<b>a</b></span> Theo vần
          </button>
          <button type="button" aria-pressed={cach === 'am'} onClick={() => doiBang(() => setCach('am'))}>
            <span className="bt-mau"><b>b</b>a</span> Theo chữ đầu
          </button>
        </div>
        <nav className="hang-van" ref={hangChip} aria-label={cach === 'van' ? 'Chọn vần' : 'Chọn chữ đầu'}>
          {dsChip.map((x) => (
            <button key={x} type="button" className={`chip ${x === dangChip ? 'dang-chon' : ''} ${chipMo(x) ? '' : 'chip-khoa'}`}
              aria-label={chipMo(x) ? x : `${x} (chưa mở)`}
              onClick={() => {
                if (!chipMo(x)) { doc(loiChuaMo(cach === 'van' ? baiCuaVan(x) : baiCuaAm(x))); return }
                doiBang(() => (cach === 'van' ? setVan(x) : setAm(x)), cach === 'van' ? x : dl.amDau.find((a) => a.am === x)?.tenDoc || 'không có âm đầu')
              }}>{x}</button>
          ))}
        </nav>
      </div>
      <div className="bt-than">
        <aside className="bt-ben">
          <div className="o-danh-van" aria-live="polite">
            <MiengNoi />
            {chon && dv ? (
              <button type="button" className="nut-danh-van" aria-label={`Nghe lại đánh vần ${chon.tieng}`} onClick={() => docDanhVan(chon, dv)}>
                {khoa !== undefined && khoaBangTieng > 0 && (
                  <span key={khoa} className="thanh-cho" style={{ animationDuration: `${khoaBangTieng}s` }} aria-hidden />
                )}
                <span className="danh-van-tieng">
                  {chon.hinh && <span className="danh-van-hinh" aria-hidden>{chon.hinh}</span>}
                  {chon.tieng}
                </span>
                <span className="cac-dong-nhip">
                  {dv.van.length > 0 && <DongNhip nhip={dv.van} batDau={0} dangDoc={dangDoc} />}
                  <DongNhip nhip={dv.tieng} batDau={dv.van.length} dangDoc={dangDoc} />
                </span>
                {chon.viDu && chon.viDu !== chon.tieng && <span className="danh-van-vi-du">{chon.viDu}</span>}
              </button>
            ) : <span className="goi-y-danh-van" aria-label="Chạm vào một tiếng để nghe đánh vần">👆 <BieuTuong ten="loa" /></span>}
          </div>
          {choDoc && (
            <ChoDocLai key={choDoc.tieng} chu={choDoc.tieng} dapAn={[choDoc.tieng]}
              docMau={() => docDanhVan(choDoc, danhVanO(dl, choDoc))} khiDung={() => sangTiengKe(choDoc)} />
          )}
        </aside>
        <div ref={khungBang} className={`khung-bang ${dangKhoa ? 'dang-khoa' : ''}`}>
          <table className="bang-tieng">
            <colgroup>
              <col className="cot-dau" />
              {CAC_THANH.map((t) => <col key={t} />)}
            </colgroup>
            <thead>
              <tr>
                <th scope="col" className="goc-bang">{cach === 'van' ? <>◌<b>{van}</b></> : <><b>{am}</b>◌</>}</th>
                {CAC_THANH.map((t) => <th key={t} scope="col" className={`th-${t}`}><span className="o-dau"><DauThanh thanh={t} /></span></th>)}
              </tr>
            </thead>
            <tbody>
              {hang.map((h) => {
                const caDong = CAC_THANH.map((t) => h.o.get(t)).filter((x): x is Tieng => !!x && x.muc !== 'khong').map((x) => x.tieng)
                return (
                  <tr key={h.k}>
                    <th scope="row">
                      <button type="button" className="nut-ca-dong" aria-label={`${h.nhan}: nghe cả dòng`} disabled={dangKhoa || caDong.length === 0}
                        onClick={() => {
                          const luot = ++luotDoc.current
                          doc(caDong).finally(() => { if (khoaBangTieng === -1) moKhoa(luot) })
                          batKhoa(luot)
                          setDaNghe((s) => new Set([...s, ...caDong]))
                        }}>
                        <span className="chu-dong">{h.nhan}</span>
                        <span className="loa-dong" aria-hidden><BieuTuong ten="loa" /></span>
                      </button>
                    </th>
                    {CAC_THANH.map((t) => {
                      const o = h.o.get(t)
                      const dai = o ? (o.tieng.length >= 6 ? 'rat-dai' : o.tieng.length >= 4 ? 'dai' : '') : ''
                      return (
                        <td key={t} className={`th-${t}`}>
                          {!o && <span className="o-trong" aria-hidden />}
                          {o && o.muc === 'khong' && <span className={`o-tieng khong-dung ${dai}`} aria-label={`${o.tieng}, không dùng`}>{o.tieng}</span>}
                          {o && o.muc !== 'khong' && (
                            <button type="button" className={`o-tieng ${dai} ${o.muc === 'it_gap' ? 'it-gap' : ''} ${daNghe.has(o.tieng) ? 'da-nghe' : ''}`}
                              aria-pressed={chon?.tieng === o.tieng} aria-disabled={dangKhoa && chon?.tieng !== o.tieng} title={o.viDu} onClick={() => nghe(o)}>{o.tieng}</button>
                          )}
                        </td>
                      )
                    })}
                  </tr>
                )
              })}
            </tbody>
          </table>
          {hang.length === 0 && <p className="bang-rong" aria-label="Chưa có tiếng nào">🙈</p>}
          {(ungDung.tu.length > 0 || ungDung.cau.length > 0) && (
            <section className="tu-ung-dung" aria-label="Từ ứng dụng">
              <div className="hang-tu-ung-dung">
                {ungDung.tu.map((t) => (
                  <button key={t} type="button" className="the-ung-dung" disabled={dangKhoa} onClick={() => doc(t)}>{t}</button>
                ))}
              </div>
              {ungDung.cau.map((c) => (
                <button key={c} type="button" className="cau-ung-dung" disabled={dangKhoa} onClick={() => doc(c)}>{c}</button>
              ))}
            </section>
          )}
        </div>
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
