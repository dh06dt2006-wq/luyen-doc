import { useEffect, useMemo, useRef, useState, type PointerEvent } from 'react'
import '../doc-truyen.css'
import { doc, dungDoc, loiKhen, type TuyChonDoc } from '../am-thanh.ts'
import { datCaiDat, layCaiDat, useCaiDat } from '../logic/cai-dat.ts'
import type { DuLieuApp } from '../du-lieu.ts'
import { taoTraCuu } from '../engine/noi-dung.ts'
import { themSao, useTienDo } from '../logic/tien-do.ts'
import { cauDeDoc, dsTruyen, ghiDaDoc, gomCum, KE_TRUYEN, nhipTungChu, tachCau, truyenDaDoc, type KeTruyen, type Truyen } from '../logic/truyen.ts'
import { CanhTruyen } from './CanhTruyen.tsx'
import { KhungMan, type Di } from './chung.tsx'
import { BieuTuong } from './BieuTuong.tsx'
import { MiengNoi } from './MiengNoi.tsx'

type DangNghe = { cau: number; chu?: number } | undefined

/**
 * Đọc to và nhớ chỗ đang đọc để tô sáng. Đọc cái mới thì lần đọc cũ (kết thúc muộn)
 * không được xoá tô sáng của lần mới, vd bé lật trang liên tục khi đang tự đọc.
 */
function useNghe() {
  const [nghe, setNghe] = useState<DangNghe>()
  const lan = useRef(0)
  useEffect(() => () => dungDoc(), [])
  /** Bỏ tô sáng, không dừng tiếng. */
  const thoiTo = () => { lan.current++; setNghe(undefined) }
  const docTo = (nhip: string[], viTri: (i: number) => DangNghe, tc: TuyChonDoc = {}) => {
    const cuaToi = ++lan.current
    setNghe(undefined)
    doc(nhip, { ...tc, khiDocNhip: (i) => setNghe(viTri(i)) }).then(() => { if (cuaToi === lan.current) setNghe(undefined) })
  }
  return { nghe, docTo, thoiTo, dung: () => { dungDoc(); thoiTo() } }
}
type BoNghe = ReturnType<typeof useNghe>

/** Đọc truyện cùng bé: các kệ truyện theo loại, truyện trong kệ (xếp dễ tới khó) và màn đọc từng trang. */
export function DocTruyen(props: { dl: DuLieuApp; di: Di }) {
  const td = useTienDo()
  const loTrinh = props.dl.loTrinh[td.loTrinh] ?? Object.values(props.dl.loTrinh)[0] ?? []
  const [ke, setKe] = useState<KeTruyen>()
  const traCuu = useMemo(() => taoTraCuu(props.dl.tieng), [props.dl.tieng])
  const ds = useMemo(() => (ke ? dsTruyen(loTrinh, traCuu, ke.ds) : []), [loTrinh, traCuu, ke])
  /** Truyện vừa đọc: quay lại kệ thì cuộn tới đúng chỗ đó. */
  const [vuaDoc, setVuaDoc] = useState<string>()
  const [dangDoc, setDangDoc] = useState<Truyen>()
  const [daDoc, setDaDoc] = useState(truyenDaDoc)
  const boNghe = useNghe()
  // Đọc ngay trong lần chạm (iPhone/iPad), không đợi màn truyện hiện ra.
  const mo = (t: Truyen) => {
    const trangDau = layCaiDat().tuDocTrang ? t.trang[0].cau.map(cauDeDoc) : []
    boNghe.docTo([t.ten, ...trangDau], (i) => (i > 0 ? { cau: i - 1 } : undefined))
    setDangDoc(t)
    setVuaDoc(t.id)
  }

  if (dangDoc) {
    return <DocMotTruyen key={dangDoc.id} truyen={dangDoc} di={props.di} boNghe={boNghe}
      veDanhSach={() => { boNghe.dung(); setDangDoc(undefined); setDaDoc(truyenDaDoc()) }} />
  }

  if (!ke) {
    return (
      <KhungMan di={props.di} tieuDe="Đọc truyện">
        <nav className="dt-luoi dt-cac-ke" aria-label="Các loại truyện">
          {KE_TRUYEN.map((k) => {
            const xong = k.ds.filter((t) => daDoc.has(t.id)).length
            return (
              <button key={k.id} type="button" className={`dt-bia dt-ke ${xong === k.ds.length ? 'xong' : ''}`}
                aria-label={`${k.ten}, đã đọc ${xong} trên ${k.ds.length} truyện`}
                onClick={() => { doc(k.ten); setVuaDoc(undefined); setKe(k) }}>
                <span className="dt-bia-hinh" aria-hidden>{k.hinh}</span>
                <span className="dt-bia-ten">{k.ten}</span>
                <span className="dt-ke-dem" aria-hidden>⭐ {xong}/{k.ds.length}</span>
              </button>
            )
          })}
        </nav>
      </KhungMan>
    )
  }

  return (
    <KhungMan key={ke.id} di={props.di} tieuDe={ke.ten}
      lui={{ nhan: 'Các loại truyện', ve: () => { dungDoc(); setKe(undefined) } }}
      huongDan={{ hinh: ke.hinh.match(/\p{Extended_Pictographic}\uFE0F?/u)?.[0], loi: ['Con chọn một truyện để đọc nhé'] }}>
      <nav className="dt-luoi" aria-label={ke.ten}>
        {ds.map(({ truyen }) => (
          <button key={truyen.id} type="button" className={`dt-bia ${daDoc.has(truyen.id) ? 'xong' : ''}`}
            ref={truyen.id === vuaDoc ? (el) => el?.scrollIntoView({ block: 'center' }) : undefined}
            onClick={() => mo(truyen)}>
            <span className="dt-bia-hinh" aria-hidden>{truyen.bia}</span>
            <span className="dt-bia-ten">{truyen.ten}</span>
            {daDoc.has(truyen.id) && <span className="dt-dau" aria-hidden>⭐</span>}
          </button>
        ))}
      </nav>
      <p className="ghi-chu-nmo">Mở truyện rồi chạm vào hình hay chữ để nghe. Vuốt sang trái để lật trang sau, sang phải để lật lại. Trong truyện, bật “Tự đọc khi lật” để app đọc hết trang mỗi lần lật.</p>
    </KhungMan>
  )
}

/** Vuốt ngang quá bấy nhiêu px thì lật trang. */
const NGUONG_VUOT = 60

function DocMotTruyen(props: { truyen: Truyen; di: Di; boNghe: BoNghe; veDanhSach: () => void }) {
  const { truyen } = props
  const { nghe, docTo, thoiTo, dung } = props.boNghe
  const { tuDocTrang } = useCaiDat()
  const [so, setSo] = useState(0)
  // Tranh bé đã chạm: hiện chữ nhỏ dưới tranh để bé nhìn mặt chữ.
  const [daCham, setDaCham] = useState<Set<string>>(new Set())
  const [xong, setXong] = useState(false)
  /** Hướng lật trang vừa rồi, để chạy hiệu ứng lật sách. */
  const [huong, setHuong] = useState<'toi' | 'lui'>()
  const trang = truyen.trang[so]

  // Đọc to rõ cho bé: chậm hơn tốc độ thường một chút (không nhanh hơn 0.75).
  const tocDo = Math.min(layCaiDat().tocDoDoc, 0.75)
  /** 🔊 Đọc: đọc cả trang ở tốc độ thường, tô vàng câu đang đọc. */
  const docTrang = (s = so) => docTo(truyen.trang[s].cau.map(cauDeDoc), (i) => ({ cau: i }))
  /** Sang trang s; đang bật "Tự đọc" thì đọc luôn cả trang mới. */
  const toiTrang = (s: number) => {
    setSo(s)
    if (tuDocTrang) docTrang(s)
    else dung()
  }
  const doiTuDoc = () => {
    datCaiDat({ tuDocTrang: !tuDocTrang })
    if (tuDocTrang) dung()
    else docTrang()
  }
  /** 🐢 Đọc chậm: đọc từng chữ cả trang, tô sáng đúng chữ đang đọc. */
  const docChamTrang = () => {
    const vt: { cau: number; chu: number }[] = []
    const nhip: string[] = []
    trang.cau.forEach((c, i) => nhipTungChu(c).forEach((x, k) => { nhip.push(x); vt.push({ cau: i, chu: k }) }))
    docTo(nhip, (j) => vt[j], { tocDo: Math.min(tocDo, 0.65), nghi: 300 })
  }
  /** Cuối truyện: kể cho bé nghe ý nghĩa câu chuyện, rồi hỏi bé một câu. */
  const docYNghia = (khen = false) => {
    const nhip = [...(khen ? [loiKhen(), 'Con đọc hết truyện rồi'] : []), 'Câu chuyện muốn nói với con rằng', ...truyen.yNghia, truyen.hoi]
    const dau = khen ? 2 : 0
    docTo(nhip, (i) => (i >= dau + 1 ? { cau: i - dau } : undefined), { tocDo })
  }
  /** Bé chọn một chữ / tranh: đọc to rõ, tô sáng trong lúc đọc. */
  const docTu = (i: number, k: number, tu: string) => {
    docTo([tu], () => ({ cau: i, chu: k }), { tocDo: Math.min(tocDo, 0.65) })
  }
  const sang = (d: number) => {
    if (so + d >= truyen.trang.length) {
      ghiDaDoc(truyen.id); themSao(1); setXong(true)
      docYNghia(true)
      return
    }
    if (so + d < 0) return
    setHuong(d > 0 ? 'toi' : 'lui')
    toiTrang(so + d)
  }

  // Vuốt như lật sách: kéo sang trái → trang sau, kéo sang phải → trang trước.
  const keo = useRef<{ x: number; y: number; id: number } | undefined>(undefined)
  const [dx, setDx] = useState(0)
  const batDauKeo = (e: PointerEvent<HTMLElement>) => { keo.current = { x: e.clientX, y: e.clientY, id: e.pointerId } }
  const dangKeo = (e: PointerEvent<HTMLElement>) => {
    const k = keo.current
    if (!k || k.id !== e.pointerId) return
    const x = e.clientX - k.x
    if (Math.abs(x) > 12 && Math.abs(x) > Math.abs(e.clientY - k.y)) setDx(x)
  }
  const thaKeo = (e: PointerEvent<HTMLElement>) => {
    const k = keo.current
    keo.current = undefined
    setDx(0)
    if (!k || k.id !== e.pointerId) return
    const x = e.clientX - k.x
    if (Math.abs(x) < NGUONG_VUOT || Math.abs(x) < Math.abs(e.clientY - k.y) * 1.5) return
    sang(x < 0 ? 1 : -1)
  }

  const nutVe = <button type="button" className="nut-tron" aria-label="Các truyện" onClick={props.veDanhSach}>📚</button>

  if (xong) {
    return (
      <KhungMan di={props.di} tieuDe={truyen.ten} ben={nutVe} lop="man-het-truyen"
        huongDan={{ hinh: '📚', loi: ['Con nghe ý nghĩa câu chuyện nhé'] }}>
        <section className="hoan-thanh">
          <p className="dt-het">⭐ Hết truyện</p>
          <div className="dt-y-nghia">
            <h2>💡 Ý nghĩa câu chuyện
              <button type="button" className="dt-nghe-cau" aria-label="Nghe ý nghĩa câu chuyện" onClick={() => docYNghia()}><BieuTuong ten="loa" /></button>
            </h2>
            {truyen.yNghia.map((c, i) => <p key={i} className={nghe?.cau === i + 1 ? 'dang-doc' : ''}>{c}</p>)}
            <p className={`dt-hoi ${nghe?.cau === truyen.yNghia.length + 1 ? 'dang-doc' : ''}`}>💬 {truyen.hoi}</p>
          </div>
          <div className="dt-dieu-huong">
            <button type="button" className="nut-chinh" aria-label="Đọc lại" onClick={() => { setXong(false); toiTrang(0) }}><BieuTuong ten="choi-lai" /></button>
            <button type="button" className="nut-chinh" aria-label="Truyện khác" onClick={props.veDanhSach}>📚</button>
          </div>
        </section>
      </KhungMan>
    )
  }

  // Mỗi cụm (chữ/tranh kèm dấu câu dính liền) là một nhịp của nhipTungChu, đánh số k để tô sáng.
  return (
    <KhungMan di={props.di} tieuDe={truyen.ten} ben={nutVe} lop="man-doc-truyen"
      huongDan={{ hinh: '📚', loi: ['Con chạm loa để nghe đọc', 'vuốt sang để lật trang nhé'] }}>
      <section key={so} className={`dt-trang ${huong ? `lat-${huong}` : ''} ${dx ? 'dang-keo' : ''}`}
        style={dx ? { transform: `translateX(${dx * 0.35}px) rotateY(${Math.max(-25, Math.min(25, dx / 8))}deg)` } : undefined}
        onPointerDown={batDauKeo} onPointerMove={dangKeo} onPointerUp={thaKeo}
        onPointerCancel={() => { keo.current = undefined; setDx(0) }}>
        <div className="dt-dau-trang">
          <CanhTruyen truyen={truyen} trang={trang} khiCham={thoiTo} />
          <MiengNoi />
        </div>
        <div className="dt-chu">
          {trang.cau.map((c, i) => {
            let k = -1
            return (
              <p key={`${so}-${i}`} className={`dt-cau ${nghe?.cau === i && nghe.chu === undefined ? 'dang-doc' : ''}`}>
                <span className="dt-cau-chu">
                {gomCum(tachCau(c)).map(({ truoc, m, sau }, j) => {
                  // Mỗi nút giữ số thứ tự của riêng nó (không dùng biến k chung trong onClick,
                  // nếu không chạm chữ nào cũng tô sáng chữ cuối câu).
                  const stt = ++k
                  const sang = nghe?.cau === i && nghe.chu === stt
                  const ma = `${i}-${j}`
                  return (
                    <span key={j} className="dt-cum">
                      {truoc && <span className="dt-dau-cau">{truoc}</span>}
                      {m.loai === 'chu' ? (
                        <button type="button" className={`dt-tu ${sang ? 'sang' : ''}`}
                          onClick={() => docTu(i, stt, m.chu.toLowerCase())}>{m.chu}</button>
                      ) : (
                        <button type="button" className={`dt-tranh ${sang ? 'sang' : ''}`} aria-label={m.tu}
                          onClick={() => { docTu(i, stt, m.tu); setDaCham((s) => new Set(s).add(ma)) }}>
                          <span className="dt-tranh-hinh" aria-hidden>{m.hinh}</span>
                          <span className={`dt-tranh-chu ${daCham.has(ma) ? 'hien' : ''}`}>{m.tu}</span>
                        </button>
                      )}
                      {sau && <span className="dt-dau-cau">{sau}</span>}
                    </span>
                  )
                })}
                </span>
              </p>
            )
          })}
        </div>
      </section>
      <div className="dt-hang-trang">
      <span className="dt-so-trang" aria-label={`Trang ${so + 1} trên ${truyen.trang.length}`}>
        {truyen.trang.map((_, i) => <i key={i} className={i === so ? 'dang' : ''} />)}
        </span>
      <button type="button" role="switch" aria-checked={tuDocTrang} className="dt-tu-doc" aria-label="Tự đọc cả trang khi lật" onClick={doiTuDoc}>
        <i aria-hidden /> Tự đọc khi lật
      </button>
      </div>
      <nav className="dt-dieu-huong dt-thanh-duoi">
        <button type="button" className="nut-tron" aria-label="Trang trước" disabled={so === 0} onClick={() => sang(-1)}><BieuTuong ten="lui" /></button>
        <button type="button" className="nut-chinh dt-nut-doc" aria-label="Đọc cả trang" onClick={() => docTrang()}><BieuTuong ten="loa" /> Đọc</button>
        <button type="button" className="nut-chinh dt-nut-doc cham" aria-label="Đọc chậm từng chữ" onClick={docChamTrang}>🐢 Đọc chậm</button>
        <button type="button" className="nut-tron" aria-label={so === truyen.trang.length - 1 ? 'Xong' : 'Trang sau'} onClick={() => sang(1)}>
          {so === truyen.trang.length - 1 ? <BieuTuong ten="xong" /> : <BieuTuong ten="tiep" />}
        </button>
      </nav>
    </KhungMan>
  )
}
