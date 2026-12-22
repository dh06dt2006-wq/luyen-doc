import { useEffect, useState } from 'react'
import type { DuLieuApp } from '../du-lieu.ts'
import { danhSachDaThu, layBanThu } from '../logic/kho-thu-am.ts'
import { demThayDoi, kiemTraNhap, taiGoc, tatCaNhap } from '../logic/noi-dung-nhap.ts'
import { layCauHinh, luuCauHinh, thuToken, xoaToken, xuatBan, type TepXuatBan } from '../logic/xuat-ban.ts'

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
  const [kemBanThu, setKemBanThu] = useState(false)
  const [moTa, setMoTa] = useState('')
  const [dang, setDang] = useState(false)
  const [bao, setBao] = useState<string>()
  const [prCuoi, setPrCuoi] = useState(localStorage.getItem(KHOA_PR_CUOI) ?? undefined)

  useEffect(() => {
    const files = tatCaNhap(props.dl)
    setLoi(kiemTraNhap(props.dl, files))
    Promise.all(Object.entries(files).map(async ([file, n]) => ({ file, ...demThayDoi(await taiGoc(file).catch(() => ''), n) })))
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
      const tep: TepXuatBan[] = Object.entries(tatCaNhap(props.dl)).map(([f, n]) => ({ duongDan: `content/${f}`, noiDung: n.endsWith('\n') ? n : n + '\n' }))
      const xuatAm = kemBanThu ? banThu : []
      for (const b of xuatAm) {
        const ban = await layBanThu(b.chu)
        if (ban) tep.push({ duongDan: `public/am-thanh/${b.ten}`, noiDung: new Uint8Array(await ban.wav.arrayBuffer()) })
      }
      const dong = [
        ...(thayDoi ?? []).map((t) => `- \`content/${t.file}\`: ${t.them} dòng mới/sửa, ${t.bo} dòng bỏ`),
        ...(xuatAm.length ? [`- ${xuatAm.length} bản thu giọng trong \`public/am-thanh/\``] : []),
      ]
      const tieuDe = `Nội dung từ khu Quản trị (${new Date().toLocaleDateString('vi-VN')})`
      const url = await xuatBan(ch, tep, tieuDe, `${moTa.trim() ? moTa.trim() + '\n\n' : ''}Thay đổi:\n${dong.join('\n')}\n\nTạo từ khu Quản trị nội dung của app. Merge PR này thì web cập nhật; bản nháp trên máy tự dọn khi web đã có bản mới.`)
      const da = daXuatAm()
      for (const b of xuatAm) da[b.chu] = b.luc
      localStorage.setItem(KHOA_DA_XUAT_AM, JSON.stringify(da))
      localStorage.setItem(KHOA_PR_CUOI, url)
      setPrCuoi(url)
      setBanThu(await banThuCanXuat(props.dl))
      setBao('Đã mở pull request. Ba mẹ xem lại trên GitHub rồi bấm Merge để web cập nhật.')
    } catch (e) {
      setBao((e as Error).message)
    } finally { setDang(false) }
  }

  const coGiDeXuat = (thayDoi?.length ?? 0) > 0 || (kemBanThu && banThu.length > 0)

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
      {!thayDoi ? <p>⏳</p> : thayDoi.length === 0 ? <p>Chưa sửa bảng nào.</p> : (
        <ul>{thayDoi.map((t) => <li key={t.file}><code>{t.file}</code>: {t.them} dòng mới/sửa, {t.bo} dòng bỏ</li>)}</ul>
      )}
      <p>
        <label><input type="checkbox" checked={kemBanThu} disabled={!banThu.length} onChange={(e) => setKemBanThu(e.target.checked)} />{' '}
          Xuất bản cả {banThu.length} bản thu giọng mới</label>
      </p>
      {banThu.length > 0 && <p className="ghi-chu-nmo">⚠️ Repo đang để công khai: bản thu đã xuất bản thì ai có đường dẫn cũng nghe được. Không chọn thì giọng chỉ ở trên máy này (và trong gói .zip).</p>}
      {loi.length > 0 && (
        <div className="bao" role="alert"><strong>Còn {loi.length} lỗi, sửa xong mới xuất bản được:</strong>
          <ul>{loi.slice(0, 15).map((l) => <li key={l}>{l}</li>)}</ul>
        </div>
      )}

      <h2>3. Xuất bản</h2>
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
