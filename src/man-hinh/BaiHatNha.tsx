import '../hoc-hat.css'
import { useEffect, useRef, useState } from 'react'
import { dungDoc } from '../am-thanh.ts'
import { daCanh, layTieng, luuBaiNha, luuTieng, mocSauKhiSua, NANG_TOI_DA, PHUT_THU, TOI_DA_BAI, useBaiNha, xoaBaiNha, xoaTieng, type BaiNha, type LoaiTieng } from '../logic/bai-hat-nha.ts'
import { taoIdRieng } from '../logic/lop-de.ts'
import { BieuTuong } from './BieuTuong.tsx'

const TEN_LOAI: Record<LoaiTieng, { ten: string; dan: string }> = {
  hat: { ten: 'Bản có lời', dan: 'Để bé nghe hát. Chọn tệp nhạc trong máy, hoặc ba mẹ tự hát rồi thu.' },
  nen: { ten: 'Bản karaoke', dan: 'Chỉ có nhạc, để bé tự hát. Không bắt buộc.' },
}

/** Khu người lớn: thêm bài bằng tệp nhạc hoặc giọng ba mẹ, canh lời cho chữ chạy theo. */
export function BaiHatNhaMinh() {
  const ds = useBaiNha()
  const [mo, setMo] = useState<string>()
  const dang = ds?.find((b) => b.id === mo)
  if (mo) return <SuaBai key={mo} id={mo} bai={dang} ve={() => setMo(undefined)} />
  return (
    <>
      <p>Thêm bài bé thích: gõ lời, chọn tệp nhạc có trong máy hoặc tự hát rồi thu, sau đó chạm theo để chữ chạy đúng nhịp.</p>
      <p className="ghi-chu-nmo">Bài chỉ nằm trên máy này, không gửi đi đâu, nên dùng được cả bài có bản quyền cho riêng bé. Muốn viết lời mới theo giai điệu có sẵn thì vào Quản trị nội dung, mục Bài hát.</p>
      {!!ds?.length && (
        <div className="nhom-cai-dat">
          {ds.map((b) => (
            <button key={b.id} type="button" className="hang-muc" onClick={() => setMo(b.id)}>
              <span className="hinh-muc" style={{ background: 'var(--o-tim)' }} aria-hidden>{b.hinh}</span>
              <span className="ten-muc">{b.ten}{daCanh(b, 'hat') || daCanh(b, 'nen') ? '' : ' (chưa xong)'}</span>
              <span className="mui-muc" aria-hidden><BieuTuong ten="lui" /></span>
            </button>
          ))}
        </div>
      )}
      <div className="hang-nut-nl">
        <button type="button" className="nut-chinh" disabled={!ds || ds.length >= TOI_DA_BAI} onClick={() => setMo(taoIdRieng())}>Thêm bài hát</button>
      </div>
      {ds && ds.length >= TOI_DA_BAI && <p className="ghi-chu-nmo">Đã đủ {TOI_DA_BAI} bài. Xoá bớt bài cũ để thêm bài mới.</p>}
    </>
  )
}

function SuaBai(props: { id: string; bai?: BaiNha; ve: () => void }) {
  const { bai } = props
  const [ten, setTen] = useState(bai?.ten ?? '')
  const [hinh, setHinh] = useState(bai?.hinh ?? '🎵')
  const [loi, setLoi] = useState(bai?.loi.join('\n') ?? '')
  const [bao, setBao] = useState<string>()
  const cau = loi.split('\n').map((c) => c.normalize('NFC').trim()).filter(Boolean)
  const doi = !bai || bai.ten !== ten.trim() || bai.hinh !== hinh.trim() || bai.loi.join('\n') !== cau.join('\n')
  const luu = async () => {
    if (!ten.trim() || !cau.length) { setBao('Cần có tên bài và lời bài hát.'); return }
    const moc = mocSauKhiSua(bai, cau)
    const canLai = !!bai && Object.values(bai.moc).some((m) => m.length) && bai.loi.length !== cau.length
    try {
      await luuBaiNha({ id: props.id, ten: ten.normalize('NFC').trim(), hinh: hinh.trim() || '🎵', loi: cau, luc: bai?.luc ?? Date.now(), moc })
      setBao(canLai ? 'Đã lưu. Số câu đã đổi nên cần canh lời lại.' : bai ? 'Đã lưu.' : 'Đã lưu lời. Giờ thêm nhạc ở dưới nhé.')
    } catch { setBao('Máy hết chỗ lưu. Xoá bớt bài cũ rồi thử lại.') }
  }
  return (
    <>
      <div className="hang-nut-nl"><button type="button" onClick={props.ve}>Về danh sách</button></div>
      <div className="hat-form">
        <label>Tên bài<input value={ten} onChange={(e) => setTen(e.target.value)} /></label>
        <label>Hình (emoji)<input value={hinh} onChange={(e) => setHinh(e.target.value)} /></label>
        <label>Lời, mỗi dòng một câu ngắn<textarea rows={8} value={loi} onChange={(e) => setLoi(e.target.value)} /></label>
      </div>
      {bao && <p className="ghi-chu-nmo" role="status">{bao}</p>}
      <div className="hang-nut-nl">
        <button type="button" className="nut-chinh" disabled={!doi} onClick={luu}>Lưu lời</button>
        {bai && <button type="button" className="nut-xoa" onClick={() => { if (confirm(`Xoá bài ${bai.ten}?`)) { xoaBaiNha(bai.id); props.ve() } }}>Xoá bài</button>}
      </div>
      {bai && (doi ? <p className="ghi-chu-nmo">Lưu lời trước rồi mới thêm nhạc.</p> : (['hat', 'nen'] as const).map((l) => <MotBan key={l} bai={bai} loai={l} />))}
    </>
  )
}

type TrangThai = 'cho' | 'thu' | 'canh'

function MotBan(props: { bai: BaiNha; loai: LoaiTieng }) {
  const { bai, loai } = props
  const co = bai.moc[loai] !== undefined
  const xong = daCanh(bai, loai)
  const [tt, setTt] = useState<TrangThai>('cho')
  const [bao, setBao] = useState<string>()
  const luu = async (tep: Blob) => {
    setBao(undefined)
    try { await luuTieng(bai, loai, tep); setTt('canh') } catch { setTt('cho'); setBao('Máy hết chỗ lưu. Xoá bớt bài cũ rồi thử lại.') }
  }
  const chon = (f: File | undefined) => {
    if (!f) return
    if (!/^(audio|video)\//.test(f.type)) { setBao('Tệp này không phải tệp nhạc.'); return }
    if (f.size > NANG_TOI_DA) { setBao('Tệp nặng quá 20 MB. Chọn tệp nhạc (mp3, m4a) thay cho video nhé.'); return }
    luu(f)
  }
  return (
    <div className="nt-may">
      <h2>{TEN_LOAI[loai].ten}{xong && <span className="hat-xong"> <BieuTuong ten="xong" /> Bé hát được rồi</span>}</h2>
      <p className="ghi-chu-nmo">{co && !xong ? 'Đã có nhạc. Còn bước canh lời.' : TEN_LOAI[loai].dan}</p>
      {bao && <p className="ghi-chu-nmo" role="status">{bao}</p>}
      {tt === 'thu' && <ThuHat loi={bai.loi} xong={luu} huy={(b) => { setTt('cho'); setBao(b) }} />}
      {tt === 'canh' && <CanhLoi bai={bai} loai={loai} xong={() => setTt('cho')} />}
      {tt === 'cho' && (
        <div className="hang-nut-nl">
          {co && <button type="button" className={xong ? undefined : 'nut-chinh'} onClick={() => { setBao(undefined); setTt('canh') }}>{xong ? 'Canh lời lại' : 'Canh lời'}</button>}
          <label className="nut-file">{co ? 'Chọn tệp khác' : 'Chọn tệp nhạc'}
            <input type="file" accept="audio/*,video/mp4,.mp3,.m4a" hidden onChange={(e) => { chon(e.target.files?.[0]); e.target.value = '' }} />
          </label>
          {loai === 'hat' && <button type="button" onClick={() => { dungDoc(); setBao(undefined); setTt('thu') }}>{co ? 'Thu lại' : 'Ba mẹ hát'}</button>}
          {co && <button type="button" className="nut-xoa" onClick={() => { if (confirm('Xoá bản nhạc này?')) xoaTieng(bai, loai) }}>Xoá</button>}
        </div>
      )}
    </div>
  )
}

function ThuHat(props: { loi: string[]; xong: (b: Blob) => void; huy: (bao?: string) => void }) {
  const may = useRef<MediaRecorder>(undefined)
  const luong = useRef<MediaStream>(undefined)
  const giu = useRef(false)
  const con = useRef(true)
  const [giay, setGiay] = useState<number>()
  const tat = () => { luong.current?.getTracks().forEach((t) => t.stop()); luong.current = undefined }
  useEffect(() => { con.current = true; return () => { con.current = false; if (may.current?.state === 'recording') may.current.stop(); tat() } }, [])
  const dung = () => { giu.current = true; if (may.current?.state === 'recording') may.current.stop() }
  const dangThu = giay !== undefined
  useEffect(() => {
    if (!dangThu) return
    const id = setInterval(() => setGiay((g) => (g ?? 0) + 1), 1000)
    return () => clearInterval(id)
  }, [dangThu])
  useEffect(() => { if (giay !== undefined && giay >= PHUT_THU * 60) dung() }, [giay])
  const batDau = async () => {
    try {
      const s = await navigator.mediaDevices.getUserMedia({ audio: true })
      if (!con.current) { s.getTracks().forEach((t) => t.stop()); return }
      luong.current = s
      const phan: Blob[] = []
      const r = new MediaRecorder(s)
      may.current = r
      r.ondataavailable = (e) => { if (e.data.size) phan.push(e.data) }
      r.onstop = () => { tat(); if (con.current && giu.current) props.xong(new Blob(phan, { type: r.mimeType })) }
      r.start()
      setGiay(0)
    } catch { props.huy('Máy chưa cho dùng micro. Cho phép trong cài đặt rồi thử lại.') }
  }
  return (
    <>
      <ol className="hat-doc">{props.loi.map((c, i) => <li key={i}>{c}</li>)}</ol>
      <div className="hang-nut-nl">
        {giay === undefined
          ? <button type="button" className="nut-chinh" onClick={batDau}><BieuTuong ten="mic" /> Bắt đầu thu</button>
          : <button type="button" className="nut-chinh" onClick={dung}>Hát xong ({Math.floor(giay / 60)}:{String(giay % 60).padStart(2, '0')})</button>}
        <button type="button" onClick={() => props.huy()}>Thôi</button>
      </div>
    </>
  )
}

/** Nghe nhạc và chạm một lần khi mỗi câu bắt đầu. */
function CanhLoi(props: { bai: BaiNha; loai: LoaiTieng; xong: () => void }) {
  const { bai, loai } = props
  const may = useRef<HTMLAudioElement>(null)
  const [url, setUrl] = useState<string>()
  const [moc, setMoc] = useState<number[]>()
  const [bao, setBao] = useState<string>()
  useEffect(() => {
    let u: string | undefined
    let con = true
    layTieng(bai.id, loai).then((b) => { if (b && con) { u = URL.createObjectURL(b); setUrl(u) } }).catch(() => {})
    return () => { con = false; if (u) URL.revokeObjectURL(u) }
  }, [bai.id, loai])
  const batDau = () => {
    const a = may.current
    if (!a) return
    dungDoc()
    setBao(undefined)
    a.currentTime = 0
    setMoc([])
    a.play().catch(() => { setMoc(undefined); setBao('Máy không phát được tệp này. Chọn tệp mp3 hoặc m4a khác nhé.') })
  }
  const cham = async () => {
    const a = may.current
    if (!a || !moc) return
    // Tay chạm chậm hơn tai nghe một chút.
    const m = [...moc, Math.max(moc.at(-1) ?? 0, a.currentTime - 0.15)]
    setMoc(m)
    if (m.length < bai.loi.length) return
    a.pause()
    await luuBaiNha({ ...bai, moc: { ...bai.moc, [loai]: m } })
    props.xong()
  }
  const i = moc?.length ?? 0
  return (
    <>
      {url && <audio ref={may} src={url} preload="auto" onEnded={() => { setMoc(undefined); setBao('Nhạc hết mà chưa chạm đủ câu. Mình làm lại từ đầu nhé.') }} />}
      <p>{moc ? 'Chạm nút đúng lúc câu này bắt đầu:' : 'Nghe nhạc và chạm một lần mỗi khi một câu bắt đầu. Bài có ' + bai.loi.length + ' câu.'}</p>
      {moc && <p className="hat-canh-cau"><b>{bai.loi[i]}</b><span>{bai.loi[i + 1]}</span></p>}
      {bao && <p className="ghi-chu-nmo" role="status">{bao}</p>}
      <div className="hang-nut-nl">
        {moc
          ? <button type="button" className="nut-chinh hat-cham" onPointerDown={cham} onKeyDown={(e) => { if (!e.repeat && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); cham() } }}>Câu {i + 1}/{bai.loi.length} bắt đầu</button>
          : <button type="button" className="nut-chinh" disabled={!url} onClick={batDau}>Phát nhạc và canh lời</button>}
        <button type="button" onClick={moc ? batDau : props.xong}>{moc ? 'Làm lại' : 'Để sau'}</button>
      </div>
    </>
  )
}
