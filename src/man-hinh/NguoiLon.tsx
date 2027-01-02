import '../tap-viet.css'
import { VoCuaBe } from './VoCuaBe.tsx'
import { ChuyenMay } from './ChuyenMay.tsx'
import { NhacGioHoc } from './NhacGioHoc.tsx'
import { CaiDatKyNang } from './CaiDatKyNang.tsx'
import { BaiHatNhaMinh } from './BaiHatNha.tsx'
import { SachNoiChoBaMe } from './SachNoi.tsx'
import { xoaSachNoiCuaBe } from '../logic/sach-noi.ts'
import { QuayNguoiThan } from './NguoiThan.tsx'
import { ThuNgheCau } from './ThuNgheCau.tsx'
import { TaiSan } from './TaiSan.tsx'
import { BangTuan } from './BangTuan.tsx'
import { DanhSachGiayKhen } from './HanhTrinh.tsx'
import { useEffect, useLayoutEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { coGiongViet, danhSachGiongViet, doc, theoDoiGiong } from '../am-thanh.ts'
import { coNhanGiong } from '../nghe-giong.ts'
import type { DuLieuApp } from '../du-lieu.ts'
import type { ThanhId } from '../engine/thanh.ts'
import { chayMayGhep } from '../logic/may-ghep.ts'
import { datCaiDat, useCaiDat, type CaiDat } from '../logic/cai-dat.ts'
import { CAC_PHONG_CACH, PHONG_CACH, tenGiong } from '../logic/giong-doc.ts'
import { CAC_TOC_DO, tachDanhSach, TOC_DO, type CauHinhBongBong } from '../logic/bong-bong.ts'
import { chonHoSo, danhSachHoSo, layHoSoHienTai, taoHoSo, xoaHoSo } from '../logic/ho-so.ts'
import { ngayKhoa } from '../logic/chuyen-can.ts'
import { soCanOn, TOI_DA_ON } from '../logic/on-tap.ts'
import { dangQuanTam, theTheoKho, theoSaiGiam } from '../logic/bao-cao.ts'
import { danhSachTuCoAnh, luuAnh, xoaAnh } from '../logic/anh-nguoi-dung.ts'
import { datBaiDaXong, datGioHoc, hetNghi, layTienDo, useTienDo, xoaTienDo } from '../logic/tien-do.ts'
import { coKhungGio, MUC_GIO_DEN, MUC_GIO_HOC_LAI, MUC_GIO_TU, MUC_PHUT_MOI_NGAY, MUC_PHUT_MOI_PHIEN, MUC_PHUT_NGHI, tenGio } from '../logic/gio-hoc.ts'
import { nhapDuLieu, taiCSV, taiJSON, xuatDuLieu } from '../logic/xuat-nhap-client.ts'
import { KhungMan, type Di } from './chung.tsx'
import { BieuTuong } from './BieuTuong.tsx'
import { MucGiongKem } from './GiongKem.tsx'

/** Các mục trong khu người lớn, chia nhóm như ứng dụng Cài đặt của iPhone/iPad. */
const NHOM = [
  [
    { id: 'tuan', hinh: '📅', mau: 'troi', ten: 'Tuần này của bé' },
    { id: 'bao-cao', hinh: '📊', mau: 'la', ten: 'Tiến độ và báo cáo' },
    { id: 'vo', hinh: '✍️', mau: 'hong', ten: 'Vở tập viết của bé' },
    { id: 'sach-noi', hinh: '🎧', mau: 'duong', ten: 'Sách nói của bé' },
    { id: 'giay-khen', hinh: '🏅', mau: 'vang', ten: 'Giấy khen' },
  ],
  [
    { id: 'cai-dat', hinh: '🎛️', mau: 'cam', ten: 'Cài đặt cho bé' },
    { id: 'ky-nang', hinh: '🧼', mau: 'troi', ten: 'Kỹ năng sống' },
    { id: 'giong', hinh: '🗣️', mau: 'hong', ten: 'Giọng đọc' },
    { id: 'nguoi-than', hinh: '🎥', mau: 'la', ten: 'Người thân nói mẫu' },
    { id: 'bai-hat', hinh: '🎤', mau: 'tim', ten: 'Bài hát của nhà mình' },
    { id: 'gio-hoc', hinh: '⏳', mau: 'tim', ten: 'Thời gian học và khoá app' },
    { id: 'nhac-gio', hinh: '⏰', mau: 'do', ten: 'Nhắc giờ học' },
    { id: 'bong-bong', hinh: '🎈', mau: 'troi', ten: 'Trò Bắn bong bóng chữ' },
    { id: 'khoa-man', hinh: '🔒', mau: 'cham', ten: 'Khoá bé trong màn đang học' },
  ],
  [
    { id: 'anh', hinh: '🖼️', mau: 'bac-ha', ten: 'Ảnh thật cho từ khoá' },
    { id: 'tai-san', hinh: '📥', mau: 'la', ten: 'Học không cần mạng' },
    { id: 'may', hinh: '📲', mau: 'duong', ten: 'Bé học trên nhiều máy' },
    { id: 'thu-nghe', hinh: '🧪', mau: 'vang', ten: 'Bản thử: nghe bé đọc cả câu' },
    { id: 'du-lieu', hinh: '🗂️', mau: 'cam', ten: 'Dữ liệu và thử ghép' },
  ],
] as const
type Muc = (typeof NHOM)[number][number]['id']

/** Khu người lớn: hồ sơ bé ở ngoài; mỗi phần (tuần này, báo cáo, cài đặt…) mở thành một trang riêng, có nút lùi. */
export function NguoiLon(props: { dl: DuLieuApp; di: Di }) {
  const { dl } = props
  const [muc, setMuc] = useState<Muc>()
  // Lùi ra danh sách thì về đúng chỗ đang cuộn dở.
  const choCuon = useRef(0)
  useLayoutEffect(() => { window.scrollTo(0, muc ? 0 : choCuon.current) }, [muc])
  const mo = (m: Muc) => { choCuon.current = window.scrollY; setMuc(m) }

  if (muc) {
    const trang: Record<Muc, () => ReactNode> = {
      tuan: () => <BangTuan dl={dl} />,
      'cai-dat': () => <CaiDatBai />,
      'ky-nang': () => <CaiDatKyNang />,
      giong: () => <><div className="muc-ma-giong"><MucGiongKem /></div><CaiDatGiongDoc /></>,
      'nguoi-than': () => <QuayNguoiThan dl={dl} />,
      'bai-hat': () => <BaiHatNhaMinh />,
      'thu-nghe': () => <ThuNgheCau dl={dl} />,
      'tai-san': () => <TaiSan />,
      'gio-hoc': () => <CaiDatGioHoc />,
      'nhac-gio': () => <NhacGioHoc />,
      'bong-bong': () => <CaiDatBongBong />,
      'khoa-man': () => <HuongDanKhoa />,
      'bao-cao': () => <BaoCao dl={dl} di={props.di} />,
      vo: () => <TrangVo />,
      'sach-noi': () => <SachNoiChoBaMe />,
      'giay-khen': () => (
        <>
          <p>Mỗi chủ đề bé học xong có một giấy khen. Bấm để in (trên iPhone/iPad chọn Chia sẻ → In, hoặc lưu PDF).</p>
          <DanhSachGiayKhen dl={dl} />
        </>
      ),
      anh: () => <QuanLyAnh />,
      may: () => <ChuyenMay />,
      'du-lieu': () => <DuLieuVaThuGhep dl={dl} />,
    }
    return (
      <KhungMan di={props.di} tieuDe={NHOM.flat().find((x) => x.id === muc)!.ten} nguoiLon lui={{ nhan: 'Khu người lớn', ve: () => setMuc(undefined) }}>
        <section className="nguoi-lon">{trang[muc]()}</section>
      </KhungMan>
    )
  }

  return (
    <KhungMan di={props.di} tieuDe="Dành cho người lớn" nguoiLon>
      <section className="nguoi-lon">
        <CacHoSo />
        {NHOM.map((nhom, i) => (
          <nav key={i} className="nhom-cai-dat" aria-label={['Việc học của bé', 'Cài đặt', 'Dữ liệu'][i]}>
            {nhom.map((m) => <HangMuc key={m.id} {...m} mo={() => mo(m.id)} />)}
            {i === 2 && <HangMuc hinh="✏️" mau="do" ten="Thêm, sửa bài học và thu giọng" mo={() => props.di('quan-tri')} />}
          </nav>
        ))}
        <p className="ghi-chu-nmo">Thêm truyện, kỹ năng, từ, câu, bài học; thu giọng ba mẹ để thay giọng máy. Khu này có mã PIN riêng.</p>
      </section>
    </KhungMan>
  )
}

function HangMuc(props: { hinh: string; mau: string; ten: string; mo: () => void }) {
  return (
    <button type="button" className="hang-muc" onClick={props.mo}>
      <span className="hinh-muc" style={{ background: `var(--o-${props.mau})` }} aria-hidden>{props.hinh}</span>
      <span className="ten-muc">{props.ten}</span>
      <span className="mui-muc" aria-hidden><BieuTuong ten="lui" /></span>
    </button>
  )
}

/** Chọn, thêm, xoá hồ sơ bé. */
function CacHoSo() {
  // Danh sách hồ sơ nằm trong localStorage: đổi xong thì tự vẽ lại.
  const [, veLai] = useState(0)
  const hien = layHoSoHienTai()
  return (
    <>
      <h2>Bé nào đang học?</h2>
      <div className="nhom-cai-dat">
        {danhSachHoSo().map((h) => (
          <div key={h.id} className="hang-ho-so">
            <button type="button" className="hang-muc" aria-pressed={h.id === hien.id} onClick={() => { chonHoSo(h.id); veLai((n) => n + 1) }}>
              <span className="ten-muc">{h.ten}{h.chuaNoi ? ' (chưa nói)' : ''}</span>
              {h.id === hien.id && <span className="dau-chon" aria-hidden><BieuTuong ten="xong" /></span>}
            </button>
            {h.id !== 'hs-mac-dinh' && (
              <button type="button" className="nut-xoa" onClick={() => { if (confirm(`Xoá hồ sơ ${h.ten}? Tiến độ và sách nói của bé cũng mất.`)) { xoaHoSo(h.id); xoaSachNoiCuaBe(h.id).catch(() => {}); veLai((n) => n + 1) } }}>Xoá</button>
            )}
          </div>
        ))}
      </div>
      <TaoHoSoMoi xong={() => veLai((n) => n + 1)} />
    </>
  )
}

function TrangVo() {
  const td = useTienDo()
  return (
    <>
      <p>Đã tập xong {Object.keys(td.tapViet ?? {}).length} nét/chữ ở Tập viết. Nét xanh là chữ bé tự viết, nét mờ là chữ mẫu.</p>
      <VoCuaBe />
    </>
  )
}

/** Tiến độ, báo cáo kỹ năng, bản lưu, mở bài, xoá tiến độ. */
function BaoCao(props: { dl: DuLieuApp; di: Di }) {
  const { dl } = props
  const td = useTienDo()
  const [xacNhanXoa, setXacNhanXoa] = useState(false)
  const dsBai = dl.loTrinh[td.loTrinh] ?? []

  // GĐ5.2: bảng theo kỹ năng — đang quên trước, hộp thấp trước.
  const bang = useMemo(() => {
    const cacThe = theTheoKho(layTienDo().the)
    return theoSaiGiam(cacThe).filter((x) => dangQuanTam(x.the))
  }, [td])

  const the = Object.entries(td.the)
  const daNho = the.filter(([, t]) => t.hop >= 3).length
  const tongDocLap = the.reduce((n, [, t]) => n + t.dung, 0)
  const tongSai = the.reduce((n, [, t]) => n + t.sai, 0)
  const bayNgay = [...Array(7)].map((_, i) => {
    const d = ngayKhoa(new Date(Date.now() - (6 - i) * 86_400_000))
    return { ngay: d.slice(5).split('-').reverse().join('/'), phut: td.phutTheoNgay[d] ?? 0 }
  })
  return (
    <>
      <h2>Tiến độ của bé</h2>
      <ul>
        <li>Đã học xong {td.baiDaXong}/{dsBai.length} bài{td.baiDaXong < dsBai.length && dsBai[td.baiDaXong] ? `; bài tiếp theo: ${dsBai[td.baiDaXong].ten}` : ''}; đang có {td.sao} sao</li>
        <li>Đúng độc lập {tongDocLap + tongSai ? Math.round((100 * tongDocLap) / (tongDocLap + tongSai)) : 0}% ({tongDocLap} lần); {daNho} chữ/tiếng đã nhớ chắc (hộp 3 trở lên)</li>
        <li>Đang chờ ôn: {soCanOn(td.the, Date.now())} chữ/tiếng (bé bấm "Ôn tập hôm nay" ở trang chủ, mỗi lần tối đa {TOI_DA_ON} mục: nghe, chỉ hình, nói theo)</li>
        <li>Phút học 7 ngày qua: {bayNgay.map((d) => `${d.ngay}: ${d.phut}`).join(' · ')}</li>
      </ul>

      <h2>Báo cáo theo kỹ năng (họp IEP)</h2>
      <div className="cuon-ngang">
        <table className="bang-bao-cao">
          <thead>
            <tr><th>Chữ/tiếng</th><th>Hộp</th><th>Độc lập</th><th>Chuỗi</th><th>10 lần gần nhất</th></tr>
          </thead>
          <tbody>
            {bang.slice(0, 15).map(({ khoa, the }) => (
              <tr key={khoa}>
                <td>{khoa.split(':')[1]}</td>
                <td>{the.hop}</td>
                <td>{the.dung}/{the.dung + the.sai}</td>
                <td>{the.lienTiep}</td>
                <td>{the.ganNhat.map((k) => k === 'doc-lap' ? '●' : k === 'sai' ? '○' : '◐').join('')}</td>
            </tr>
            ))}
            {bang.length === 0 && <tr><td colSpan={5}>Chưa có dữ liệu — cho bé làm một bài là có.</td></tr>}
          </tbody>
        </table>
      </div>

      <h2>Bài đang học</h2>
      <div className="nhom-cai-dat">
        <div className="hang-cai-dat">
          <label htmlFor="mo-toi-bai">Mở tới bài</label>
          <select id="mo-toi-bai" value={td.baiDaXong} onChange={(e) => datBaiDaXong(Number(e.target.value))}>
            {[0, ...dsBai.map((b) => b.bai)].map((n) => <option key={n} value={n}>{n === 0 ? 'chưa học' : `xong tới bài ${n}`}</option>)}
          </select>
        </div>
      </div>
      <div className="hang-nut-nl">
        <button type="button" onClick={() => props.di('xep-lop')}>Kiểm tra xếp lớp</button>
      </div>

      <h2>Bản lưu</h2>
      <div className="hang-nut-nl">
        <button type="button" onClick={() => taiCSV(bang)}>Tải CSV báo cáo</button>
        <button type="button" onClick={() => taiJSON(xuatDuLieu())}>Tải bản lưu (JSON)</button>
        <label className="nut-file">Nhập bản lưu
          <input type="file" accept="application/json" onChange={(e) => { const f = e.target.files?.[0]; if (f) nhapDuLieu(f) }} />
        </label>
      </div>

      <h2>Xoá</h2>
      <div className="hang-nut-nl">
        <button type="button" className="nut-xoa" onClick={() => { if (xacNhanXoa) { xoaTienDo(); setXacNhanXoa(false) } else setXacNhanXoa(true) }}>
          {xacNhanXoa ? 'Bấm lần nữa để xoá hết tiến độ' : 'Xoá tiến độ'}
        </button>
        {xacNhanXoa && <button type="button" onClick={() => setXacNhanXoa(false)}>Không xoá</button>}
      </div>
    </>
  )
}

/** Cách khoá bé trong một chức năng, trong app và bằng khoá của máy. */
function HuongDanKhoa() {
  return (
    <div className="huong-dan-khoa">
      <p><strong>Trong app:</strong> mở chức năng muốn cho bé học (Hành trình, Ghép vần, Trò chơi…), rồi <strong>giữ nút <BieuTuong ten="mo-khoa" /> ở góc dưới bên phải 2 giây</strong>.
        Khi khoá, nút <BieuTuong ten="nha" /> biến mất, nút Back không ra được, bé chỉ đi lại trong chức năng đó. Muốn mở: chạm <BieuTuong ten="khoa" /> và trả lời phép nhân.</p>
      <p>Web không chặn được nút Home hay thao tác vuốt của máy. Để bé <strong>không thoát ra khỏi app</strong>, bật thêm khoá của máy:</p>
      <p><strong>iPad / iPhone – Truy cập được hướng dẫn (Guided Access):</strong></p>
      <ol>
        <li>Mở Cài đặt → Trợ năng → Truy cập được hướng dẫn → bật, rồi vào Cài đặt mật mã để đặt mã riêng.</li>
        <li>Mở app Luyện Đọc (tốt nhất là biểu tượng đã “Thêm vào MH chính”), vào chức năng cần học, khoá <BieuTuong ten="mo-khoa" /> như trên.</li>
        <li>Bấm nhanh 3 lần nút sườn (máy Face ID) hoặc nút Home (máy có nút Home) → Bắt đầu.</li>
        <li>Muốn thoát: bấm 3 lần lại, nhập mã → Kết thúc. Có thể đặt Giới hạn thời gian trong mục Tuỳ chọn.</li>
      </ol>
      <p><strong>Android – Ghim ứng dụng:</strong> Cài đặt → Bảo mật → Ghim ứng dụng → bật, chọn “Hỏi mã PIN trước khi bỏ ghim”. Mở màn đa nhiệm, chạm biểu tượng app → Ghim.</p>
    </div>
  )
}

function DuLieuVaThuGhep(props: { dl: DuLieuApp }) {
  const { dl } = props
  const [amDau, setAmDau] = useState('b')
  const [van, setVan] = useState('an')
  const [thanh, setThanh] = useState<ThanhId>('huyen')
  const kq = useMemo(() => chayMayGhep(dl, amDau, van, thanh), [dl, amDau, van, thanh])
  return (
    <>
      <h2>Dữ liệu</h2>
      <ul>
        <li>{dl.chuCai.length} chữ cái, {dl.amDau.length - 1} âm đầu, {dl.van.length} vần, {dl.thanh.length} thanh</li>
        <li>{dl.tieng.length.toLocaleString('vi')} tiếng viết đúng chính tả; kiểu đặt dấu: {dl.kieuDatDau === 'moi' ? 'hoà, thuỷ' : 'hòa, thủy'}</li>
        <li>Lộ trình: {Object.keys(dl.loTrinh).join(', ')}</li>
        <li>File thu âm thật: {dl.fileAm.length} (còn lại dùng giọng máy)</li>
        <li>Giọng đọc tiếng Việt trên máy này: {coGiongViet() ? 'có' : 'chưa thấy (cài giọng Tiếng Việt trong cài đặt máy để bé nghe được)'}</li>
      </ul>

      <h2>Thử ghép</h2>
      <div className="thu-ghep">
        <select aria-label="Âm đầu" value={amDau} onChange={(e) => setAmDau(e.target.value)}>
          {dl.amDau.map((a) => <option key={a.am} value={a.am}>{a.am || '(không)'}</option>)}
        </select>
        <select aria-label="Vần" value={van} onChange={(e) => setVan(e.target.value)}>
          {dl.van.map((v) => <option key={v.van} value={v.van}>{v.van}</option>)}
        </select>
        <select aria-label="Thanh" value={thanh} onChange={(e) => setThanh(e.target.value as ThanhId)}>
          {dl.thanh.map((t) => <option key={t.id} value={t.id}>{t.ten}</option>)}
        </select>
      </div>
      {kq?.hopLe && <p><strong className="tieng-vua">{kq.tieng}</strong> · đánh vần: {[...kq.nhipVan, ...kq.nhip].join(' – ')}</p>}
      {kq && !kq.hopLe && <p>Không ghép được ({kq.lyDo}). Lời nhắc cho bé: “{kq.loiNhac}”</p>}
    </>
  )
}

function TaoHoSoMoi(props: { xong: () => void }) {
  const [ten, setTen] = useState('')
  const [chuaNoi, setChuaNoi] = useState(false)
  return (
    <div className="hang-nut-nl">
      <input type="text" placeholder="Tên bé mới" value={ten} onChange={(e) => setTen(e.target.value)} />
      <label><input type="checkbox" checked={chuaNoi} onChange={(e) => setChuaNoi(e.target.checked)} /> Chưa nói được</label>
      <button type="button" onClick={() => { if (ten.trim()) { taoHoSo(ten, chuaNoi); setTen(''); props.xong() } }}>Thêm hồ sơ</button>
    </div>
  )
}

/** Mức đang lưu mà không có trong danh sách (vd bản lưu cũ) vẫn hiện được. */
function coMuc(ds: readonly number[], v: number): number[] {
  return ds.includes(v) ? [...ds] : [...ds, v].sort((a, b) => (a || 1e9) - (b || 1e9))
}

const tenPhut = (n: number) => (!n ? 'không giới hạn' : n >= 60 && n % 30 === 0 ? `${Math.floor(n / 60)} giờ${n % 60 ? ' rưỡi' : ''}` : `${n} phút`)

/** Ba mẹ chỉnh các mốc thời gian khoá app: phiên học, nghỉ, giới hạn ngày, khung giờ học. */
function CaiDatGioHoc() {
  const td = useTienDo()
  const dangNghi = td.nghiDen > Date.now()
  const gioMo = new Date(td.nghiDen).toLocaleString('vi', { hour: '2-digit', minute: '2-digit', day: '2-digit', month: '2-digit' })
  const lyDo = td.lyDoNghi === 'khung' ? 'ngoài khung giờ học' : td.lyDoNghi === 'ngay' ? 'đã học đủ giờ hôm nay' : 'hết phiên, đang nghỉ mắt'
  return (
    <div className="nhom-cai-dat">
      <div className="hang-cai-dat">
        <label htmlFor="gh-phien">Mỗi phiên học</label>
        <select id="gh-phien" value={td.phutMoiPhien} onChange={(e) => datGioHoc({ phutMoiPhien: Number(e.target.value) })}>
          {coMuc(MUC_PHUT_MOI_PHIEN, td.phutMoiPhien).map((n) => <option key={n} value={n}>{tenPhut(n)}</option>)}
        </select>
      </div>
      <div className="hang-cai-dat">
        <label htmlFor="gh-nghi">Hết phiên thì nghỉ</label>
        <select id="gh-nghi" value={td.phutNghi} disabled={!td.phutMoiPhien} onChange={(e) => datGioHoc({ phutNghi: Number(e.target.value) })}>
          {coMuc(MUC_PHUT_NGHI, td.phutNghi).map((n) => <option key={n} value={n}>{tenPhut(n)}</option>)}
        </select>
      </div>
      <div className="hang-cai-dat">
        <label htmlFor="gh-ngay">Mỗi ngày tối đa</label>
        <select id="gh-ngay" value={td.phutMoiNgay} onChange={(e) => datGioHoc({ phutMoiNgay: Number(e.target.value) })}>
          {coMuc(MUC_PHUT_MOI_NGAY, td.phutMoiNgay).map((n) => <option key={n} value={n}>{tenPhut(n)}</option>)}
        </select>
      </div>
      <div className="hang-cai-dat">
        <label htmlFor="gh-lai">Đủ giờ ngày thì mở lại</label>
        <select id="gh-lai" value={td.gioHocLai} disabled={!td.phutMoiNgay} onChange={(e) => datGioHoc({ gioHocLai: Number(e.target.value) })}>
          {coMuc(MUC_GIO_HOC_LAI, td.gioHocLai).map((n) => <option key={n} value={n}>{n} giờ sáng mai</option>)}
        </select>
      </div>
      <div className="hang-cai-dat">
        <label htmlFor="gh-tu">Chỉ cho học từ</label>
        <select id="gh-tu" value={td.gioTu} onChange={(e) => datGioHoc({ gioTu: Number(e.target.value) })}>
          {coMuc(MUC_GIO_TU, td.gioTu).map((n) => <option key={n} value={n}>{n ? tenGio(n) : 'lúc nào cũng được'}</option>)}
        </select>
      </div>
      <div className="hang-cai-dat">
        <label htmlFor="gh-den">đến</label>
        <select id="gh-den" value={td.gioDen} onChange={(e) => datGioHoc({ gioDen: Number(e.target.value) })}>
          {coMuc(MUC_GIO_DEN, td.gioDen).filter((n) => n > td.gioTu).map((n) => <option key={n} value={n}>{n === 24 ? 'hết ngày' : tenGio(n)}</option>)}
        </select>
      </div>
      <p className="ghi-chu-nmo">
        {coKhungGio(td.gioTu, td.gioDen)
          ? `Ngoài khung ${tenGio(td.gioTu)} – ${tenGio(td.gioDen)}, app hiện màn nghỉ và bé không học được. `
          : ''}
        Tổ chức Y tế Thế giới khuyên trẻ 2–4 tuổi xem màn hình tổng cộng không quá 1 giờ mỗi ngày, ít hơn càng tốt.
        Lúc nghỉ, app gợi ý bé đi tìm đồ vật có âm vừa học và vận động một chút. Các mốc này lưu riêng cho từng bé.
      </p>
      {dangNghi && (
        <div className="hang-nut-nl">
          <span>Đang khoá ({lyDo}) tới {gioMo}.</span>
          <button type="button" onClick={() => hetNghi()}>Cho bé học tiếp</button>
        </div>
      )}
    </div>
  )
}

function CaiDatBai() {
  const cd = useCaiDat()
  const td = useTienDo()
  const dat = datCaiDat
  return (
    <>
    <h2>Cách học</h2>
    <div className="nhom-cai-dat">
      <div className="hang-cai-dat">
        <label htmlFor="cd-tuchinh">Nghe và chọn chữ</label>
        <select id="cd-tuchinh" value={cd.tuChinhDoKho ? 0 : cd.soLuaChon}
          onChange={(e) => { const n = Number(e.target.value); dat(n ? { tuChinhDoKho: false, soLuaChon: n as 2 | 4 | 6 } : { tuChinhDoKho: true }) }}>
          <option value={0}>Tự động</option>
          {[2, 4, 6].map((n) => <option key={n} value={n}>{n} ô</option>)}
        </select>
      </div>
      <p className="ghi-chu-nmo">Tự động: bé tự làm đúng từ 8 trên 10 lượt thì thêm ô, sai nhiều thì bớt, và hay hỏi lại cặp chữ bé nhầm. {cd.tuChinhDoKho ? `Bé đang ở mức ${td.doKho.so} ô.` : ''}</p>
      <div className="hang-cai-dat">
        <label htmlFor="cd-solua">Số hình trong bài học</label>
        <select id="cd-solua" value={cd.soLuaChon} onChange={(e) => dat({ soLuaChon: Number(e.target.value) as 2 | 4 | 6 })}>
          {[2, 4, 6].map((n) => <option key={n} value={n}>{n}</option>)}
        </select>
      </div>
      <p className="ghi-chu-nmo">Dùng cho Tìm hình, Nối chữ với hình và Trò chơi âm. Bắt đầu 2, tăng dần khi bé thuần.</p>
      <div className="hang-cai-dat">
        <label htmlFor="cd-muctieu">Mục tiêu mỗi ngày</label>
        <select id="cd-muctieu" value={cd.mucTieuPhut} onChange={(e) => dat({ mucTieuPhut: Number(e.target.value) as 5 | 10 | 15 | 20 })}>
          {[5, 10, 15, 20].map((n) => <option key={n} value={n}>{n} phút</option>)}
        </select>
      </div>
      <p className="ghi-chu-nmo">Học đủ thì bé được một nhãn dán và 1 sao. Lỡ ngày không bị trừ gì; huy hiệu tính theo tổng số ngày, không cần liên tiếp.</p>
      <div className="hang-cai-dat">
        <label htmlFor="cd-cho">Chờ trước khi gợi ý</label>
        <select id="cd-cho" value={cd.choGiay} onChange={(e) => dat({ choGiay: Number(e.target.value) as 0 | 3 | 5 | 10 })}>
          {[0, 3, 5, 10].map((n) => <option key={n} value={n}>{n === 0 ? 'gợi ý ngay' : `${n} giây`}</option>)}
        </select>
      </div>
      <p className="ghi-chu-nmo">Đợi bé xử lý — nhiều bé làm được nếu được chờ.</p>
      <div className="hang-cai-dat">
        <label htmlFor="cd-toc">Tốc độ đọc</label>
        <select id="cd-toc" value={cd.tocDoDoc} onChange={(e) => dat({ tocDoDoc: Number(e.target.value) })}>
          {[0.6, 0.7, 0.8, 1, 1.2].map((n) => <option key={n} value={n}>{n === 0.6 ? 'rất chậm' : n === 0.7 ? 'chậm' : n === 0.8 ? 'hơi chậm' : n >= 1.2 ? 'nhanh' : 'vừa'}</option>)}
        </select>
      </div>
      <div className="hang-cai-dat">
        <label htmlFor="cd-mat">Khuôn mặt đọc theo</label>
        <input id="cd-mat" type="checkbox" checked={cd.matNoiTheo} onChange={(e) => dat({ matNoiTheo: e.target.checked })} />
      </div>
      <p className="ghi-chu-nmo">Khuôn mặt cử động môi theo lời đọc ở Chữ cái, Bảng tiếng, Bài học, Ghép vần và Đọc truyện.</p>
      <div className="hang-cai-dat">
        <label htmlFor="cd-rung">Rung khi chạm</label>
        <input id="cd-rung" type="checkbox" checked={cd.coRung} onChange={(e) => dat({ coRung: e.target.checked })} />
      </div>
      <p className="ghi-chu-nmo">Tắt với bé nhạy cảm xúc giác.</p>
      <div className="hang-cai-dat">
        <label htmlFor="cd-yen">Chế độ yên tĩnh (bớt hoạt ảnh)</label>
        <input id="cd-yen" type="checkbox" checked={cd.giamHoatAnh} onChange={(e) => dat({ giamHoatAnh: e.target.checked })} />
      </div>
      <div className="hang-cai-dat">
        <label htmlFor="cd-nhay">Tự sang bước kế tiếp</label>
        <input id="cd-nhay" type="checkbox" checked={!cd.khongTuNhayBuoc} onChange={(e) => dat({ khongTuNhayBuoc: !e.target.checked })} />
      </div>
      <p className="ghi-chu-nmo">Tắt = bấm nút <BieuTuong ten="tiep" /> mới sang bước (bé có thời gian thưởng thức lời khen).</p>
    </div>
    <h2>Bảng tiếng và Chữ cái</h2>
    <div className="nhom-cai-dat">
      <div className="hang-cai-dat">
        <label htmlFor="cd-khoa">Bảng tiếng: chọn tiếng tiếp sau</label>
        <select id="cd-khoa" value={cd.khoaBangTieng} onChange={(e) => dat({ khoaBangTieng: Number(e.target.value) as CaiDat['khoaBangTieng'] })}>
          <option value={-1}>khi đọc xong</option>
          {[3, 5, 8, 10].map((n) => <option key={n} value={n}>{n} giây</option>)}
          <option value={0}>chọn liên tục</option>
        </select>
      </div>
      <p className="ghi-chu-nmo">Khoá các ô khác một lúc để bé nghe hết đánh vần, không chạm liên tục.</p>
      <div className="hang-cai-dat">
        <label htmlFor="cd-doc-lai">Chờ bé đọc lại đúng mới sang chữ kế</label>
        <select id="cd-doc-lai" value={cd.choBeDocLai} onChange={(e) => dat({ choBeDocLai: Number(e.target.value) as CaiDat['choBeDocLai'] })}>
          <option value={1}>bật — dễ (bỏ qua dấu thanh)</option>
          <option value={2}>bật — chuẩn (đúng cả dấu thanh)</option>
          <option value={0}>tắt</option>
        </select>
      </div>
      <p className="ghi-chu-nmo">
        Ở Chữ cái và Bảng tiếng: app đọc mẫu, bé chạm <BieuTuong ten="mic" /> rồi đọc to, máy nghe đúng mới sang chữ tiếp theo.
        Bé đọc sai 2 lần (hoặc máy không nghe được) thì hiện nút 👍 để ba mẹ xác nhận.
        {coNhanGiong()
          ? ' iPhone/iPad: cần bật Đọc chính tả (Cài đặt › Cài đặt chung › Bàn phím) và cho phép micro.'
          : ' Trình duyệt này không nhận được giọng nói: chỉ dùng nút 👍 của ba mẹ.'}
      </p>
    </div>
    <h2>Tập viết</h2>
    <div className="nhom-cai-dat">
      <div className="hang-cai-dat">
        <label htmlFor="cd-viet">Tập viết: chấm nét</label>
        <select id="cd-viet" value={cd.doKhoViet} onChange={(e) => dat({ doKhoViet: Number(e.target.value) as CaiDat['doKhoViet'] })}>
          <option value={0}>dễ (viết bằng ngón tay)</option>
          <option value={1}>vừa</option>
          <option value={2}>chuẩn (viết bằng bút Apple Pencil)</option>
        </select>
      </div>
      <p className="ghi-chu-nmo">Bé viết lệch đường mờ bao nhiêu thì app vẫn nhận. Bé mới tập nên để Dễ.</p>
      <div className="hang-cai-dat">
        <label htmlFor="cd-so-lan">Tập viết: viết đúng mấy lần mới qua mức</label>
        <select id="cd-so-lan" value={cd.soLanViet} onChange={(e) => dat({ soLanViet: Number(e.target.value) as CaiDat['soLanViet'] })}>
          {[1, 2, 3].map((n) => <option key={n} value={n}>{n} lần</option>)}
        </select>
      </div>
    </div>
    <h2>Bài học trong Hành trình</h2>
    <div className="nhom-cai-dat">
      <p className="ghi-chu-nmo">Mỗi bài học đi theo chặng: 🔁 Ôn bài cũ → 🌱 Học chữ mới → 📖 Đọc → ✏️ Viết → 🎮 Trò chơi → 📚 Kể chuyện → ⭐ Tổng kết. Ba mẹ tắt được từng chặng thêm bên dưới.</p>
      <div className="hang-cai-dat">
        <label htmlFor="cd-on-cu">Bài học mở đầu bằng ôn bài cũ</label>
        <input id="cd-on-cu" type="checkbox" checked={cd.onBaiCu} onChange={(e) => dat({ onBaiCu: e.target.checked })} />
      </div>
      <div className="hang-cai-dat">
        <label htmlFor="cd-choi-bai">Bài học có trò chơi lật thẻ với từ của bài</label>
        <input id="cd-choi-bai" type="checkbox" checked={cd.troChoiTrongBai} onChange={(e) => dat({ troChoiTrongBai: e.target.checked })} />
      </div>
      <div className="hang-cai-dat">
        <label htmlFor="cd-ke-bai">Bài học có kể chuyện (truyện có chữ mới của bài)</label>
        <input id="cd-ke-bai" type="checkbox" checked={cd.keChuyenTrongBai} onChange={(e) => dat({ keChuyenTrongBai: e.target.checked })} />
      </div>
      <div className="hang-cai-dat">
        <label htmlFor="cd-to-bai">Bài học có bước tập tô chữ mới</label>
        <input id="cd-to-bai" type="checkbox" checked={cd.tapToTrongBai} onChange={(e) => dat({ tapToTrongBai: e.target.checked })} />
      </div>
      <div className="hang-cai-dat">
        <label htmlFor="cd-3gd">Bài học 3 giai đoạn (Montessori): sau Làm quen, bé chạm nhận ra rồi tự gọi tên âm mới</label>
        <input id="cd-3gd" type="checkbox" checked={cd.baGiaiDoan} onChange={(e) => dat({ baGiaiDoan: e.target.checked })} />
      </div>
      <div className="hang-cai-dat">
        <label htmlFor="cd-buoi">Thời lượng buổi học</label>
        <select id="cd-buoi" value={cd.phutBuoiHoc} onChange={(e) => dat({ phutBuoiHoc: Number(e.target.value) as 0 | 5 | 10 | 15 })}>
          {[0, 5, 10, 15].map((n) => <option key={n} value={n}>{n === 0 ? 'không giới hạn' : `${n} phút`}</option>)}
        </select>
      </div>
      <div className="hang-cai-dat">
        <label htmlFor="cd-tq">Thách thức chữ (cho từ đã thành thạo)</label>
        <select id="cd-tq" value={cd.thachThucChu} onChange={(e) => dat({ thachThucChu: Number(e.target.value) as 0 | 1 | 2 | 3 })}>
          <option value={0}>tắt</option>
          <option value={1}>nhẹ — cỡ chữ thay đổi</option>
          <option value={2}>vừa — hoa/thường xen kẽ</option>
          <option value={3}>khó — đổi nét chữ</option>
        </select>
      </div>
    </div>
    <h2>Lộ trình và trang chủ</h2>
    <div className="nhom-cai-dat">
      <div className="hang-cai-dat">
        <label htmlFor="cd-lo-trinh">Học theo lộ trình: chưa xong bài trước thì chưa vào được bài sau</label>
        <input id="cd-lo-trinh" type="checkbox" checked={cd.hocTheoLoTrinh} onChange={(e) => dat({ hocTheoLoTrinh: e.target.checked })} />
      </div>
      <p className="ghi-chu-nmo">Áp dụng cho Bài học, Hành trình, Tập viết (nét, dấu, vần, chữ số), Nối điểm và Hình học. Bảng tiếng, Chữ cái và Chữ nhám luôn mở hết. Tắt thì bé vào được mọi bài; tiến độ của bé vẫn giữ nguyên. Muốn mở tới một bài nhất định thì dùng ô "Mở tới bài" ở mục Tiến độ và báo cáo.</p>
      <div className="hang-cai-dat">
        <label htmlFor="cd-ke-viec">Trang chủ kiểu "kệ việc" (Montessori): chỉ bày 3–4 việc vừa sức để bé tự chọn</label>
        <input id="cd-ke-viec" type="checkbox" checked={cd.keViec} onChange={(e) => dat({ keViec: e.target.checked })} />
      </div>
      <div className="hang-cai-dat">
        <label htmlFor="cd-kho-bau">Kho báu: đổi sao lấy quà ở trang chủ</label>
        <input id="cd-kho-bau" type="checkbox" checked={cd.khoBauBat} onChange={(e) => dat({ khoBauBat: e.target.checked })} />
      </div>
      <p className="ghi-chu-nmo">Mặc định tắt. Nghiên cứu cho thấy quà hứa trước làm trẻ bớt thích tự học; khi tắt, trang chủ hiện "Hôm nay con đã làm" để bé tự nhìn lại việc mình làm được. Sao vẫn được tính, bật lại là dùng được.</p>
      {cd.khoBauBat && (
        <div className="hang-cai-dat">
          <label htmlFor="cd-qua">Phần thưởng hiện ở trang chủ</label>
          <input id="cd-qua" type="text" maxLength={4} value={cd.khoBau[0] ?? '🎁'} onChange={(e) => dat({ khoBau: [e.target.value, ...cd.khoBau.slice(1)] })} />
        </div>
      )}
    </div>
    </>
  )
}

const CAU_NGHE_THU = ['Chào con!', 'Hôm nay mình cùng tập đọc nhé.', 'Bà bế bé.']

/** Chọn giọng tiếng Việt có trên máy, phong cách đọc kiểu MC, và có dùng bản thu hay không. */
function CaiDatGiongDoc() {
  const cd = useCaiDat()
  const [ds, setDs] = useState(danhSachGiongViet)
  useEffect(() => theoDoiGiong(() => setDs(danhSachGiongViet())), [])
  // Đổi xong đọc thử ngay trong lần chạm (iPhone/iPad chỉ cho phát tiếng như vậy).
  const dat = (p: Partial<CaiDat>) => { datCaiDat(p); void doc(CAU_NGHE_THU) }
  const coGiongDaChon = ds.some((g) => g.voiceURI === cd.giongMay)
  return (
    <div className="nhom-cai-dat">
      <div className="hang-cai-dat">
        <label htmlFor="gd-giong">Giọng</label>
        <select id="gd-giong" value={coGiongDaChon ? cd.giongMay : ''} onChange={(e) => dat({ giongMay: e.target.value })}>
          <option value="">tự chọn</option>
          {ds.map((g) => <option key={g.voiceURI} value={g.voiceURI}>{tenGiong(g)}</option>)}
        </select>
      </div>
      <p className="ghi-chu-nmo">
        {ds.length === 0
          ? 'Máy này chưa có giọng tiếng Việt. Cài thêm giọng Tiếng Việt trong cài đặt của máy rồi mở lại app.'
          : `Máy này có ${ds.length} giọng tiếng Việt. Số giọng tuỳ máy và trình duyệt: iPhone/iPad thường chỉ có một giọng (Linh); Android và trình duyệt Edge có nhiều hơn.`}
      </p>
      <div className="hang-cai-dat">
        <label htmlFor="gd-phong-cach">Phong cách đọc</label>
        <select id="gd-phong-cach" value={cd.phongCachDoc} onChange={(e) => dat({ phongCachDoc: e.target.value as CaiDat['phongCachDoc'] })}>
          {CAC_PHONG_CACH.map((p) => <option key={p} value={p}>{PHONG_CACH[p].ten}</option>)}
        </select>
      </div>
      <p className="ghi-chu-nmo">MC truyền cảm: trầm, chậm rãi. MC thiếu nhi: trong, vui. MC bản tin: rõ, dứt khoát. Kể chuyện: chậm, nghỉ lâu. Phong cách chỉ áp dụng cho giọng máy. Tốc độ đọc ở mục Cài đặt cho bé vẫn được tính.</p>
      <div className="hang-cai-dat">
        <label htmlFor="gd-thu">Ưu tiên giọng người thật đã thu trong Phòng thu</label>
        <input id="gd-thu" type="checkbox" checked={cd.dungGiongThu} onChange={(e) => datCaiDat({ dungGiongThu: e.target.checked })} />
      </div>
      <p className="ghi-chu-nmo">Chữ nào có bản thu thì phát bản thu, còn lại dùng giọng máy ở trên. Tắt thì luôn dùng giọng máy.</p>
      <div className="hang-nut-nl">
        <button type="button" onClick={() => void doc(CAU_NGHE_THU)}><BieuTuong ten="loa" /> Nghe thử</button>
      </div>
    </div>
  )
}

/** Luật trò Bắn bong bóng chữ: điểm thắng/thua, trừ điểm, tốc độ, chữ trên bóng. */
function CaiDatBongBong() {
  const bb = useCaiDat().bongBong
  const dat = (p: Partial<CauHinhBongBong>) => datCaiDat({ bongBong: { ...bb, ...p } })
  return (
    <div className="nhom-cai-dat">
      <div className="hang-cai-dat">
        <label htmlFor="bb-thang">Thắng khi đạt</label>
        <select id="bb-thang" value={bb.diemThang} onChange={(e) => dat({ diemThang: Number(e.target.value) as CauHinhBongBong['diemThang'] })}>
          {[5, 10, 15, 20, 30].map((n) => <option key={n} value={n}>{n} điểm</option>)}
        </select>
      </div>
      <div className="hang-cai-dat">
        <label htmlFor="bb-thua">Thua khi xuống tới</label>
        <select id="bb-thua" value={bb.diemThua} onChange={(e) => dat({ diemThua: Number(e.target.value) as CauHinhBongBong['diemThua'] })}>
          {[3, 5, 10, 15, 20].map((n) => <option key={n} value={n}>âm {n} điểm</option>)}
          <option value={0}>không bao giờ thua</option>
        </select>
      </div>
      <div className="hang-cai-dat">
        <label htmlFor="bb-tru">Chọn sai bị trừ 1 điểm</label>
        <input id="bb-tru" type="checkbox" checked={bb.truDiem} onChange={(e) => dat({ truDiem: e.target.checked })} />
      </div>
      <p className="ghi-chu-nmo">Chọn đúng luôn được cộng 1 điểm. Bóng bay mất không bị trừ điểm.</p>
      <div className="hang-cai-dat">
        <label htmlFor="bb-che-do">Tốc độ bóng bay</label>
        <select id="bb-che-do" value={bb.cheDoTocDo} onChange={(e) => dat({ cheDoTocDo: e.target.value as CauHinhBongBong['cheDoTocDo'] })}>
          <option value="be-chon">bé chọn 🐢🐇🚀</option>
          <option value="ngau-nhien">ngẫu nhiên mỗi lượt</option>
          <option value="nhanh-dan">nhanh dần theo điểm</option>
        </select>
      </div>
      <p className="ghi-chu-nmo">Bé chọn: trong lúc chơi bé chạm 🐢 🐇 🚀 để đổi tốc độ, lượt nào cũng đổi được.</p>
      {bb.cheDoTocDo === 'be-chon' && (
        <div className="hang-cai-dat">
          <label htmlFor="bb-toc-dau">Tốc độ lúc bắt đầu</label>
          <select id="bb-toc-dau" value={bb.tocDoDau} onChange={(e) => dat({ tocDoDau: e.target.value as CauHinhBongBong['tocDoDau'] })}>
            {CAC_TOC_DO.map((t) => <option key={t} value={t}>{TOC_DO[t].hinh} {TOC_DO[t].ten.toLowerCase()}</option>)}
          </select>
        </div>
      )}
      <div className="hang-cai-dat">
        <label htmlFor="bb-so-bong">Số bóng cùng lúc</label>
        <select id="bb-so-bong" value={bb.soBong} onChange={(e) => dat({ soBong: Number(e.target.value) as CauHinhBongBong['soBong'] })}>
          {[3, 4, 5, 6].map((n) => <option key={n} value={n}>{n} quả</option>)}
        </select>
      </div>
      <div className="hang-cai-dat">
        <label htmlFor="bb-nguon">Chữ trên bóng</label>
        <select id="bb-nguon" value={bb.nguonChu} onChange={(e) => dat({ nguonChu: e.target.value as CauHinhBongBong['nguonChu'] })}>
          <option value="da-hoc">chữ bé đã học</option>
          <option value="tat-ca">cả bảng chữ cái</option>
          <option value="tu-nhap">ba mẹ tự nhập (để ôn)</option>
        </select>
      </div>
      {bb.nguonChu === 'tu-nhap' && <NhapChuBongBong ds={bb.danhSachNhap} luu={(danhSachNhap) => dat({ danhSachNhap })} />}
      <div className="hang-cai-dat">
        <label htmlFor="bb-doc">Đọc chữ theo</label>
        <select id="bb-doc" value={bb.docTheo} onChange={(e) => dat({ docTheo: e.target.value as CauHinhBongBong['docTheo'] })}>
          <option value="am">âm (bờ, cờ, dờ…)</option>
          <option value="ten">tên chữ (bê, xê, dê…)</option>
        </select>
      </div>
      <div className="hang-cai-dat">
        <label htmlFor="bb-hien">Hiện chữ cần tìm cạnh nút loa</label>
        <input id="bb-hien" type="checkbox" checked={bb.hienChu} onChange={(e) => dat({ hienChu: e.target.checked })} />
      </div>
      <p className="ghi-chu-nmo">Tắt thì bé chỉ nghe rồi tìm (đúng mục đích luyện nghe). Bật khi bé mới chơi.</p>
    </div>
  )
}

/** Ô nhập chữ/tiếng/từ cho trò Bắn bong bóng. Lưu khi rời ô, để gõ dấu phẩy không bị mất. */
function NhapChuBongBong(props: { ds: string[]; luu: (ds: string[]) => void }) {
  const [chu, setChu] = useState(() => props.ds.join(', '))
  const ds = tachDanhSach(chu)
  return (
    <div className="hang-cai-dat cot">
      <label htmlFor="bb-nhap">Các chữ, tiếng hoặc từ cho bé ôn (cách nhau bằng dấu phẩy)</label>
      <textarea id="bb-nhap" rows={3} value={chu} placeholder="b, d, đ, bà, bò, cá, con mèo"
        onChange={(e) => setChu(e.target.value)}
        onBlur={() => { props.luu(ds); setChu(ds.join(', ')) }} />
      <p className="ghi-chu-nmo">
        {ds.length >= 2
          ? `${ds.length} mục: ${ds.join(' · ')}. Chữ cái được đọc theo âm hoặc tên như chọn ở trên; tiếng và từ được đọc nguyên.`
          : 'Cần ít nhất 2 mục. Khi chưa đủ, trò chơi dùng chữ bé đã học.'}
      </p>
    </div>
  )
}

/** GĐ4.3: upload/xoá ảnh thật cho từng từ (lưu trong máy, IndexedDB). */
function QuanLyAnh() {
  const [danhSach, setDanhSach] = useState<string[]>([])
  const [tu, setTu] = useState('')
  useEffect(() => { danhSachTuCoAnh().then(setDanhSach) }, [])

  const chon = async (f: File | undefined) => {
    if (!f || !tu.trim()) { doc(['Nhập từ trước khi chọn ảnh']); return }
    await luuAnh(tu.trim(), f)
    setDanhSach(await danhSachTuCoAnh())
    setTu('')
    doc(['Đã lưu ảnh'])
  }

  return (
    <div>
      <p className="ghi-chu-nmo">Ví dụ: từ “bà” → ảnh bà ngoại. Từ có ảnh thật sẽ hiện trong bài học thay cho hình vẽ.</p>
      <div className="hang-nut-nl">
        <input type="text" placeholder="Từ (vd: bà)" value={tu} onChange={(e) => setTu(e.target.value)} />
        <label className="nut-file">Chọn ảnh
          <input type="file" accept="image/*" onChange={(e) => { void chon(e.target.files?.[0]); e.target.value = '' }} />
        </label>
      </div>
      {danhSach.length > 0 && (
        <ul>
          {danhSach.map((t) => (
            <li key={t} style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
              🖼️ {t}
              <button type="button" aria-label={`Xoá ảnh của ${t}`} onClick={async () => { await xoaAnh(t); setDanhSach(await danhSachTuCoAnh()) }}><BieuTuong ten="dong" /></button>
            </li>
          ))}
        </ul>
      )}
      <p className="ghi-chu-nmo">Ảnh trong trò Nhìn hình đoán chữ lấy từ Wikimedia Commons: <a href={`${import.meta.env.BASE_URL}data/nguon-anh.html`} target="_blank" rel="noreferrer">tác giả và giấy phép từng ảnh</a>.</p>
    </div>
  )
}

/** GĐ4.2: ghi 4 lời khen bằng giọng ba mẹ (lưu trong máy, không gửi đi đâu). */
