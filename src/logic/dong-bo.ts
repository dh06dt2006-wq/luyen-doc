/**
 * Đồng bộ nội dung ba mẹ sửa lên GitHub: ghép với bản mới nhất rồi ghi thẳng vào main, web tự
 * cập nhật sau vài phút và các máy khác nhận theo. Chỉ gửi nội dung bài học: tiến độ của bé,
 * cài đặt, ảnh gia đình và bản thu giọng không đi theo (repo để công khai).
 *
 * Tự đồng bộ (ba mẹ bật): gửi khi ngừng sửa một lúc, khi mở app và khi có mạng lại.
 */
import { useSyncExternalStore } from 'react'
import type { DuLieuApp } from '../du-lieu.ts'
import { ghepNhap } from './ghep-nhap.ts'
import { tenFile } from './kho-noi-dung.ts'
import { coSoNhap, demThayDoi, ghiDaDongBo, giongNhau, kiemTraNhap, layDaDongBo, tatCaNhap } from './noi-dung-nhap.ts'
import { layCauHinh, xuatThang, type TepXuatBan } from './xuat-ban.ts'

const KHOA_TU_DONG = 'luyen-doc:tu-dong-bo'
const KHOA_CUOI = 'luyen-doc:dong-bo-cuoi'
/** Gom các lần lưu liền nhau thành một lần gửi. */
const CHO_MS = 20_000

/** Bảng CSV đếm theo dòng, nội dung ba mẹ đếm theo mục. */
export const donVi = (file: string) => (file.endsWith('.json') ? 'mục' : 'dòng')

/** Ghép các bản nháp với bản mới nhất trên GitHub, chỉ lấy file thật sự khác. */
export async function ghepVoiGitHub(dl: DuLieuApp, files: Record<string, string>, docMoiNhat: (duongDan: string) => Promise<string>) {
  const tep: TepXuatBan[] = []
  const dong: string[] = []
  const luuY: string[] = []
  const daGhep: Record<string, string> = {}
  for (const [f, n] of Object.entries(files)) {
    const moi = await docMoiNhat(`content/${f}`)
    const kq = ghepNhap(f, await coSoNhap(f), n, moi)
    luuY.push(...kq.luuY)
    if (giongNhau(kq.noiDung, moi)) continue
    daGhep[f] = kq.noiDung
    tep.push({ duongDan: `content/${f}`, noiDung: kq.noiDung.endsWith('\n') ? kq.noiDung : kq.noiDung + '\n' })
    const t = demThayDoi(moi, kq.noiDung, f)
    dong.push(`- \`content/${f}\`: ${t.them} ${donVi(f)} mới/sửa, ${t.bo} ${donVi(f)} bỏ`)
  }
  const loi = kiemTraNhap(dl, daGhep)
  if (loi.length) throw new Error(`Ghép với bản mới trên GitHub còn lỗi, chưa gửi gì: ${loi.slice(0, 5).join('; ')}`)
  return { tep, dong, luuY: [...new Set(luuY)] }
}

/** Chỗ ba mẹ sửa từ lần đồng bộ trước. `cho`: gửi được; `loi`: bảng còn lỗi, để lại chờ sửa. */
export function choDongBo(dl: DuLieuApp): { cho: Record<string, string>; loi: string[] } {
  const cho: Record<string, string> = {}
  const loi: string[] = []
  for (const [f, n] of Object.entries(tatCaNhap(dl))) {
    if (layDaDongBo(f)?.nhap === n) continue
    if (kiemTraNhap(dl, { [f]: n }).length) loi.push(f)
    else cho[f] = n
  }
  return { cho, loi }
}

/** Lần đồng bộ gần nhất. `loi`: lần thử gần nhất chưa được. */
export interface LanDongBo { luc?: number; url?: string; loi?: string; luuY?: string[] }

let dangChay: Promise<void> | undefined
let trangThai: { cuoi: LanDongBo; dang: boolean; tuDong: boolean } | undefined
const nghe = new Set<() => void>()

function docTrangThai() {
  if (!trangThai) {
    let cuoi: LanDongBo = {}
    try { cuoi = JSON.parse(localStorage.getItem(KHOA_CUOI) ?? '{}') as LanDongBo } catch { /* bỏ qua */ }
    trangThai = { cuoi, dang: false, tuDong: localStorage.getItem(KHOA_TU_DONG) === '1' }
  }
  return trangThai
}
function dat(t: Partial<NonNullable<typeof trangThai>>): void {
  trangThai = { ...docTrangThai(), ...t }
  if (t.cuoi) localStorage.setItem(KHOA_CUOI, JSON.stringify(t.cuoi))
  nghe.forEach((f) => f())
}
export function useDongBo() {
  return useSyncExternalStore((f) => { nghe.add(f); return () => { nghe.delete(f) } }, docTrangThai)
}
export function datTuDongBo(co: boolean): void {
  if (co) localStorage.setItem(KHOA_TU_DONG, '1')
  else { localStorage.removeItem(KHOA_TU_DONG); clearTimeout(hen) }
  dat({ tuDong: co })
}

async function chay(dl: DuLieuApp): Promise<void> {
  const { cho } = choDongBo(dl)
  if (!Object.keys(cho).length) return
  dat({ dang: true })
  try {
    let luuY: string[] = []
    const kq = await xuatThang(layCauHinh(), async (docMoiNhat) => {
      const g = await ghepVoiGitHub(dl, cho, docMoiNhat)
      luuY = g.luuY
      return { tep: g.tep, moTa: g.dong.join('\n') }
    }, 'Đồng bộ nội dung từ khu Quản trị')
    // Ghi lại đúng bản đã gửi: ba mẹ sửa thêm trong lúc gửi thì phần đó chờ lần sau.
    for (const [f, nhap] of Object.entries(cho)) ghiDaDongBo(f, { nhap, luc: kq.luc })
    dat({ dang: false, cuoi: { luc: Date.now(), url: kq.url ?? docTrangThai().cuoi.url, luuY } })
  } catch (e) {
    const loi = e instanceof TypeError ? 'Không kết nối được GitHub. Kiểm tra mạng rồi thử lại.' : (e as Error).message
    dat({ dang: false, cuoi: { ...docTrangThai().cuoi, loi } })
  }
}

/** Gửi ngay. Đang gửi dở thì chờ lần đó, không gửi hai lần cùng lúc. */
export function dongBo(dl: DuLieuApp): Promise<void> {
  clearTimeout(hen)
  dangChay ??= chay(dl).finally(() => { dangChay = undefined })
  return dangChay
}

let hen: ReturnType<typeof setTimeout> | undefined
/** Nếu ba mẹ bật tự đồng bộ: hẹn gửi sau khi ngừng sửa một lúc. */
export function henDongBo(dl: DuLieuApp): void {
  clearTimeout(hen)
  if (!docTrangThai().tuDong || !layCauHinh().token) return
  hen = setTimeout(() => { if (navigator.onLine !== false) void dongBo(dl) }, CHO_MS)
}

/** Tên các phần, để hiện cho ba mẹ. */
export function tenCacFile(files: string[]): string {
  return files.map(tenFile).join(', ')
}
