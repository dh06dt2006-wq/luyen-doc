/**
 * Đưa nội dung lên GitHub, mỗi lần là MỘT commit, theo một trong hai cách:
 * - `xuatThang` (Đồng bộ): ghi thẳng vào main, web tự cập nhật.
 * - `xuatBan`: nhánh mới + pull request, ba mẹ xem lại rồi merge.
 *
 * Token là fine-grained personal access token, chỉ quyền Contents (và Pull requests nếu
 * dùng cách thứ hai) trên đúng repo. Token chỉ lưu trên máy này (localStorage), không nằm trong mã
 * nguồn hay file xuất.
 */
const KHOA = 'luyen-doc:github'
const API = 'https://api.github.com'

export interface CauHinhGitHub { token: string; repo: string; nhanh: string }

export const REPO_MAC_DINH = 'dh06dt2006-wq/luyen-doc'

export function layCauHinh(): CauHinhGitHub {
  try {
    const c = JSON.parse(localStorage.getItem(KHOA) ?? '{}') as Partial<CauHinhGitHub>
    return { token: c.token ?? '', repo: c.repo || REPO_MAC_DINH, nhanh: c.nhanh || 'main' }
  } catch { return { token: '', repo: REPO_MAC_DINH, nhanh: 'main' } }
}
export function luuCauHinh(c: CauHinhGitHub): void {
  localStorage.setItem(KHOA, JSON.stringify(c))
}
export function xoaToken(): void {
  luuCauHinh({ ...layCauHinh(), token: '' })
}

/** Lỗi GitHub trả về, kèm mã để biết khi nào nên thử lại. */
class LoiGitHub extends Error {
  ma: number
  constructor(ma: number, loi: string) { super(loi); this.ma = ma }
}

async function goi<T>(c: CauHinhGitHub, duongDan: string, than?: unknown, cach = than === undefined ? 'GET' : 'POST'): Promise<T> {
  const res = await fetch(`${API}${duongDan}`, {
    method: cach,
    // Luôn hỏi bản mới nhất, không dùng câu trả lời trình duyệt giữ lại.
    cache: 'no-store',
    headers: {
      Accept: 'application/vnd.github+json',
      Authorization: `Bearer ${c.token}`,
      'X-GitHub-Api-Version': '2022-11-28',
      ...(than === undefined ? {} : { 'Content-Type': 'application/json' }),
    },
    body: than === undefined ? undefined : JSON.stringify(than),
  })
  if (!res.ok) {
    let chiTiet = ''
    try { chiTiet = ((await res.json()) as { message?: string }).message ?? '' } catch { /* bỏ qua */ }
    if (res.status === 401) throw new LoiGitHub(401, 'Token không hợp lệ hoặc đã hết hạn. Tạo token mới rồi dán lại.')
    if (res.status === 403 || res.status === 404) throw new LoiGitHub(res.status, `Token chưa có quyền trên repo ${c.repo} (${res.status} ${chiTiet}). Kiểm tra quyền Contents (và Pull requests nếu mở pull request).`)
    throw new LoiGitHub(res.status, `GitHub báo lỗi ${res.status}: ${chiTiet}`)
  }
  return res.json() as Promise<T>
}

/** Thử token: trả về tên repo nếu ghi được, không thì ném lỗi dễ hiểu. */
export async function thuToken(c: CauHinhGitHub): Promise<string> {
  const r = await goi<{ full_name: string; permissions?: { push?: boolean } }>(c, `/repos/${c.repo}`)
  if (r.permissions && !r.permissions.push) throw new Error(`Token chỉ đọc được ${r.full_name}, chưa ghi được. Cần quyền Contents: Read and write.`)
  return r.full_name
}

export function sangBase64(du: Uint8Array): string {
  let s = ''
  for (let i = 0; i < du.length; i += 0x8000) s += String.fromCharCode(...du.subarray(i, i + 0x8000))
  return btoa(s)
}

export interface TepXuatBan { duongDan: string; noiDung: string | Uint8Array }

/** Đọc một file chữ trên GitHub tại đúng commit `sha`. */
async function docTep(c: CauHinhGitHub, duongDan: string, sha: string): Promise<string> {
  const r = await goi<{ content: string }>(c, `/repos/${c.repo}/contents/${duongDan.split('/').map(encodeURIComponent).join('/')}?ref=${sha}`)
  return new TextDecoder().decode(Uint8Array.from(atob(r.content.replace(/\s/g, '')), (ch) => ch.charCodeAt(0)))
}

export interface GoiXuatBan { tep: TepXuatBan[]; moTa: string }

/** `docMoiNhat` đọc file ở đúng commit mà lần gửi này dựa vào, để ghép bản nháp trước khi gửi. */
export type ChuanBi = (docMoiNhat: (duongDan: string) => Promise<string>) => Promise<GoiXuatBan>

interface Commit { sha: string; luc: number }

/** Tạo một commit dựa trên main mới nhất, chưa nhánh nào trỏ tới. Không có gì để gửi thì trả về chính main. */
async function taoCommit(c: CauHinhGitHub, chuanBi: ChuanBi, tieuDe: string, kemMoTa: boolean): Promise<{ goc: Commit; moi: Commit; moTa: string }> {
  const ref = await goi<{ object: { sha: string } }>(c, `/repos/${c.repo}/git/ref/heads/${c.nhanh}`)
  const shaGoc = ref.object.sha
  const { tep, moTa } = await chuanBi((duongDan) => docTep(c, duongDan, shaGoc))
  type TraVe = { sha: string; tree: { sha: string }; committer?: { date: string } }
  const luc = (x: TraVe) => Date.parse(x.committer?.date ?? '') || Date.now()
  const commitGoc = await goi<TraVe>(c, `/repos/${c.repo}/git/commits/${shaGoc}`)
  const goc = { sha: shaGoc, luc: luc(commitGoc) }
  if (!tep.length) return { goc, moi: goc, moTa }
  const cay: { path: string; mode: '100644'; type: 'blob'; sha: string }[] = []
  for (const t of tep) {
    const du = typeof t.noiDung === 'string' ? new TextEncoder().encode(t.noiDung) : t.noiDung
    const b = await goi<{ sha: string }>(c, `/repos/${c.repo}/git/blobs`, { content: sangBase64(du), encoding: 'base64' })
    cay.push({ path: t.duongDan, mode: '100644', type: 'blob', sha: b.sha })
  }
  const tree = await goi<{ sha: string }>(c, `/repos/${c.repo}/git/trees`, { base_tree: commitGoc.tree.sha, tree: cay })
  const commit = await goi<TraVe>(c, `/repos/${c.repo}/git/commits`, { message: kemMoTa ? `${tieuDe}\n\n${moTa}` : tieuDe, tree: tree.sha, parents: [shaGoc] })
  return { goc, moi: { sha: commit.sha, luc: luc(commit) }, moTa }
}

/** Tạo nhánh noi-dung/<ngày-giờ> + commit + pull request. Trả về đường dẫn PR. */
export async function xuatBan(c: CauHinhGitHub, chuanBi: ChuanBi, tieuDe: string, bayGio = new Date()): Promise<string> {
  const { goc, moi, moTa } = await taoCommit(c, chuanBi, tieuDe, false)
  if (moi === goc) throw new Error('Không có gì để xuất bản: nội dung này đã có trên GitHub.')
  const p = (n: number) => String(n).padStart(2, '0')
  const nhanhMoi = `noi-dung/${bayGio.getFullYear()}${p(bayGio.getMonth() + 1)}${p(bayGio.getDate())}-${p(bayGio.getHours())}${p(bayGio.getMinutes())}${p(bayGio.getSeconds())}`
  await goi(c, `/repos/${c.repo}/git/refs`, { ref: `refs/heads/${nhanhMoi}`, sha: moi.sha })
  const pr = await goi<{ html_url: string }>(c, `/repos/${c.repo}/pulls`, { title: tieuDe, head: nhanhMoi, base: c.nhanh, body: moTa })
  return pr.html_url
}

/** `luc`: giờ (theo GitHub) của commit đã chứa nội dung. `url`: không có nếu GitHub đã có sẵn nội dung này. */
export interface KetQuaXuatThang { url?: string; luc: number }

/**
 * Ghi một commit thẳng vào main. Không bao giờ ghi đè: nếu vừa có người khác ghi vào main
 * thì đọc lại bản mới, ghép lại rồi thử tiếp.
 */
export async function xuatThang(c: CauHinhGitHub, chuanBi: ChuanBi, tieuDe: string): Promise<KetQuaXuatThang> {
  for (let lan = 1; ; lan++) {
    const { goc, moi } = await taoCommit(c, chuanBi, tieuDe, true)
    if (moi === goc) return { luc: goc.luc }
    try {
      await goi(c, `/repos/${c.repo}/git/refs/heads/${c.nhanh}`, { sha: moi.sha, force: false }, 'PATCH')
      return { url: `https://github.com/${c.repo}/commit/${moi.sha}`, luc: moi.luc }
    } catch (e) {
      if (lan < 3 && e instanceof LoiGitHub && (e.ma === 422 || e.ma === 409)) continue
      throw e
    }
  }
}
