import { useEffect, useMemo, useRef, useState } from 'react'
import '../phat-am.css'
import { dungDoc, theoDoiNoi } from '../am-thanh.ts'
import type { DuLieuApp } from '../du-lieu.ts'
import { cungLoai, GIAY_QUAY, khoaCuaAm, khoaCuaTieng, luuDoan, NANG_TOI_DA, TOI_DA_DOAN, useCacDoan, useDoan, xoaDoan } from '../logic/nguoi-than.ts'
import { nhomAm, tiengCoAm } from '../logic/phat-am.ts'
import { BieuTuong } from './BieuTuong.tsx'

/** Video người thân làm mẫu: chạm để xem, app đọc tiếng khác thì video dừng. */
export function VideoNguoiThan(props: { url: string; nhan?: string }) {
  const v = useRef<HTMLVideoElement>(null)
  const [dang, setDang] = useState(false)
  useEffect(() => theoDoiNoi((n) => { if (n) v.current?.pause() }), [])
  const cham = () => {
    const x = v.current
    if (!x) return
    dungDoc()
    x.currentTime = 0
    x.play().catch(() => setDang(false))
  }
  // iPhone chỉ vẽ khung hình đầu khi có #t trong địa chỉ.
  return (
    <button type="button" className="pa-mat pa-nguoi-than" aria-label={props.nhan ?? 'Xem người thân nói mẫu'} onClick={cham}>
      <video ref={v} src={`${props.url}#t=0.1`} playsInline preload="auto" onPlay={() => setDang(true)} onPause={() => setDang(false)} onEnded={() => setDang(false)} />
      {!dang && <span className="pa-phat"><BieuTuong ten="tiep" /></span>}
    </button>
  )
}

/** Khu người lớn: chọn một âm hoặc tiếng, quay vài giây, xem lại rồi giữ. */
export function QuayNguoiThan(props: { dl: DuLieuApp }) {
  const nhom = useMemo(nhomAm, [])
  const [chu, setChu] = useState(nhom[0].am[0].chu)
  const [khoa, setKhoa] = useState<string>()
  const co = useCacDoan()
  const am = nhom.flatMap((n) => n.am).find((a) => a.chu === chu)!
  const muc = useMemo(() => [
    { khoa: khoaCuaAm(am.chu), ten: `Âm ${am.doc}`, noi: am.doc },
    ...tiengCoAm(props.dl, am).map(({ t }) => ({ khoa: khoaCuaTieng(t.tieng), ten: t.tieng, noi: t.tieng })),
  ], [props.dl, am])
  const dang = muc.find((m) => m.khoa === khoa)

  return (
    <>
      <p>Bé bắt chước người quen dễ hơn. Quay ba, mẹ, ông bà nói một âm hay một tiếng, bé sẽ xem đoạn đó trong Tập phát âm thay cho khuôn mặt vẽ. Âm nào chưa quay vẫn dùng khuôn mặt.</p>
      <p className="ghi-chu-nmo">Video chỉ nằm trên máy này, không gửi đi đâu. Đang có {cungLoai(co, 'am:').length}/{TOI_DA_DOAN} đoạn.</p>
      <div className="nhom-cai-dat">
        <div className="hang-cai-dat">
          <label htmlFor="nt-am">Âm</label>
          <select id="nt-am" value={chu} onChange={(e) => { setChu(e.target.value); setKhoa(undefined) }}>
            {nhom.map((n) => (
              <optgroup key={n.id} label={n.ten}>
                {n.am.map((a) => <option key={a.chu} value={a.chu}>{[a.chu, ...(a.cung ?? [])].join(' ')}{co.has(khoaCuaAm(a.chu)) ? ' ✓' : ''}</option>)}
              </optgroup>
            ))}
          </select>
        </div>
        {muc.map((m) => (
          <button key={m.khoa} type="button" className="hang-muc" aria-pressed={khoa === m.khoa} onClick={() => setKhoa(m.khoa)}>
            <span className="ten-muc">{m.ten}</span>
            {co.has(m.khoa) && <span className="dau-chon" role="img" aria-label="đã quay"><BieuTuong ten="xong" /></span>}
          </button>
        ))}
      </div>
      {dang && <MayQuay key={dang.khoa} khoa={dang.khoa} tieuDe={`Nói: “${dang.noi}”`} dan="Đưa mặt gần máy, đủ sáng, nói chậm và rõ một lần." noiXem="Tập phát âm" giay={GIAY_QUAY} toiDa={TOI_DA_DOAN} daCo={co.has(dang.khoa)} />}
    </>
  )
}

type TrangThai = { loai: 'cho' } | { loai: 'mo' } | { loai: 'quay'; con: number } | { loai: 'xem'; video: Blob; url: string }

/** Quay một đoạn, xem lại rồi giữ. `sau`: quay bằng camera sau, và cho chọn video có sẵn trong máy. */
export function MayQuay(props: { khoa: string; tieuDe: string; dan: string; noiXem: string; giay: number; toiDa: number; daCo: boolean; sau?: boolean }) {
  const [tt, setTt] = useState<TrangThai>({ loai: 'cho' })
  const [bao, setBao] = useState<string>()
  const cu = useDoan(props.daCo ? props.khoa : undefined)
  const khung = useRef<HTMLVideoElement>(null)
  const goc = useRef<HTMLDivElement>(null)
  const luong = useRef<MediaStream>(undefined)
  const may = useRef<MediaRecorder>(undefined)
  const nhip = useRef(0)
  const con = useRef(true)
  const tat = () => { clearInterval(nhip.current); luong.current?.getTracks().forEach((t) => t.stop()); luong.current = undefined }
  useEffect(() => { con.current = true; goc.current?.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); return () => { con.current = false; tat() } }, [])
  // Gắn camera sau khi khung hình đã hiện, không thì ba mẹ chỉ thấy ô đen.
  const coKhung = tt.loai === 'mo' || tt.loai === 'quay'
  useEffect(() => {
    if (!coKhung || !khung.current || !luong.current) return
    khung.current.srcObject = luong.current
    khung.current.play().catch(() => {})
  }, [coKhung])
  const url = tt.loai === 'xem' ? tt.url : undefined
  useEffect(() => () => { if (url) URL.revokeObjectURL(url) }, [url])

  const mo = async () => {
    dungDoc()
    setBao(undefined)
    try {
      const s = await navigator.mediaDevices.getUserMedia({ video: { facingMode: props.sau ? 'environment' : 'user', width: { ideal: 480 }, height: { ideal: 480 } }, audio: true })
      if (!con.current) { s.getTracks().forEach((t) => t.stop()); return }
      luong.current = s
      setTt({ loai: 'mo' })
    } catch {
      setBao('Máy chưa cho dùng camera và micro. Cho phép trong cài đặt rồi thử lại.')
    }
  }
  const quay = () => {
    const s = luong.current
    if (!s) return
    const phan: Blob[] = []
    const r = new MediaRecorder(s, { videoBitsPerSecond: 900_000 })
    may.current = r
    r.ondataavailable = (e) => { if (e.data.size) phan.push(e.data) }
    r.onstop = () => {
      tat()
      if (!con.current) return
      const video = new Blob(phan, { type: r.mimeType })
      setTt({ loai: 'xem', video, url: URL.createObjectURL(video) })
    }
    r.start()
    let giay = props.giay
    setTt({ loai: 'quay', con: giay })
    nhip.current = window.setInterval(() => {
      giay--
      if (giay > 0) setTt({ loai: 'quay', con: giay })
      else dung()
    }, 1000)
  }
  const dung = () => { clearInterval(nhip.current); if (may.current?.state === 'recording') may.current.stop() }
  const giu = async (video: Blob) => {
    try {
      if (await luuDoan(props.khoa, video)) { setTt({ loai: 'cho' }); setBao('Đã lưu. Bé xem được trong ' + props.noiXem + '.') }
      else setBao(`Đã đủ ${props.toiDa} đoạn. Xoá bớt đoạn cũ rồi lưu lại nhé.`)
    } catch { setBao('Máy hết chỗ lưu. Xoá bớt đoạn cũ rồi thử lại.') }
  }

  const chonFile = (f: File | undefined) => {
    if (!f) return
    if (!f.type.startsWith('video/')) { setBao('Tệp này không phải video.'); return }
    if (f.size > NANG_TOI_DA) { setBao('Video nặng quá. Cắt ngắn còn khoảng 10 giây rồi chọn lại nhé.'); return }
    dungDoc()
    setBao(undefined)
    setTt({ loai: 'xem', video: f, url: URL.createObjectURL(f) })
  }

  return (
    <div ref={goc} className="nt-may">
      <h2>{props.tieuDe}</h2>
      <div className="nt-khung">
        {(tt.loai === 'mo' || tt.loai === 'quay') && <video ref={khung} className={`nt-guong${props.sau ? ' nt-thuong' : ''}`} muted playsInline />}
        {tt.loai === 'xem' && <VideoNguoiThan url={tt.url} />}
        {tt.loai === 'cho' && (cu ? <VideoNguoiThan url={cu} /> : <p className="ghi-chu-nmo">{props.dan}</p>)}
        {tt.loai === 'quay' && <span className="nt-dem" role="status">● {tt.con}</span>}
      </div>
      {bao && <p className="ghi-chu-nmo" role="status">{bao}</p>}
      <div className="hang-nut-nl">
        {tt.loai === 'cho' && <button type="button" onClick={mo}>{props.daCo ? 'Quay lại đoạn khác' : 'Mở camera'}</button>}
        {tt.loai === 'cho' && props.sau && (
          <label className="nut-file">Chọn video có sẵn
            <input type="file" accept="video/*" hidden onChange={(e) => { chonFile(e.target.files?.[0]); e.target.value = '' }} />
          </label>
        )}
        {tt.loai === 'cho' && props.daCo && <button type="button" className="nut-xoa" onClick={() => { if (confirm('Xoá đoạn video này?')) { setBao(undefined); xoaDoan(props.khoa) } }}>Xoá</button>}
        {tt.loai === 'mo' && <button type="button" className="nut-chinh" onClick={quay}>Bắt đầu quay</button>}
        {tt.loai === 'quay' && <button type="button" className="nut-chinh" onClick={dung}>Xong</button>}
        {tt.loai === 'xem' && <button type="button" className="nut-chinh" onClick={() => giu(tt.video)}>Giữ đoạn này</button>}
        {tt.loai === 'xem' && <button type="button" onClick={mo}>Quay lại</button>}
      </div>
    </div>
  )
}
