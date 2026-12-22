import '../bong-bong.css'
import { useEffect, useMemo, useRef, useState, type CSSProperties } from 'react'
import { doc, loiKhen, rung } from '../am-thanh.ts'
import type { DuLieuApp } from '../du-lieu.ts'
import {
  CAC_TOC_DO, cacMucChoi, chonNhieu, heSoCo, type MucBong, chuBongTiep, dichTiep, diemSau, ketThuc, MAU_BONG, TOC_DO, tocDoLuot, viTriNgang, type TocDo,
} from '../logic/bong-bong.ts'
import { useCaiDat } from '../logic/cai-dat.ts'
import { useDaHoc } from '../logic/dung-chung.ts'
import { NHOM_DE_LAN } from '../logic/nghe-tim.ts'
import { ghiTraLoi } from '../logic/tien-do.ts'
import { KhungMan, type Di } from './chung.tsx'
import { NutVeTroChoi } from './TroChoi.tsx'
import { BieuTuong } from './BieuTuong.tsx'

interface Bong { id: number; chu: string; trai: number; ms: number; mau: string; lac: number }

let ctxAm: AudioContext | undefined
/** Tiếng "bụp" ngắn khi bóng nổ (tự tạo, không cần file). */
function tiengNo(): void {
  try {
    const AC = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext
    if (!AC) return
    ctxAm ??= new AC()
    const ctx = ctxAm
    if (ctx.state === 'suspended') void ctx.resume()
    const dai = 0.12
    const buf = ctx.createBuffer(1, Math.floor(ctx.sampleRate * dai), ctx.sampleRate)
    const d = buf.getChannelData(0)
    for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / d.length) ** 3
    const src = ctx.createBufferSource()
    src.buffer = buf
    const loc = ctx.createBiquadFilter()
    loc.type = 'lowpass'; loc.frequency.value = 1800
    const g = ctx.createGain()
    g.gain.value = 0.6
    src.connect(loc).connect(g).connect(ctx.destination)
    src.start()
  } catch { /* máy không hỗ trợ: bỏ qua */ }
}

/** Bắn bong bóng chữ: nghe chữ được đọc, chạm quả bóng có chữ đó cho nổ. Luật do ba mẹ chỉnh. */
export function BongBong(props: { dl: DuLieuApp; di: Di }) {
  const ch = useCaiDat().bongBong
  const { chuDaHoc } = useDaHoc(props.dl)
  const dsChu: MucBong[] = useMemo(
    () => cacMucChoi(ch, props.dl.chuCai, chuDaHoc),
    [ch, props.dl, chuDaHoc],
  )
  const timMuc = (chu: string) => dsChu.find((m) => m.chu === chu)

  const [dich, setDich] = useState<MucBong>(() => dichTiep(dsChu, undefined))
  // Ba mẹ đổi danh sách chữ: chữ đang tìm không còn trong danh sách thì sang chữ mới.
  useEffect(() => {
    if (!dsChu.some((m) => m.chu === dich.chu)) { setBay([]); setDich(dichTiep(dsChu, undefined)) }
  }, [dsChu, dich.chu])
  const [diem, setDiem] = useState(0)
  const [tocDo, setTocDo] = useState<TocDo>(ch.tocDoDau)
  const [bay, setBay] = useState<Bong[]>([])
  const [no, setNo] = useState<number>()
  const [sai, setSai] = useState<number>()
  const [bienDong, setBienDong] = useState<{ id: number; so: number }>()
  const idTiep = useRef(0)
  const ketQua = ketThuc(diem, ch)
  const chuyenLuot = useRef(false)
  // Chiều cao bầu trời (px) cho hoạt ảnh bay: bóng bay từ đáy lên hết đỉnh.
  const troiRef = useRef<HTMLElement>(null)
  const [cao, setCao] = useState(600)
  const rongRef = useRef(35)
  useEffect(() => {
    const el = troiRef.current
    if (!el) return
    const ro = new ResizeObserver(() => {
      setCao(el.clientHeight)
      // Bề ngang một quả bóng theo % bầu trời (khớp clamp(124px, 19vw, 176px) trong CSS).
      const bong = Math.min(176, Math.max(124, innerWidth * 0.19))
      rongRef.current = el.clientWidth ? (bong / el.clientWidth) * 100 : 25
    })
    ro.observe(el)
    return () => ro.disconnect()
  }, [ketQua])

  const nhieu = useMemo(() => chonNhieu(dich.chu, dsChu.map((c) => c.chu), NHOM_DE_LAN, 5), [dich, dsChu])
  const loiGoi = useMemo(() => [dich.laChuCai ? 'Con bắn chữ' : 'Con bắn', dich.doc], [dich])

  // Mỗi lượt mới: đọc chữ cần tìm.
  useEffect(() => { doc(loiGoi) }, [loiGoi])

  // Thả bóng: quả đầu ngay, rồi đều đặn theo tốc độ.
  useEffect(() => {
    if (ketQua) return
    const tha = () => setBay((ds) => {
      if (ds.length >= ch.soBong) return ds
      const t = TOC_DO[tocDo]
      const chu = chuBongTiep(dich.chu, nhieu, ds.map((b) => b.chu))
      // Bóng đang ở thấp (vừa thả) thì tránh chỗ đó.
      const trai = viTriNgang(ds.slice(-2).map((b) => b.trai), rongRef.current)
      const id = idTiep.current++
      return [...ds, { id, chu, trai, ms: t.bayMs * (0.9 + Math.random() * 0.2), mau: MAU_BONG[id % MAU_BONG.length], lac: Math.random() < 0.5 ? -1 : 1 }]
    })
    tha()
    const id = setInterval(tha, TOC_DO[tocDo].cachMs)
    return () => clearInterval(id)
  }, [dich, nhieu, tocDo, ch.soBong, ketQua])

  const nhanDiem = (moi: number) => {
    setBienDong({ id: idTiep.current++, so: moi - diem })
    setDiem(moi)
    return ketThuc(moi, ch)
  }

  const cham = (b: Bong) => {
    if (no !== undefined || chuyenLuot.current || ketQua) return
    if (b.chu === dich.chu) {
      rung(); tiengNo(); setNo(b.id)
      if (dich.laChuCai) ghiTraLoi(`chu:${dich.chu}`, true)
      else if (!dich.chu.includes(' ')) ghiTraLoi(`tieng:${dich.chu}`, true)
      const kq = nhanDiem(diemSau(diem, true, ch))
      chuyenLuot.current = true
      if (kq === 'thang') { doc(['Con thắng rồi!', 'Giỏi quá']); return }
      doc(loiKhen())
      setTimeout(() => {
        setNo(undefined)
        setBay([])
        const moi = dichTiep(dsChu, dich.chu)
        setTocDo((t) => tocDoLuot(ch, t, diem + 1))
        setDich(moi)
        chuyenLuot.current = false
      }, 900)
    } else {
      rung([20, 40, 20]); setSai(b.id)
      const m = timMuc(b.chu)
      const kq = ch.truDiem ? nhanDiem(diemSau(diem, false, ch)) : undefined
      setTimeout(() => { setBay((ds) => ds.filter((x) => x.id !== b.id)); setSai(undefined) }, 450)
      if (kq === 'thua') { doc(['Ôi, hết điểm rồi', 'Mình chơi lại nhé']); return }
      doc(['Đây là', m ? m.doc : b.chu, dich.laChuCai ? 'Con tìm chữ' : 'Con tìm', dich.doc])
    }
  }

  const choiLai = () => {
    chuyenLuot.current = false
    setNo(undefined); setSai(undefined); setBienDong(undefined)
    setBay([]); setDiem(0); setTocDo(ch.tocDoDau)
    setDich(dichTiep(dsChu, dich.chu))
  }

  const ben = <NutVeTroChoi di={props.di} />

  if (ketQua) {
    return (
      <KhungMan di={props.di} tieuDe="Bắn bong bóng" ben={ben} lop="man-bong-bong">
        <section className="hoan-thanh">
          {ketQua === 'thang'
            ? <><p className="bb-ket" aria-hidden>🏆🎈🎉</p><p className="bb-loi">Con thắng rồi! {diem} điểm</p></>
            : <><p className="bb-ket" aria-hidden>🎈💨</p><p className="bb-loi">Mình chơi lại nhé!</p></>}
          <button type="button" className="nut-chinh" aria-label="Chơi lại" onClick={() => { doc('Chơi lại'); choiLai() }}><BieuTuong ten="choi-lai" /></button>
        </section>
      </KhungMan>
    )
  }

  const tiLe = Math.max(0, Math.min(1, diem / ch.diemThang))
  return (
    <KhungMan di={props.di} tieuDe="Bắn bong bóng" ben={ben} lop="man-bong-bong">
      <div className="bb-tren">
        <button type="button" className="bb-nghe" aria-label="Nghe lại chữ cần bắn" onClick={() => doc(loiGoi)}>
          <span aria-hidden><BieuTuong ten="loa" /></span>
          {ch.hienChu && <span className="bb-chu-dich" style={{ fontSize: `${48 * Math.max(0.5, heSoCo(dich.chu))}px` }}>{dich.chu}</span>}
        </button>
        <div className={`bb-diem ${diem < 0 ? 'am' : ''}`} aria-label={`Điểm: ${diem} trên ${ch.diemThang}`}>
          <span className="bb-so">⭐ {diem}<small>/{ch.diemThang}</small></span>
          <span className="bb-thanh" aria-hidden><span style={{ width: `${tiLe * 100}%` }} /></span>
          {bienDong && (
            <span key={bienDong.id} className={`bb-bien ${bienDong.so > 0 ? 'cong' : 'tru'}`} aria-hidden>
              {bienDong.so > 0 ? '+1' : '−1'}
            </span>
          )}
        </div>
        <div className="bb-toc" role="group" aria-label="Tốc độ">
          {ch.cheDoTocDo === 'be-chon'
            ? CAC_TOC_DO.map((t) => (
              <button key={t} type="button" className={t === tocDo ? 'chon' : ''} aria-label={TOC_DO[t].ten} aria-pressed={t === tocDo}
                onClick={() => { setTocDo(t); doc(TOC_DO[t].ten) }}>{TOC_DO[t].hinh}</button>
            ))
            : <span className="chon" aria-label={`Tốc độ ${TOC_DO[tocDo].ten}`}>{TOC_DO[tocDo].hinh}</span>}
        </div>
      </div>
      <section ref={troiRef} className="bb-troi" aria-label="Bầu trời bong bóng" style={{ '--cao': `${cao}px` } as CSSProperties}>
        {bay.map((b) => (
          <button key={b.id} type="button"
            className={`bb-bong ${no === b.id ? 'no' : ''} ${sai === b.id ? 'sai' : ''}`}
            style={{ left: `${b.trai}%`, '--bay': `${b.ms}ms`, '--mau': b.mau, '--lac': b.lac, '--co': heSoCo(b.chu) } as CSSProperties}
            onAnimationEnd={(e) => { if (e.animationName === 'bb-bay') setBay((ds) => ds.filter((x) => x.id !== b.id)) }}
            onPointerDown={(e) => { e.preventDefault(); cham(b) }}
            onClick={(e) => { if (e.detail === 0) cham(b) /* bàn phím / trình đọc màn hình */ }}
            aria-label={`Bóng chữ ${b.chu}`}>
            <span className="bb-qua"><span className="bb-chu">{b.chu}</span></span>
            <span className="bb-day" aria-hidden />
            {no === b.id && <span className="bb-tia" aria-hidden>💥</span>}
          </button>
        ))}
      </section>
    </KhungMan>
  )
}
