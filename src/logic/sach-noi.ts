/**
 * Sách nói của con: bé đọc từng trang của một cuốn sách nhỏ (sach-nho.ts), app thu lại
 * thành một cuốn có giọng bé. Chỉ lưu trong IndexedDB của máy này, theo từng hồ sơ bé;
 * không đồng bộ, không gửi đi đâu, trừ khi ba mẹ tự bấm Gửi trong khu người lớn.
 */
import { idbDel, idbDocHet, idbGet, idbKeys, idbSet } from '../lib/idb.ts'
import { TAN_SO_LUU } from '../lib/xu-ly-am.ts'
import { layHoSoHienTai } from './ho-so.ts'
import type { SachNho } from './sach-nho.ts'

/** Một trang đã thu: file WAV một kênh, 16 bit, TAN_SO_LUU Hz (kết quả của `xuLyBanThu`). */
export interface TrangNoi { wav: ArrayBuffer; giay: number }

export interface SachNoi {
  /** Bản chụp cuốn sách lúc thu, để chữ luôn khớp giọng dù ba mẹ sửa sách sau đó. */
  sach: SachNho
  luc: number
  /** Theo thứ tự trang của sách; null là chưa thu. */
  trang: (TrangNoi | null)[]
}

const tienTo = (hoSo: string) => `sach-noi:${hoSo}:`
const khoa = (id: string) => tienTo(layHoSoHienTai().id) + id

export const sachNoiMoi = (sach: SachNho): SachNoi => ({ sach, luc: Date.now(), trang: sach.trang.map(() => null) })
export const daDuTrang = (s: SachNoi): boolean => s.trang.length > 0 && s.trang.every(Boolean)
export const tongGiay = (s: SachNoi): number => s.trang.reduce((n, t) => n + (t?.giay ?? 0), 0)

export function thayTrang(s: SachNoi, so: number, t: TrangNoi): SachNoi {
  return { ...s, luc: Date.now(), trang: s.trang.map((cu, i) => (i === so ? t : cu)) }
}

export async function docSachNoi(id: string): Promise<SachNoi | undefined> {
  return idbGet<SachNoi>(khoa(id))
}
export const luuSachNoi = (s: SachNoi): Promise<void> => idbSet(khoa(s.sach.id), s)
export const xoaSachNoi = (id: string): Promise<void> => idbDel(khoa(id))

/** Các cuốn đã thu đủ trang của bé đang học, mới trước. */
export async function cacSachNoi(): Promise<SachNoi[]> {
  const ra: SachNoi[] = []
  try { await idbDocHet<SachNoi>(tienTo(layHoSoHienTai().id), (ds) => ra.push(...ds.map(([, s]) => s)), 5) } catch { /* máy không cho lưu: coi như chưa có */ }
  return ra.filter(daDuTrang).sort((a, b) => b.luc - a.luc)
}

/** Xoá hồ sơ bé thì xoá luôn giọng của bé. */
export async function xoaSachNoiCuaBe(hoSo: string): Promise<void> {
  for (const k of await idbKeys(tienTo(hoSo))) await idbDel(k)
}

const DAU_WAV = 44

/** Ghép các trang thành một file WAV, nghỉ một chút giữa hai trang. */
export function ghepWav(cac: readonly ArrayBuffer[], nghiGiay = 0.7): ArrayBuffer {
  const nghi = Math.round(nghiGiay * TAN_SO_LUU) * 2
  const tieng = cac.reduce((n, w) => n + w.byteLength - DAU_WAV, 0) + nghi * Math.max(0, cac.length - 1)
  const ra = new Uint8Array(DAU_WAV + tieng)
  if (!cac.length) return ra.buffer
  ra.set(new Uint8Array(cac[0], 0, DAU_WAV))
  const v = new DataView(ra.buffer)
  v.setUint32(4, 36 + tieng, true)
  v.setUint32(40, tieng, true)
  let o = DAU_WAV
  for (const w of cac) { ra.set(new Uint8Array(w, DAU_WAV), o); o += w.byteLength - DAU_WAV + nghi }
  return ra.buffer
}
