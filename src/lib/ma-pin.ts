/**
 * Mã PIN khu Quản trị. Chặn bé (và người chạm nhầm) trên máy này — không phải
 * bảo mật chống người lạ: web tĩnh không có máy chủ, người lạ cũng chỉ sửa được
 * bản nháp trên máy của họ. PIN lưu dạng băm PBKDF2, không lưu số gốc.
 */
const KHOA = 'luyen-doc:ma-pin'
const LAP = 100_000
/** Không dùng thì tự khoá lại sau 10 phút. */
export const THOI_GIAN_MO_MS = 10 * 60_000

interface PinDaLuu { muoi: string; bam: string; lap: number }

const sangHex = (b: ArrayBuffer | Uint8Array) =>
  [...new Uint8Array(b instanceof Uint8Array ? b : new Uint8Array(b))].map((x) => x.toString(16).padStart(2, '0')).join('')
const tuHex = (s: string) => new Uint8Array(s.match(/../g)!.map((h) => parseInt(h, 16)))

async function bam(pin: string, muoi: Uint8Array, lap: number): Promise<string> {
  const khoa = await crypto.subtle.importKey('raw', new TextEncoder().encode(pin), 'PBKDF2', false, ['deriveBits'])
  const bits = await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: muoi as BufferSource, iterations: lap }, khoa, 256)
  return sangHex(bits)
}

export function pinHopLe(pin: string): boolean {
  return /^\d{4,6}$/.test(pin)
}

export function coPin(): boolean {
  return localStorage.getItem(KHOA) !== null
}

export async function datPin(pin: string): Promise<void> {
  if (!pinHopLe(pin)) throw new Error('Mã PIN gồm 4 đến 6 chữ số')
  const muoi = crypto.getRandomValues(new Uint8Array(16))
  const luu: PinDaLuu = { muoi: sangHex(muoi), bam: await bam(pin, muoi, LAP), lap: LAP }
  localStorage.setItem(KHOA, JSON.stringify(luu))
  moKhoaDen = Date.now() + THOI_GIAN_MO_MS
}

export async function kiemPin(pin: string): Promise<boolean> {
  const s = localStorage.getItem(KHOA)
  if (!s) return false
  const luu = JSON.parse(s) as PinDaLuu
  const dung = (await bam(pin, tuHex(luu.muoi), luu.lap)) === luu.bam
  if (dung) moKhoaDen = Date.now() + THOI_GIAN_MO_MS
  return dung
}

/** Quên PIN: xoá để đặt lại. Bản nháp và bản thu không bị đụng tới. */
export function xoaPin(): void {
  localStorage.removeItem(KHOA)
  moKhoaDen = 0
}

let moKhoaDen = 0

/** Đang mở khoá (đã nhập đúng PIN trong 10 phút gần nhất)? */
export function dangMo(bayGio = Date.now()): boolean {
  return bayGio < moKhoaDen
}

/** Có thao tác trong khu quản trị: gia hạn thêm 10 phút. */
export function giaHan(bayGio = Date.now()): void {
  if (dangMo(bayGio)) moKhoaDen = bayGio + THOI_GIAN_MO_MS
}

export function khoaLai(): void {
  moKhoaDen = 0
}
