import { useState, useSyncExternalStore } from 'react'
import { hienMa } from '../lib/khoa-goi.ts'
import { boMa, capNhatGiong, deSau, nhapMa, phanThieu, useGiongKem, type GoiGiong } from '../logic/giong-kem.ts'
import { soBanThu, theoDoiKho } from '../logic/kho-thu-am.ts'
import { HopThoai } from './HopThoai.tsx'

const mb = (goi: GoiGiong) => Math.round(goi.phan.reduce((s, p) => s + p.byte, 0) / 1e6)

function FormMa(props: { goi: GoiGiong; xong?: () => void }) {
  const [ma, setMa] = useState('')
  const [bao, setBao] = useState<string>()
  const [dang, setDang] = useState(false)
  const gui = async () => {
    setDang(true)
    const loi = await nhapMa(ma)
    setDang(false)
    setBao(loi)
    if (!loi) props.xong?.()
  }
  return (
    <form className="form-ma-giong" onSubmit={(e) => { e.preventDefault(); void gui() }}>
      <label htmlFor="ma-giong">Mã giọng đọc</label>
      <input id="ma-giong" value={ma} placeholder="XXXX-XXXX-XXXX-XXXX" autoCapitalize="characters" autoComplete="off" autoCorrect="off" spellCheck={false}
        onChange={(e) => { setMa(e.target.value); setBao(undefined) }} />
      <p className="ghi-chu-nmo">Chỉ nhập một lần trên máy này. App tải khoảng {mb(props.goi)} MB, nên dùng Wi-Fi.</p>
      {bao && <p className="bao" role="alert">{bao}</p>}
      <button type="submit" className="nut-chinh" disabled={dang || !ma.trim()}>{dang ? 'Đang kiểm tra…' : 'Tải giọng đọc'}</button>
    </form>
  )
}

/** Dòng ở trang chủ: máy mới thì mời ba mẹ nhập mã, đang tải thì báo tới đâu. */
export function DongTaiGiong() {
  const { goi, sanSang, dang, luu, loi } = useGiongKem()
  const so = useSyncExternalStore(theoDoiKho, soBanThu)
  const [mo, setMo] = useState(false)
  if (!sanSang || !goi) return null
  if (luu.ma) {
    const con = phanThieu(goi, luu.co).length
    if (!con || !(dang || loi)) return null
    return <p className="dong-tai-giong" role="status">{dang ? `Đang tải giọng đọc: ${Math.floor(((goi.phan.length - con) / goi.phan.length) * 100)}%. Bé vẫn học được.` : loi}</p>
  }
  if (so || luu.deSau) return null
  return (
    <>
      <p className="dong-tai-giong">
        <button type="button" onClick={() => setMo(true)}>Ba mẹ: tải giọng Kim Ngân cho máy này</button>
        <button type="button" className="de-sau" onClick={deSau}>Để sau</button>
      </p>
      {mo && (
        <HopThoai nhan="Tải giọng Kim Ngân" dong={() => setMo(false)}>
          <h2>Tải giọng Kim Ngân</h2>
          <FormMa goi={goi} xong={() => setMo(false)} />
        </HopThoai>
      )}
    </>
  )
}

/** Mục trong khu người lớn → Giọng đọc: nhập mã, xem và sao chép mã để dùng ở máy khác. */
export function MucGiongKem() {
  const { goi, sanSang, dang, luu, loi } = useGiongKem()
  const [bao, setBao] = useState<string>()
  if (!sanSang) return null
  const chep = async () => {
    try { await navigator.clipboard.writeText(hienMa(luu.ma!)); setBao('Đã sao chép mã.') }
    catch { setBao('Máy không cho sao chép. Ba mẹ chạm giữ vào mã để chép.') }
  }
  const con = goi ? phanThieu(goi, luu.co).length : 0
  return (
    <>
      <h2>Mã giọng Kim Ngân</h2>
      {luu.ma ? (
        <>
          <p role="status">{dang && goi ? `Đang tải ${goi.phan.length - con}/${goi.phan.length} phần…` : loi ?? (con || !goi ? 'Chưa tải xong.' : 'Máy này đã có đủ giọng. Có bản mới thì app tự tải.')}</p>
          <p>Mã để nhập ở máy khác: <strong className="ma-giong">{hienMa(luu.ma)}</strong></p>
          <div className="hang-nut-nl">
            <button type="button" onClick={() => void chep()}>Sao chép mã</button>
            <button type="button" disabled={dang} onClick={() => void capNhatGiong()}>Kiểm tra bản mới</button>
            <button type="button" onClick={boMa}>Bỏ mã trên máy này</button>
          </div>
          {bao && <p className="bao" role="status">{bao}</p>}
          <p className="ghi-chu-nmo">Ở máy mới, mở app rồi vào đúng mục này để nhập mã. Giữ kín mã, ai có mã cũng mở được bộ giọng.</p>
        </>
      ) : goi ? <FormMa goi={goi} /> : (
        <>
          <p>Chưa hỏi được bộ giọng. Kiểm tra mạng rồi thử lại.</p>
          <div className="hang-nut-nl"><button type="button" onClick={() => void capNhatGiong()}>Thử lại</button></div>
        </>
      )}
    </>
  )
}
