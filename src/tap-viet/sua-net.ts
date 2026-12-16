/**
 * Bản sửa nét mẫu của người lớn (Xưởng nét trong khu Quản trị).
 * Lưu trên máy (localStorage) như một lớp đè lên content/tap-viet/*.json:
 * id bài viết → danh sách path. App dùng bản sửa ngay; muốn đưa vào kho chung thì
 * xuất file .json gửi cho người giữ repo.
 */
export type BanSua = Record<string, string[]>

const KHOA = 'luyen-doc:xuong-net'

export function docBanSua(): BanSua {
  try {
    const s = typeof localStorage !== 'undefined' ? localStorage.getItem(KHOA) : null
    const d = s ? (JSON.parse(s) as unknown) : {}
    if (!d || typeof d !== 'object') return {}
    const ra: BanSua = {}
    for (const [k, v] of Object.entries(d)) {
      if (Array.isArray(v) && v.length && v.every((x) => typeof x === 'string')) ra[k] = v
    }
    return ra
  } catch {
    return {}
  }
}

/** Ghi (hoặc xoá khi `net` là undefined) bản sửa của một bài. */
export function ghiBanSua(id: string, net: string[] | undefined): BanSua {
  const bs = docBanSua()
  if (net) bs[id] = net
  else delete bs[id]
  try { localStorage.setItem(KHOA, JSON.stringify(bs)) } catch { /* đầy bộ nhớ */ }
  return bs
}
