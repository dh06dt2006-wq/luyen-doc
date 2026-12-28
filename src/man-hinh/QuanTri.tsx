import { useEffect, useMemo, useRef, useState, useSyncExternalStore } from 'react'
import { doc, dungDoc } from '../am-thanh.ts'
import type { DuLieuApp } from '../du-lieu.ts'
import { coPin, dangMo, datPin, giaHan, khoaLai, kiemPin, pinHopLe, xoaPin } from '../lib/ma-pin.ts'
import { batDauThu, giaiMa, moMicro, type LuotThu } from '../lib/thu-micro.ts'
import { LOI_NHAN_XET, xuLyBanThu, type NhanXet } from '../lib/xu-ly-am.ts'
import { lapDanhSachThu, type NhomThu } from '../logic/danh-sach-thu.ts'
import { daThu, layBanThu, luuThuAm, soBanThu, theoDoiKho, xoaThuAm } from '../logic/kho-thu-am.ts'
import { chayMayGhep } from '../logic/may-ghep.ts'
import { nhapGoiSaoLuu, taoGoiSaoLuu } from '../logic/sao-luu-thu-am.ts'
import { useTienDo } from '../logic/tien-do.ts'
import { KhungMan, type Di } from './chung.tsx'
import { SuaNoiDung, useFileCoNhap, type DauMan } from './SuaNoiDung.tsx'
import { TaoGiong, useChuThieu, useKhoHinh } from './TaoGiong.tsx'
import { useDongBo } from '../logic/dong-bo.ts'
import { XuatBan } from './XuatBan.tsx'
import { tenFile } from '../logic/kho-noi-dung.ts'
import { XuongNet } from './XuongNet.tsx'
import '../tap-viet.css'
import { BieuTuong } from './BieuTuong.tsx'
import { MucGiongKem } from './GiongKem.tsx'

/** Số bản thu: đổi mỗi khi kho bản thu thay đổi (để vẽ lại tiến độ). */
function useSoBanThu(): number {
  return useSyncExternalStore(theoDoiKho, soBanThu)
}

/** Khu Quản trị nội dung: khoá bằng mã PIN, gồm Phòng thu và sao lưu bản thu. */
/**
 * `dl`: dữ liệu bé đang dùng. `dlGoc`: bản trên web, chưa đè chỗ ba mẹ sửa.
 * `lamMoi`: tính lại dữ liệu cho bé sau khi ba mẹ sửa.
 */
export function QuanTri(props: { dl: DuLieuApp; dlGoc: DuLieuApp; lamMoi: () => void; di: Di }) {
  const [mo, setMo] = useState(dangMo())
  const [trang, setTrang] = useState<'menu' | 'phong-thu' | 'sua' | 'xuat-ban' | 'xuong-net' | 'tao-giong'>('menu')

  const [dau, setDau] = useState<DauMan>()

  // Tự khoá khi để yên quá 10 phút; mọi lần chạm trong khu này gia hạn thêm.
  useEffect(() => {
    const id = setInterval(() => { if (!dangMo()) setMo(false) }, 15_000)
    const cham = () => giaHan()
    addEventListener('pointerdown', cham)
    addEventListener('keydown', cham)
    return () => { clearInterval(id); removeEventListener('pointerdown', cham); removeEventListener('keydown', cham) }
  }, [])

  if (!mo) return <KhungMan di={props.di} tieuDe="Quản trị nội dung" nguoiLon lui={{ nhan: 'Khu người lớn', ve: () => props.di('nguoi-lon') }}><CongPin moKhoa={() => setMo(true)} /></KhungMan>

  const lui = trang === 'sua' && dau ? { nhan: dau.nhan, ve: dau.ve } : trang === 'menu'
    ? { nhan: 'Khu người lớn', ve: () => props.di('nguoi-lon') }
    : { nhan: 'Quản trị', ve: () => setTrang('menu') }

  return (
    <KhungMan di={props.di} tieuDe={(trang === 'sua' && dau?.tieuDe) || { menu: 'Quản trị nội dung', 'phong-thu': 'Phòng thu', sua: 'Thêm, sửa bài học', 'xuat-ban': 'Đồng bộ GitHub', 'xuong-net': 'Xưởng nét', 'tao-giong': 'Tạo giọng đọc' }[trang]} nguoiLon lui={lui}>
      <section className="nguoi-lon quan-tri">
        {trang === 'menu' && <MenuQuanTri dl={props.dl} dlGoc={props.dlGoc} di={setTrang} khoa={() => { khoaLai(); setMo(false) }} />}
        {trang === 'phong-thu' && <PhongThu dl={props.dl} />}
        {trang === 'sua' && <SuaNoiDung dl={props.dlGoc} lamMoi={props.lamMoi} datDau={setDau} />}
        {trang === 'xuat-ban' && <XuatBan dl={props.dlGoc} />}
        {trang === 'tao-giong' && <TaoGiong dl={props.dl} />}
        {trang === 'xuong-net' && <XuongNet />}
      </section>
    </KhungMan>
  )
}

function CongPin(props: { moKhoa: () => void }) {
  const [daCo, setDaCo] = useState(coPin())
  const [pin, setPin] = useState('')
  const [pin2, setPin2] = useState('')
  const [bao, setBao] = useState<string>()
  const [quen, setQuen] = useState(false)

  const gui = async () => {
    if (daCo) {
      if (await kiemPin(pin)) props.moKhoa()
      else { setBao('Mã PIN chưa đúng.'); setPin('') }
      return
    }
    if (!pinHopLe(pin)) return setBao('Mã PIN gồm 4 đến 6 chữ số.')
    if (pin !== pin2) return setBao('Hai lần nhập chưa giống nhau.')
    await datPin(pin)
    props.moKhoa()
  }

  const o = (gt: string, dat: (s: string) => void, nhan: string, id: string) => (
    <>
      <label htmlFor={id}>{nhan}</label>
      <input id={id} type="password" inputMode="numeric" pattern="[0-9]*" autoComplete="off" maxLength={6} value={gt}
        onChange={(e) => { dat(e.target.value.replace(/\D/g, '')); setBao(undefined) }} />
    </>
  )

  return (
    <form className="cong" onSubmit={(e) => { e.preventDefault(); gui() }}>
      {daCo ? o(pin, setPin, 'Nhập mã PIN quản trị', 'pin') : (
        <>
          <p className="ghi-chu-nmo">Lần đầu vào: đặt mã PIN 4–6 số để bé không vào được khu sửa nội dung.</p>
          {o(pin, setPin, 'Mã PIN mới', 'pin')}
          {o(pin2, setPin2, 'Nhập lại mã PIN', 'pin2')}
        </>
      )}
      <button type="submit" className="nut-chinh">{daCo ? 'Mở' : 'Đặt mã'}</button>
      {bao && <p className="bao" role="alert">{bao}</p>}
      {daCo && (quen ? (
        <p className="ghi-chu-nmo">
          Xoá mã PIN để đặt lại? Bản thu và dữ liệu của bé vẫn giữ nguyên.{' '}
          <button type="button" onClick={() => { xoaPin(); setDaCo(false); setQuen(false); setPin('') }}>Xoá mã PIN</button>
        </p>
      ) : <button type="button" className="nut-chu" onClick={() => setQuen(true)}>Quên mã PIN?</button>)}
    </form>
  )
}

function MenuQuanTri(props: { dl: DuLieuApp; dlGoc: DuLieuApp; di: (t: 'phong-thu' | 'sua' | 'xuat-ban' | 'xuong-net' | 'tao-giong') => void; khoa: () => void }) {
  const so = useSoBanThu()
  const thieu = useChuThieu(props.dl).nhom.reduce((s, n) => s + n.chu.length, 0)
  const { cuoi: dongBoCuoi } = useDongBo()
  const coNhap = useFileCoNhap(props.dlGoc, null)
  const [bao, setBao] = useState<string>()
  const [doiPin, setDoiPin] = useState(false)
  const [pinMoi, setPinMoi] = useState('')

  const xuat = async () => {
    const { zip, so } = await taoGoiSaoLuu()
    const url = URL.createObjectURL(new Blob([zip as BlobPart], { type: 'application/zip' }))
    const a = document.createElement('a')
    a.href = url
    a.download = `ban-thu-luyen-doc-${new Date().toISOString().slice(0, 10)}.zip`
    a.click()
    setTimeout(() => URL.revokeObjectURL(url), 5000)
    setBao(`Đã xuất ${so} bản thu.`)
  }
  const nhap = async (f: File) => {
    setBao('Đang nhập, ba mẹ chờ một chút nhé…')
    try { setBao(`Đã nhập ${await nhapGoiSaoLuu(new Uint8Array(await f.arrayBuffer()), (xong, tong) => setBao(`Đang nhập ${xong}/${tong} bản thu, ba mẹ giữ màn hình này nhé…`))} bản thu.`) }
    catch (e) { setBao((e as Error).message) }
  }

  return (
    <>
      <h2>Thêm, sửa bài học</h2>
      <p>Thêm truyện, kỹ năng, từ, câu, bài học mới; sửa hoặc ẩn những gì đang có. Lưu xong bé dùng được ngay trên máy này.
        {coNhap.length > 0 && <> Đã sửa: {coNhap.map(tenFile).join(', ')}.</>}</p>
      {dongBoCuoi.loi && <p className="bao" role="alert">Đồng bộ GitHub chưa được: {dongBoCuoi.loi}</p>}
      <div className="hang-nut-nl">
        <button type="button" className="nut-chinh" onClick={() => props.di('sua')}>✏️ Thêm, sửa bài học</button>
        <button type="button" onClick={() => props.di('xuat-ban')}>☁️ Đồng bộ GitHub</button>
      </div>

      <h2>Phòng thu</h2>
      <p>Thu giọng ba mẹ đọc âm, vần, tiếng, từ và câu để thay giọng máy. Đã thu: <strong>{so}</strong> bản.</p>
      <button type="button" className="nut-chinh" onClick={() => props.di('phong-thu')}><BieuTuong ten="mic" /> Vào Phòng thu</button>

      <h2>Tạo giọng đọc</h2>
      <p>Thêm bài học, câu chuyện hay phần mới thì tạo giọng Kim Ngân cho từ, câu chưa có bản thu.{' '}
        {thieu ? <>Còn thiếu: <strong>{thieu}</strong> mục.</> : 'Hiện không thiếu mục nào.'}</p>
      <button type="button" className="nut-chinh" onClick={() => props.di('tao-giong')}><BieuTuong ten="loa" /> Tạo giọng đọc</button>

      <h2>Xưởng nét</h2>
      <p>Xem và sửa hình nét mẫu cho phần Tập viết: nét cơ bản, chữ cái, chữ số, dấu thanh.</p>
      <button type="button" className="nut-chinh" onClick={() => props.di('xuong-net')}>✏️ Vào Xưởng nét</button>

      <MucGiongKem />

      <h2>Sao lưu bản thu</h2>
      <p className="ghi-chu-nmo">Bản thu đang lưu trong trình duyệt của máy này. Xoá dữ liệu trình duyệt là mất, nên thỉnh thoảng xuất gói .zip để giữ.
        Muốn dùng trên máy khác thì nhập gói đó vào.</p>
      <div className="hang-nut-nl">
        <button type="button" onClick={xuat} disabled={!so}>⬇️ Xuất gói bản thu (.zip)</button>
        <label className="nut-file">⬆️ Nhập gói bản thu
          <input type="file" accept=".zip,application/zip" onChange={(e) => { const f = e.target.files?.[0]; if (f) nhap(f); e.target.value = '' }} />
        </label>
      </div>
      {bao && <p className="bao" role="status">{bao}</p>}

      <h2>Bảo vệ</h2>
      <div className="hang-nut-nl">
        <button type="button" onClick={props.khoa}><BieuTuong ten="khoa" /> Khoá ngay</button>
        {doiPin ? (
          <form onSubmit={async (e) => { e.preventDefault(); if (!pinHopLe(pinMoi)) return setBao('Mã PIN gồm 4 đến 6 chữ số.'); await datPin(pinMoi); setDoiPin(false); setPinMoi(''); setBao('Đã đổi mã PIN.') }}>
            <input type="password" inputMode="numeric" aria-label="Mã PIN mới" maxLength={6} value={pinMoi} onChange={(e) => setPinMoi(e.target.value.replace(/\D/g, ''))} />
            <button type="submit">Lưu</button>
          </form>
        ) : <button type="button" onClick={() => setDoiPin(true)}>Đổi mã PIN</button>}
      </div>
      <p className="ghi-chu-nmo">Khu này tự khoá sau 10 phút không dùng.</p>
    </>
  )
}

type TrangThai =
  | { loai: 'cho' }
  | { loai: 'dang-thu' }
  | { loai: 'dang-xu-ly' }
  | { loai: 'nghe-lai'; wav: Blob; url: string; giay: number; nhanXet: NhanXet[] }
  | { loai: 'loi'; bao: string }

function PhongThu(props: { dl: DuLieuApp }) {
  const td = useTienDo()
  const so = useSoBanThu()
  const khoHinh = useKhoHinh()
  const tatCa = useMemo(() => lapDanhSachThu(props.dl, td.loTrinh, khoHinh), [props.dl, td.loTrinh, khoHinh])
  const [idNhom, setIdNhom] = useState(tatCa[0]?.id)
  const [chiChuaThu, setChiChuaThu] = useState(true)
  const [viTri, setViTri] = useState(0)
  const [tt, setTt] = useState<TrangThai>({ loai: 'cho' })
  const [mic, setMic] = useState<MediaStream>()
  const luot = useRef<LuotThu | undefined>(undefined)

  const nhom = tatCa.find((n) => n.id === idNhom) ?? tatCa[0]
  // Danh sách đang đi: chỉ mục chưa thu (giữ mục đang đứng để không nhảy khi vừa lưu).
  const [dangDung, setDangDung] = useState<string>()
  const ds = useMemo(
    () => nhom.muc.filter((m) => !chiChuaThu || !daThu(m.chu) || m.chu === dangDung),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [nhom, chiChuaThu, so, dangDung],
  )
  const muc = ds[Math.min(viTri, ds.length - 1)]
  useEffect(() => { setDangDung(muc?.chu) }, [muc?.chu])

  useEffect(() => () => { mic?.getTracks().forEach((t) => t.stop()) }, [mic])
  useEffect(() => () => { if (tt.loai === 'nghe-lai') URL.revokeObjectURL(tt.url) }, [tt])

  const chonNhom = (id: string) => { setIdNhom(id); setViTri(0); setDangDung(undefined); setTt({ loai: 'cho' }) }
  const di = (buoc: number) => { setViTri((v) => Math.max(0, Math.min(ds.length - 1, Math.min(v, ds.length - 1) + buoc))); setTt({ loai: 'cho' }) }

  const batMic = async () => {
    try { setMic(await moMicro()) } catch { setTt({ loai: 'loi', bao: 'Máy chưa cho dùng micro. Cho phép micro trong cài đặt trình duyệt rồi thử lại.' }) }
  }

  const batDau = () => {
    if (!mic || tt.loai === 'dang-thu' || tt.loai === 'dang-xu-ly') return
    dungDoc()
    luot.current = batDauThu(mic)
    setTt({ loai: 'dang-thu' })
  }
  const ketThuc = async () => {
    const l = luot.current
    if (!l || !muc) return
    luot.current = undefined
    setTt({ loai: 'dang-xu-ly' })
    try {
      const { kenh, tanSo } = await giaiMa(await l.dung())
      const kq = xuLyBanThu(kenh, tanSo, nhom.toiDaGiay)
      const wav = new Blob([kq.wav], { type: 'audio/wav' })
      const url = URL.createObjectURL(wav)
      setTt({ loai: 'nghe-lai', wav, url, giay: kq.giay, nhanXet: kq.nhanXet })
      if (!kq.nhanXet.includes('khong-co-tieng')) new Audio(url).play().catch(() => {})
    } catch {
      setTt({ loai: 'loi', bao: 'Không đọc được bản thu. Thử giữ nút lâu hơn một chút.' })
    }
  }
  const giu = async () => {
    if (tt.loai !== 'nghe-lai' || !muc) return
    await luuThuAm(muc.chu, { wav: tt.wav, giay: tt.giay, luc: Date.now() })
    setTt({ loai: 'cho' })
    if (chiChuaThu) setDangDung(undefined) // mục vừa lưu rời danh sách, vị trí giữ nguyên = mục kế
    else di(1)
  }
  const ngheBanDaThu = async () => {
    const b = muc && await layBanThu(muc.chu)
    if (b) { const u = URL.createObjectURL(b.wav); const a = new Audio(u); a.onended = () => URL.revokeObjectURL(u); a.play().catch(() => {}) }
  }

  // Phím tắt trên máy tính: giữ Space để thu, Enter giữ bản thu, ← → đổi mục.
  const phim = useRef({ batDau, ketThuc, giu, di })
  phim.current = { batDau, ketThuc, giu, di }
  useEffect(() => {
    const xuong = (e: KeyboardEvent) => {
      if ((e.target as HTMLElement).tagName === 'INPUT' || (e.target as HTMLElement).tagName === 'SELECT') return
      if (e.code === 'Space') { e.preventDefault(); if (!e.repeat) phim.current.batDau() }
      else if (e.key === 'Enter') { e.preventDefault(); phim.current.giu() }
      else if (e.key === 'ArrowRight') phim.current.di(1)
      else if (e.key === 'ArrowLeft') phim.current.di(-1)
    }
    const len = (e: KeyboardEvent) => { if (e.code === 'Space') { e.preventDefault(); phim.current.ketThuc() } }
    addEventListener('keydown', xuong)
    addEventListener('keyup', len)
    return () => { removeEventListener('keydown', xuong); removeEventListener('keyup', len) }
  }, [])

  const tienDo = (n: NhomThu) => `${n.muc.filter((m) => daThu(m.chu)).length}/${n.muc.length}`

  return (
    <>
      <div className="hang-nut-nl">
        <label>Nhóm{' '}
          <select value={nhom.id} onChange={(e) => chonNhom(e.target.value)}>
            {[1, 2, 3, 4].map((dot) => (
              <optgroup key={dot} label={['', 'Đợt 1 – cốt lõi đánh vần', 'Đợt 2 – theo bài', 'Đợt 3 – từ và câu', 'Đợt 4 – lời khen, lời dẫn'][dot]}>
                {tatCa.filter((n) => n.dot === dot).map((n) => <option key={n.id} value={n.id}>{n.ten} ({tienDo(n)})</option>)}
              </optgroup>
            ))}
          </select>
        </label>
        <label><input type="checkbox" checked={chiChuaThu} onChange={(e) => { setChiChuaThu(e.target.checked); setViTri(0) }} /> Chỉ hiện mục chưa thu</label>
      </div>

      <div className="the-thu" aria-live="polite">
        {!muc ? (
          <p>Nhóm này đã thu xong. Chọn nhóm khác nhé.</p>
        ) : (
          <>
            <p className="dem-thu">{nhom.ten} · mục {Math.min(viTri, ds.length - 1) + 1}/{ds.length} · nhóm đã thu {tienDo(nhom)}</p>
            <p className="chu-thu" lang="vi">{muc.chu}</p>
            {muc.goiY && <p className="ghi-chu-nmo">{muc.goiY}</p>}
            {daThu(muc.chu) && tt.loai === 'cho' && (
              <p className="hang-nut-nl">✓ Đã có bản thu.
                <button type="button" onClick={ngheBanDaThu}><BieuTuong ten="tiep" /> Nghe</button>
                <button type="button" onClick={() => xoaThuAm(muc.chu)}>Xoá</button>
              </p>
            )}

            {!mic ? (
              <button type="button" className="nut-chinh" onClick={batMic}><BieuTuong ten="mic" /> Bật micro</button>
            ) : (
              <button type="button" className={`nut-thu ${tt.loai === 'dang-thu' ? 'dang-thu' : ''}`} disabled={tt.loai === 'dang-xu-ly'}
                onPointerDown={(e) => { e.currentTarget.setPointerCapture(e.pointerId); batDau() }}
                onPointerUp={ketThuc} onPointerCancel={ketThuc} onContextMenu={(e) => e.preventDefault()}>
                {tt.loai === 'dang-thu' ? '🔴 Đang thu… thả ra để dừng' : tt.loai === 'dang-xu-ly' ? '⏳' : '🎙️ Giữ để thu'}
              </button>
            )}

            {tt.loai === 'nghe-lai' && (
              <div className="ket-qua-thu">
                <audio src={tt.url} controls />
                <span>{tt.giay.toFixed(1)} giây</span>
                {tt.nhanXet.map((n) => <p key={n} className="bao">⚠️ {LOI_NHAN_XET[n]}</p>)}
                <div className="hang-nut-nl">
                  <button type="button" className="nut-chinh" onClick={giu} disabled={tt.nhanXet.includes('khong-co-tieng')}>✓ Giữ</button>
                  <button type="button" onClick={() => setTt({ loai: 'cho' })}>↺ Thu lại</button>
                </div>
              </div>
            )}
            {tt.loai === 'loi' && <p className="bao" role="alert">{tt.bao}</p>}

            <div className="hang-nut-nl dieu-huong-thu">
              <button type="button" onClick={() => di(-1)} disabled={viTri <= 0}>← Mục trước</button>
              <button type="button" onClick={() => di(1)} disabled={viTri >= ds.length - 1}>Bỏ qua →</button>
            </div>
          </>
        )}
      </div>
      <p className="ghi-chu-nmo">Máy tính: giữ phím cách để thu, Enter để giữ, mũi tên để đổi mục. Thu ở chỗ yên tĩnh, cách micro một gang tay, đọc như khi dạy bé.</p>

      <NgheThuDanhVan dl={props.dl} />
    </>
  )
}

/** Nghe thử một tiếng được đánh vần bằng các bản đã thu (chỗ chưa thu dùng giọng máy). */
function NgheThuDanhVan(props: { dl: DuLieuApp }) {
  const [tieng, setTieng] = useState('bà')
  const [bao, setBao] = useState<string>()
  const nghe = () => {
    const t = props.dl.tieng.find((x) => x.tieng === tieng.trim().toLowerCase().normalize('NFC'))
    const kq = t && chayMayGhep(props.dl, t.amDau, t.van, t.thanh)
    if (!kq?.hopLe) return setBao('Không tìm thấy tiếng này.')
    const nhip = [...kq.nhipVan, ...kq.nhip]
    const thieu = nhip.filter((n) => !daThu(n))
    setBao(thieu.length ? `Chưa thu: ${thieu.join(', ')} (đang dùng giọng máy)` : `${nhip.join(' – ')}: đã thu đủ.`)
    doc(nhip)
  }
  return (
    <>
      <h2>Nghe thử đánh vần</h2>
      <form className="hang-nut-nl" onSubmit={(e) => { e.preventDefault(); nghe() }}>
        <input aria-label="Tiếng muốn nghe" value={tieng} onChange={(e) => { setTieng(e.target.value); setBao(undefined) }} />
        <button type="submit"><BieuTuong ten="loa" /> Nghe</button>
      </form>
      {bao && <p className="ghi-chu-nmo">{bao}</p>}
    </>
  )
}
