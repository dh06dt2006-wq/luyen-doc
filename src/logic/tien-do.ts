/**
 * Tiến độ của bé, chỉ lưu trên máy (localStorage). Không gửi đi đâu.
 */
import { useSyncExternalStore } from 'react'
import { capNhatThe, type KhoaThe, type The } from './leitner.ts'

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
}

const KHOA = 'luyen-doc:tien-do'
const MAC_DINH: TienDo = { phienBan: 1, loTrinh: 'chan-troi-sang-tao', baiDaXong: 0, the: {}, phutTheoNgay: {}, phutMoiPhien: 10, nghiDen: 0 }

/** Nghỉ bao lâu sau khi hết phiên. */
export const PHUT_NGHI = 60

let hienTai: TienDo = docTuMay()
const nguoiNghe = new Set<() => void>()

function docTuMay(): TienDo {
  try {
    const s = typeof localStorage !== 'undefined' ? localStorage.getItem(KHOA) : null
    if (!s) return MAC_DINH
    const d = JSON.parse(s) as TienDo
    if (d.phienBan !== 1) return MAC_DINH
    // Lộ trình tạm cũ đã bỏ: chuyển sang lộ trình mặc định, học lại từ bài 1 (thẻ ôn tập giữ nguyên).
    if (d.loTrinh === 'tam-thoi') return { ...MAC_DINH, ...d, loTrinh: MAC_DINH.loTrinh, baiDaXong: 0 }
    return { ...MAC_DINH, ...d }
  } catch {
    return MAC_DINH
  }
}

function ghi(moi: TienDo) {
  hienTai = moi
  try { localStorage.setItem(KHOA, JSON.stringify(moi)) } catch { /* đầy bộ nhớ: bỏ qua */ }
  nguoiNghe.forEach((f) => f())
}

export function layTienDo(): TienDo {
  return hienTai
}

export function useTienDo(): TienDo {
  return useSyncExternalStore((f) => { nguoiNghe.add(f); return () => nguoiNghe.delete(f) }, layTienDo)
}

/** Ghi một lần trả lời của bé vào thẻ ôn tập. */
export function ghiTraLoi(khoa: KhoaThe, dung: boolean, bayGio = Date.now()): void {
  const the = { ...hienTai.the, [khoa]: capNhatThe(hienTai.the[khoa], dung, bayGio) }
  ghi({ ...hienTai, the })
}

export function xongBai(bai: number): void {
  if (bai > hienTai.baiDaXong) ghi({ ...hienTai, baiDaXong: bai })
}

export function datBaiDaXong(bai: number): void {
  ghi({ ...hienTai, baiDaXong: Math.max(0, bai) })
}

export function congPhut(phut: number, ngay = new Date()): void {
  const k = ngay.toISOString().slice(0, 10)
  ghi({ ...hienTai, phutTheoNgay: { ...hienTai.phutTheoNgay, [k]: (hienTai.phutTheoNgay[k] ?? 0) + phut } })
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
