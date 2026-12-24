/**
 * Ảnh thật của bé (GĐ4.3): phụ huynh chụp/tải ảnh cho một từ ("bà" = ảnh bà
 * ngoại). Lưu IndexedDB; từ có ảnh người dùng sẽ đè lên emoji trong bài học.
 */
import { idbDel, idbGet, idbKeys, idbSet } from '../lib/idb.ts'

const TIEN_TO = 'anh-tu:'

const cacheURL = new Map<string, string>()

function xoaCache(tu: string): void {
  const u = cacheURL.get(tu)
  if (u) { URL.revokeObjectURL(u); cacheURL.delete(tu) }
}

export async function taiAnh(tu: string): Promise<string | undefined> {
  const daCo = cacheURL.get(tu)
  if (daCo) return daCo
  let blob: Blob | undefined
  try { blob = await idbGet<Blob>(TIEN_TO + tu) } catch { return undefined }
  if (!(blob instanceof Blob)) return undefined
  const url = URL.createObjectURL(blob)
  cacheURL.set(tu, url)
  return url
}

export async function luuAnh(tu: string, blob: Blob): Promise<void> {
  await idbSet(TIEN_TO + tu, blob)
  xoaCache(tu)
}

export async function xoaAnh(tu: string): Promise<void> {
  await idbDel(TIEN_TO + tu)
  xoaCache(tu)
}

/** Khoá ảnh ba mẹ chọn cho một từ trong Nhìn hình đoán chữ. */
export const khoaAnhHinh = (id: string): string => `nhin-hinh:${id}`

/** Danh sách từ khoá đã có ảnh người dùng (không tính ảnh của Nhìn hình đoán chữ). */
export async function danhSachTuCoAnh(): Promise<string[]> {
  let khoa: string[] = []
  try { khoa = await idbKeys(TIEN_TO) } catch { return [] }
  return khoa.map((k) => k.slice(TIEN_TO.length)).filter((k) => !k.startsWith(khoaAnhHinh('')))
}
