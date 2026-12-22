/**
 * Kho bản thu của Phòng thu (khu Quản trị), lưu IndexedDB trên máy này.
 * Khoá là "chữ được đọc" đã chuẩn hoá (NFC, chữ thường): bản thu "bờ" dùng cho
 * mọi lần app đọc "bờ", dù trong đánh vần hay trò chơi.
 *
 * am-thanh.ts tra `thuAmNgay()` đồng bộ (iPhone chỉ cho phát tiếng nếu lệnh phát
 * chạy ngay trong lần chạm) nên mọi bản thu được nạp sẵn bằng `napThuAm()` lúc mở app.
 */
import { idbDel, idbGet, idbKeys, idbSet } from '../lib/idb.ts'

const TIEN_TO = 'thu-am:'

export interface BanThu {
  wav: Blob
  giay: number
  luc: number
  /** Ba mẹ tạo bằng FPT ngay trên máy này (màn Tạo giọng đọc). */
  tuTao?: true
}

export function khoaAm(chu: string): string {
  return chu.normalize('NFC').trim().toLowerCase()
}

const cacheURL = new Map<string, string>()
const nghe = new Set<() => void>()
let henBao: ReturnType<typeof setTimeout> | undefined
/** Gộp các lần đổi trong 50 ms thành một lần báo: nhập gói vài nghìn bản không phải vẽ lại màn từng bản. */
const baoDoi = () => { henBao ??= setTimeout(() => { henBao = undefined; nghe.forEach((f) => f()) }, 50) }

/** Đăng ký nghe khi kho thay đổi; trả về hàm huỷ. */
export function theoDoiKho(f: () => void): () => void {
  nghe.add(f)
  return () => nghe.delete(f)
}

function datCache(khoa: string, blob: Blob | undefined): void {
  const cu = cacheURL.get(khoa)
  if (cu) URL.revokeObjectURL(cu)
  if (blob) cacheURL.set(khoa, URL.createObjectURL(blob))
  else cacheURL.delete(khoa)
}

/** Đường dẫn phát bản thu của chữ này (không chờ), chưa có thì undefined. */
export function thuAmNgay(chu: string): string | undefined {
  return cacheURL.size ? cacheURL.get(khoaAm(chu)) : undefined
}

export function daThu(chu: string): boolean {
  return cacheURL.has(khoaAm(chu))
}

export function soBanThu(): number {
  return cacheURL.size
}

export async function luuThuAm(chu: string, ban: BanThu): Promise<void> {
  const k = khoaAm(chu)
  await idbSet(TIEN_TO + k, ban)
  datCache(k, ban.wav)
  baoDoi()
}

export async function xoaThuAm(chu: string): Promise<void> {
  const k = khoaAm(chu)
  await idbDel(TIEN_TO + k)
  datCache(k, undefined)
  baoDoi()
}

export async function layBanThu(chu: string): Promise<BanThu | undefined> {
  return idbGet<BanThu>(TIEN_TO + khoaAm(chu))
}

/** Mọi chữ đã có bản thu. */
export async function danhSachDaThu(): Promise<string[]> {
  try { return (await idbKeys(TIEN_TO)).map((k) => k.slice(TIEN_TO.length)) } catch { return [] }
}

/** Chạy việc cho cả danh sách, mỗi lô 100 mục cùng lúc. */
export async function theoLo<T>(ds: readonly T[], viec: (x: T) => Promise<void>): Promise<void> {
  for (let i = 0; i < ds.length; i += 100) await Promise.all(ds.slice(i, i + 100).map(viec))
}

let daNap = false
/** Nạp sẵn mọi bản thu vào bộ nhớ. Gọi một lần khi mở app. */
export async function napThuAm(): Promise<void> {
  if (daNap) return
  daNap = true
  // Bộ giọng có vài nghìn bản: đọc từng lô song song cho kịp lúc bé chạm chữ đầu tiên.
  await theoLo(await danhSachDaThu(), async (k) => {
    const b = await idbGet<BanThu>(TIEN_TO + k).catch(() => undefined)
    if (b?.wav instanceof Blob) datCache(k, b.wav)
  })
  baoDoi()
}
