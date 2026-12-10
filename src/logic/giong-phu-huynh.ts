/**
 * Giọng phụ huynh (GĐ4.2): ghi âm vài lời khen, lưu IndexedDB — localStorage
 * không đủ chỗ cho audio. Giọng người quen củng cố tốt hơn giọng máy.
 * am-thanh.ts gọi `fileGiong()` trước khi dùng TTS.
 */
import { idbDel, idbGet, idbSet } from '../lib/idb.ts'

const TIEN_TO = 'giong:'

/** Câu gợi ý — trùng bộ lời khen mặc định trong am-thanh.ts. */
export const CAU_GOI_Y = ['Giỏi quá!', 'Con làm đúng rồi!', 'Tuyệt vời!', 'Đúng rồi, siêu thật!', 'Hay lắm!']

const cacheURL = new Map<string, string>()

function xoaCache(cau: string): void {
  const u = cacheURL.get(cau)
  if (u) { URL.revokeObjectURL(u); cacheURL.delete(cau) }
}

export async function luuGiong(cau: string, blob: Blob): Promise<void> {
  await idbSet(TIEN_TO + cau, blob)
  xoaCache(cau)
}

export async function xoaGiong(cau: string): Promise<void> {
  await idbDel(TIEN_TO + cau)
  xoaCache(cau)
}

/** Object URL của bản ghi nếu có, không thì undefined (kết quả có cache). */
export async function fileGiong(cau: string): Promise<string | undefined> {
  const daCo = cacheURL.get(cau)
  if (daCo) return daCo
  let blob: Blob | undefined
  try { blob = await idbGet<Blob>(TIEN_TO + cau) } catch { return undefined }
  if (!(blob instanceof Blob)) return undefined
  const url = URL.createObjectURL(blob)
  cacheURL.set(cau, url)
  return url
}

export async function daCoGiong(cau: string): Promise<boolean> {
  try { return (await idbGet(TIEN_TO + cau)) !== undefined } catch { return false }
}

export async function danhSachDaGhi(): Promise<string[]> {
  const kq: string[] = []
  for (const c of CAU_GOI_Y) if (await daCoGiong(c)) kq.push(c)
  return kq
}
