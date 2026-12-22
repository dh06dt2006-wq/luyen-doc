import { useEffect, useRef, useState } from 'react'
import { doc, dungDoc, loiKhen, rung } from '../am-thanh.ts'
import { useCaiDat } from '../logic/cai-dat.ts'
import { khopLoiDoc } from '../logic/nghe-be.ts'
import { coNhanGiong, ngheMotLan } from '../nghe-giong.ts'
import { BieuTuong } from './BieuTuong.tsx'

type TrangThai = 'cho' | 'dang-nghe' | 'dung' | 'sai' | 'im-lang'

/**
 * Khung "Con đọc lại nhé": hiện sau khi app đọc mẫu một chữ/tiếng.
 * Bé chạm 🎤 rồi đọc to; máy nghe đúng thì khen rồi gọi khiDung (sang chữ kế).
 * Sai 2 lần, hoặc máy không nghe được (không hỗ trợ, bị chặn micro), thì hiện nút 👍
 * để ba mẹ xác nhận bé đã đọc đúng.
 */
export function ChoDocLai(props: {
  /** Chữ/tiếng hiện to để bé nhìn khi đọc. */
  chu: string
  /** Các cách đọc được chấp nhận (vd chữ b: bờ, bê, b). */
  dapAn: string[]
  /** Đọc mẫu lại (nút 🔊). */
  docMau: () => void
  khiDung: () => void
}) {
  const { choBeDocLai } = useCaiDat()
  const [tt, setTt] = useState<TrangThai>('cho')
  const [soLanSai, setSoLanSai] = useState(0)
  const [khongNghe, setKhongNghe] = useState(!coNhanGiong())
  const [ngheDuoc, setNgheDuoc] = useState<string>()
  const huy = useRef<() => void>(undefined)
  const conSong = useRef(true)

  useEffect(() => {
    conSong.current = true
    return () => { conSong.current = false; huy.current?.() }
  }, [])

  const dung = () => {
    setTt('dung')
    rung([20, 40, 20])
    doc(loiKhen()).finally(() => { if (conSong.current) props.khiDung() })
  }

  const nghe = () => {
    if (tt === 'dang-nghe' || tt === 'dung') return
    dungDoc() // không để máy nghe nhầm giọng của chính app
    rung()
    setTt('dang-nghe')
    setNgheDuoc(undefined)
    const lan = ngheMotLan({ khop: (ds) => khopLoiDoc(ds, props.dapAn, choBeDocLai !== 2), choToiDa: 6000 })
    huy.current = lan.huy
    lan.xong.then((kq) => {
      if (!conSong.current) return
      huy.current = undefined
      if (kq.loai === 'dung') return dung()
      if (kq.loai === 'khong-ho-tro' || kq.loai === 'bi-chan' || kq.loai === 'loi') {
        setKhongNghe(true)
        setTt('cho')
        doc('Ba mẹ nghe con đọc nhé')
        return
      }
      setSoLanSai((n) => n + 1)
      if (kq.loai === 'sai') {
        setNgheDuoc(kq.nghe[0])
        setTt('sai')
        doc(['Con đọc lại nhé', props.dapAn[0]])
      } else {
        setTt('im-lang')
        doc('Con đọc to hơn nhé')
      }
    })
  }

  const hienNutBaMe = khongNghe || soLanSai >= 2

  return (
    <div className={`cho-doc-lai ${tt}`} aria-live="polite">
      <div className="hang-cho-doc">
        <button type="button" className="nut-tron loa" aria-label="Nghe lại" disabled={tt === 'dang-nghe'}
          onClick={() => { rung(); props.docMau() }}><BieuTuong ten="loa" /></button>
        {!khongNghe && (
          <button type="button" className={`nut-mic ${tt === 'dang-nghe' ? 'dang-nghe' : ''}`}
            aria-label={tt === 'dang-nghe' ? 'Đang nghe con đọc' : 'Chạm rồi đọc to'} onClick={nghe} disabled={tt === 'dung'}>
            {tt === 'dung' ? '⭐' : <BieuTuong ten="mic" />}
          </button>
        )}
        {khongNghe && tt !== 'dung' && <span className="goi-y-doc" aria-hidden>🗣️</span>}
      </div>
      <p className="loi-cho-doc">
        {tt === 'dung' ? 'Đúng rồi!' : tt === 'dang-nghe' ? <>Con đọc: <b>{props.chu}</b></> : tt === 'sai' ? 'Con thử lại nhé' : tt === 'im-lang' ? 'Con đọc to hơn nhé' : khongNghe ? <>Con đọc to: <b>{props.chu}</b></> : <>Chạm <BieuTuong ten="mic" /> rồi đọc to</>}
      </p>
      {ngheDuoc && tt === 'sai' && <p className="ghi-chu-nho">Máy nghe: “{ngheDuoc}”</p>}
      {hienNutBaMe && tt !== 'dung' && tt !== 'dang-nghe' && (
        <button type="button" className="nut-ba-me" onClick={dung}>👍 Ba mẹ: con đọc đúng rồi</button>
      )}
    </div>
  )
}
