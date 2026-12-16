/**
 * Xuất bản nội dung lên GitHub: mọi thay đổi đi thành MỘT commit trên nhánh mới
 * rồi mở pull request vào main. CI kiểm tra lại dữ liệu; ba mẹ merge thì web cập nhật.
 *
 * Token là fine-grained personal access token, chỉ quyền Contents + Pull requests
 * trên đúng repo. Token chỉ lưu trên máy này (localStorage), không nằm trong mã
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

async function goi<T>(c: CauHinhGitHub, duongDan: string, than?: unknown): Promise<T> {
  const res = await fetch(`${API}${duongDan}`, {
    method: than === undefined ? 'GET' : 'POST',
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
    if (res.status === 401) throw new Error('Token không hợp lệ hoặc đã hết hạn. Tạo token mới rồi dán lại.')
    if (res.status === 403 || res.status === 404) throw new Error(`Token chưa có quyền trên repo ${c.repo} (${res.status} ${chiTiet}). Kiểm tra quyền Contents và Pull requests.`)
    throw new Error(`GitHub báo lỗi ${res.status}: ${chiTiet}`)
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

/**
 * Tạo nhánh + commit + pull request. Trả về đường dẫn PR.
 * `nhanhMoi` mặc định là noi-dung/<ngày-giờ>.
 */
export async function xuatBan(c: CauHinhGitHub, tep: TepXuatBan[], tieuDe: string, moTa: string, bayGio = new Date()): Promise<string> {
  if (!tep.length) throw new Error('Không có gì để xuất bản.')
  const ref = await goi<{ object: { sha: string } }>(c, `/repos/${c.repo}/git/ref/heads/${c.nhanh}`)
  const commitGoc = await goi<{ tree: { sha: string } }>(c, `/repos/${c.repo}/git/commits/${ref.object.sha}`)
  const cay: { path: string; mode: '100644'; type: 'blob'; sha: string }[] = []
  for (const t of tep) {
    const du = typeof t.noiDung === 'string' ? new TextEncoder().encode(t.noiDung) : t.noiDung
    const b = await goi<{ sha: string }>(c, `/repos/${c.repo}/git/blobs`, { content: sangBase64(du), encoding: 'base64' })
    cay.push({ path: t.duongDan, mode: '100644', type: 'blob', sha: b.sha })
  }
  const tree = await goi<{ sha: string }>(c, `/repos/${c.repo}/git/trees`, { base_tree: commitGoc.tree.sha, tree: cay })
  const commit = await goi<{ sha: string }>(c, `/repos/${c.repo}/git/commits`, { message: tieuDe, tree: tree.sha, parents: [ref.object.sha] })
  const p = (n: number) => String(n).padStart(2, '0')
  const nhanhMoi = `noi-dung/${bayGio.getFullYear()}${p(bayGio.getMonth() + 1)}${p(bayGio.getDate())}-${p(bayGio.getHours())}${p(bayGio.getMinutes())}${p(bayGio.getSeconds())}`
  await goi(c, `/repos/${c.repo}/git/refs`, { ref: `refs/heads/${nhanhMoi}`, sha: commit.sha })
  const pr = await goi<{ html_url: string }>(c, `/repos/${c.repo}/pulls`, { title: tieuDe, head: nhanhMoi, base: c.nhanh, body: moTa })
  return pr.html_url
}
