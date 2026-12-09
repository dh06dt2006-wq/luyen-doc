import { khaiBaoFileAm } from './am-thanh.ts'
import { useEffect, useState } from 'react'
import { taiDuLieu, type DuLieuApp } from './du-lieu.ts'
import { BangChuCai } from './man-hinh/BangChuCai.tsx'
import { DanhSachBai } from './man-hinh/DanhSachBai.tsx'
import { HocBai } from './man-hinh/HocBai.tsx'
import { batDauNghi, congPhut, layTienDo, useTienDo } from './logic/tien-do.ts'
import { LatThe } from './man-hinh/LatThe.tsx'
import { Nghi } from './man-hinh/Nghi.tsx'
import { NhoChuoi } from './man-hinh/NhoChuoi.tsx'
import { SaoBang } from './man-hinh/SaoBang.tsx'
import { TroChoi } from './man-hinh/TroChoi.tsx'
import { XepCau } from './man-hinh/XepCau.tsx'
import { BangTieng } from './man-hinh/BangTieng.tsx'
import { CongPhuHuynh } from './man-hinh/CongPhuHuynh.tsx'
import { GhepVan } from './man-hinh/GhepVan.tsx'
import { DocTu, LuyenVan, TachTieng, ThangChu, TimVan } from './man-hinh/LuyenVan.tsx'
import { NgheTim } from './man-hinh/NgheTim.tsx'
import { NguoiLon } from './man-hinh/NguoiLon.tsx'
import { ThanhDieu } from './man-hinh/ThanhDieu.tsx'
import { TrangChu } from './man-hinh/TrangChu.tsx'

export type ManHinh = 'trang-chu' | 'bai-hoc' | 'tro-choi' | 'lat-the' | 'nho-chuoi' | 'xep-cau' | 'sao-bang' | 'chu-cai' | 'nghe-tim' | 'phan-biet' | 'thanh-dieu' | 'ghep-van' | 'bang-tieng' | 'cong' | 'nguoi-lon'
  | 'may-ghep' | 'nghe-ghep' | 'tranh-ghep' | 'tach-tieng' | 'thang-chu' | 'tim-van' | 'doc-tu'

const CAC_MAN: ManHinh[] = ['trang-chu', 'bai-hoc', 'tro-choi', 'lat-the', 'nho-chuoi', 'xep-cau', 'sao-bang', 'chu-cai', 'nghe-tim', 'phan-biet', 'thanh-dieu', 'ghep-van', 'bang-tieng', 'cong', 'nguoi-lon',
  'may-ghep', 'nghe-ghep', 'tranh-ghep', 'tach-tieng', 'thang-chu', 'tim-van', 'doc-tu']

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

  const td = useTienDo()

  // Đếm phút học (chỉ khi app đang mở trên màn hình). Hết số phút của một phiên thì nghỉ.
  useEffect(() => {
    let phutPhien = 0
    const id = setInterval(() => {
      if (document.visibilityState !== 'visible' || layTienDo().nghiDen > Date.now()) return
      congPhut(1)
      phutPhien++
      const gioiHan = layTienDo().phutMoiPhien
      if (gioiHan > 0 && phutPhien >= gioiHan) { phutPhien = 0; batDauNghi() }
    }, 60_000)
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

  if (td.nghiDen > Date.now() && man !== 'cong' && man !== 'nguoi-lon') return <Nghi di={di} nghiDen={td.nghiDen} />

  switch (man) {
    case 'tro-choi': return <TroChoi di={di} />
    case 'lat-the': return <LatThe dl={dl} di={di} />
    case 'nho-chuoi': return <NhoChuoi dl={dl} di={di} />
    case 'xep-cau': return <XepCau dl={dl} di={di} />
    case 'sao-bang': return <SaoBang dl={dl} di={di} />
    case 'bai-hoc':
      return baiDangHoc
        ? <HocBai key={baiDangHoc} dl={dl} di={(m) => { setBaiDangHoc(undefined); di(m) }} bai={baiDangHoc} veDanhSach={() => setBaiDangHoc(undefined)} />
        : <DanhSachBai dl={dl} di={di} moBai={setBaiDangHoc} />
    case 'chu-cai': return <BangChuCai dl={dl} di={di} />
    case 'nghe-tim': return <NgheTim dl={dl} di={di} phanBiet={false} />
    case 'phan-biet': return <NgheTim dl={dl} di={di} phanBiet />
    case 'thanh-dieu': return <ThanhDieu dl={dl} di={di} />
    case 'ghep-van': return <LuyenVan di={di} />
    case 'may-ghep': return <GhepVan dl={dl} di={di} cheDo="tu-do" />
    case 'nghe-ghep': return <GhepVan dl={dl} di={di} cheDo="nghe" />
    case 'tranh-ghep': return <GhepVan dl={dl} di={di} cheDo="tranh" />
    case 'tach-tieng': return <TachTieng dl={dl} di={di} />
    case 'thang-chu': return <ThangChu dl={dl} di={di} />
    case 'tim-van': return <TimVan dl={dl} di={di} />
    case 'doc-tu': return <DocTu dl={dl} di={di} />
    case 'bang-tieng': return <BangTieng dl={dl} di={di} />
    case 'cong': return <CongPhuHuynh di={di} />
    case 'nguoi-lon': return <NguoiLon dl={dl} di={di} />
    default: return <TrangChu di={di} />
  }
}
