import { khaiBaoFileAm, doc } from './am-thanh.ts'
import { useEffect, useRef, useState, type ReactElement } from 'react'
import { taiDuLieu, type DuLieuApp } from './du-lieu.ts'
import { useCaiDat } from './logic/cai-dat.ts'
import { khoiDongHoSo } from './logic/ho-so.ts'
import { congPhut, themSao } from './logic/tien-do.ts'
import { BangChuCai } from './man-hinh/BangChuCai.tsx'
import { DanhSachBai } from './man-hinh/DanhSachBai.tsx'
import { HocBai } from './man-hinh/HocBai.tsx'
import { BangTieng } from './man-hinh/BangTieng.tsx'
import { CongPhuHuynh } from './man-hinh/CongPhuHuynh.tsx'
import { GhepVan } from './man-hinh/GhepVan.tsx'
import { NgheTim } from './man-hinh/NgheTim.tsx'
import { NguoiLon } from './man-hinh/NguoiLon.tsx'
import { XepLop } from './man-hinh/XepLop.tsx'
import { ThanhDieu } from './man-hinh/ThanhDieu.tsx'
import { TrangChu } from './man-hinh/TrangChu.tsx'

export type ManHinh = 'trang-chu' | 'bai-hoc' | 'chu-cai' | 'nghe-tim' | 'phan-biet' | 'thanh-dieu' | 'ghep-van' | 'bang-tieng' | 'cong' | 'nguoi-lon' | 'xep-lop'

const CAC_MAN: ManHinh[] = ['trang-chu', 'bai-hoc', 'chu-cai', 'nghe-tim', 'phan-biet', 'thanh-dieu', 'ghep-van', 'bang-tieng', 'cong', 'nguoi-lon', 'xep-lop']

function manTuHash(): ManHinh {
  const h = location.hash.replace(/^#\/?/, '') as ManHinh
  // Khu người lớn chỉ vào được qua cổng phụ huynh, không vào thẳng bằng địa chỉ.
  if (h === 'nguoi-lon') return 'cong'
  return CAC_MAN.includes(h) ? h : 'trang-chu'
}

export function App() {
  const [dl, setDl] = useState<DuLieuApp>()
  const [loi, setLoi] = useState<string>()
  const [man, setMan] = useState<ManHinh>(manTuHash)
  const [baiDangHoc, setBaiDangHoc] = useState<number>()
  const cd = useCaiDat()

  // GĐ5.1: nạp hồ sơ bé đang chọn (tiến độ + cài đặt) 1 lần khi mở app.
  useEffect(() => { khoiDongHoSo() }, [])

  // Đếm phút học (chỉ khi app đang mở trên màn hình) cho báo cáo phụ huynh.
  useEffect(() => {
    const id = setInterval(() => { if (document.visibilityState === 'visible') congPhut(1) }, 60_000)
    return () => clearInterval(id)
  }, [])

  // GĐ2.2: chế độ yên tĩnh — tắt hoạt ảnh cho bé nhạy với kích thích.
  useEffect(() => { document.body.classList.toggle('yen-tinh', cd.giamHoatAnh) }, [cd.giamHoatAnh])

  // GĐ3.2: đồng hồ buổi học — chỉ chạy ở màn bài học.
  const [giayDaHoc, setGiayDaHoc] = useState(0)
  const daBao = useRef(false)
  const trongBuoi = cd.phutBuoiHoc > 0 && man === 'bai-hoc' && baiDangHoc !== undefined
  useEffect(() => { setGiayDaHoc(0); daBao.current = false }, [man, baiDangHoc])
  useEffect(() => {
    if (!trongBuoi) return
    const id = setInterval(() => setGiayDaHoc((s) => s + 1), 1000)
    return () => clearInterval(id)
  }, [trongBuoi])
  const conLai = cd.phutBuoiHoc * 60 - giayDaHoc
  useEffect(() => {
    if (!trongBuoi) return
    if (conLai <= 60 && conLai > 0 && !daBao.current) { daBao.current = true; doc(['Sắp hết giờ nhé']) }
    if (conLai <= 0) {
      doc(['Hết giờ rồi! Con về nhà nhé'])
      themSao(1) // kết thúc buổi êm → vẫn có phần thưởng
      setBaiDangHoc(undefined)
      location.hash = ''
      setMan('trang-chu')
    }
  }, [conLai, trongBuoi])

  useEffect(() => {
    taiDuLieu().then((d) => { khaiBaoFileAm(d.fileAm, import.meta.env.BASE_URL); setDl(d) }, (e: Error) => setLoi(e.message))
    const nghe = () => setMan(manTuHash())
    addEventListener('hashchange', nghe)
    return () => removeEventListener('hashchange', nghe)
  }, [])

  const di = (m: ManHinh) => {
    if (m === 'nguoi-lon') { setMan(m); return } // không ghi vào địa chỉ
    location.hash = m === 'trang-chu' ? '' : `/${m}`
    setMan(m)
  }

  if (loi) return <main className="man"><p>{loi}</p></main>
  if (!dl) return <main className="man dang-tai" aria-busy="true">⏳</main>

  const thanhGio = trongBuoi ? (
    <div className={`thanh-gio ${conLai <= 60 ? 'canh-bao' : ''}`} aria-hidden>
      <div style={{ width: `${Math.max(0, Math.min(100, (conLai / (cd.phutBuoiHoc * 60)) * 100))}%` }} />
    </div>
  ) : null

  let manHinh: ReactElement
  switch (man) {
    case 'bai-hoc':
      manHinh = baiDangHoc
        ? <HocBai key={baiDangHoc} dl={dl} di={(m) => { setBaiDangHoc(undefined); di(m) }} bai={baiDangHoc} veDanhSach={() => setBaiDangHoc(undefined)} />
        : <DanhSachBai dl={dl} di={di} moBai={setBaiDangHoc} />
      break
    case 'chu-cai': manHinh = <BangChuCai dl={dl} di={di} />; break
    case 'nghe-tim': manHinh = <NgheTim dl={dl} di={di} phanBiet={false} />; break
    case 'phan-biet': manHinh = <NgheTim dl={dl} di={di} phanBiet />; break
    case 'thanh-dieu': manHinh = <ThanhDieu dl={dl} di={di} />; break
    case 'ghep-van': manHinh = <GhepVan dl={dl} di={di} />; break
    case 'bang-tieng': manHinh = <BangTieng dl={dl} di={di} />; break
    case 'cong': manHinh = <CongPhuHuynh di={di} />; break
    case 'nguoi-lon': manHinh = <NguoiLon dl={dl} di={di} />; break
    case 'xep-lop': manHinh = <XepLop dl={dl} di={di} />; break
    default: manHinh = <TrangChu di={di} />
  }
  return <>{thanhGio}{manHinh}</>
}
