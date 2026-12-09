import type { DuLieuApp } from '../du-lieu.ts'
import type { BaiHoc, Tieng, TuCoHinh } from '../engine/noi-dung.ts'
import { tachTieng } from '../engine/noi-dung.ts'
import type { ThanhId } from '../engine/thanh.ts'

export interface DaMo {
  chu: Set<string>
  amDau: Set<string>
  van: Set<string>
  thanh: Set<ThanhId>
}

/** Những gì đã mở khoá tính tới hết bài `denBai` (gồm cả bài đó). */
export function daMoToiBai(bai: BaiHoc[], denBai: number): DaMo {
  const mo: DaMo = { chu: new Set(), amDau: new Set(['']), van: new Set(), thanh: new Set(['ngang']) }
  for (const b of bai.slice(0, Math.max(0, denBai))) {
    b.chuMoi.forEach((x) => mo.chu.add(x))
    b.amDauMoi.forEach((x) => mo.amDau.add(x))
    b.vanMoi.forEach((x) => mo.van.add(x))
    b.thanhMoi.forEach((x) => mo.thanh.add(x))
  }
  return mo
}

export function docDuoc(t: Tieng | undefined, mo: DaMo): boolean {
  return !!t && mo.amDau.has(t.amDau) && mo.van.has(t.van) && mo.thanh.has(t.thanh)
}

/** Từ có hình mà bé đọc được với những gì đã mở. */
export function tuDocDuoc(dl: DuLieuApp, traCuu: Map<string, Tieng>, mo: DaMo): TuCoHinh[] {
  return dl.tuCoHinh.filter((t) => tachTieng(t.tu).every((x) => docDuoc(traCuu.get(x), mo)))
}

const NGUYEN_AM = new Set([...'aăâeêioôơuưy'])

/**
 * Tiếng có chứa "đơn vị" mới của bài không.
 * - Âm đầu mới: âm đầu của tiếng trùng.
 * - Vần mới: vần của tiếng trùng.
 * - Chữ phụ âm mới: âm đầu của tiếng trùng chữ đó ("b" có trong "bé", không tính "h" trong "nhà").
 * - Chữ nguyên âm mới: vần bắt đầu bằng chữ đó ("o" có trong "cỏ", "ong"; không tính "kéo").
 */
export function chuaDonVi(t: Tieng, _tieng: string, donVi: { amDau: string[]; van: string[]; chu: string[] }): boolean {
  if (donVi.amDau.includes(t.amDau) || donVi.van.includes(t.van)) return true
  return donVi.chu.some((c) => (NGUYEN_AM.has(c) ? t.van.startsWith(c) : t.amDau === c))
}
