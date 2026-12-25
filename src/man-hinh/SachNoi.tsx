import { useEffect, useRef, useState } from 'react'
import '../doc-truyen.css'
import '../sach-nho.css'
import { doc, dungDoc, loiKhen, rung } from '../am-thanh.ts'
import { batDauThu, giaiMa, moMicro, type LuotThu } from '../lib/thu-micro.ts'
import { xuLyBanThu } from '../lib/xu-ly-am.ts'
import type { SachNho } from '../logic/sach-nho.ts'
import { cacSachNoi, daDuTrang, docSachNoi, ghepWav, luuSachNoi, sachNoiMoi, thayTrang, tongGiay, xoaSachNoi, type SachNoi } from '../logic/sach-noi.ts'
import { BieuTuong } from './BieuTuong.tsx'
import { KhungMan, type Di } from './chung.tsx'
import { TrangSach } from './TrangSach.tsx'

/** Một trang đọc lâu nhất bấy nhiêu giây, quá thì tự dừng thu. */
const TOI_DA_GIAY = 20

/** Phát một bản thu, mỗi lúc một bản; dùng lại một thẻ Audio vì iPhone chỉ mở khoá tiếng theo từng thẻ. */
function usePhat() {
  const a = useRef<HTMLAudioElement>(undefined)
  const url = useRef<string>(undefined)
  const dung = () => {
    if (a.current) { a.current.onended = null; a.current.pause() }
    if (url.current) URL.revokeObjectURL(url.current)
    url.current = undefined
  }
  useEffect(() => dung, [])
  const phat = (wav: ArrayBuffer, het: () => void, loi: () => void = het) => {
    dungDoc()
    dung()
    a.current ??= new Audio()
    url.current = URL.createObjectURL(new Blob([wav], { type: 'audio/wav' }))
    a.current.src = url.current
    a.current.onended = het
    a.current.play().catch((e: Error) => { if (e.name !== 'AbortError') loi() })
  }
  return { phat, dung }
}

/** Bé đọc từng trang, app thu lại. Trang nào cũng nghe lại và thu lại được. */
export function ThuSach(props: { sach: SachNho; di: Di; ve: () => void; nghe: (s: SachNoi) => void }) {
  const [noi, setNoi] = useState<SachNoi>()
  const [so, setSo] = useState(0)
  const [tt, setTt] = useState<'cho' | 'dang-thu' | 'xu-ly' | 'dang-nghe'>('cho')
  const [bao, setBao] = useState<string>()
  const luot = useRef<{ thu: LuotThu; mic: MediaStream; hen: number }>(undefined)
  const conDay = useRef(true)
  const { phat, dung } = usePhat()

  // Lần trước thu dở thì thu tiếp ở trang còn thiếu.
  useEffect(() => {
    conDay.current = true
    docSachNoi(props.sach.id).catch(() => undefined).then((cu) => {
      if (!conDay.current) return
      const s = cu ?? sachNoiMoi(props.sach)
      setNoi(s)
      setSo(Math.max(0, s.trang.findIndex((t) => !t)))
    })
    return () => {
      conDay.current = false
      const l = luot.current
      if (l) { clearTimeout(l.hen); l.mic.getTracks().forEach((t) => t.stop()) }
    }
  }, [])

  const khung = { di: props.di, tieuDe: props.sach.ten, lui: { nhan: 'Sách của con', ve: props.ve }, huongDan: { hinh: '🎙️', loi: ['Con bấm micro rồi đọc to nhé'] } }
  if (!noi) return <KhungMan {...khung}>{null}</KhungMan>

  const banThu = noi.trang[so]
  const ngheLai = (wav: ArrayBuffer) => { setTt('dang-nghe'); phat(wav, () => setTt('cho')) }

  const batDau = async () => {
    dungDoc()
    dung()
    setBao(undefined)
    setTt('xu-ly')
    try {
      const mic = await moMicro()
      if (!conDay.current) { mic.getTracks().forEach((t) => t.stop()); return }
      luot.current = { thu: batDauThu(mic), mic, hen: window.setTimeout(ketThuc, TOI_DA_GIAY * 1000) }
      rung()
      setTt('dang-thu')
    } catch {
      setBao('Máy chưa cho dùng micro. Ba mẹ cho phép micro trong cài đặt rồi thử lại nhé.')
      setTt('cho')
    }
  }
  const ketThuc = async () => {
    const l = luot.current
    if (!l) return
    luot.current = undefined
    clearTimeout(l.hen)
    setTt('xu-ly')
    try {
      const blob = await l.thu.dung()
      l.mic.getTracks().forEach((t) => t.stop())
      const { kenh, tanSo } = await giaiMa(blob)
      const kq = xuLyBanThu(kenh, tanSo, TOI_DA_GIAY)
      if (!conDay.current) return
      if (kq.nhanXet.includes('khong-co-tieng')) { setTt('cho'); doc('Con đọc to hơn nhé'); return }
      const moi = thayTrang(noi, so, { wav: kq.wav, giay: kq.giay })
      setNoi(moi)
      ngheLai(kq.wav)
      await luuSachNoi(moi).catch(() => setBao('Máy hết chỗ lưu. Ba mẹ xoá bớt sách nói cũ trong khu người lớn nhé.'))
    } catch {
      l.mic.getTracks().forEach((t) => t.stop())
      setTt('cho')
      doc('Mình làm lại nhé')
    }
  }
  const toi = (s: number) => {
    dung()
    dungDoc()
    rung()
    setTt('cho')
    setBao(undefined)
    if (s < noi.trang.length) { setSo(s); return }
    if (daDuTrang(noi)) { doc([loiKhen(), 'Con làm xong một cuốn sách nói rồi']); props.nghe(noi) }
    else setSo(noi.trang.findIndex((t) => !t))
  }
  const cuoi = so === noi.trang.length - 1
  const ban = tt === 'dang-thu' || tt === 'xu-ly'

  return (
    <KhungMan {...khung} lop="man-doc-truyen">
      <TrangSach key={so} sach={noi.sach} so={so} khoa={ban} />
      <span className="dt-so-trang" aria-label={`Trang ${so + 1} trên ${noi.trang.length}`}>
        {noi.trang.map((t, i) => <i key={i} className={i === so ? 'dang' : t ? 'xong' : ''} />)}
      </span>
      {bao && <p className="ghi-chu-nho" role="alert">{bao}</p>}
      <nav className="dt-dieu-huong dt-thanh-duoi">
        <button type="button" className="nut-tron" aria-label="Trang trước" disabled={so === 0 || ban} onClick={() => toi(so - 1)}><BieuTuong ten="lui" /></button>
        {banThu && <button type="button" className={`nut-tron ${tt === 'dang-nghe' ? 'dang-nghe' : ''}`} aria-label="Nghe lại giọng con" disabled={ban} onClick={() => ngheLai(banThu.wav)}><BieuTuong ten="loa" /></button>}
        {tt === 'dang-thu'
          ? <button type="button" className="nut-thu-sach dang-thu" aria-label="Con đọc xong" onClick={ketThuc}><BieuTuong ten="xong" /></button>
          : <button type="button" className="nut-thu-sach" aria-label={banThu ? 'Thu lại trang này' : 'Thu trang này'} disabled={tt === 'xu-ly'} onClick={batDau}><BieuTuong ten="mic" /></button>}
        <button type="button" className="nut-chinh" aria-label={cuoi ? 'Xong cuốn sách' : 'Trang sau'} disabled={!banThu || ban} onClick={() => toi(so + 1)}><BieuTuong ten={cuoi ? 'xong' : 'tiep'} /></button>
      </nav>
    </KhungMan>
  )
}

/** Nghe cuốn sách nói: giọng bé đọc tới đâu, trang tự lật tới đó. */
export function NgheSach(props: { noi: SachNoi; di: Di; ve: () => void; thuLai: () => void; choTruoc?: boolean }) {
  const { noi } = props
  const [so, setSo] = useState(0)
  const [dang, setDang] = useState(false)
  const [het, setHet] = useState(false)
  const { phat, dung } = usePhat()

  const choi = (s: number) => {
    const t = noi.trang[s]
    if (!t) { setDang(false); setHet(true); return }
    setHet(false)
    setSo(s)
    setDang(true)
    phat(t.wav, () => choi(s + 1), () => setDang(false))
  }
  // Mở từ kệ sách thì đọc luôn; vừa thu xong thì chờ bé bấm, vì app đang khen.
  useEffect(() => { if (!props.choTruoc) choi(0) }, [])
  const nghi = () => { dung(); setDang(false) }

  const khung = { di: props.di, tieuDe: noi.sach.ten, lui: { nhan: 'Sách của con', ve: props.ve }, huongDan: { hinh: '🎧', loi: ['Sách nói của con'] } }
  if (het) {
    return (
      <KhungMan {...khung}>
        <section className="hoan-thanh">
          <p className="sn-bia-to" aria-hidden>{noi.sach.bia}</p>
          <p className="dt-het">🎧 Hết sách</p>
          <div className="dt-dieu-huong">
            <button type="button" className="nut-chinh" aria-label="Nghe lại" onClick={() => choi(0)}><BieuTuong ten="choi-lai" /></button>
            <button type="button" className="nut-chinh" aria-label="Thu lại từng trang" onClick={props.thuLai}><BieuTuong ten="mic" /></button>
            <button type="button" className="nut-chinh" aria-label="Sách khác" onClick={props.ve}>📗</button>
          </div>
        </section>
      </KhungMan>
    )
  }
  return (
    <KhungMan {...khung} lop="man-doc-truyen">
      <TrangSach key={so} sach={noi.sach} so={so} khoa />
      <span className="dt-so-trang" aria-label={`Trang ${so + 1} trên ${noi.trang.length}`}>
        {noi.trang.map((_, i) => <i key={i} className={i === so ? 'dang' : ''} />)}
      </span>
      <nav className="dt-dieu-huong dt-thanh-duoi">
        <button type="button" className="nut-tron" aria-label="Trang trước" disabled={so === 0} onClick={() => choi(so - 1)}><BieuTuong ten="lui" /></button>
        <button type="button" className="nut-chinh" aria-label={dang ? 'Dừng' : 'Nghe'} onClick={() => (dang ? nghi() : choi(so))}><BieuTuong ten={dang ? 'dung' : 'tiep'} /></button>
        <button type="button" className="nut-tron" aria-label="Trang sau" onClick={() => choi(so + 1)}><BieuTuong ten="toi" /></button>
      </nav>
    </KhungMan>
  )
}

/** Khu người lớn: nghe, gửi, xoá từng cuốn sách nói của bé. */
export function SachNoiChoBaMe() {
  const [ds, setDs] = useState<SachNoi[]>()
  const [dangNghe, setDangNghe] = useState<string>()
  const { phat, dung } = usePhat()
  const nap = () => { cacSachNoi().then(setDs) }
  useEffect(nap, [])
  const caCuon = (s: SachNoi) => ghepWav(s.trang.map((t) => t!.wav))

  const nghe = (s: SachNoi) => {
    if (dangNghe === s.sach.id) { dung(); setDangNghe(undefined); return }
    setDangNghe(s.sach.id)
    phat(caCuon(s), () => setDangNghe(undefined))
  }
  const gui = async (s: SachNoi) => {
    const file = new File([caCuon(s)], `${s.sach.ten}.wav`, { type: 'audio/wav' })
    if (navigator.canShare?.({ files: [file] })) {
      try { await navigator.share({ files: [file], title: s.sach.ten }); return } catch (e) {
        if ((e as Error).name === 'AbortError') return
      }
    }
    const url = URL.createObjectURL(file)
    const a = document.createElement('a')
    a.href = url
    a.download = `sach-noi-${s.sach.id}.wav`
    a.click()
    setTimeout(() => URL.revokeObjectURL(url), 10_000)
  }
  const xoa = async (s: SachNoi) => {
    if (!confirm(`Xoá sách nói "${s.sach.ten}"? Giọng của bé trong cuốn này sẽ mất.`)) return
    if (dangNghe === s.sach.id) { dung(); setDangNghe(undefined) }
    await xoaSachNoi(s.sach.id)
    nap()
  }

  return (
    <>
      <p>Giọng của bé chỉ nằm trên máy này, không tự gửi đi đâu và không có trong bản lưu tiến độ. Muốn giữ lâu dài thì bấm Gửi để lưu ra ngoài.</p>
      {ds && !ds.length && <p className="ghi-chu-nmo">Chưa có cuốn nào. Bé vào Sách của con, đọc hết một cuốn rồi bấm “Thu thành sách nói”.</p>}
      {!!ds?.length && (
        <div className="nhom-cai-dat">
          {ds.map((s) => (
            <div key={s.sach.id} className="hang-cai-dat cot">
              <p className="sno-ten"><b>{s.sach.bia} {s.sach.ten}</b><br />
                <small>{new Date(s.luc).toLocaleDateString('vi-VN')}, {s.trang.length} trang, {Math.round(tongGiay(s))} giây</small></p>
              <div className="hang-nut-nl">
                <button type="button" onClick={() => nghe(s)}>{dangNghe === s.sach.id ? 'Dừng' : 'Nghe'}</button>
                <button type="button" onClick={() => gui(s)}>Gửi</button>
                <button type="button" className="nut-xoa" onClick={() => xoa(s)}>Xoá</button>
              </div>
            </div>
          ))}
        </div>
      )}
    </>
  )
}
