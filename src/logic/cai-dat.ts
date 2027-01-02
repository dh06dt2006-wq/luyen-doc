/**
 * Cài đặt cá nhân hoá cho từng bé (GĐ2 của docs/plan-cai-thien.md).
 * Theo mẫu tien-do.ts: useSyncExternalStore + localStorage, mỗi hồ sơ một khoá.
 * Mỗi giá trị đều có lý do giáo dục — xem mô tả từng field.
 */
import { useSyncExternalStore } from 'react'
import { CAC_PHONG_CACH, type PhongCachDoc } from './giong-doc.ts'
import { KY_NANG_BAT_SAN, locKyNangBat } from './ky-nang.ts'
import { hopNhatBongBong, MAC_DINH_BONG_BONG, type CauHinhBongBong } from './bong-bong.ts'

export interface CaiDat {
  phienBan: 1
  /** Số lựa chọn trong bài tìm hình / nối từ: bắt đầu 2, tăng dần khi bé thuần. */
  soLuaChon: 2 | 4 | 6
  /** Trò nghe rồi chọn chữ: app tự tăng giảm số ô theo bé (do-kho.ts), thay cho `soLuaChon`. */
  tuChinhDoKho: boolean
  /** Số giây chờ bé phản ứng trước khi app tự gợi ý; 0 = gợi ý ngay. */
  choGiay: 0 | 3 | 5 | 10
  /** Tốc độ đọc của giọng máy: 0.5 chậm … 1.2 nhanh. */
  tocDoDoc: number
  /** Giọng máy đã chọn (voiceURI); rỗng = tự chọn. Máy không có giọng này thì tự chọn. */
  giongMay: string
  /** Phong cách đọc của giọng máy (cao độ, nhịp nhanh chậm, khoảng nghỉ). */
  phongCachDoc: PhongCachDoc
  /** Chữ nào có bản thu giọng người thật thì phát bản thu; tắt = luôn dùng giọng máy. */
  dungGiongThu: boolean
  /** Nghỉ giữa các nhịp khi đọc (ms). */
  nghiMs: number
  /** Cho rung khi chạm (tắt với bé nhạy cảm xúc giác). */
  coRung: boolean
  /** Chế độ yên tĩnh: tắt hoạt ảnh, bớt màu (gắn class `.yen-tinh` lên root). */
  giamHoatAnh: boolean
  /** Các phần đọc có khuôn mặt nói theo để bé nhìn khẩu hình. */
  matNoiTheo: boolean
  /** Không tự nhảy bước: bấm nút ▶️ mới sang bước kế (GĐ3.1). */
  khongTuNhayBuoc: boolean
  /** Thời lượng một buổi học (phút); 0 = không giới hạn (GĐ3.2). */
  phutBuoiHoc: 5 | 10 | 15 | 0
  /** Tổng quát hoá chữ (GĐ6.2): 0 tắt · 1 nhẹ (cỡ chữ) · 2 vừa (hoa–thường) · 3 khó (font khác). */
  thachThucChu: 0 | 1 | 2 | 3
  /**
   * Bảng tiếng: sau khi bé chạm một tiếng, khoá các ô khác để bé nghe hết đánh vần
   * thay vì chạm liên tục. 0 = không khoá · -1 = đến khi đọc xong · n = n giây.
   */
  khoaBangTieng: -1 | 0 | 3 | 5 | 8 | 10
  /**
   * Chữ cái, Bảng tiếng: sau khi app đọc mẫu, chờ bé đọc lại đúng mới sang chữ/tiếng kế.
   * 0 = tắt · 1 = dễ (bỏ qua dấu thanh, máy hay nghe sai thanh của trẻ) · 2 = chuẩn (đúng cả thanh).
   */
  choBeDocLai: 0 | 1 | 2
  /**
   * Tập viết: độ khó khi chấm nét. 0 = dễ (mặc định, hợp với bé viết bằng ngón tay)
   * · 1 = vừa · 2 = chuẩn (hợp với bút Apple Pencil).
   */
  doKhoViet: 0 | 1 | 2
  /** Tập viết: mỗi mức (tô theo chấm, tô mờ, tự viết) bé phải viết đúng bao nhiêu lần mới qua. */
  soLanViet: 1 | 2 | 3
  /** Bài học có bước tập tô chữ mới (sau bước đọc câu). */
  tapToTrongBai: boolean
  /** Bài học 3 giai đoạn của Montessori: sau Làm quen có bước Nhận ra (chạm) và Gọi tên (nói). */
  baGiaiDoan: boolean
  /** Bài học mở đầu bằng chặng Ôn bài cũ (nghe, chỉ hình, nói theo với chữ đã học). */
  onBaiCu: boolean
  /** Bài học có chặng Trò chơi (lật thẻ với từ có chữ mới của bài). */
  troChoiTrongBai: boolean
  /** Bài học có chặng Kể chuyện (truyện có tiếng chứa chữ mới của bài). */
  keChuyenTrongBai: boolean
  /** Đọc truyện: mỗi lần lật trang (và khi mở truyện) app tự đọc hết trang đó. */
  tuDocTrang: boolean
  /** Đọc truyện: đọc xong vài trang thì nhân vật hỏi bé, cuối truyện nhường ba mẹ hỏi. */
  hoiTruyen: boolean
  /** Mục tiêu mỗi ngày (phút): học đủ thì bé được nhãn dán ở Lịch chuyên cần. */
  mucTieuPhut: 5 | 10 | 15 | 20
  /** Trang chủ kiểu "kệ việc" Montessori: chỉ bày 3–4 việc vừa sức, bé tự chọn. */
  keViec: boolean
  /**
   * Học theo lộ trình: chưa xong bài trước thì chưa vào được bài sau (Hành trình,
   * Tập viết, Nối điểm…; Bảng tiếng và chữ cái luôn mở). Tắt thì mọi thứ mở, tiến độ của bé giữ nguyên.
   */
  hocTheoLoTrinh: boolean
  /**
   * Bật Kho báu (đổi sao lấy quà). Mặc định TẮT (Montessori PR 6): phần thưởng vật chất
   * báo trước làm giảm hứng thú tự thân của trẻ (Deci, Koestner, Ryan 1999).
   */
  khoBauBat: boolean
  /** Kho báu: quà bé đổi bằng sao, phụ huynh sửa được (GĐ4.1). */
  khoBau: string[]
  /** Trò Bắn bong bóng chữ: điểm thắng/thua, trừ điểm, chế độ tốc độ, nguồn chữ. */
  bongBong: CauHinhBongBong
  /** Kỹ năng sống ba mẹ đang bật cho bé (id trong ky-nang.ts). Nên ít việc để dễ chọn. */
  kyNangBat: string[]
}

export const MAC_DINH: CaiDat = {
  phienBan: 1,
  soLuaChon: 6,
  tuChinhDoKho: true,
  choGiay: 5,
  tocDoDoc: 0.8,
  giongMay: '',
  phongCachDoc: 'thuong',
  dungGiongThu: true,
  nghiMs: 250,
  coRung: true,
  giamHoatAnh: false,
  matNoiTheo: true,
  khongTuNhayBuoc: true,
  phutBuoiHoc: 0,
  thachThucChu: 0,
  khoaBangTieng: -1,
  choBeDocLai: 1,
  doKhoViet: 0,
  soLanViet: 2,
  tapToTrongBai: true,
  baGiaiDoan: true,
  onBaiCu: true,
  troChoiTrongBai: true,
  keChuyenTrongBai: true,
  tuDocTrang: false,
  hoiTruyen: false,
  mucTieuPhut: 10,
  keViec: true,
  hocTheoLoTrinh: true,
  khoBauBat: false,
  khoBau: ['🎈', '🍪', '🚗', '🧸', '🎨', '⚽', '🍦', '🐶', '🎁', '🌟'],
  bongBong: MAC_DINH_BONG_BONG,
  kyNangBat: [...KY_NANG_BAT_SAN],
}

const CHO_PHEP: Record<'soLuaChon' | 'choGiay' | 'phutBuoiHoc' | 'thachThucChu' | 'khoaBangTieng' | 'choBeDocLai' | 'doKhoViet' | 'mucTieuPhut', readonly number[]> = {
  soLuaChon: [2, 4, 6],
  choGiay: [0, 3, 5, 10],
  phutBuoiHoc: [0, 5, 10, 15],
  thachThucChu: [0, 1, 2, 3],
  khoaBangTieng: [-1, 0, 3, 5, 8, 10],
  choBeDocLai: [0, 1, 2],
  doKhoViet: [0, 1, 2],
  mucTieuPhut: [5, 10, 15, 20],
}

/** Trộn dữ liệu máy với mặc định, chặn giá trị kiểu sai / ngoài vùng. */
export function hopNhat(goc: unknown): CaiDat {
  const d = (goc ?? {}) as Record<string, unknown>
  const kq: CaiDat = { ...MAC_DINH, khoBau: [...MAC_DINH.khoBau], bongBong: hopNhatBongBong(d.bongBong), kyNangBat: locKyNangBat(d.kyNangBat) }
  for (const tenKhoa of Object.keys(CHO_PHEP) as (keyof typeof CHO_PHEP)[]) {
    const v = d[tenKhoa]
    if (v !== undefined && CHO_PHEP[tenKhoa].includes(Number(v))) {
      (kq as unknown as Record<string, unknown>)[tenKhoa] = Number(v)
    }
  }
  // Bản lưu cũ chưa có mục này: ba mẹ đã tự chọn 2 hoặc 4 ô thì giữ đúng ý đó, không tự chỉnh.
  if (typeof d.tuChinhDoKho === 'boolean') kq.tuChinhDoKho = d.tuChinhDoKho
  else if (kq.soLuaChon !== MAC_DINH.soLuaChon) kq.tuChinhDoKho = false
  const td = d.tocDoDoc
  if (typeof td === 'number' && Number.isFinite(td) && td >= 0.5 && td <= 1.2) kq.tocDoDoc = td
  if (typeof d.giongMay === 'string') kq.giongMay = d.giongMay.slice(0, 300)
  const pc = CAC_PHONG_CACH.find((p) => p === d.phongCachDoc)
  if (pc) kq.phongCachDoc = pc
  const nghi = d.nghiMs
  if (typeof nghi === 'number' && Number.isFinite(nghi) && nghi >= 0 && nghi <= 1000) kq.nghiMs = nghi
  for (const tenKhoa of ['dungGiongThu', 'coRung', 'giamHoatAnh', 'matNoiTheo', 'khongTuNhayBuoc', 'tapToTrongBai', 'baGiaiDoan', 'onBaiCu', 'troChoiTrongBai', 'keChuyenTrongBai', 'tuDocTrang', 'hoiTruyen', 'khoBauBat', 'keViec', 'hocTheoLoTrinh'] as const) {
    if (typeof d[tenKhoa] === 'boolean') kq[tenKhoa] = d[tenKhoa] as boolean
  }
  if (Array.isArray(d.khoBau)) {
    kq.khoBau = d.khoBau.filter((q): q is string => typeof q === 'string' && q.length > 0).map((q) => q.slice(0, 10)).slice(0, 20)
  }
  return kq
}

const TIEN_TO = 'luyen-doc:cai-dat:'
const ID_MAC_DINH = 'hs-mac-dinh'

let idDangChon = ID_MAC_DINH
let hienTai: CaiDat = MAC_DINH
const nguoiNghe = new Set<() => void>()

function docTuMay(id: string): CaiDat {
  try {
    const s = typeof localStorage !== 'undefined' ? localStorage.getItem(TIEN_TO + id) : null
    return s ? hopNhat(JSON.parse(s)) : MAC_DINH
  } catch {
    return MAC_DINH
  }
}

/** Chọn hồ sơ: nạp cài đặt của bé đó. Gọi từ ho-so.ts. */
export function setHoSoCaiDat(id: string): void {
  idDangChon = id
  hienTai = docTuMay(id)
  nguoiNghe.forEach((f) => f())
}

export function layCaiDat(): CaiDat {
  return hienTai
}

export function useCaiDat(): CaiDat {
  return useSyncExternalStore((f) => { nguoiNghe.add(f); return () => nguoiNghe.delete(f) }, layCaiDat)
}

function ghi(moi: CaiDat): void {
  hienTai = moi
  try { localStorage.setItem(TIEN_TO + idDangChon, JSON.stringify(moi)) } catch { /* đầy bộ nhớ: bỏ qua */ }
  nguoiNghe.forEach((f) => f())
}

/** Đổi một phần cài đặt (validate lại toàn bộ). */
export function datCaiDat(motPhan: Partial<CaiDat>): void {
  ghi(hopNhat({ ...hienTai, ...motPhan }))
}
