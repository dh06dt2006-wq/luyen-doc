/**
 * Đọc CSV đơn giản: dòng đầu là tên cột, phân cách bằng dấu phẩy. Ô có dấu phẩy
 * thì bọc trong ngoặc kép ("Bài 1, ôn tập"); ngoặc kép bên trong viết đôi ("").
 * Một ô không xuống dòng. Đủ cho bảng nội dung sửa bằng Excel/Google Sheets
 * hoặc do khu Quản trị ghi ra.
 */
export function docCsv(noiDung: string): Record<string, string>[] {
  const dong = noiDung
    .normalize('NFC')
    .replace(/^﻿/, '')
    .split(/\r?\n/)
    .filter((d) => d.trim() !== '')
  if (dong.length === 0) return []
  const cot = tachDong(dong[0], 1).map((c) => c.trim())
  return dong.slice(1).map((d, i) => {
    const o = tachDong(d, i + 2)
    if (o.length !== cot.length) {
      throw new Error(`Dòng ${i + 2}: có ${o.length} ô, cần ${cot.length} (${cot.join(', ')})`)
    }
    return Object.fromEntries(cot.map((c, j) => [c, o[j].trim()]))
  })
}

/** Tách một dòng CSV thành các ô, hiểu ngoặc kép. */
export function tachDong(d: string, soDong = 0): string[] {
  const kq: string[] = []
  let o = ''
  let trongNgoac = false
  for (let i = 0; i < d.length; i++) {
    const c = d[i]
    if (trongNgoac) {
      if (c === '"' && d[i + 1] === '"') { o += '"'; i++ }
      else if (c === '"') trongNgoac = false
      else o += c
    } else if (c === '"' && o.trim() === '') { o = ''; trongNgoac = true }
    else if (c === ',') { kq.push(o); o = '' }
    else o += c
  }
  if (trongNgoac) throw new Error(`Dòng ${soDong}: thiếu dấu ngoặc kép đóng`)
  kq.push(o)
  return kq
}

/** Viết một ô CSV: bọc ngoặc kép khi ô có dấu phẩy hoặc ngoặc kép. */
export function oCsv(gt: string): string {
  return /[",]/.test(gt) ? `"${gt.replace(/"/g, '""')}"` : gt
}

/** Viết cả bảng CSV (dòng đầu là tên cột). */
export function vietCsv(cot: string[], dong: Record<string, string>[]): string {
  return [cot.map(oCsv).join(','), ...dong.map((d) => cot.map((c) => oCsv(d[c] ?? '')).join(','))].join('\n') + '\n'
}

/** Tách ô nhiều giá trị nối bằng "|". Ô rỗng → mảng rỗng. */
export function tachNhieu(o: string | undefined): string[] {
  return (o ?? '').split('|').map((x) => x.trim()).filter(Boolean)
}
