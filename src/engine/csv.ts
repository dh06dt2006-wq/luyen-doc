/**
 * Đọc CSV đơn giản: dòng đầu là tên cột, phân cách bằng dấu phẩy, không dùng
 * dấu ngoặc kép. Đủ cho bảng nội dung do người sửa bằng Excel/Google Sheets.
 */
export function docCsv(noiDung: string): Record<string, string>[] {
  const dong = noiDung
    .normalize('NFC')
    .replace(/^﻿/, '')
    .split(/\r?\n/)
    .filter((d) => d.trim() !== '')
  if (dong.length === 0) return []
  const cot = dong[0].split(',').map((c) => c.trim())
  return dong.slice(1).map((d, i) => {
    const o = d.split(',')
    if (o.length !== cot.length) {
      throw new Error(`Dòng ${i + 2}: có ${o.length} ô, cần ${cot.length} (${cot.join(', ')})`)
    }
    return Object.fromEntries(cot.map((c, j) => [c, o[j].trim()]))
  })
}

/** Tách ô nhiều giá trị nối bằng "|". Ô rỗng → mảng rỗng. */
export function tachNhieu(o: string | undefined): string[] {
  return (o ?? '').split('|').map((x) => x.trim()).filter(Boolean)
}
