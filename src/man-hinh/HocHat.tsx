import '../hoc-hat.css'
import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { doc, dungDoc, rung, theoDoiNoi } from '../am-thanh.ts'
import { CAC_NHOM_BAI, cacBaiHat, dangHat, LOI_HAT, nhomCuaBai, tiengCua, xepBai, xepTheoMoc, type BaiHat, type CachHat, type DongThoiGian } from '../logic/bai-hat.ts'
import { daCanh, layTieng, useBaiNha, type BaiNha, type LoaiTieng } from '../logic/bai-hat-nha.ts'
import { dungBai } from '../logic/dung-bai.ts'
import { theoDoiKho } from '../logic/kho-thu-am.ts'
import { BaiHatNhaMinh } from './BaiHatNha.tsx'
import { BieuTuong, type TenBieuTuong } from './BieuTuong.tsx'
import { HoiPhuHuynh } from './CongPhuHuynh.tsx'
import { KhungMan, type Di } from './chung.tsx'

const MAU = ['var(--o-hong)', 'var(--o-vang)', 'var(--o-troi)', 'var(--o-tim)', 'var(--o-bac-ha)', 'var(--o-la)', 'var(--o-cam)']

/** Học hát: chọn bài → nghe hát, hát từng câu, hoặc karaoke. Không chấm điểm, không có hát sai. */
export function HocHat(props: { di: Di }) {
  const [bai, setBai] = useState<BaiHat>()
  const [nha, setNha] = useState<BaiNha>()
  const [baMe, setBaMe] = useState<'hoi' | 'them'>()
  const baiNha = (useBaiNha() ?? []).filter((b) => daCanh(b, 'hat') || daCanh(b, 'nen'))
  // Danh sách dài: chọn bài khác thì về đúng chỗ đang cuộn dở.
  const choCuon = useRef(0)
  useLayoutEffect(() => { window.scrollTo(0, bai || nha || baMe ? 0 : choCuon.current) }, [bai, nha, baMe])
  const ve = () => { dungDoc(); setBai(undefined); setNha(undefined) }
  if (bai) return <BaiCoSan key={bai.id} di={props.di} bai={bai} ve={ve} />
  if (nha) return <BaiCuaNha key={nha.id} di={props.di} bai={nha} ve={ve} />
  if (baMe) {
    return (
      <KhungMan di={props.di} tieuDe="Bài hát của nhà mình" nguoiLon lui={{ nhan: 'Học hát', ve: () => setBaMe(undefined) }}>
        {baMe === 'hoi'
          ? <HoiPhuHuynh loiHoi="Ba mẹ trả lời để thêm bài hát" khiDung={() => setBaMe('them')} />
          : <section className="nguoi-lon"><BaiHatNhaMinh /></section>}
      </KhungMan>
    )
  }
  const o = (id: string, ten: string, hinh: string, i: number, mo: () => void) => (
    <button key={id} type="button" className="hat-o" style={{ background: MAU[i % MAU.length] }} onClick={() => { rung(); doc(ten); choCuon.current = window.scrollY; mo() }}>
      <span className="hat-bia" aria-hidden>{hinh}</span>
      <span className="ten-o">{ten}</span>
    </button>
  )
  return (
    <KhungMan di={props.di} tieuDe="Học hát">
      {baiNha.length > 0 && <Nhom hinh="🏠" ten="Bài hát của nhà mình">{baiNha.map((b, i) => o(b.id, b.ten, b.hinh, i, () => setNha(b)))}</Nhom>}
      {CAC_NHOM_BAI.map((n) => {
        const ds = cacBaiHat().filter((b) => nhomCuaBai(b) === n.id)
        return ds.length > 0 && <Nhom key={n.id} hinh={n.hinh} ten={n.ten}>{ds.map((b, i) => o(b.id, b.ten, b.hinh, i, () => setBai(b)))}</Nhom>
      })}
      <button type="button" className="kn-them" onClick={() => { dungDoc(); setBaMe('hoi') }}>Ba mẹ thêm bài hát <BieuTuong ten="toi" /></button>
    </KhungMan>
  )
}

/** Một nhóm bài; chạm tên nhóm để nghe đọc. */
function Nhom(props: { hinh: string; ten: string; children: React.ReactNode }) {
  return (
    <section className="hat-nhom">
      <h2><button type="button" onClick={() => doc(props.ten)}><span aria-hidden>{props.hinh}</span> {props.ten}</button></h2>
      <nav className="hat-chon" aria-label={props.ten}>{props.children}</nav>
    </section>
  )
}

interface TabHat { id: string; bieuTuong: TenBieuTuong; ten: string; loi: string }
const TAB: Record<CachHat, TabHat> = {
  nghe: { id: 'nghe', bieuTuong: 'loa', ten: 'Nghe hát', loi: LOI_HAT.nghe },
  tap: { id: 'tap', bieuTuong: 'doi', ten: 'Từng câu', loi: LOI_HAT.tap },
  karaoke: { id: 'karaoke', bieuTuong: 'mic', ten: 'Karaoke', loi: LOI_HAT.karaoke },
}

function BaiCoSan(props: { di: Di; bai: BaiHat; ve: () => void }) {
  const { bai } = props
  const [cach, setCach] = useState<CachHat>('nghe')
  const [cham, setCham] = useState(false)
  const t = useMemo(() => xepBai(bai, cach, cham ? 0.75 : 1), [bai, cach, cham])
  const [kq, setKq] = useState<{ t: DongThoiGian; url: string }>()
  const [thieu, setThieu] = useState<'het' | 'mot-it'>()
  // Kho bản thu nạp xong sau khi đã mở bài: dựng lại để có giọng hát.
  const [lanKho, setLanKho] = useState(0)
  const canLai = useRef(false)
  useEffect(() => theoDoiKho(() => { if (canLai.current) setLanKho((n) => n + 1) }), [])
  useEffect(() => {
    let con = true
    let url: string | undefined
    dungBai(t, () => con).then((k) => {
      if (!k || !con) return
      url = URL.createObjectURL(k.wav)
      setKq({ t, url })
      canLai.current = k.coGiong < k.can
      if (k.can) setThieu(!k.coGiong ? 'het' : k.coGiong < k.can * 0.8 ? 'mot-it' : undefined)
    }).catch(() => {})
    return () => { con = false; if (url) URL.revokeObjectURL(url) }
  }, [t, lanKho])
  const tab = TAB[cach]
  return (
    <KhungMan di={props.di} tieuDe={bai.ten} huongDan={{ hinh: bai.hinh, loi: [tab.loi] }} lui={{ nhan: 'Chọn bài khác', ve: props.ve }}>
      <ChonCach tab={Object.values(TAB)} chon={cach} doi={(id) => setCach(id as CachHat)} />
      <MayHat t={t} url={kq?.t === t ? kq.url : undefined} loi={bai.loi} canh={bai.canh} hinh={bai.hinh} luot={cach === 'tap'} khen={cach !== 'nghe'}>
        <div className="hat-toc" role="group" aria-label="Tốc độ">
          <button type="button" aria-pressed={cham} onClick={() => setCham(true)}>Chậm</button>
          <button type="button" aria-pressed={!cham} onClick={() => setCham(false)}>Vừa</button>
        </div>
      </MayHat>
      {thieu && cach !== 'karaoke' && (
        <p className="kn-ba-me hat-nhac">{thieu === 'het' ? 'Máy này chưa có gói giọng đọc nên chỉ có tiếng đàn.' : 'Vài tiếng chưa có giọng nên đàn chơi thay.'} Ba mẹ vào Quản trị nội dung để nhập gói bản thu hoặc tạo giọng đọc, app sẽ hát được.</p>
      )}
      <p className="hat-nguon">{bai.nguon}</p>
    </KhungMan>
  )
}

const TAB_NHA: Record<LoaiTieng, TabHat> = { hat: TAB.nghe, nen: TAB.karaoke }

function BaiCuaNha(props: { di: Di; bai: BaiNha; ve: () => void }) {
  const { bai } = props
  const co = (['hat', 'nen'] as const).filter((l) => daCanh(bai, l))
  const [loai, setLoai] = useState<LoaiTieng>(co[0])
  const [kq, setKq] = useState<{ loai: LoaiTieng; url: string; giay: number }>()
  useEffect(() => {
    let con = true
    let url: string | undefined
    layTieng(bai.id, loai).then((b) => {
      if (!b || !con) return
      url = URL.createObjectURL(b)
      setKq({ loai, url, giay: bai.moc[loai]!.at(-1)! + 8 })
    }).catch(() => {})
    return () => { con = false; if (url) URL.revokeObjectURL(url) }
  }, [bai, loai])
  const t = useMemo(() => xepTheoMoc(bai.loi, bai.moc[loai]!, bai.moc[loai]!.at(-1)! + 8), [bai, loai])
  return (
    <KhungMan di={props.di} tieuDe={bai.ten} huongDan={{ hinh: bai.hinh, loi: [TAB_NHA[loai].loi] }} lui={{ nhan: 'Chọn bài khác', ve: props.ve }}>
      {co.length > 1 && <ChonCach tab={co.map((l) => TAB_NHA[l])} chon={TAB_NHA[loai].id} doi={(id) => setLoai(id === 'nghe' ? 'hat' : 'nen')} />}
      <MayHat t={t} url={kq?.loai === loai ? kq.url : undefined} loi={bai.loi} hinh={bai.hinh} khen={loai === 'nen'} />
    </KhungMan>
  )
}

function ChonCach(props: { tab: TabHat[]; chon: string; doi: (id: string) => void }) {
  return (
    <div className="hat-cach" role="group" aria-label="Cách hát">
      {props.tab.map((x) => (
        <button key={x.id} type="button" aria-pressed={x.id === props.chon} onClick={() => { rung(); props.doi(x.id); doc(x.loi) }}>
          <BieuTuong ten={x.bieuTuong} /> {x.ten}
        </button>
      ))}
    </div>
  )
}

/** Máy hát: câu đang hát chạy màu từng tiếng, câu sau hiện mờ, nút phát to, lùi và tới từng câu. */
function MayHat(props: { t: DongThoiGian; url?: string; loi: readonly string[]; canh?: readonly string[]; hinh: string; luot?: boolean; khen: boolean; children?: React.ReactNode }) {
  const { t, url } = props
  const may = useRef<HTMLAudioElement>(undefined)
  may.current ??= new Audio()
  const [dang, setDang] = useState(false)
  const [cho, setCho] = useState({ muc: 0, tieng: -1, dem: 0 })
  const khen = useRef(props.khen)
  khen.current = props.khen

  // Đổi bài, cách hát hay tốc độ: về đầu bài, chờ bé bấm phát.
  useEffect(() => {
    const a = may.current!
    a.pause()
    if (url) a.src = url
    else a.removeAttribute('src')
    setCho({ muc: 0, tieng: -1, dem: 0 })
  }, [url, t])

  useEffect(() => {
    const a = may.current!
    a.onplay = () => setDang(true)
    a.onpause = () => setDang(false)
    a.onended = () => { setDang(false); if (khen.current) { rung(); doc(LOI_HAT.xong) } }
    const an = () => { if (document.visibilityState !== 'visible') a.pause() }
    document.addEventListener('visibilitychange', an)
    // App nói gì (tên bài, lời dặn) thì nhạc nhường.
    const thoi = theoDoiNoi((n) => { if (n) a.pause() })
    return () => { a.onplay = a.onpause = a.onended = null; a.pause(); a.removeAttribute('src'); thoi(); document.removeEventListener('visibilitychange', an) }
  }, [])

  const capNhat = () => {
    const g = may.current!.currentTime
    const { muc, tieng } = dangHat(t, g)
    const dem = t.dem.filter((d) => d <= g).length
    setCho((c) => (c.muc === muc && c.tieng === tieng && c.dem === dem ? c : { muc, tieng, dem }))
  }
  useEffect(() => {
    if (!dang) return
    let id = 0
    const chay = () => { capNhat(); id = requestAnimationFrame(chay) }
    chay()
    return () => cancelAnimationFrame(id)
  }, [dang, t])

  const phat = () => {
    const a = may.current!
    if (!a.paused) { a.pause(); return }
    dungDoc()
    a.play().catch(() => setDang(false))
  }
  /** Lùi: đang hát dở câu thì về đầu câu đó, mới vào câu thì về câu trước. */
  const toiCau = (buoc: 1 | -1) => {
    const a = may.current!
    if (!url) return
    rung()
    const giuaCau = buoc < 0 && a.currentTime - t.cau[cho.muc].tu > 1.5
    const m = Math.max(0, Math.min(t.cau.length - 1, cho.muc + (giuaCau ? 0 : buoc)))
    a.currentTime = m === 0 && t.dem.length ? 0 : t.cau[m].tu
    capNhat()
  }

  const c = t.cau[cho.muc]
  const ke = t.cau[cho.muc + 1]
  const daoNhac = cho.muc === 0 && cho.tieng < 0 && t.dem.length > 0
  return (
    <section className="hat-may">
      <div className="hat-san">
        <p className="hat-tren">
          {daoNhac && dang ? <span className="hat-dem" role="img" aria-label="Chuẩn bị">{t.dem.map((_, i) => <i key={i} className={i < cho.dem ? 'sang' : ''} />)}</span>
            : props.luot ? <span className={c.mau ? 'hat-luot' : 'hat-luot con'}><BieuTuong ten={c.mau ? 'loa' : 'mic'} /> {c.mau ? 'Con nghe nhé' : 'Con hát nhé'}</span> : null}
        </p>
        <p className="hat-canh" aria-hidden>{props.canh?.[c.cau] ?? props.hinh}</p>
        <p className="hat-loi">
          {tiengCua(props.loi[c.cau]).map((x, i) => <span key={i} className={i < cho.tieng ? 'qua' : i === cho.tieng ? 'dang' : ''}>{x}{' '}</span>)}
        </p>
        <p className="hat-ke">{ke && ke.cau !== c.cau ? props.loi[ke.cau] : t.cau[cho.muc + 2] && ke ? props.loi[t.cau[cho.muc + 2].cau] : ''}</p>
      </div>
      <div className="hat-nut">
        <button type="button" className="nut-tron" aria-label="Câu trước" onClick={() => toiCau(-1)}><BieuTuong ten="lui" /></button>
        <button type="button" className="hat-phat" aria-label={dang ? 'Dừng' : 'Phát'} disabled={!url} aria-busy={!url} onClick={phat}><BieuTuong ten={dang ? 'dung' : 'tiep'} /></button>
        <button type="button" className="nut-tron" aria-label="Câu sau" onClick={() => toiCau(1)}><BieuTuong ten="toi" /></button>
      </div>
      {props.children}
    </section>
  )
}
