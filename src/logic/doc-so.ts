/** Cách đọc số đếm 1–100 bằng tiếng Việt, như sách Toán 1. */
const DON_VI = ['không', 'một', 'hai', 'ba', 'bốn', 'năm', 'sáu', 'bảy', 'tám', 'chín']

/**
 * Đọc một số từ 0 đến 100.
 * Quy tắc hàng đơn vị sau "mươi": 1 → "mốt", 4 → "tư", 5 → "lăm".
 * Sau "mười": 5 → "lăm" (mười lăm), còn 1 và 4 đọc "một", "bốn" (mười một, mười bốn).
 */
export function docSo(n: number): string {
  if (!Number.isInteger(n) || n < 0 || n > 100) throw new RangeError(`Chỉ đọc số 0–100: ${n}`)
  if (n === 100) return 'một trăm'
  if (n < 10) return DON_VI[n]
  const chuc = Math.floor(n / 10)
  const dv = n % 10
  if (chuc === 1) {
    if (dv === 0) return 'mười'
    return `mười ${dv === 5 ? 'lăm' : DON_VI[dv]}`
  }
  const dau = `${DON_VI[chuc]} mươi`
  if (dv === 0) return dau
  const duoi = dv === 1 ? 'mốt' : dv === 4 ? 'tư' : dv === 5 ? 'lăm' : DON_VI[dv]
  return `${dau} ${duoi}`
}

export interface NhomSo { ten: string; so: number[] }

/** Chia 1–100 thành 10 nhóm, mỗi nhóm một chục: 1–10, 11–20, …, 91–100. */
export const NHOM_SO: NhomSo[] = Array.from({ length: 10 }, (_, i) => {
  const dau = i * 10 + 1
  return { ten: `${dau}–${dau + 9}`, so: Array.from({ length: 10 }, (_, j) => dau + j) }
})
