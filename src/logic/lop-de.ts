/**
 * Lớp nội dung ba mẹ thêm, sửa, ẩn, đè lên nội dung có sẵn trong app. Mỗi loại nội dung (truyện,
 * kỹ năng…) có một lớp: `id → các ô ba mẹ ghi`, hoặc `id → null` khi ba mẹ ẩn mục đó.
 * Nội dung gốc không bị đụng tới, nên lúc nào cũng quay về được.
 *
 * File này chỉ giữ lớp đang dùng. Khai báo từng loại nội dung ở kho-noi-dung.ts.
 */
export type MucDe = Record<string, unknown>
export type LopDe = Record<string, MucDe | null>
export type CacLop = Record<string, LopDe>

let dangDung: CacLop = {}

/** Đặt các lớp đang dùng (đã kiểm tra). App gọi lúc mở và sau khi ba mẹ sửa. */
export function datLop(lop: CacLop): void { dangDung = lop }

/** Id của mục ba mẹ tự thêm. Phần lưu cài đặt, tiến độ nhận ra id này mà không cần biết mục có còn không. */
const DAU_RIENG = 'rieng-'
export const laIdRieng = (id: string): boolean => id.startsWith(DAU_RIENG)
export const taoIdRieng = (bayGio = Date.now(), rng = Math.random): string =>
  `${DAU_RIENG}${bayGio.toString(36)}${Math.floor(rng() * 1296).toString(36).padStart(2, '0')}`

/**
 * Đè một lớp lên danh sách gốc: giữ thứ tự gốc, mục mới xếp cuối.
 * `ra` đổi các ô ba mẹ ghi thành mục thật (`goc` không có khi là mục mới).
 */
export function apLop<T>(goc: readonly T[], idCua: (m: T) => string, lop: LopDe | undefined, ra: (o: MucDe, id: string, goc?: T) => T): T[] {
  if (!lop) return [...goc]
  const kq: T[] = []
  for (const m of goc) {
    const o = lop[idCua(m)]
    if (o === null) continue
    kq.push(o ? ra(o, idCua(m), m) : m)
  }
  for (const [id, o] of Object.entries(lop)) if (o && laIdRieng(id)) kq.push(ra(o, id))
  return kq
}

/** Danh sách tính từ lớp của loại `bo`, chỉ tính lại khi lớp đổi. */
export function theoLop<T>(bo: readonly string[], tinh: (lop: (bo: string) => LopDe | undefined) => T): () => T {
  let truoc: (LopDe | undefined)[] | undefined
  let kq: T
  return () => {
    const nay = bo.map((b) => dangDung[b])
    if (!truoc || nay.some((l, i) => l !== truoc![i])) { kq = tinh((b) => dangDung[b]); truoc = nay }
    return kq
  }
}
