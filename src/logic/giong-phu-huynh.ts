/**
 * Giọng phụ huynh (GĐ4.2): ghi âm vài lời khen, lưu IndexedDB — localStorage
 * không đủ chỗ cho audio. Giọng người quen củng cố tốt hơn giọng máy.
 * am-thanh.ts gọi `giongNgay()` (đồng bộ) trước khi dùng TTS: tra IndexedDB là việc
 * bất đồng bộ, mà iPhone/iPad/Safari chỉ cho đọc to nếu lệnh đọc chạy ngay trong lần chạm.
 * Vì vậy các bản ghi được nạp sẵn vào bộ nhớ bằng `napGiong()` lúc mở app.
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
  await fileGiong(cau)
}

export async function xoaGiong(cau: string): Promise<void> {
  await idbDel(TIEN_TO + cau)
  xoaCache(cau)
}

/** Bản ghi đã nạp sẵn của câu này (không chờ gì cả), không có thì undefined. */
export function giongNgay(cau: string): string | undefined {
  return cacheURL.get(cau)
}

/** Nạp sẵn mọi bản ghi giọng phụ huynh vào bộ nhớ. Gọi một lần khi mở app. */
export async function napGiong(): Promise<void> {
  for (const c of CAU_GOI_Y) await fileGiong(c)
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
