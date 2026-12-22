import { useState } from 'react'
import { layHoSoHienTai } from '../logic/ho-so.ts'
import { docNhacGio, luuNhacGio, NHAC_MAC_DINH, TEN_THU, taoFileLich, THU_ICS, type NhacGio, type ThuIcs } from '../logic/nhac-gio.ts'

/** Gửi file lịch: ưu tiên bảng chia sẻ (iPhone/iPad mở thẳng app Lịch), không có thì tải về. */
async function guiFileLich(noiDung: string, ten: string): Promise<void> {
  const file = new File([noiDung], ten, { type: 'text/calendar' })
  if (navigator.canShare?.({ files: [file] })) {
    try { await navigator.share({ files: [file] }); return } catch (e) {
      if ((e as Error).name === 'AbortError') return
    }
  }
  const url = URL.createObjectURL(file)
  const a = document.createElement('a')
  a.href = url
  a.download = ten
  a.click()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}

/** Khu người lớn: chọn giờ, thứ, rồi thêm lời nhắc vào app Lịch của máy. */
export function NhacGioHoc() {
  const [nhac, setNhac] = useState<NhacGio>(() => docNhacGio() ?? NHAC_MAC_DINH)
  const [daLuu, setDaLuu] = useState(() => !!docNhacGio())
  const doi = (moi: Partial<NhacGio>) => { setNhac({ ...nhac, ...moi }); setDaLuu(false) }
  const batTatThu = (t: ThuIcs) => {
    const thu = nhac.thu.includes(t) ? nhac.thu.filter((x) => x !== t) : THU_ICS.filter((x) => x === t || nhac.thu.includes(x))
    if (thu.length) doi({ thu })
  }
  const them = async () => {
    luuNhacGio(nhac)
    setDaLuu(true)
    const urlApp = location.origin + location.pathname
    await guiFileLich(taoFileLich(nhac, layHoSoHienTai().ten, urlApp), 'gio-tap-doc.ics')
  }

  return (
    <div className="nhac-gio nhom-cai-dat">
      <div className="hang-cai-dat">
        <label htmlFor="nhac-gio">Giờ học</label>
        <input id="nhac-gio" type="time" value={nhac.gio} onChange={(e) => e.target.value && doi({ gio: e.target.value })} />
      </div>
      <div className="chon-thu" role="group" aria-label="Các ngày nhắc">
        {THU_ICS.map((t) => (
          <button key={t} type="button" aria-pressed={nhac.thu.includes(t)} className={nhac.thu.includes(t) ? 'bat' : ''} onClick={() => batTatThu(t)}>{TEN_THU[t]}</button>
        ))}
      </div>
      <div className="hang-cai-dat">
        <label htmlFor="nhac-truoc">Báo</label>
        <select id="nhac-truoc" value={nhac.baoTruoc} onChange={(e) => doi({ baoTruoc: Number(e.target.value) as NhacGio['baoTruoc'] })}>
          {[0, 5, 10, 15].map((n) => <option key={n} value={n}>{n ? `trước ${n} phút` : 'đúng giờ'}</option>)}
        </select>
      </div>
      <div className="hang-nut-nl">
        <button type="button" onClick={them}>📅 Thêm vào Lịch của máy</button>
        {daLuu && <button type="button" onClick={() => { luuNhacGio(undefined); setDaLuu(false) }}>Tắt lời nhắc trong app</button>}
      </div>
      <p className="ghi-chu-nmo">
        Trên iPhone/iPad: bấm nút, chọn Lịch (hoặc mở file vừa tải) rồi bấm Thêm. Máy sẽ tự nhắc đúng giờ kể cả khi app đang tắt.
        Muốn đổi giờ: xoá sự kiện cũ trong Lịch rồi thêm lại. Trong app, tới giờ mà bé chưa học thì trang chủ cũng hiện lời nhắc.
      </p>
    </div>
  )
}
