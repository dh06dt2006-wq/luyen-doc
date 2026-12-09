import { useEffect, useState } from 'react'
import { taiDuLieu, type DuLieuApp } from './du-lieu.ts'
import { BangChuCai } from './man-hinh/BangChuCai.tsx'
import { BangTieng } from './man-hinh/BangTieng.tsx'
import { CongPhuHuynh } from './man-hinh/CongPhuHuynh.tsx'
import { GhepVan } from './man-hinh/GhepVan.tsx'
import { NgheTim } from './man-hinh/NgheTim.tsx'
import { NguoiLon } from './man-hinh/NguoiLon.tsx'
import { ThanhDieu } from './man-hinh/ThanhDieu.tsx'
import { TrangChu } from './man-hinh/TrangChu.tsx'

export type ManHinh = 'trang-chu' | 'chu-cai' | 'nghe-tim' | 'phan-biet' | 'thanh-dieu' | 'ghep-van' | 'bang-tieng' | 'cong' | 'nguoi-lon'

const CAC_MAN: ManHinh[] = ['trang-chu', 'chu-cai', 'nghe-tim', 'phan-biet', 'thanh-dieu', 'ghep-van', 'bang-tieng', 'cong', 'nguoi-lon']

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

  useEffect(() => {
    taiDuLieu().then(setDl, (e: Error) => setLoi(e.message))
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
