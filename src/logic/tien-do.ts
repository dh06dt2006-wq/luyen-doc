/**
 * Tiến độ của bé, chỉ lưu trên máy (localStorage). Không gửi đi đâu.
 * GĐ5.1: mỗi hồ sơ bé một khoá `luyen-doc:tien-do:<id>`.
 * Migration: máy cũ chỉ có khoá chung `luyen-doc:tien-do` → hồ sơ đầu tiên dùng lại.
 */
import { useSyncExternalStore } from 'react'
import { ngayKhoa } from './chuyen-can.ts'
import { PHUT_MOI_NGAY_MAC_DINH } from './gio-hoc.ts'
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
  /** Số phút tối đa mỗi ngày (WHO: trẻ nhỏ ≤ 1 giờ màn hình/ngày). 0 = không giới hạn. */
  phutMoiNgay: number
  /** Đang nghỉ tới thời điểm này (ms). */
  nghiDen: number
  /** Sao tích luỹ để đổi quà ở Kho báu (GĐ4.1). */
  sao: number
  /** Tập viết: số sao cao nhất (1–3) của từng nét/chữ đã viết xong, theo id. */
  tapViet: Record<string, number>
}

const KHOA_TIEN_DO_CU = 'luyen-doc:tien-do'
const TIEN_TO_MOI = 'luyen-doc:tien-do:'
const ID_MAC_DINH = 'hs-mac-dinh'
const MAC_DINH: TienDo = { phienBan: 1, loTrinh: 'chan-troi-sang-tao', baiDaXong: 0, the: {}, phutTheoNgay: {}, phutMoiPhien: 10, phutMoiNgay: PHUT_MOI_NGAY_MAC_DINH, nghiDen: 0, sao: 0, tapViet: {} }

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
    return { ...MAC_DINH, ...d, the, phutTheoNgay: d.phutTheoNgay ?? {}, tapViet: d.tapViet ?? {} }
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
  const k = ngayKhoa(ngay)
  ghi({ ...hienTai, phutTheoNgay: { ...hienTai.phutTheoNgay, [k]: (hienTai.phutTheoNgay[k] ?? 0) + phut } })
}

/** Thêm sao (khen ngoài bài học, dùng khi cần). */
export function themSao(n = 1): void {
  if (n > 0) ghi({ ...hienTai, sao: hienTai.sao + n })
}

/** Tập viết: ghi sao của một nét/chữ (giữ lần cao nhất). Lần đầu viết xong được 1 sao Kho báu. */
export function ghiTapViet(id: string, sao: number): void {
  const cu = hienTai.tapViet[id] ?? 0
  ghi({ ...hienTai, tapViet: { ...hienTai.tapViet, [id]: Math.max(cu, sao) }, sao: hienTai.sao + (cu ? 0 : 1) })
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
  ghi({ ...MAC_DINH, phutMoiPhien: hienTai.phutMoiPhien, phutMoiNgay: hienTai.phutMoiNgay })
}

export function datPhutMoiPhien(phut: number): void {
  ghi({ ...hienTai, phutMoiPhien: Math.max(0, phut) })
}

export function datPhutMoiNgay(phut: number): void {
  ghi({ ...hienTai, phutMoiNgay: Math.max(0, phut) })
}

export function batDauNghi(bayGio = Date.now()): void {
  ghi({ ...hienTai, nghiDen: bayGio + PHUT_NGHI * 60_000 })
}

/** Nghỉ tới một thời điểm cụ thể (vd 6 giờ sáng mai khi đã học đủ giới hạn của ngày). */
export function nghiToi(thoiDiem: number): void {
  ghi({ ...hienTai, nghiDen: thoiDiem })
}

export function hetNghi(): void {
  ghi({ ...hienTai, nghiDen: 0 })
}
