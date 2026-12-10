/**
 * Tiến độ của bé, chỉ lưu trên máy (localStorage). Không gửi đi đâu.
 * GĐ5.1: mỗi hồ sơ bé một khoá `luyen-doc:tien-do:<id>`.
 * Migration: máy cũ chỉ có khoá chung `luyen-doc:tien-do` → hồ sơ đầu tiên dùng lại.
 */
import { useSyncExternalStore } from 'react'
import { capNhatThe, chuanHoaThe, type KhoaThe, type MucNhac, type The } from './leitner.ts'

export interface TienDo {
  phienBan: 1
  loTrinh: string
  /** Bài lớn nhất đã học xong (0 = chưa học bài nào). */
  baiDaXong: number
  the: Record<string, The>
  /** Số phút học theo ngày "YYYY-MM-DD". */
  phutTheoNgay: Record<string, number>
  /** Số phút mỗi phiên học, hết thì app nghỉ. 0 = không giới hạn. */
  phutMoiPhien: number
  /** Đang nghỉ tới thời điểm này (ms). */
  nghiDen: number
  /** Sao tích luỹ để đổi quà ở Kho báu (GĐ4.1). */
  sao: number
}

const KHOA_TIEN_DO_CU = 'luyen-doc:tien-do'
const TIEN_TO_MOI = 'luyen-doc:tien-do:'
const ID_MAC_DINH = 'hs-mac-dinh'
const MAC_DINH: TienDo = { phienBan: 1, loTrinh: 'chan-troi-sang-tao', baiDaXong: 0, the: {}, phutTheoNgay: {}, phutMoiPhien: 10, nghiDen: 0, sao: 0 }

/** Nghỉ bao lâu sau khi hết phiên. */
export const PHUT_NGHI = 60

let idDangChon = ID_MAC_DINH
let hienTai: TienDo = MAC_DINH
const nguoiNghe = new Set<() => void>()

function khoa(id = idDangChon): string {
  return TIEN_TO_MOI + id
}

function docKhoa(s: string | null): TienDo | undefined {
  if (!s) return undefined
  try {
    const d = JSON.parse(s) as TienDo
    if (!d || d.phienBan !== 1) return undefined
    // Thẻ lưu từ bản trước PR #9 thiếu ganNhat/ngayDocLap/lienTiep → bù cho đủ,
    // nếu không khu phụ huynh (bảng báo cáo) sẽ lỗi và trắng màn hình.
    const the: Record<string, The> = {}
    for (const [k, t] of Object.entries(d.the ?? {})) if (t && typeof t === 'object') the[k] = chuanHoaThe(t)
    // Lộ trình tạm cũ đã bỏ: chuyển sang lộ trình mặc định, học lại từ bài 1 (thẻ ôn tập giữ nguyên).
    if (d.loTrinh === 'tam-thoi') return { ...MAC_DINH, ...d, the, loTrinh: MAC_DINH.loTrinh, baiDaXong: 0 }
    return { ...MAC_DINH, ...d, the, phutTheoNgay: d.phutTheoNgay ?? {} }
  } catch {
    return undefined
  }
}

function docTuMay(id = idDangChon): TienDo {
  try {
    if (typeof localStorage === 'undefined') return MAC_DINH
    const moi = docKhoa(localStorage.getItem(khoa(id)))
    if (moi) return moi
    // Máy cũ: tiến độ nằm ở khoá chung — chuyển sang hồ sơ đang chọn (GĐ5.1).
    return docKhoa(localStorage.getItem(KHOA_TIEN_DO_CU)) ?? MAC_DINH
  } catch {
    return MAC_DINH
  }
}

function ghi(moi: TienDo): void {
  hienTai = moi
  try { localStorage.setItem(khoa(), JSON.stringify(moi)) } catch { /* đầy bộ nhớ: bỏ qua */ }
  nguoiNghe.forEach((f) => f())
}

export function layTienDo(): TienDo {
  return hienTai
}

export function useTienDo(): TienDo {
  return useSyncExternalStore((f) => { nguoiNghe.add(f); return () => nguoiNghe.delete(f) }, layTienDo)
}

/** Chọn hồ sơ: nạp tiến độ của bé đó. Gọi từ ho-so.ts. */
export function setHoSoTienDo(id: string): void {
  idDangChon = id
  hienTai = docTuMay(id)
  nguoiNghe.forEach((f) => f())
}

/**
 * Ghi một lần trả lời của bé vào thẻ ôn tập.
 * `mucNhac` xem leitner.ts; mặc định 'doc-lap' để giữ tương thích các chỗ gọi cũ.
 */
export function ghiTraLoi(khoaThe: KhoaThe, dung: boolean, bayGio = Date.now(), mucNhac: MucNhac = 'doc-lap'): void {
  const the = { ...hienTai.the, [khoaThe]: capNhatThe(hienTai.the[khoaThe], dung, bayGio, mucNhac) }
  ghi({ ...hienTai, the })
}

/** Xong bài: mở bài kế + 1 sao (GĐ4.1). */
export function xongBai(bai: number): void {
  if (bai > hienTai.baiDaXong) ghi({ ...hienTai, baiDaXong: bai, sao: hienTai.sao + 1 })
}

export function datBaiDaXong(bai: number): void {
  ghi({ ...hienTai, baiDaXong: Math.max(0, bai) })
}

export function congPhut(phut: number, ngay = new Date()): void {
  const k = ngay.toISOString().slice(0, 10)
  ghi({ ...hienTai, phutTheoNgay: { ...hienTai.phutTheoNgay, [k]: (hienTai.phutTheoNgay[k] ?? 0) + phut } })
}

/** Thêm sao (khen ngoài bài học, dùng khi cần). */
export function themSao(n = 1): void {
  if (n > 0) ghi({ ...hienTai, sao: hienTai.sao + n })
}

/** Giá một phần quà ở Kho báu. */
export const GIA_QUA = 5

/** Bé đổi quà: đủ sao thì trừ và trả true, chưa đủ trả false. */
export function muaQua(gia = GIA_QUA): boolean {
  if (hienTai.sao < gia) return false
  ghi({ ...hienTai, sao: hienTai.sao - gia })
  return true
}

export function xoaTienDo(): void {
  ghi({ ...MAC_DINH, phutMoiPhien: hienTai.phutMoiPhien })
}

export function datPhutMoiPhien(phut: number): void {
  ghi({ ...hienTai, phutMoiPhien: Math.max(0, phut) })
}

export function batDauNghi(bayGio = Date.now()): void {
  ghi({ ...hienTai, nghiDen: bayGio + PHUT_NGHI * 60_000 })
}

export function hetNghi(): void {
  ghi({ ...hienTai, nghiDen: 0 })
}
