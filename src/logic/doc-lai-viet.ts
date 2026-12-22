import type { ChuCai } from '../engine/noi-dung.ts'
import type { BaiViet } from '../tap-viet/mau.ts'
import { docSo } from './doc-so.ts'

/** Bé viết xong thì đọc to: chữ hiện, cách đọc được chấp nhận, lời đọc mẫu. */
export interface DocLaiViet { chu: string; dapAn: string[]; mau: string }

/**
 * Cách đọc lại một bài viết: chữ cái (tên âm, tên chữ), chữ số, dấu thanh, vần, tiếng.
 * Nét cơ bản không có cách đọc nên trả undefined (không bắt bé đọc).
 */
export function docLaiViet(bai: BaiViet, chuCai: ChuCai[]): DocLaiViet | undefined {
  const [loai, gt] = [bai.id.slice(0, bai.id.indexOf(':')), bai.id.slice(bai.id.indexOf(':') + 1)]
  const nhieu = (ds: (string | undefined)[]) => [...new Set(ds.filter((x): x is string => !!x))]
  if (loai === 'chu') {
    const c = chuCai.find((x) => x.chu === gt)
    if (!c) return { chu: gt, dapAn: [gt], mau: gt }
    return { chu: gt, dapAn: nhieu([c.tenAm, c.tenAm.split(' ')[0], c.tenChu, gt]), mau: c.tenAm }
  }
  if (loai === 'so') {
    const ten = docSo(Number(gt))
    return { chu: gt, dapAn: nhieu([ten, gt]), mau: ten }
  }
  if (loai === 'dau') {
    const ten = bai.ten.toLowerCase()
    return { chu: bai.nhan ?? bai.ten, dapAn: nhieu([ten, ten.replace(/^dấu\s+/, '')]), mau: bai.ten }
  }
  if (loai === 'dau-rieng') {
    const ten = bai.ten.toLowerCase()
    return { chu: ten, dapAn: [ten, ten.replace(/^dấu\s+/, '')], mau: bai.ten }
  }
  if (loai === 'van' || loai === 'tieng') return { chu: gt, dapAn: [gt], mau: gt }
  return undefined
}
