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

/** Chưa học bài nào thì máy ghép vẫn mở tới bài này để bé có cái chơi. */
export const BAI_MO_SAN = 6
/** Số nút "gần đây" mỗi làn hiện sẵn (bé không phải cuộn). */
export const SO_NUT_GAN_DAY = 6

export interface PhamViGhep {
  mo: DaMo
  /** Bài đang học (đã xong + 1, tối thiểu BAI_MO_SAN). */
  denBai: number
  /** Âm đầu, vần mới nhất (từ bài đang học lùi về trước), mỗi làn tối đa SO_NUT_GAN_DAY. */
  ganDay: { amDau: string[]; van: string[] }
}

/**
 * Phạm vi của máy ghép vần: chỉ những gì đã học tới bài đang học, và một nhóm nhỏ
 * âm, vần mới nhất để hiện thành nút to. Phần còn lại bé mở bằng nút "thêm".
 */
export function phamViGhep(bai: BaiHoc[], baiDaXong: number): PhamViGhep {
  const denBai = Math.min(bai.length, Math.max(baiDaXong + 1, BAI_MO_SAN))
  const mo = daMoToiBai(bai, denBai)
  const lay = (chon: (b: BaiHoc) => string[]) => {
    const ra: string[] = []
    for (let i = denBai - 1; i >= 0 && ra.length < SO_NUT_GAN_DAY; i--) {
      for (const x of [...chon(bai[i])].reverse()) if (!ra.includes(x) && ra.length < SO_NUT_GAN_DAY) ra.push(x)
    }
    return ra.reverse()
  }
  const amDau = lay((b) => b.amDauMoi)
  // Luôn có lựa chọn "không có âm đầu" khi đã có vần để đọc riêng (ăn, ong).
  if (!amDau.includes('') && amDau.length < SO_NUT_GAN_DAY + 1) amDau.unshift('')
  return { mo, denBai, ganDay: { amDau, van: lay((b) => b.vanMoi) } }
}
