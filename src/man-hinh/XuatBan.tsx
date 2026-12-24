import { useEffect, useRef, useState } from 'react'
import type { DuLieuApp } from '../du-lieu.ts'
import { ghepNhap } from '../logic/ghep-nhap.ts'
import { tenFile } from '../logic/kho-noi-dung.ts'
import { danhSachDaThu, layBanThu, thuAmNgay } from '../logic/kho-thu-am.ts'
import { demThayDoi, giongNhau, kiemTraNhap, layGocNhap, layLuuY, taiGoc, tatCaNhap } from '../logic/noi-dung-nhap.ts'
import { layCauHinh, luuCauHinh, thuToken, xoaToken, xuatBan, type TepXuatBan } from '../logic/xuat-ban.ts'
import { BieuTuong } from './BieuTuong.tsx'

/** Bảng CSV đếm theo dòng, nội dung ba mẹ đếm theo mục. */
const donVi = (file: string) => (file.endsWith('.json') ? 'mục' : 'dòng')

const KHOA_DA_XUAT_AM = 'luyen-doc:da-xuat-ban-am'
const KHOA_PR_CUOI = 'luyen-doc:pr-xuat-ban-cuoi'

const daXuatAm = (): Record<string, number> => { try { return JSON.parse(localStorage.getItem(KHOA_DA_XUAT_AM) ?? '{}') } catch { return {} } }

/** Bản thu chưa xuất bản lần nào, hoặc thu lại sau lần xuất bản trước. */
async function banThuCanXuat(_dl: DuLieuApp): Promise<{ chu: string; luc: number; ten: string }[]> {
  const da = daXuatAm()
  const kq: { chu: string; luc: number; ten: string }[] = []
  for (const chu of await danhSachDaThu()) {
    if (chu.includes('/')) continue
    const b = await layBanThu(chu)
    if (b?.wav.type === 'audio/mpeg') continue // giọng tạo sẵn: chỉ dùng trên máy này, không đăng công khai
    if (!b) continue
    const ten = `${chu}.wav`
    if ((da[chu] ?? 0) >= b.luc) continue
    kq.push({ chu, luc: b.luc, ten })
  }
  return kq
}

export function XuatBan(props: { dl: DuLieuApp }) {
  const [ch, setCh] = useState(layCauHinh())
  const [tokenNhap, setTokenNhap] = useState('')
  const [tokenOk, setTokenOk] = useState<string>()
  const [thayDoi, setThayDoi] = useState<{ file: string; them: number; bo: number }[]>()
  const [loi, setLoi] = useState<string[]>([])
  const [banThu, setBanThu] = useState<{ chu: string; luc: number; ten: string }[]>([])
  const [chon, setChon] = useState<ReadonlySet<string>>(new Set())
  const [moTa, setMoTa] = useState('')
  const [dang, setDang] = useState(false)
  const [bao, setBao] = useState<string>()
  const [prCuoi, setPrCuoi] = useState(localStorage.getItem(KHOA_PR_CUOI) ?? undefined)

  useEffect(() => {
    const files = tatCaNhap(props.dl)
    setLoi(kiemTraNhap(props.dl, files))
    Promise.all(Object.entries(files).map(async ([file, n]) => ({ file, ...demThayDoi(await taiGoc(file).catch(() => ''), n, file) })))
      .then(setThayDoi)
    banThuCanXuat(props.dl).then(setBanThu)
  }, [props.dl])

  useEffect(() => {
    if (!ch.token) return
    thuToken(ch).then(setTokenOk, (e: Error) => { setTokenOk(undefined); setBao(e.message) })
  }, [ch])

  const luuToken = async () => {
    const moi = { ...ch, token: tokenNhap.trim() }
    setBao(undefined)
    try { setTokenOk(await thuToken(moi)); luuCauHinh(moi); setCh(moi); setTokenNhap('') }
    catch (e) { setBao((e as Error).message) }
  }

  const xuat = async () => {
    setDang(true)
    setBao(undefined)
    try {
      const xuatAm = banThu.filter((b) => chon.has(b.chu))
      const tieuDe = `Nội dung từ khu Quản trị (${new Date().toLocaleDateString('vi-VN')})`
      const url = await xuatBan(ch, async (docMoiNhat) => {
        const tep: TepXuatBan[] = []
        const dong: string[] = []
        const luuY: string[] = []
        const daGhep: Record<string, string> = {}
        // Ghép với bản mới nhất trên GitHub, để không ghi đè nội dung thêm sau khi bắt đầu nháp.
        for (const [f, n] of Object.entries(tatCaNhap(props.dl))) {
          const moi = await docMoiNhat(`content/${f}`)
          const kq = ghepNhap(f, layGocNhap(f) ?? await taiGoc(f), n, moi)
          if (giongNhau(kq.noiDung, moi)) continue
          daGhep[f] = kq.noiDung
          luuY.push(...layLuuY(f), ...kq.luuY)
          tep.push({ duongDan: `content/${f}`, noiDung: kq.noiDung.endsWith('\n') ? kq.noiDung : kq.noiDung + '\n' })
          const t = demThayDoi(moi, kq.noiDung, f)
          dong.push(`- \`content/${f}\`: ${t.them} ${donVi(f)} mới/sửa, ${t.bo} ${donVi(f)} bỏ`)
        }
        const loiGhep = kiemTraNhap(props.dl, daGhep)
        if (loiGhep.length) throw new Error(`Ghép với bản mới trên GitHub còn lỗi, chưa gửi gì: ${loiGhep.slice(0, 5).join('; ')}`)
        let soAm = 0
        for (const b of xuatAm) {
          const ban = await layBanThu(b.chu)
          if (!ban) continue
          tep.push({ duongDan: `public/am-thanh/${b.ten}`, noiDung: new Uint8Array(await ban.wav.arrayBuffer()) })
          soAm++
        }
        if (soAm) dong.push(`- ${soAm} bản thu giọng trong \`public/am-thanh/\``)
        const xemLai = luuY.length ? `\n\nCần xem lại, hai bên cùng sửa:\n${[...new Set(luuY)].map((l) => `- ${l}`).join('\n')}` : ''
        return { tep, moTa: `${moTa.trim() ? moTa.trim() + '\n\n' : ''}Thay đổi:\n${dong.join('\n')}${xemLai}\n\nTạo từ khu Quản trị nội dung của app. Merge PR này thì web cập nhật; bản nháp trên máy tự dọn khi web đã có bản mới.` }
      }, tieuDe)
      const da = daXuatAm()
      for (const b of xuatAm) da[b.chu] = b.luc
      localStorage.setItem(KHOA_DA_XUAT_AM, JSON.stringify(da))
      localStorage.setItem(KHOA_PR_CUOI, url)
      setPrCuoi(url)
      setChon(new Set())
      setBanThu(await banThuCanXuat(props.dl))
      setBao('Đã mở pull request. Ba mẹ xem lại trên GitHub rồi bấm Merge để web cập nhật.')
    } catch (e) {
      setBao((e as Error).message)
    } finally { setDang(false) }
  }

  const coGiDeXuat = (thayDoi?.length ?? 0) > 0 || chon.size > 0
  const luuY = (thayDoi ?? []).flatMap((t) => layLuuY(t.file))

  return (
    <>
      <h2>1. Kết nối GitHub</h2>
      {tokenOk ? (
        <p className="hang-nut-nl">✓ Đã kết nối {tokenOk}.
          <button type="button" onClick={() => { xoaToken(); setCh(layCauHinh()); setTokenOk(undefined) }}>Gỡ token khỏi máy này</button>
        </p>
      ) : (
        <>
          <p className="ghi-chu-nmo">Chỉ làm một lần trên máy dùng để quản trị.</p>
          <ol className="huong-dan">
            <li>Mở <a href="https://github.com/settings/personal-access-tokens/new" target="_blank" rel="noreferrer">GitHub → tạo fine-grained token</a>.</li>
            <li>Expiration: 90 ngày. Repository access: <strong>Only select repositories</strong> → chọn <strong>{ch.repo.split('/')[1]}</strong>.</li>
            <li>Permissions → Repository permissions: <strong>Contents: Read and write</strong> và <strong>Pull requests: Read and write</strong>.</li>
            <li>Bấm Generate token, chép token rồi dán vào ô dưới.</li>
          </ol>
          <form className="hang-nut-nl" onSubmit={(e) => { e.preventDefault(); luuToken() }}>
            <input type="password" aria-label="Token GitHub" placeholder="github_pat_…" value={tokenNhap} onChange={(e) => setTokenNhap(e.target.value)} size={30} autoComplete="off" />
            <button type="submit" disabled={!tokenNhap.trim()}>Lưu và thử</button>
          </form>
          <p className="ghi-chu-nmo">Token chỉ lưu trên máy này. Mất máy thì vào GitHub xoá token đó.</p>
        </>
      )}

      <h2>2. Xem thay đổi</h2>
      {!thayDoi ? <p>⏳</p> : thayDoi.length === 0 ? <p>Chưa sửa gì.</p> : (
        <ul>{thayDoi.map((t) => <li key={t.file}>{tenFile(t.file)}: {t.them} {donVi(t.file)} mới/sửa, {t.bo} {donVi(t.file)} bỏ</li>)}</ul>
      )}
      {(thayDoi?.length ?? 0) > 0 && <p className="ghi-chu-nmo">⚠️ Nội dung đưa lên web thì ai cũng xem được. Có tên thật hay chuyện riêng của bé thì đừng đăng, chỉ dùng trên máy hoặc chép bằng gói nội dung.</p>}
      {luuY.length > 0 && (
        <div className="bao" role="status"><strong>Chỗ ba mẹ và bản web cùng sửa, nên xem lại trong Thêm, sửa bài học:</strong>
          <ul>{luuY.slice(0, 15).map((l) => <li key={l}>{l}</li>)}</ul>
        </div>
      )}
      {loi.length > 0 && (
        <div className="bao" role="alert"><strong>Còn {loi.length} lỗi, sửa xong mới xuất bản được:</strong>
          <ul>{loi.slice(0, 15).map((l) => <li key={l}>{l}</li>)}</ul>
        </div>
      )}

      <h2>3. Chọn bản thu giọng</h2>
      <ChonBanThu ds={banThu} chon={chon} dat={setChon} />

      <h2>4. Xuất bản</h2>
      <label>Ghi chú cho lần này (không bắt buộc)<br />
        <textarea value={moTa} onChange={(e) => setMoTa(e.target.value)} rows={2} cols={40} />
      </label>
      <p>
        <button type="button" className="nut-chinh" disabled={!tokenOk || !coGiDeXuat || loi.length > 0 || dang} onClick={xuat}>
          {dang ? '⏳ Đang gửi…' : '🚀 Xuất bản (mở pull request)'}
        </button>
      </p>
      {bao && <p className="bao" role="status">{bao}</p>}
      {prCuoi && <p>Lần xuất bản gần nhất: <a href={prCuoi} target="_blank" rel="noreferrer">{prCuoi}</a></p>}
    </>
  )
}

const HIEN_TOI_DA = 200

/** Nghe lại rồi chọn từng bản thu để đăng. Mặc định không chọn bản nào. */
function ChonBanThu(props: { ds: { chu: string }[]; chon: ReadonlySet<string>; dat: (c: ReadonlySet<string>) => void }) {
  const [tim, setTim] = useState('')
  const loa = useRef<HTMLAudioElement>(undefined)
  useEffect(() => () => loa.current?.pause(), [])
  if (!props.ds.length) return <p>Không có bản thu nào chưa đăng.</p>

  const nghe = (chu: string) => {
    const url = thuAmNgay(chu)
    if (!url) return
    loa.current?.pause()
    loa.current = new Audio(url)
    loa.current.play().catch(() => {})
  }
  const loc = tim.normalize('NFC').trim().toLowerCase()
  const khop = props.ds.filter((b) => b.chu.includes(loc))
  const hien = khop.slice(0, HIEN_TOI_DA)
  const doi = (chu: string[], co: boolean) => {
    const moi = new Set(props.chon)
    for (const c of chu) { if (co) moi.add(c); else moi.delete(c) }
    props.dat(moi)
  }
  return (
    <>
      <p className="ghi-chu-nmo">⚠️ Repo đang để công khai: bản đã đăng thì ai có đường dẫn cũng nghe được, xoá đi vẫn còn trong lịch sử GitHub. Bản không chọn chỉ ở trên máy này (và trong gói .zip).</p>
      <p role="status">Đã chọn <strong>{props.chon.size}</strong> trong {props.ds.length} bản thu chưa đăng.</p>
      <div className="hang-nut-nl">
        <input aria-label="Tìm bản thu" placeholder="Tìm…" value={tim} onChange={(e) => setTim(e.target.value)} />
        <button type="button" disabled={!hien.length} onClick={() => doi(hien.map((b) => b.chu), true)}>Chọn {hien.length} bản đang hiện</button>
        <button type="button" disabled={!props.chon.size} onClick={() => props.dat(new Set())}>Bỏ chọn hết</button>
      </div>
      <ul className="ds-sua ds-ban-thu">
        {hien.map(({ chu }) => (
          <li key={chu}>
            <label><input type="checkbox" checked={props.chon.has(chu)} onChange={(e) => doi([chu], e.target.checked)} /> {chu}</label>
            <button type="button" aria-label={`Nghe ${chu}`} onClick={() => nghe(chu)}><BieuTuong ten="tiep" /></button>
          </li>
        ))}
      </ul>
      {khop.length > hien.length && <p className="ghi-chu-nmo">Đang hiện {HIEN_TOI_DA} bản đầu, dùng ô tìm để lọc.</p>}
    </>
  )
}
