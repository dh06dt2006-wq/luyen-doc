import { khaiBaoFileAm } from './am-thanh.ts'
import { useEffect, useState } from 'react'
import { taiDuLieu, type DuLieuApp } from './du-lieu.ts'
import { BangChuCai } from './man-hinh/BangChuCai.tsx'
import { DanhSachBai } from './man-hinh/DanhSachBai.tsx'
import { HocBai } from './man-hinh/HocBai.tsx'
import { congPhut } from './logic/tien-do.ts'
import { BangTieng } from './man-hinh/BangTieng.tsx'
import { CongPhuHuynh } from './man-hinh/CongPhuHuynh.tsx'
import { GhepVan } from './man-hinh/GhepVan.tsx'
import { NgheTim } from './man-hinh/NgheTim.tsx'
import { NguoiLon } from './man-hinh/NguoiLon.tsx'
import { ThanhDieu } from './man-hinh/ThanhDieu.tsx'
import { TrangChu } from './man-hinh/TrangChu.tsx'

export type ManHinh = 'trang-chu' | 'bai-hoc' | 'chu-cai' | 'nghe-tim' | 'phan-biet' | 'thanh-dieu' | 'ghep-van' | 'bang-tieng' | 'cong' | 'nguoi-lon'

const CAC_MAN: ManHinh[] = ['trang-chu', 'bai-hoc', 'chu-cai', 'nghe-tim', 'phan-biet', 'thanh-dieu', 'ghep-van', 'bang-tieng', 'cong', 'nguoi-lon']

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

  // Đếm phút học (chỉ khi app đang mở trên màn hình) cho báo cáo phụ huynh.
  useEffect(() => {
    const id = setInterval(() => { if (document.visibilityState === 'visible') congPhut(1) }, 60_000)
    return () => clearInterval(id)
  }, [])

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

  switch (man) {
    case 'bai-hoc':
      return baiDangHoc
        ? <HocBai key={baiDangHoc} dl={dl} di={(m) => { setBaiDangHoc(undefined); di(m) }} bai={baiDangHoc} veDanhSach={() => setBaiDangHoc(undefined)} />
        : <DanhSachBai dl={dl} di={di} moBai={setBaiDangHoc} />
    case 'chu-cai': return <BangChuCai dl={dl} di={di} />
    case 'nghe-tim': return <NgheTim dl={dl} di={di} phanBiet={false} />
    case 'phan-biet': return <NgheTim dl={dl} di={di} phanBiet />
    case 'thanh-dieu': return <ThanhDieu dl={dl} di={di} />
    case 'ghep-van': return <GhepVan dl={dl} di={di} />
    case 'bang-tieng': return <BangTieng dl={dl} di={di} />
    case 'cong': return <CongPhuHuynh di={di} />
    case 'nguoi-lon': return <NguoiLon dl={dl} di={di} />
    default: return <TrangChu di={di} />
  }
}
