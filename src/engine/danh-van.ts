/**
 * Sinh chuỗi đánh vần theo cách dạy lớp 1.
 *
 *   bà   → bờ – a – ba – huyền – bà
 *   bàn  → a – nờ – an | bờ – an – ban – huyền – bàn
 *   hoa  → o – a – oa | hờ – oa – hoa
 *
 * Kết quả là danh sách "nhịp" (mỗi phần tử đọc cách nhau một chút).
 */
import type { NhomVan } from './ghep.ts'
import type { ThanhId } from './thanh.ts'

export const TEN_THANH: Record<ThanhId, string> = {
  ngang: '',
  huyen: 'huyền',
  sac: 'sắc',
  hoi: 'hỏi',
  nga: 'ngã',
  nang: 'nặng',
}

/** Tên đọc âm cuối. */
export const TEN_AM_CUOI: Record<string, string> = {
  c: 'cờ', ch: 'chờ', m: 'mờ', n: 'nờ', ng: 'ngờ', nh: 'nhờ', p: 'pờ', t: 'tờ',
  i: 'i', y: 'i', o: 'o', u: 'u',
}

/** Nguyên âm đôi đọc theo tên dạy ở lớp 1: iê → ia, uô → ua, ươ → ưa. */
const TEN_NGUYEN_AM_DOI: Record<string, string> = { 'iê': 'ia', 'yê': 'ia', 'uô': 'ua', 'ươ': 'ưa' }

export interface VanDanhVan {
  van: string
  nhom: NhomVan
}

/** Đánh vần riêng phần vần. Vần một nguyên âm trả về mảng rỗng (không cần đánh vần). */
export function danhVanVan(van: VanDanhVan): string[] {
  const v = van.van
  if ([...v].length === 1) return []

  if (van.nhom === 'am_dem') {
    // oa: o – a – oa ; oan: o – an – oan ; uyên: u – yên – uyên
    return [v[0], v.slice(1), v]
  }

  const amCuoi = /(ch|ng|nh|[cmnpt]|[iyou])$/.exec(v)?.[0]
  if (!amCuoi || amCuoi === v) return []
  const amChinh = v.slice(0, v.length - amCuoi.length)
  const tenChinh = TEN_NGUYEN_AM_DOI[amChinh] ?? amChinh
  // ia, ua, ưa là nguyên âm đôi không có âm cuối: đọc thẳng.
  if (van.nhom === 'nguyen_am_doi' && amChinh.length === 1 && 'iuư'.includes(amChinh) && amCuoi === 'a') return []
  return [tenChinh, TEN_AM_CUOI[amCuoi] ?? amCuoi, v]
}

export interface ThamSoDanhVan {
  /** Tên đọc âm đầu ("bờ"), rỗng nếu không có âm đầu. */
  tenAmDau: string
  van: VanDanhVan
  thanh: ThanhId
  /** Tiếng chưa có dấu sau quy tắc chính tả ("ban", "gin"). */
  vietKhongDau: string
  /** Tiếng hoàn chỉnh ("bàn"). */
  tieng: string
}

/** Đánh vần cả tiếng: phần vần (nếu cần) rồi âm đầu + vần + thanh. */
export function danhVanTieng(p: ThamSoDanhVan): { van: string[]; tieng: string[] } {
  const nhipTieng: string[] = []
  if (p.tenAmDau) nhipTieng.push(p.tenAmDau, p.van.van, p.vietKhongDau)
  else nhipTieng.push(p.vietKhongDau)
  if (p.thanh !== 'ngang') nhipTieng.push(TEN_THANH[p.thanh], p.tieng)
  // Bỏ nhịp lặp liền nhau (vd không có âm đầu, thanh ngang: chỉ đọc "a").
  const gon = nhipTieng.filter((x, i) => x !== nhipTieng[i - 1])
  return { van: danhVanVan(p.van), tieng: gon }
}

export function tenThanh(thanh: ThanhId): string {
  return TEN_THANH[thanh] || 'không dấu'
}
