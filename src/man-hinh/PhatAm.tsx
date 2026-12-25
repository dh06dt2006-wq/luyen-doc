import '../phat-am.css'
import { useEffect, useLayoutEffect, useMemo, useRef, useState, useSyncExternalStore, type ReactNode } from 'react'
import { doc, dungDoc, loiKhen, rung } from '../am-thanh.ts'
import type { DuLieuApp } from '../du-lieu.ts'
import {
  BAI_HOI, cacAm, dangCuaTieng, NGHI, nhomAm, SO_LUOT_HOI, tiengCoAm,
  type AmTap, type BaiHoi, type Dang, type TiengDanhVan,
} from '../logic/phat-am.ts'
import { ghiAmDaTap, useTienDo } from '../logic/tien-do.ts'
import { khoaCuaAm, khoaCuaTieng, useCacDoan, useDoan } from '../logic/nguoi-than.ts'
import { BieuTuong } from './BieuTuong.tsx'
import { KhungMan, type Di } from './chung.tsx'
import { KhuonMat } from './KhuonMat.tsx'
import { VideoNguoiThan } from './NguoiThan.tsx'

type Man = { ten: 'chon' } | { ten: 'hoi'; bai: BaiHoi } | { ten: 'am'; i: number }

/**
 * Tập phát âm: tập lấy hơi, rồi xem khuôn mặt nói từng âm (môi, lưỡi, đường hơi) và đánh vần theo.
 * Không chấm đúng sai: ba mẹ bấm khi bé đã nói, nói chưa rõ cũng được khen vì đã thử.
 */
export function PhatAm(props: { dl: DuLieuApp; di: Di }) {
  const td = useTienDo()
  const [man, setMan] = useState<Man>({ ten: 'chon' })
  useLayoutEffect(() => { scrollTo(0, 0) }, [man])
  const ve = () => { dungDoc(); setMan({ ten: 'chon' }) }
  if (man.ten === 'hoi') return <LayHoi key={man.bai.id} di={props.di} bai={man.bai} ve={ve} />
  if (man.ten === 'am') return <MotAm key={cacAm()[man.i].chu} {...props} am={cacAm()[man.i]} ve={ve} ke={cacAm()[man.i + 1] && (() => setMan({ ten: 'am', i: man.i + 1 }))} />
  return (
    <KhungMan di={props.di} tieuDe="Tập phát âm">
      <section className="pa-nhom">
        <h2>Lấy hơi</h2>
        <div className="pa-hoi">
          {BAI_HOI.map((b) => (
            <button key={b.id} type="button" className="pa-o-hoi" onClick={() => { rung(); doc(b.ten); setMan({ ten: 'hoi', bai: b }) }}>
              <span aria-hidden>{b.hinh}</span>{b.ten}
            </button>
          ))}
        </div>
      </section>
      {nhomAm().map((n) => (
        <section key={n.id} className="pa-nhom">
          <h2>{n.ten}</h2>
          <div className="pa-am">
            {n.am.map((a) => (
              <button key={a.chu} type="button" className="pa-o-am" aria-label={`Âm ${a.doc}${td.amDaTap[a.chu] ? ', đã tập' : ''}`}
                onClick={() => { rung(); doc([a.doc, a.loi]); setMan({ ten: 'am', i: cacAm().indexOf(a) }) }}>
                {[a.chu, ...(a.cung ?? [])].join(' ')}
                {td.amDaTap[a.chu] ? <span className="pa-sao" aria-hidden>⭐</span> : null}
              </button>
            ))}
          </div>
        </section>
      ))}
    </KhungMan>
  )
}

/** Chạy dãy khẩu hình khớp với tiếng đang đọc. */
function useKhauHinh() {
  const [dang, setDang] = useState<Dang>(NGHI)
  const hen = useRef<ReturnType<typeof setTimeout>[]>([])
  const xoa = () => { hen.current.forEach(clearTimeout); hen.current = [] }
  useEffect(() => xoa, [])
  /** Đặt lần lượt từng dáng, dáng cuối giữ lại. */
  const chay = (ds: readonly Dang[]) => {
    xoa()
    let luc = 0
    for (const d of ds) {
      if (luc === 0) setDang(d)
      else hen.current.push(setTimeout(() => setDang(d), luc))
      luc += d.giu
    }
  }
  return { dang, chay, dat: (d: Dang) => { xoa(); setDang(d) } }
}

/** 'nguoi-than': video người thân nói mẫu, chỉ có khi ba mẹ đã quay cho đúng âm hay tiếng đang xem. */
type CachXem = 'nguoi-than' | 'thang' | 'nghieng' | 'guong'

function MotAm(props: { dl: DuLieuApp; di: Di; am: AmTap; ve: () => void; ke?: () => void }) {
  const { am } = props
  const { dang, chay, dat } = useKhauHinh()
  const [cach, setCach] = useState<CachXem>('nguoi-than')
  const [tieng, setTieng] = useState<TiengDanhVan>()
  const coDoan = useCacDoan()
  const khoa = tieng ? khoaCuaTieng(tieng.t.tieng) : khoaCuaAm(am.chu)
  const video = useDoan(coDoan.has(khoa) ? khoa : undefined)
  const xem = cach === 'nguoi-than' && !video ? 'thang' : cach
  const [nhipDangDoc, setNhip] = useState<number>()
  const [xong, setXong] = useState(false)
  const luot = useRef(0)
  const rong = useRong()
  const dsTieng = useMemo(() => tiengCoAm(props.dl, am), [props.dl, am])
  const taiTruoc = useMemo(() => [am.dang, ...dangCuaTieng(am.doc), ...dsTieng.flatMap((t) => t.nhip.flatMap(dangCuaTieng))], [am, dsTieng])
  useEffect(() => () => dungDoc(), [])

  // Vào màn thì tiếng đang được đọc từ lần chạm ở màn trước: để miệng làm sẵn âm này.
  useEffect(() => dat(am.dang), [am]) // eslint-disable-line

  /** Đọc các nhịp, miệng nói theo từng nhịp. Gọi doc() ngay trong lần chạm (iOS). */
  const noi = (nhip: string[], khiNhip: (i: number) => void) => {
    const cua = ++luot.current
    doc(nhip, { khiDocNhip: (i) => { if (cua === luot.current) khiNhip(i) } })
      .finally(() => { if (cua === luot.current) { setNhip(undefined); dat(am.dang) } })
  }
  // Đọc âm, dặn cách làm (miệng giữ nguyên thế để bé nhìn), rồi đọc lại.
  const nghe = () => { setTieng(undefined); noi([am.doc, am.loi, am.doc], (i) => (i === 1 ? dat(am.dang) : chay(dangCuaTieng(am.doc)))) }
  const danhVan = (t: TiengDanhVan) => {
    setTieng(t)
    noi(t.nhip, (i) => { setNhip(i); chay(dangCuaTieng(t.nhip[i])) })
  }
  const daNoi = () => {
    ++luot.current
    setTieng(undefined); setNhip(undefined); dat(am.dang)
    rung([20, 40, 20])
    ghiAmDaTap(am.chu)
    setXong(true)
    doc(loiKhen())
  }
  const doiCach = (c: CachXem) => { setCach(c); if (c === 'guong') doc('Con nhìn miệng mình trong gương nhé') }

  return (
    <KhungMan di={props.di} tieuDe={`Âm ${am.doc}`} lui={{ nhan: 'Chọn âm khác', ve: props.ve }} huongDan={{ hinh: '👄', loi: ['Con nhìn miệng rồi nói theo nhé'] }}>
      <div className="pa-man">
        <div className="pa-hinh">
          <CacHinh dang={dang} cach={xem} video={video} taiTruoc={taiTruoc} cham={nghe} />
          <div className="bt-cach pa-cach" role="group" aria-label="Cách nhìn">
            {video && <button type="button" aria-pressed={xem === 'nguoi-than'} onClick={() => doiCach('nguoi-than')}>Người thân</button>}
            <button type="button" className={video ? undefined : 'pa-chi-hep'} aria-pressed={xem === 'thang'} onClick={() => doiCach('thang')}>Khuôn mặt</button>
            <button type="button" aria-pressed={xem === 'nghieng' || (rong && !video && xem === 'thang')} onClick={() => doiCach('nghieng')}>Thấy lưỡi</button>
            <button type="button" aria-pressed={xem === 'guong'} onClick={() => doiCach('guong')}>Soi gương</button>
          </div>
        </div>
        <div className="pa-ben">
          <div className="pa-chu" aria-live="polite">
            {tieng ? (
              <>
                <span className="pa-tieng">{tieng.t.hinh && <span aria-hidden>{tieng.t.hinh} </span>}{tieng.t.tieng}</span>
                <span className="dong-nhip">
                  {tieng.nhip.map((n, i) => (
                    <span key={i}>{i > 0 && <span className="gach-nhip" aria-hidden> – </span>}<span className={`nhip ${nhipDangDoc === i ? 'dang-doc' : ''}`}>{n}</span></span>
                  ))}
                </span>
              </>
            ) : (
              <>
                <span className="pa-tieng">{am.chu}</span>
                <span className="pa-loi">{am.loi}</span>
              </>
            )}
          </div>
          <div className="pa-nut">
            <button type="button" className="nut-tron loa" aria-label="Nghe lại" onClick={() => { rung(); if (tieng) danhVan(tieng); else nghe() }}><BieuTuong ten="loa" /></button>
            {xong && props.ke
              ? <button type="button" className="nut-chinh" onClick={() => { dungDoc(); props.ke!() }}>Âm kế <BieuTuong ten="toi" /></button>
              : <button type="button" className="nut-chinh" onClick={daNoi}>Con nói rồi <BieuTuong ten="xong" /></button>}
          </div>
          {dsTieng.length > 0 && (
            <nav className="pa-ds-tieng" aria-label="Đánh vần">
              {dsTieng.map((t) => (
                <button key={t.t.tieng} type="button" className="pa-o-tieng" aria-pressed={tieng?.t.tieng === t.t.tieng} aria-label={`Đánh vần ${t.t.tieng}`}
                  onClick={() => { rung(); danhVan(t) }}>{t.t.hinh && <span aria-hidden>{t.t.hinh}</span>}{t.t.tieng}</button>
              ))}
            </nav>
          )}
          <details className="pa-ba-me">
            <summary>Ba mẹ hướng dẫn bé</summary>
            <dl>
              <dt>Môi</dt><dd>{am.moi}</dd>
              <dt>Lưỡi</dt><dd>{am.luoi}</dd>
              <dt>Hơi</dt><dd>{am.hoi}</dd>
              <dt>Mẹo</dt><dd>{am.meo}</dd>
            </dl>
            <p>Bé nói chưa rõ vẫn bấm “Con nói rồi”. Ba mẹ nói mẫu lại một lần cho bé nghe, không cần bắt bé sửa.</p>
          </details>
        </div>
      </div>
    </KhungMan>
  )
}

const RONG = '(min-width: 700px)'
const theoDoiRong = (f: () => void) => { const m = matchMedia(RONG); m.addEventListener('change', f); return () => m.removeEventListener('change', f) }

const useRong = () => useSyncExternalStore(theoDoiRong, () => matchMedia(RONG).matches)

/** Điện thoại: một hình, đổi bằng nút. Màn rộng: khuôn mặt luôn hiện, bên cạnh là hình thấy lưỡi hoặc gương. */
function CacHinh(props: { dang: Dang; cach: CachXem; video?: string; taiTruoc: readonly Dang[]; cham: () => void }) {
  const rong = useRong()
  const { cach } = props
  const nghieng = cach === 'nghieng' || (rong && cach !== 'guong')
  const nut = (goc: 'front' | 'side'): ReactNode => (
    <button type="button" className="pa-mat" aria-label="Nghe lại, xem miệng" onClick={() => { rung(); props.cham() }}>
      <KhuonMat goc={goc} dang={props.dang} taiTruoc={props.taiTruoc} />
    </button>
  )
  return (
    <div className="pa-cac-hinh">
      {cach === 'nguoi-than' && props.video ? <VideoNguoiThan url={props.video} /> : (rong || cach !== 'nghieng') && nut('front')}
      {nghieng && nut('side')}
      {cach === 'guong' && <Guong />}
    </div>
  )
}

/** Camera trước làm gương để bé so miệng mình với hình. Hình chỉ hiện trên máy, không lưu, không gửi đi. */
function Guong() {
  const video = useRef<HTMLVideoElement>(null)
  const [loi, setLoi] = useState(false)
  useEffect(() => {
    let luong: MediaStream | undefined
    let song = true
    const mo = navigator.mediaDevices?.getUserMedia({ video: { facingMode: 'user' }, audio: false }) ?? Promise.reject(new Error())
    mo.then((s) => {
      if (!song) { s.getTracks().forEach((t) => t.stop()); return }
      luong = s
      if (video.current) { video.current.srcObject = s; video.current.play().catch(() => {}) }
    }).catch(() => { if (song) setLoi(true) })
    return () => { song = false; luong?.getTracks().forEach((t) => t.stop()) }
  }, [])
  return loi
    ? <p className="pa-guong pa-guong-loi">Máy chưa cho dùng camera. Ba mẹ cho bé soi gương thật nhé.</p>
    : <video ref={video} className="pa-guong" muted playsInline aria-label="Gương" />
}

/** Lấy hơi: hít vào bằng mũi (bóng phình), đẩy hơi ra bằng miệng (bóng xẹp), vài lượt rồi nghỉ. */
function LayHoi(props: { di: Di; bai: BaiHoi; ve: () => void }) {
  const { bai } = props
  // buoc: -1 chưa bắt đầu; mỗi lượt gồm các pha của bài.
  const [buoc, setBuoc] = useState(-1)
  const tong = SO_LUOT_HOI * bai.pha.length
  const pha = buoc >= 0 && buoc < tong ? bai.pha[buoc % bai.pha.length] : undefined
  const xong = buoc >= tong
  useEffect(() => () => dungDoc(), [])
  useEffect(() => {
    if (!pha) return
    const h = setTimeout(() => {
      const ke = bai.pha[(buoc + 1) % bai.pha.length]
      doc(buoc + 1 < tong ? ke.loi : loiKhen())
      setBuoc(buoc + 1)
    }, pha.giay * 1000)
    return () => clearTimeout(h)
  }, [buoc]) // eslint-disable-line
  const batDau = () => { rung(); doc(bai.pha[0].loi); setBuoc(0) }
  const taiTruoc = useMemo(() => bai.pha.map((p) => p.dang), [bai])

  return (
    <KhungMan di={props.di} tieuDe={bai.ten} lui={{ nhan: 'Chọn âm khác', ve: props.ve }} huongDan={{ hinh: bai.hinh, loi: bai.pha.map((p) => p.loi) }}>
      <div className="pa-man">
        <div className="pa-hinh">
          <div className="pa-cac-hinh mot"><div className="pa-mat"><KhuonMat goc="side" dang={pha?.dang ?? NGHI} taiTruoc={taiTruoc} /></div></div>
        </div>
        <div className="pa-ben">
          <div className="pa-bong" aria-hidden>
            <span className={pha?.vao ? 'phinh' : ''} style={{ transitionDuration: `${pha?.giay ?? 0.4}s` }} />
            <b>{bai.id === 'thoi-nen' && pha && !pha.vao ? '💨' : bai.hinh}</b>
          </div>
          <p className="pa-loi" aria-live="polite">{pha ? pha.loi : xong ? 'Xong rồi, con nghỉ một chút nhé' : bai.pha[0].loi}</p>
          <p className="kn-cham" role="img" aria-label={`Lượt ${Math.min(SO_LUOT_HOI, Math.floor(Math.max(0, buoc) / bai.pha.length) + 1)} trên ${SO_LUOT_HOI}`}>
            {Array.from({ length: SO_LUOT_HOI }, (_, i) => <span key={i} className={buoc >= (i + 1) * bai.pha.length ? 'dang' : ''} />)}
          </p>
          <div className="pa-nut">
            {pha
              ? <button type="button" className="nut-chinh pa-dung" onClick={() => { dungDoc(); setBuoc(-1) }}>Dừng</button>
              : <button type="button" className="nut-chinh" onClick={batDau}>{xong ? 'Làm lại' : 'Bắt đầu'} <BieuTuong ten={xong ? 'choi-lai' : 'tiep'} /></button>}
          </div>
          <div className="pa-ba-me"><p><b>Mẹo:</b> {bai.meo} Bé mệt hay chóng mặt thì dừng.</p></div>
        </div>
      </div>
    </KhungMan>
  )
}
