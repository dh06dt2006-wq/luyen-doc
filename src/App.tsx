import { khaiBaoFileAm, doc, moKhoaAmThanh } from './am-thanh.ts'
import { napGiong } from './logic/giong-phu-huynh.ts'
import { theoDoiGiongKem } from './logic/giong-kem.ts'
import { napThuAm } from './logic/kho-thu-am.ts'
import { datLop } from './logic/lop-de.ts'
import { henDongBo } from './logic/dong-bo.ts'
import { theoDoiBanMoi, thuLenBanMoi } from './logic/cap-nhat.ts'
import { donNhap, duLieuChoBe } from './logic/noi-dung-nhap.ts'
import { useEffect, useRef, useState, type ReactElement } from 'react'
import { taiDuLieu, type DuLieuApp } from './du-lieu.ts'
import { useCaiDat } from './logic/cai-dat.ts'
import { khoiDongHoSo } from './logic/ho-so.ts'
import { batDauNghi, congPhut, layTienDo, nghiToi, themSao, useTienDo } from './logic/tien-do.ts'
import { canKhoa } from './logic/gio-hoc.ts'
import { BangChuCai } from './man-hinh/BangChuCai.tsx'
import { HocBai } from './man-hinh/HocBai.tsx'
import { LatThe } from './man-hinh/LatThe.tsx'
import { Nghi } from './man-hinh/Nghi.tsx'
import { NhoChuoi } from './man-hinh/NhoChuoi.tsx'
import { SaoBang } from './man-hinh/SaoBang.tsx'
import { TroChoi } from './man-hinh/TroChoi.tsx'
import { ToMau } from './man-hinh/ToMau.tsx'
import { HinhHoc } from './man-hinh/HinhHoc.tsx'
import { NoiDiem } from './man-hinh/NoiDiem.tsx'
import { BongBong } from './man-hinh/BongBong.tsx'
import { NhinHinh } from './man-hinh/NhinHinh.tsx'
import { XepCau } from './man-hinh/XepCau.tsx'
import { BangTieng } from './man-hinh/BangTieng.tsx'
import { CongPhuHuynh } from './man-hinh/CongPhuHuynh.tsx'
import { MayGhepMan } from './man-hinh/MayGhepMan.tsx'
import { LuyenVan } from './man-hinh/LuyenVan.tsx'
import { TroTheoMan } from './man-hinh/TroTheoMan.tsx'
import { OnTap } from './man-hinh/OnTap.tsx'
import { NguoiLon } from './man-hinh/NguoiLon.tsx'
import { QuanTri } from './man-hinh/QuanTri.tsx'
import { XepLop } from './man-hinh/XepLop.tsx'
import { SoDem } from './man-hinh/SoDem.tsx'
import { ThanhDieu } from './man-hinh/ThanhDieu.tsx'
import { TrangChu } from './man-hinh/TrangChu.tsx'
import { TapViet } from './man-hinh/TapViet.tsx'
import { HanhTrinh } from './man-hinh/HanhTrinh.tsx'
import { ChuyenCan } from './man-hinh/ChuyenCan.tsx'
import { DocTruyen } from './man-hinh/DocTruyen.tsx'
import { DocRoiLam } from './man-hinh/DocRoiLam.tsx'
import { SachCuaCon } from './man-hinh/SachCuaCon.tsx'
import { KyNangSong } from './man-hinh/KyNangSong.tsx'
import { HocHat } from './man-hinh/HocHat.tsx'
import { PhatAm } from './man-hinh/PhatAm.tsx'
import { dangLamThat } from './logic/lam-that.ts'
import { layCaiDat } from './logic/cai-dat.ts'
import { ngayKhoa, nhanCuaNgay, vuaDat } from './logic/chuyen-can.ts'
import { BieuTuong } from './man-hinh/BieuTuong.tsx'
import { HopThoai } from './man-hinh/HopThoai.tsx'
import { NutKhoa, vaoToanManHinh } from './man-hinh/NutKhoa.tsx'
import { baiDaMo } from './logic/lo-trinh.ts'
import { choPhep, datKhoa, khoaDuoc, layKhoa, nhomCua, useKhoa } from './logic/khoa-man.ts'

export type ManHinh = 'trang-chu' | 'bai-hoc' | 'tro-choi' | 'lat-the' | 'nho-chuoi' | 'xep-cau' | 'sao-bang' | 'chu-cai' | 'nghe-tim' | 'phan-biet' | 'thanh-dieu' | 'ghep-van' | 'bang-tieng' | 'cong' | 'nguoi-lon' | 'quan-tri' | 'xep-lop'
  | 'may-ghep' | 'nghe-ghep' | 'tranh-ghep' | 'tach-tieng' | 'thang-chu' | 'tim-van' | 'doc-tu' | 'so-dem' | 'tap-viet' | 'on-tap' | 'chuyen-can' | 'hanh-trinh' | 'to-mau' | 'hinh-hoc' | 'noi-diem' | 'tro-am' | 'bang-chu' | 'doc-truyen' | 'bong-bong' | 'nhin-hinh' | 'ky-nang' | 'phat-am' | 'sach-nho' | 'doc-roi-lam' | 'hoc-hat'

const CAC_MAN: ManHinh[] = ['trang-chu', 'bai-hoc', 'tro-choi', 'lat-the', 'nho-chuoi', 'xep-cau', 'sao-bang', 'chu-cai', 'nghe-tim', 'phan-biet', 'thanh-dieu', 'ghep-van', 'bang-tieng', 'cong', 'nguoi-lon', 'xep-lop',
  'may-ghep', 'nghe-ghep', 'tranh-ghep', 'tach-tieng', 'thang-chu', 'tim-van', 'doc-tu', 'so-dem', 'tap-viet', 'on-tap', 'chuyen-can', 'hanh-trinh', 'to-mau', 'hinh-hoc', 'noi-diem', 'tro-am', 'bang-chu', 'doc-truyen', 'bong-bong', 'nhin-hinh', 'ky-nang', 'phat-am', 'sach-nho', 'doc-roi-lam', 'hoc-hat']

function manTuHash(): ManHinh {
  const h = location.hash.replace(/^#\/?/, '') as ManHinh
  // Khu người lớn chỉ vào được qua cổng phụ huynh, không vào thẳng bằng địa chỉ.
  if (h === 'nguoi-lon' || h === 'quan-tri') return 'cong'
  return CAC_MAN.includes(h) ? h : 'trang-chu'
}

/** Các màn của người lớn: không khoá, không ghi vào địa chỉ, chỉ vào qua cổng phụ huynh. */
const laManNguoiLon = (m: ManHinh) => m === 'cong' || m === 'nguoi-lon' || m === 'quan-tri'

const hashCua = (m: ManHinh) => (m === 'trang-chu' ? location.pathname + location.search : `#/${m}`)

/** Màn mở lúc đầu: nếu đang khoá mà địa chỉ trỏ ra ngoài thì về chức năng đang khoá. */
function manBanDau(): ManHinh {
  const m = manTuHash()
  const k = layKhoa()
  if (k && !choPhep(k, m)) { history.replaceState(history.state, '', hashCua(k)); return k }
  return m
}

export function App() {
  const [dl, setDl] = useState<DuLieuApp>()
  /** Bản trên web, chưa đè chỗ ba mẹ sửa. */
  const [dlGoc, setDlGoc] = useState<DuLieuApp>()
  const dungDuLieu = (goc: DuLieuApp) => {
    const be = duLieuChoBe(goc)
    datLop(be.baMe ?? {})
    setDlGoc(goc)
    setDl(be)
    henDongBo(goc)
  }
  const [loi, setLoi] = useState<string>()
  const [man, setMan] = useState<ManHinh>(manBanDau)
  const [baiDangHoc, setBaiDangHoc] = useState<number>()
  const cd = useCaiDat()
  const khoa = useKhoa()
  const manRef = useRef(man)
  manRef.current = man

  // GĐ5.1: nạp hồ sơ bé đang chọn (tiến độ + cài đặt) 1 lần khi mở app.
  useEffect(() => { khoiDongHoSo() }, [])

  // Mở khoá loa ở lần chạm đầu (iPhone/iPad) và nạp sẵn giọng phụ huynh để đọc không phải chờ.
  useEffect(() => { moKhoaAmThanh(); napGiong().catch(() => {}); napThuAm().catch(() => {}) }, [])

  // Máy đã nhập mã giọng đọc: tự tải bộ giọng còn thiếu ở nền.
  useEffect(theoDoiGiongKem, [])

  // Có bản web mới: chỉ nạp lại khi đang ở trang chủ, không cắt ngang việc bé hay ba mẹ đang làm.
  useEffect(() => theoDoiBanMoi(() => manRef.current === 'trang-chu'), [])
  useEffect(() => { if (man === 'trang-chu') thuLenBanMoi() }, [man])

  // Tự đồng bộ (nếu ba mẹ bật): thử lại khi có mạng hoặc khi quay lại app.
  useEffect(() => {
    if (!dlGoc) return
    const thu = () => { if (document.visibilityState === 'visible') henDongBo(dlGoc) }
    addEventListener('online', thu)
    document.addEventListener('visibilitychange', thu)
    return () => { removeEventListener('online', thu); document.removeEventListener('visibilitychange', thu) }
  }, [dlGoc])

  const td = useTienDo()

  // Lịch chuyên cần: hôm nay vừa học đủ mục tiêu → nhãn dán + 1 sao (một lần mỗi ngày).
  const [nhanMoi, setNhanMoi] = useState<string>()

  // Đếm phút học (chỉ khi app đang mở trên màn hình). Hết số phút của một phiên thì nghỉ.
  // Ba mẹ chỉnh được: phút mỗi phiên, phút nghỉ, phút tối đa mỗi ngày, giờ học lại, khung giờ học.
  useEffect(() => {
    let phutPhien = 0
    // Ngoài khung giờ học / đã đủ giờ cả ngày → khoá tới lúc được học lại.
    const kiemTraKhoa = (): boolean => {
      if (dangLamThat()) return false // đang rửa tay, cất đồ chơi…: không khoá giữa chừng
      const t = layTienDo()
      const khoa = canKhoa(t, t.phutTheoNgay[ngayKhoa()] ?? 0)
      if (khoa) { phutPhien = 0; nghiToi(khoa.den, khoa.lyDo) }
      return !!khoa
    }
    kiemTraKhoa()
    const khiHien = () => { if (document.visibilityState === 'visible') kiemTraKhoa() }
    document.addEventListener('visibilitychange', khiHien)
    const id = setInterval(() => {
      if (document.visibilityState !== 'visible' || layTienDo().nghiDen > Date.now()) return
      if (dangLamThat() || kiemTraKhoa()) return
      const k = ngayKhoa()
      const truoc = layTienDo().phutTheoNgay[k] ?? 0
      congPhut(1)
      if (vuaDat(truoc, truoc + 1, layCaiDat().mucTieuPhut)) {
        themSao(1)
        setNhanMoi(nhanCuaNgay(k))
        doc(['Hôm nay con học đủ rồi', 'Con được một nhãn dán'])
      }
      phutPhien++
      // Học đủ giới hạn cả ngày → nghỉ tới sáng mai (ba mẹ mở lại được ở khu người lớn).
      if (kiemTraKhoa()) return
      const gioiHan = layTienDo().phutMoiPhien
      if (gioiHan > 0 && phutPhien >= gioiHan) { phutPhien = 0; batDauNghi() }
    }, 60_000)
    return () => { clearInterval(id); document.removeEventListener('visibilitychange', khiHien) }
  }, [])

  // GĐ2.2: chế độ yên tĩnh — tắt hoạt ảnh cho bé nhạy với kích thích.
  useEffect(() => { document.body.classList.toggle('yen-tinh', cd.giamHoatAnh) }, [cd.giamHoatAnh])

  // GĐ3.2: đồng hồ buổi học — chỉ chạy ở màn bài học.
  const [giayDaHoc, setGiayDaHoc] = useState(0)
  const daBao = useRef(false)
  const [daHetGio, setDaHetGio] = useState(false)
  const trongBuoi = cd.phutBuoiHoc > 0 && man === 'bai-hoc' && baiDangHoc !== undefined && !daHetGio
  useEffect(() => { setGiayDaHoc(0); daBao.current = false; setDaHetGio(false) }, [man, baiDangHoc])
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
      themSao(1) // kết thúc buổi êm → vẫn có phần thưởng
      // Đang khoá màn hình: không tự đưa bé về nhà, chỉ báo hết giờ và dừng đồng hồ.
      if (layKhoa()) { doc(['Hết giờ rồi! Con gọi ba mẹ nhé']); setDaHetGio(true); return }
      doc(['Hết giờ rồi! Con về nhà nhé'])
      setBaiDangHoc(undefined)
      location.hash = ''
      setMan('trang-chu')
    }
  }, [conLai, trongBuoi])

  useEffect(() => {
    taiDuLieu().then(async (d) => {
      khaiBaoFileAm(d.fileAm, import.meta.env.BASE_URL)
      // Khu Quản trị: ghép chỗ ba mẹ sửa với bản web mới, dọn những gì đã lên web.
      await donNhap(d).catch(() => [])
      dungDuLieu(d)
    }, (e: Error) => setLoi(e.message))
    const nghe = () => setMan(manTuHash())
    // Nút Back (điện thoại, trình duyệt) khi đang khoá: không cho ra khỏi chức năng đang khoá.
    const quayLai = () => {
      const k = layKhoa()
      if (!k) return
      const m = manTuHash()
      if (choPhep(k, m) && !laManNguoiLon(m)) {
        // Vẫn trong chức năng: bù lại một mục lịch sử để lần Back sau không đóng app.
        history.pushState(history.state, '', location.href)
        return
      }
      const ve = nhomCua(manRef.current) === nhomCua(k) ? manRef.current : k
      history.pushState(history.state, '', hashCua(ve))
      setMan(ve)
    }
    addEventListener('popstate', quayLai)
    addEventListener('hashchange', nghe)
    return () => { removeEventListener('popstate', quayLai); removeEventListener('hashchange', nghe) }
  }, [])

  // Khi khoá: ẩn nút về nhà ở màn của chức năng đang khoá; chạm bất kỳ thì vào lại toàn màn hình nếu bé lỡ thoát.
  const trongKhoa = !!khoa && !laManNguoiLon(man) && choPhep(khoa, man)
  useEffect(() => { document.body.classList.toggle('dang-khoa', trongKhoa) }, [trongKhoa])
  useEffect(() => {
    if (!trongKhoa) return
    const cham = () => vaoToanManHinh()
    addEventListener('pointerdown', cham)
    return () => removeEventListener('pointerdown', cham)
  }, [trongKhoa])

  const di = (m: ManHinh) => {
    const k = layKhoa()
    if (k && !choPhep(k, m)) {
      // Đang trong chức năng khoá: bỏ qua. Đang ở cổng phụ huynh (từ màn nghỉ) mà bấm về: về lại chức năng.
      if (nhomCua(manRef.current) === nhomCua(k)) return
      m = k
    }
    if (m === 'nguoi-lon' && k) datKhoa(undefined) // ba mẹ đã qua cổng → mở khoá luôn
    if (m === 'nguoi-lon' || m === 'quan-tri') { setMan(m); return } // không ghi vào địa chỉ
    location.hash = m === 'trang-chu' ? '' : `/${m}`
    setMan(m)
  }

  if (loi) return <main className="man"><p>{loi}</p></main>
  if (!dl || !dlGoc) return <main className="man dang-tai" aria-busy="true">⏳</main>

  if (td.nghiDen > Date.now() && !laManNguoiLon(man)) return <Nghi di={di} dl={dl} nghiDen={td.nghiDen} />

  const thanhGio = trongBuoi ? (
    <div className={`thanh-gio ${conLai <= 60 ? 'canh-bao' : ''}`} aria-hidden>
      <div style={{ width: `${Math.max(0, Math.min(100, (conLai / (cd.phutBuoiHoc * 60)) * 100))}%` }} />
    </div>
  ) : null

  // Bản đồ Hành trình là lối duy nhất vào bài; học xong bài thì về lại bản đồ.
  const hanhTrinh = <HanhTrinh dl={dl} di={di} moBai={(b) => { di('bai-hoc'); setBaiDangHoc(b) }} />

  let manHinh: ReactElement
  switch (man) {
    case 'bai-hoc':
      // Chưa chọn bài (tải lại trang, địa chỉ cũ) hoặc bài chưa mở theo lộ trình thì hiện bản đồ.
      manHinh = baiDangHoc && baiDaMo(baiDangHoc, td.baiDaXong, cd.hocTheoLoTrinh)
        ? <HocBai key={baiDangHoc} dl={dl} di={(m) => { setBaiDangHoc(undefined); di(m) }} bai={baiDangHoc} veBanDo={() => { setBaiDangHoc(undefined); di('hanh-trinh') }} />
        : hanhTrinh
      break
    case 'tro-choi': manHinh = <TroChoi di={di} />; break
    case 'lat-the': manHinh = <LatThe dl={dl} di={di} />; break
    case 'nho-chuoi': manHinh = <NhoChuoi dl={dl} di={di} />; break
    case 'xep-cau': manHinh = <XepCau dl={dl} di={di} />; break
    case 'sao-bang': manHinh = <SaoBang dl={dl} di={di} />; break
    case 'to-mau': manHinh = <ToMau di={di} />; break
    case 'hinh-hoc': manHinh = <HinhHoc di={di} />; break
    case 'noi-diem': manHinh = <NoiDiem di={di} />; break
    case 'bong-bong': manHinh = <BongBong dl={dl} di={di} />; break
    case 'nhin-hinh': manHinh = <NhinHinh di={di} />; break
    case 'chu-cai': manHinh = <BangChuCai dl={dl} di={di} />; break
    case 'ky-nang': manHinh = <KyNangSong di={di} />; break
    case 'hoc-hat': manHinh = <HocHat di={di} />; break
    case 'phat-am': manHinh = <PhatAm dl={dl} di={di} />; break
    case 'so-dem': manHinh = <SoDem di={di} />; break
    case 'hanh-trinh': manHinh = hanhTrinh; break
    case 'chuyen-can': manHinh = <ChuyenCan di={di} />; break
    case 'tap-viet': manHinh = <TapViet di={di} dl={dl} />; break
    case 'on-tap': manHinh = <OnTap dl={dl} di={di} />; break
    case 'bang-chu': manHinh = <TroTheoMan key="bang-chu" dl={dl} di={di} tro="bang-chu" />; break
    case 'doc-truyen': manHinh = <DocTruyen dl={dl} di={di} />; break
    case 'sach-nho': manHinh = <SachCuaCon dl={dl} di={di} />; break
    case 'doc-roi-lam': manHinh = <DocRoiLam dl={dl} di={di} />; break
    case 'tro-am': manHinh = <TroTheoMan key="tro-am" dl={dl} di={di} tro="tro-am" />; break
    case 'nghe-tim': manHinh = <TroTheoMan key="nghe-tim" dl={dl} di={di} tro="nghe-tim" />; break
    case 'phan-biet': manHinh = <TroTheoMan key="phan-biet" dl={dl} di={di} tro="phan-biet" />; break
    case 'thanh-dieu': manHinh = <ThanhDieu dl={dl} di={di} />; break
    case 'ghep-van': manHinh = <LuyenVan di={di} />; break
    case 'may-ghep': manHinh = <MayGhepMan key="may" dl={dl} di={di} tro="may-ghep" />; break
    case 'nghe-ghep': manHinh = <MayGhepMan key="nghe" dl={dl} di={di} tro="nghe-ghep" />; break
    case 'tranh-ghep': manHinh = <MayGhepMan key="tranh" dl={dl} di={di} tro="tranh-ghep" />; break
    case 'tach-tieng': manHinh = <TroTheoMan key="tach-tieng" dl={dl} di={di} tro="tach-tieng" />; break
    case 'thang-chu': manHinh = <TroTheoMan key="thang-chu" dl={dl} di={di} tro="thang-chu" />; break
    case 'tim-van': manHinh = <TroTheoMan key="tim-van" dl={dl} di={di} tro="tim-van" />; break
    case 'doc-tu': manHinh = <TroTheoMan key="doc-tu" dl={dl} di={di} tro="doc-tu" />; break
    case 'bang-tieng': manHinh = <BangTieng dl={dl} di={di} />; break
    case 'cong': manHinh = <CongPhuHuynh di={di} />; break
    case 'nguoi-lon': manHinh = <NguoiLon dl={dl} di={di} />; break
    case 'quan-tri': manHinh = <QuanTri dl={dl} dlGoc={dlGoc} lamMoi={() => dungDuLieu(dlGoc)} di={di} />; break
    case 'xep-lop': manHinh = <XepLop dl={dl} di={di} />; break
    default: manHinh = <TrangChu di={di} dl={dl} />
  }
  const nutKhoa = !laManNguoiLon(man) && khoaDuoc(man) && (!khoa || trongKhoa) ? <NutKhoa man={man} khoa={khoa} /> : null
  const thongBaoNhan = nhanMoi ? (
    <HopThoai nhan="Nhãn dán hôm nay" lop="nhan-moi" dong={() => setNhanMoi(undefined)}>
      <p className="nhan-to" aria-hidden>{nhanMoi}</p>
      <p className="sao-box">Hôm nay con học đủ rồi! ⭐</p>
      <button type="button" className="nut-chinh" aria-label="Đóng" onClick={() => setNhanMoi(undefined)}><BieuTuong ten="xong" /></button>
    </HopThoai>
  ) : null
  return <>{thanhGio}{manHinh}{nutKhoa}{thongBaoNhan}</>
}
