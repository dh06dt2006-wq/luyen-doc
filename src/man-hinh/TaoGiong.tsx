import { useEffect, useMemo, useRef, useState, useSyncExternalStore } from 'react'
import type { DuLieuApp } from '../du-lieu.ts'
import type { KhoHinh } from '../engine/nhin-hinh.ts'
import { catMp3 } from '../lib/cat-mp3.ts'
import { giaHan } from '../lib/ma-pin.ts'
import { giaiMa } from '../lib/thu-micro.ts'
import { vungCoTieng } from '../lib/xu-ly-am.ts'
import { lapDanhSachThu } from '../logic/danh-sach-thu.ts'
import { daThu, layBanThu, luuThuAm, soBanThu, theoDoiKho, thuAmNgay, xoaThuAm } from '../logic/kho-thu-am.ts'
import { apDungNhap, tatCaNhap } from '../logic/noi-dung-nhap.ts'
import { taiKhoHinh } from '../logic/nhin-hinh.ts'
import { chayHang, goiFpt, layKhoaFpt, luuKhoaFpt, timChuThieu, uocTinhUSD, xoaKhoaFpt } from '../logic/tao-giong.ts'
import { boThieu, cacCauThieu } from '../logic/thieu-giong.ts'
import { useTienDo } from '../logic/tien-do.ts'
import { BieuTuong } from './BieuTuong.tsx'

const usd = (n: number) => `${n < 0.01 ? 'dưới 0,01' : `khoảng ${n.toLocaleString('vi-VN', { maximumFractionDigits: 2 })}`} USD`

/** Nội dung app kể cả bản nháp chưa xuất bản, để tạo giọng cho bài vừa thêm. */
function dlKemNhap(dl: DuLieuApp): DuLieuApp {
  try { return apDungNhap(dl, tatCaNhap(dl)) } catch { return dl }
}

/** Số bản thu, báo chậm 0,3 giây: nhập gói hay tạo hàng loạt đổi kho liên tục, lọc lại mỗi lần sẽ chậm máy. */
function useSoCham(): number {
  const so = useSyncExternalStore(theoDoiKho, soBanThu)
  const [cham, setCham] = useState(so)
  useEffect(() => { const h = setTimeout(() => setCham(so), 300); return () => clearTimeout(h) }, [so])
  return cham
}

/** Kho của trò Nhìn hình (file riêng); chưa tải được thì tạm thiếu nhóm đó. */
export function useKhoHinh(): KhoHinh | undefined {
  const [kho, setKho] = useState<KhoHinh>()
  useEffect(() => { taiKhoHinh().then(setKho, () => {}) }, [])
  return kho
}

/** Các nhóm từ, câu chưa có bản thu (tự tính lại khi kho bản thu thay đổi). */
export function useChuThieu(dl: DuLieuApp) {
  const so = useSoCham()
  const loTrinh = useTienDo().loTrinh
  const [lan, setLan] = useState(0)
  // Danh sách đầy đủ chỉ lập một lần; kho đổi (nhập gói, đang tạo) thì chỉ lọc lại cho nhẹ.
  const khoHinh = useKhoHinh()
  const canCo = useMemo(() => lapDanhSachThu(dlKemNhap(dl), loTrinh, khoHinh), [dl, loTrinh, khoHinh])
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const nhom = useMemo(() => timChuThieu(canCo, daThu, cacCauThieu()), [canCo, so, lan])
  return { nhom, tinhLai: () => setLan((x) => x + 1) }
}

async function taoMot(chu: string, khoa: string, tin?: AbortSignal): Promise<void> {
  const cu = await layBanThu(chu)
  if (cu && cu.wav.type !== 'audio/mpeg') throw new Error('Đã có bản ba mẹ tự thu, app không thay.')
  const goc = await goiFpt(chu, khoa, { tin })
  const { kenh, tanSo } = await giaiMa(new Blob([goc as BlobPart], { type: 'audio/mpeg' }))
  const vung = vungCoTieng(kenh[0], tanSo)
  if (!vung) throw new Error('FPT trả về file không có tiếng.')
  const { du, giay } = catMp3(goc, vung.tu, vung.den)
  await luuThuAm(chu, { wav: new Blob([du as BlobPart], { type: 'audio/mpeg' }), giay, luc: Date.now(), tuTao: true })
  giaHan() // đang tạo thì khu Quản trị không tự khoá
}

export function TaoGiong(props: { dl: DuLieuApp }) {
  const { nhom, tinhLai } = useChuThieu(props.dl)
  const [khoa, setKhoa] = useState(layKhoaFpt())
  const [khoaNhap, setKhoaNhap] = useState('')
  const [bo, setBo] = useState<Set<string>>(new Set())
  const [tienDo, setTienDo] = useState<{ xong: number; tong: number }>()
  const [vuaTao, setVuaTao] = useState<string[]>([])
  const [rieng, setRieng] = useState('')
  const [bao, setBao] = useState<string>()
  const huy = useRef<AbortController | undefined>(undefined)
  const loa = useRef<HTMLAudioElement | undefined>(undefined)
  useEffect(() => () => { huy.current?.abort(); loa.current?.pause() }, [])

  const chon = nhom.filter((n) => !bo.has(n.id)).flatMap((n) => n.chu)
  const dang = tienDo !== undefined

  const tao = async (ds: string[]) => {
    if (dang || !ds.length) return
    const ac = new AbortController()
    huy.current = ac
    setBao(undefined)
    setTienDo({ xong: 0, tong: ds.length })
    const kq = await chayHang(ds, async (chu) => {
      await taoMot(chu, khoa, ac.signal)
      setVuaTao((v) => [chu, ...v.filter((x) => x !== chu)])
      setTienDo((t) => t && { ...t, xong: t.xong + 1 })
    }, ac.signal)
    boThieu(daThu)
    tinhLai()
    setTienDo(undefined)
    setBao([
      `Đã tạo ${kq.xong} bản.`,
      kq.dung ?? (ac.signal.aborted ? 'Đã dừng, bấm tạo để làm tiếp.' : ''),
      kq.loi.length ? `Chưa tạo được: ${kq.loi.slice(0, 5).map((l) => `“${l.chu}” (${l.bao})`).join('; ')}` : '',
    ].filter(Boolean).join(' '))
  }

  const nghe = (chu: string) => {
    const url = thuAmNgay(chu)
    if (!url) return
    loa.current?.pause()
    loa.current = new Audio(url)
    loa.current.play().catch(() => {})
  }

  if (!khoa) {
    return (
      <>
        <h2>Kết nối FPT.AI</h2>
        <p>App dùng giọng Kim Ngân của FPT.AI để đọc từ, câu chưa có bản thu. Dán khoá API của tài khoản FPT.AI vào đây, chỉ làm một lần trên máy này.</p>
        <form className="hang-nut-nl" onSubmit={(e) => { e.preventDefault(); luuKhoaFpt(khoaNhap); setKhoa(khoaNhap.trim()); setKhoaNhap('') }}>
          <input type="password" aria-label="Khoá API FPT.AI" value={khoaNhap} onChange={(e) => setKhoaNhap(e.target.value)} size={30} autoComplete="off" />
          <button type="submit" disabled={!khoaNhap.trim()}>Lưu khoá</button>
        </form>
        <p className="ghi-chu-nmo">Khoá chỉ lưu trên máy này. FPT tính tiền theo số chữ; app luôn báo ước tính trước khi tạo.</p>
      </>
    )
  }

  return (
    <>
      <h2>Từ, câu chưa có giọng đọc</h2>
      {nhom.length === 0 ? <p>✓ Mọi từ, câu đều đã có giọng đọc.</p> : (
        <>
          <p>Gồm bài học và truyện mới, cả bản nháp chưa xuất bản, và những câu app vừa phải đọc bằng giọng máy.</p>
          <ul className="ds-sua">
            {nhom.map((n) => (
              <li key={n.id}>
                <input type="checkbox" id={`tg-${n.id}`} disabled={dang} checked={!bo.has(n.id)}
                  onChange={(e) => setBo((s) => { const m = new Set(s); if (e.target.checked) m.delete(n.id); else m.add(n.id); return m })} />
                <details>
                  <summary><label htmlFor={`tg-${n.id}`}>{n.ten}</label>: {n.chu.length} mục, {usd(uocTinhUSD(n.chu))}</summary>
                  <p className="ghi-chu-nmo">{n.chu.slice(0, 100).join(' · ')}{n.chu.length > 100 && ` … và ${n.chu.length - 100} mục nữa`}</p>
                  {n.id === 'da-nghe' && <button type="button" disabled={dang} onClick={() => { boThieu((c) => n.chu.includes(c)); tinhLai() }}>Bỏ hết khỏi danh sách</button>}
                </details>
              </li>
            ))}
          </ul>
        </>
      )}
      {dang ? (
        <div className="hang-nut-nl" role="status">
          <progress value={tienDo.xong} max={tienDo.tong} /> Đang tạo {tienDo.xong}/{tienDo.tong}, ba mẹ giữ màn hình này mở nhé.
          <button type="button" onClick={() => huy.current?.abort()}>Dừng</button>
        </div>
      ) : chon.length > 0 && (
        <button type="button" className="nut-chinh" onClick={() => tao(chon)}>
          Tạo {chon.length} bản ({usd(uocTinhUSD(chon))})
        </button>
      )}
      {bao && <p className="bao" role="status">{bao}</p>}

      <h2>Tạo một từ hoặc câu</h2>
      <p className="ghi-chu-nmo">Dùng khi muốn tạo lại chữ nghe chưa đúng. Gõ đúng như trong bài.</p>
      <form className="hang-nut-nl" onSubmit={(e) => { e.preventDefault(); const c = rieng.trim(); setRieng(''); tao([c]) }}>
        <input aria-label="Từ hoặc câu cần tạo" value={rieng} maxLength={200} onChange={(e) => setRieng(e.target.value)} size={30} />
        <button type="submit" disabled={dang || !rieng.trim()}>Tạo</button>
      </form>

      {vuaTao.length > 0 && (
        <>
          <h2>Nghe lại bản vừa tạo</h2>
          <ul className="ds-sua ds-giong">
            {vuaTao.slice(0, 100).map((c) => (
              <li key={c}>
                <button type="button" aria-label={`Nghe ${c}`} onClick={() => nghe(c)}><BieuTuong ten="tiep" /></button>
                <button type="button" aria-label={`Tạo lại ${c}`} disabled={dang} onClick={() => tao([c])}><BieuTuong ten="choi-lai" /></button>
                <button type="button" aria-label={`Xoá ${c}`} disabled={dang} onClick={async () => { await xoaThuAm(c); setVuaTao((v) => v.filter((x) => x !== c)) }}>🗑️</button>
                <span lang="vi">{c}</span>
              </li>
            ))}
          </ul>
          {vuaTao.length > 100 && <p className="ghi-chu-nmo">Đang hiện 100 bản mới nhất trong {vuaTao.length} bản.</p>}
        </>
      )}

      <p className="ghi-chu-nmo">
        Giọng tạo ra chỉ nằm trên máy này. Muốn dùng trên máy khác: ra màn Quản trị, bấm Xuất gói bản thu rồi nhập gói đó ở máy kia.{' '}
        <button type="button" disabled={dang} onClick={() => { xoaKhoaFpt(); setKhoa('') }}>Gỡ khoá FPT khỏi máy này</button>
      </p>
    </>
  )
}
