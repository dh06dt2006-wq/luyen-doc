/**
 * Tiến độ của bé, chỉ lưu trên máy (localStorage). Không gửi đi đâu.
 * GĐ5.1: mỗi hồ sơ bé một khoá `luyen-doc:tien-do:<id>`.
 * Migration: máy cũ chỉ có khoá chung `luyen-doc:tien-do` → hồ sơ đầu tiên dùng lại.
 */
import { useSyncExternalStore } from 'react'
import { ngayKhoa } from './chuyen-can.ts'
import { GIO_HOC_LAI, PHUT_MOI_NGAY_MAC_DINH, PHUT_NGHI_MAC_DINH } from './gio-hoc.ts'
import { botNham, chuanHoaDoKho, DO_KHO_DAU, themLuot, themNham, type DoKho, type SoNham } from './do-kho.ts'
import { chuanHoaKyNang, datBuoc, ghiLuot, cacKyNang, type MucGiup, type TienDoKyNang } from './ky-nang.ts'
import { capNhatThe, chuanHoaThe, onBangHinh, type KhoaThe, type MucNhac, type The } from './leitner.ts'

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
  /** Nghỉ bao nhiêu phút sau mỗi phiên. */
  phutNghi: number
  /** Học đủ giới hạn ngày thì nghỉ tới mấy giờ sáng mai. */
  gioHocLai: number
  /** Khung giờ được học trong ngày: từ `gioTu` đến trước `gioDen` (0 và 24 = cả ngày). */
  gioTu: number
  gioDen: number
  /** Đang nghỉ tới thời điểm này (ms). */
  nghiDen: number
  /** Vì sao đang nghỉ: hết phiên, đủ giờ cả ngày, hay ngoài khung giờ học. */
  lyDoNghi?: LyDoNghi
  /** Ba mẹ cho học tiếp: bỏ qua giới hạn ngày và khung giờ tới thời điểm này (ms). */
  boQuaDen?: number
  /** Sao tích luỹ để đổi quà ở Kho báu (GĐ4.1). */
  sao: number
  /** Tập viết: số sao cao nhất (1–3) của từng nét/chữ đã viết xong, theo id. */
  tapViet: Record<string, number>
  /** Nhìn hình đoán chữ: số lần đoán đúng ngay lần đầu của từng hình, theo id. */
  hinhDaBiet: Record<string, number>
  /** Dấu thanh bé đã làm quen (nghe hết ví dụ), theo id thanh. */
  dauDaQuen: Record<string, number>
  /** Các trò Ghép vần theo màn: số sao cao nhất (1–3) của từng màn đã xong, theo khoá "trò:số màn". */
  saoMan: Record<string, number>
  /** Tập phát âm: số lần bé đã nói theo mỗi âm. */
  amDaTap: Record<string, number>
  /** Sách nhỏ bé đã tự đọc hết: số lần đọc, theo id sách. */
  sachDaDoc: Record<string, number>
  /** Đọc rồi làm: số lần bé đã làm theo mỗi câu. */
  daLam: Record<string, number>
  /** Số ô app đang cho bé chọn khi tự chỉnh độ khó. */
  doKho: DoKho
  /** Bé nhầm chữ nào với chữ nào ("b>d"), xem do-kho.ts. */
  nham: SoNham
  /** Kỹ năng sống: bé đang tập tới bước nào, theo id kỹ năng. */
  kyNang: Record<string, TienDoKyNang>
}

export type LyDoNghi = 'phien' | 'ngay' | 'khung'

const KHOA_TIEN_DO_CU = 'luyen-doc:tien-do'
const TIEN_TO_MOI = 'luyen-doc:tien-do:'
const ID_MAC_DINH = 'hs-mac-dinh'
const MAC_DINH: TienDo = { phienBan: 1, loTrinh: 'chan-troi-sang-tao', baiDaXong: 0, the: {}, phutTheoNgay: {}, phutMoiPhien: 10, phutMoiNgay: PHUT_MOI_NGAY_MAC_DINH, phutNghi: PHUT_NGHI_MAC_DINH, gioHocLai: GIO_HOC_LAI, gioTu: 0, gioDen: 24, nghiDen: 0, sao: 0, tapViet: {}, hinhDaBiet: {}, dauDaQuen: {}, saoMan: {}, amDaTap: {}, sachDaDoc: {}, daLam: {}, doKho: DO_KHO_DAU, nham: {}, kyNang: {} }

/** Nghỉ bao lâu sau khi hết phiên (mặc định; ba mẹ chỉnh được, xem `phutNghi`). */
export const PHUT_NGHI = PHUT_NGHI_MAC_DINH

/** Các cài đặt giờ học do ba mẹ chọn: giữ lại khi xoá tiến độ. */
const CAI_DAT_GIO = ['phutMoiPhien', 'phutMoiNgay', 'phutNghi', 'gioHocLai', 'gioTu', 'gioDen'] as const
type CaiDatGio = Pick<TienDo, (typeof CAI_DAT_GIO)[number]>

function so(x: unknown, macDinh: number, min: number, max: number): number {
  return typeof x === 'number' && Number.isFinite(x) ? Math.min(max, Math.max(min, Math.round(x))) : macDinh
}

/** Bù giá trị mặc định / sửa giá trị hỏng cho các cài đặt giờ (bản lưu cũ chưa có field mới). */
export function chuanHoaGio(d: Partial<TienDo>): CaiDatGio {
  const gioTu = so(d.gioTu, 0, 0, 23)
  let gioDen = so(d.gioDen, 24, 1, 24)
  if (gioDen <= gioTu) gioDen = 24
  return {
    phutMoiPhien: so(d.phutMoiPhien, MAC_DINH.phutMoiPhien, 0, 600),
    phutMoiNgay: so(d.phutMoiNgay, MAC_DINH.phutMoiNgay, 0, 1440),
    phutNghi: so(d.phutNghi, PHUT_NGHI_MAC_DINH, 1, 720),
    gioHocLai: so(d.gioHocLai, GIO_HOC_LAI, 0, 23),
    gioTu,
    gioDen,
  }
}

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
    if (d.loTrinh === 'tam-thoi') return { ...MAC_DINH, ...d, ...chuanHoaGio(d), the, amDaTap: d.amDaTap ?? {}, sachDaDoc: d.sachDaDoc ?? {}, daLam: d.daLam ?? {}, doKho: chuanHoaDoKho(d.doKho), nham: d.nham ?? {}, kyNang: chuanHoaKyNang(d.kyNang), loTrinh: MAC_DINH.loTrinh, baiDaXong: 0 }
    return { ...MAC_DINH, ...d, ...chuanHoaGio(d), the, phutTheoNgay: d.phutTheoNgay ?? {}, tapViet: d.tapViet ?? {}, hinhDaBiet: d.hinhDaBiet ?? {}, dauDaQuen: d.dauDaQuen ?? {}, saoMan: d.saoMan ?? {}, amDaTap: d.amDaTap ?? {}, sachDaDoc: d.sachDaDoc ?? {}, daLam: d.daLam ?? {}, doKho: chuanHoaDoKho(d.doKho), nham: d.nham ?? {}, kyNang: chuanHoaKyNang(d.kyNang) }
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

/** Ôn tập bằng hình: dời hạn ôn của thẻ, không tính là bé đã tự đọc (xem leitner.ts). */
export function ghiOnHinh(khoaThe: KhoaThe, tuLam: boolean, bayGio = Date.now()): void {
  ghi({ ...hienTai, the: { ...hienTai.the, [khoaThe]: onBangHinh(hienTai.the[khoaThe], bayGio, tuLam) } })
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

/** Nhìn hình đoán chữ: bé đoán đúng ngay lần đầu. */
export function ghiHinh(id: string): void {
  ghi({ ...hienTai, hinhDaBiet: { ...hienTai.hinhDaBiet, [id]: (hienTai.hinhDaBiet[id] ?? 0) + 1 } })
}

/** Dấu thanh: bé đã làm quen xong một dấu. */
export function ghiDauDaQuen(thanh: string): void {
  if (!hienTai.dauDaQuen[thanh]) ghi({ ...hienTai, dauDaQuen: { ...hienTai.dauDaQuen, [thanh]: 1 } })
}

/** Tập phát âm: bé vừa nói theo một âm (nói chưa rõ vẫn tính). */
export function ghiAmDaTap(chu: string): void {
  ghi({ ...hienTai, amDaTap: { ...hienTai.amDaTap, [chu]: (hienTai.amDaTap[chu] ?? 0) + 1 } })
}

/** Bé đọc hết một cuốn sách nhỏ. Lần đầu đọc xong cuốn đó được 1 sao. Trả về: có phải lần đầu không. */
export function ghiSachDaDoc(id: string): boolean {
  const cu = hienTai.sachDaDoc[id] ?? 0
  ghi({ ...hienTai, sachDaDoc: { ...hienTai.sachDaDoc, [id]: cu + 1 }, sao: hienTai.sao + (cu ? 0 : 1) })
  return !cu
}

/** Đọc rồi làm: bé đọc và làm theo xong một câu. */
export function ghiDaLam(id: string): void {
  ghi({ ...hienTai, daLam: { ...hienTai.daLam, [id]: (hienTai.daLam[id] ?? 0) + 1 } })
}

/** Bé chạm nhầm chữ `chon` khi tìm chữ `dich`. */
export function ghiNham(dich: string, chon: string): void {
  ghi({ ...hienTai, nham: themNham(hienTai.nham, dich, chon) })
}

/** Xong một câu nghe rồi chọn chữ: `tuLam` là đúng ngay lần đầu, `canh` là các chữ sai đứng cạnh. */
export function ghiChonChu(dich: string, canh: string[], tuLam: boolean): void {
  ghi({ ...hienTai, doKho: themLuot(hienTai.doKho, tuLam), nham: tuLam ? botNham(hienTai.nham, dich, canh) : hienTai.nham })
}

/** Kỹ năng sống: ba mẹ ghi một lượt làm thật. Trả về cách hoàn lại nếu bấm nhầm. */
export function ghiKyNang(id: string, muc: MucGiup, bayGio = Date.now()): () => void {
  const kn = cacKyNang().find((k) => k.id === id)
  if (!kn) return () => {}
  const cu = hienTai.kyNang[id]
  ghi({ ...hienTai, kyNang: { ...hienTai.kyNang, [id]: ghiLuot(kn, cu, muc, bayGio) } })
  return () => {
    const { [id]: _bo, ...con } = hienTai.kyNang
    ghi({ ...hienTai, kyNang: cu ? { ...con, [id]: cu } : con })
  }
}

/** Kỹ năng sống: ba mẹ chọn bước bé đang tập. */
export function datBuocKyNang(id: string, buoc: number): void {
  const kn = cacKyNang().find((k) => k.id === id)
  if (kn) ghi({ ...hienTai, kyNang: { ...hienTai.kyNang, [id]: datBuoc(kn, hienTai.kyNang[id], buoc) } })
}

/** Trò Ghép vần theo màn: ghi sao của một màn (giữ lần cao nhất). Lần đầu xong màn được 1 sao Kho báu. */
export function ghiSaoMan(khoaMan: string, sao: number): void {
  const cu = hienTai.saoMan[khoaMan] ?? 0
  ghi({ ...hienTai, saoMan: { ...hienTai.saoMan, [khoaMan]: Math.max(cu, sao) }, sao: hienTai.sao + (cu ? 0 : 1) })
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
  ghi({ ...MAC_DINH, ...chuanHoaGio(hienTai) })
}

export function datPhutMoiPhien(phut: number): void {
  ghi({ ...hienTai, phutMoiPhien: Math.max(0, phut) })
}

export function datPhutMoiNgay(phut: number): void {
  ghi({ ...hienTai, phutMoiNgay: Math.max(0, phut) })
}

/** Ba mẹ chỉnh một trong các cài đặt giờ học (đã chuẩn hoá lại cho hợp lệ). */
export function datGioHoc(doi: Partial<CaiDatGio>): void {
  ghi({ ...hienTai, ...chuanHoaGio({ ...hienTai, ...doi }) })
}

export function batDauNghi(bayGio = Date.now()): void {
  ghi({ ...hienTai, nghiDen: bayGio + hienTai.phutNghi * 60_000, lyDoNghi: 'phien' })
}

/** Nghỉ tới một thời điểm cụ thể (vd sáng mai khi đã học đủ giới hạn của ngày). */
export function nghiToi(thoiDiem: number, lyDo: LyDoNghi = 'ngay'): void {
  ghi({ ...hienTai, nghiDen: thoiDiem, lyDoNghi: lyDo })
}

/**
 * Ba mẹ cho bé học tiếp. Nếu đang nghỉ vì đủ giờ cả ngày hay ngoài khung giờ thì
 * bỏ qua hai giới hạn đó tới lúc lẽ ra được học lại (không thì phút sau app khoá lại ngay).
 */
export function hetNghi(bayGio = Date.now()): void {
  const boQua = hienTai.nghiDen > bayGio && hienTai.lyDoNghi && hienTai.lyDoNghi !== 'phien' ? hienTai.nghiDen : hienTai.boQuaDen
  ghi({ ...hienTai, nghiDen: 0, lyDoNghi: undefined, boQuaDen: boQua })
}
