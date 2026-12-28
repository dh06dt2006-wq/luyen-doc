/**
 * Kho bản thu của Phòng thu (khu Quản trị), lưu IndexedDB trên máy này.
 * Khoá là "chữ được đọc" đã chuẩn hoá (NFC, chữ thường): bản thu "bờ" dùng cho
 * mọi lần app đọc "bờ", dù trong đánh vần hay trò chơi.
 *
 * am-thanh.ts tra `thuAmNgay()` đồng bộ (iPhone chỉ cho phát tiếng nếu lệnh phát
 * chạy ngay trong lần chạm) nên mọi bản thu được nạp sẵn bằng `napThuAm()` lúc mở app.
 */
import { idbDel, idbDocHet, idbGet, idbGhiNhieu, idbKeys } from '../lib/idb.ts'

const TIEN_TO = 'thu-am:'

export interface BanThu {
  wav: Blob
  giay: number
  luc: number
  /** Ba mẹ tạo bằng FPT ngay trên máy này (màn Tạo giọng đọc). */
  tuTao?: true
}

/**
 * Dạng lưu trong máy: tiếng để thẳng thành mảng byte. Lưu Blob thì trình duyệt ghi mỗi bản ra một
 * file riêng, bộ giọng hơn mười nghìn bản nhập mất nhiều phút. Bản lưu từ trước vẫn là Blob (wav).
 */
type BanLuu = Omit<BanThu, 'wav'> & ({ wav: Blob } | { du: ArrayBuffer; loai: string })

const dongGoi = async ({ wav, ...con }: BanThu): Promise<BanLuu> => ({ ...con, du: await wav.arrayBuffer(), loai: wav.type })

function moGoi(b: BanLuu | undefined): BanThu | undefined {
  if (!b) return undefined
  if ('wav' in b) return b.wav instanceof Blob ? b : undefined
  const { du, loai, ...con } = b
  return { ...con, wav: new Blob([du], { type: loai }) }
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

export const luuThuAm = (chu: string, ban: BanThu): Promise<void> => luuNhieu([[chu, ban]])

/** Lưu cả bộ giọng, từng lô 500 bản. `bao` nhận số bản đã xong. */
export async function luuNhieu(ds: readonly (readonly [string, BanThu])[], bao?: (xong: number) => void): Promise<void> {
  for (let i = 0; i < ds.length; i += 500) {
    const lo = ds.slice(i, i + 500)
    await idbGhiNhieu(await Promise.all(lo.map(async ([chu, b]) => [TIEN_TO + khoaAm(chu), await dongGoi(b)] as const)))
    for (const [chu, b] of lo) datCache(khoaAm(chu), b.wav)
    baoDoi()
    bao?.(i + lo.length)
  }
}

export async function xoaNhieu(ds: readonly string[]): Promise<void> {
  if (!ds.length) return
  await idbGhiNhieu([], ds.map((c) => TIEN_TO + khoaAm(c)))
  for (const c of ds) datCache(khoaAm(c), undefined)
  baoDoi()
}

export async function xoaThuAm(chu: string): Promise<void> {
  const k = khoaAm(chu)
  await idbDel(TIEN_TO + k)
  datCache(k, undefined)
  baoDoi()
}

export async function layBanThu(chu: string): Promise<BanThu | undefined> {
  return moGoi(await idbGet<BanLuu>(TIEN_TO + khoaAm(chu)))
}

/** Mọi chữ đã có bản thu. */
export async function danhSachDaThu(): Promise<string[]> {
  try { return (await idbKeys(TIEN_TO)).map((k) => k.slice(TIEN_TO.length)) } catch { return [] }
}

/** Đọc lần lượt mọi bản thu trong kho. */
export async function duyetBanThu(viec: (chu: string, ban: BanThu) => void): Promise<void> {
  await idbDocHet<BanLuu>(TIEN_TO, (ds) => {
    for (const [k, v] of ds) {
      const b = moGoi(v)
      if (b) viec(k.slice(TIEN_TO.length), b)
    }
  })
}

let dangNap: Promise<void> | undefined
/** Nạp sẵn mọi bản thu vào bộ nhớ. Gọi lại thì chờ chính lần nạp đầu. */
export function napThuAm(): Promise<void> {
  // Đọc theo trang cho kịp lúc bé chạm chữ đầu tiên; chữ vừa thu trong lúc nạp thì giữ bản mới.
  dangNap ??= duyetBanThu((chu, b) => { if (!cacheURL.has(chu)) datCache(chu, b.wav) }).then(baoDoi)
  return dangNap
}
