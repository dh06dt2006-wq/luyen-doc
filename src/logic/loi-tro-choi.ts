/**
 * Các câu cố định trong trò chơi, tính từ dữ liệu của trò (tên màu, tranh, đồ vật…) để
 * Phòng thu và màn Tạo giọng đọc biết trước. Câu nào sót ở đây thì sổ thieu-giong.ts vẫn
 * ghi lại khi app phải đọc bằng giọng máy.
 */
import type { DuLieuApp } from '../du-lieu.ts'
import { CHU_CAI, CHU_SO, DAU_THANH, loiGioiThieu, NHOM_NET } from '../tap-viet/mau.ts'
import { CAC_TOC_DO, TOC_DO } from './bong-bong.ts'
import {
  DO_VAT, LOI_HAI_CHIEU, LOI_HANG_TREN, LOI_PHAN_KE, LOI_PHAN_NAY, LOI_TRAI_PHAI, LOI_TREN_DUOI,
  loiCo, loiHoiDem, loiPhepTinh, loiThemBot, type Dau, type PhepTinh,
} from './dem-hinh.ts'
import { LOI_DAU_THANH } from './dau-thanh.ts'
import { docSo } from './doc-so.ts'
import { VIEC_VAN_DONG } from './gio-hoc.ts'
import { CAC_LOAI, GIOI_THIEU, TEN_HINH, TRANH_HINH } from './hinh-hoc.ts'
import { loiKyNang } from './ky-nang.ts'
import { loiMayGhep } from './level-ghep.ts'
import { loiLevelTro } from './level-tro.ts'
import { LOI_NHAC_BE } from './may-ghep.ts'
import { TRANH_NOI } from './noi-diem.ts'
import { loiPhatAm } from './phat-am.ts'
import { BANG_MAU, cacBuoc, loiBuoc, tenMau, TRANH_TO } from './to-mau.ts'

/** Phạm vi mặc định của Đếm hình, Cộng trừ. Phạm vi 10 có quá nhiều câu, khi nào chơi tới thì tạo. */
const MAX = 5
const so1 = Array.from({ length: MAX }, (_, i) => i + 1)

const CAU_LE = [
  'Luyện Đọc', 'Con chọn một ô để học nhé', 'Bài mới', 'Bảng số', 'Con được', 'Mình học thêm nhé', 'Con đã gặp', 'Hôm nay mình bắt đầu nhé',
  'Con bắn chữ', 'Con bắn', 'Con tìm tiếng', 'Tiếng', 'có vần', 'không có vần', 'không dấu', 'không có âm đầu',
  'Đổi âm đầu', 'Đổi vần', 'Đổi dấu', 'Cái này chưa mở', 'Con làm xong cái trước nhé',
  'Tiếng này có thật, nhưng ít gặp', 'Tiếng này mình không dùng', 'Con thử đổi dấu hoặc đổi vần xem!',
  'Hình nào có âm đầu khác?', 'Con chọn màu trước nhé', 'Con chọn', 'trước nhé', 'Con chọn màu', 'rồi chạm vào tranh để tô nhé',
  'Con chạm xem hết các hình trước nhé', 'Con nối các số', 'Con nối các chấm theo số', 'từ số một nhé',
  'Con nghe ý nghĩa câu chuyện nhé', 'Con chạm loa để nghe đọc', 'vuốt sang để lật trang nhé',
  'Con chọn số đúng nhé', 'Có', 'Thêm', 'Bớt', 'Đếm', 'Bằng', 'Con được một sao', 'Con được hai sao', 'Con được ba sao',
  'Bây giờ con làm việc này nhé', 'Mình nghỉ mắt một chút nhé.', 'Hôm nay con học đủ rồi. Mai mình học tiếp nha.',
  'Bây giờ chưa phải giờ học. Lát nữa mình học nha.',
]

export function loiTroChoi(dl: DuLieuApp): string[] {
  const phepTinh = so1.flatMap((a) => so1.flatMap((b) => (['+', '-'] as Dau[]).map((dau): PhepTinh => ({ a, b, dau, kq: dau === '+' ? a + b : a - b }))))
    .filter((p) => p.kq >= 1 && p.kq <= MAX)
  const cauSo = (['+', '-'] as Dau[]).flatMap((dau) => so1.slice(0, -1).map((b): PhepTinh => ({ a: MAX, b, dau, kq: 1 })))
  return [
    ...CAU_LE, ...LOI_DAU_THANH, ...loiKyNang(), ...loiPhatAm(),
    ...Object.values(LOI_NHAC_BE),
    ...loiMayGhep(), ...loiLevelTro(),
    ...CAC_TOC_DO.map((t) => TOC_DO[t].ten),
    ...VIEC_VAN_DONG.map((v) => v.loi),
    // Tô màu, hình học, nối điểm
    ...BANG_MAU.map((m) => tenMau(m.id)),
    ...TRANH_TO.flatMap((t) => [t.ten, `${t.ten} đẹp quá`, ...cacBuoc(t).flatMap(loiBuoc)]),
    ...CAC_LOAI.flatMap((l) => [TEN_HINH[l], GIOI_THIEU[l].cuoi, `Con tìm ${TEN_HINH[l]}`, `Con tìm ${TEN_HINH[l]} nhé`, `Đây là ${TEN_HINH[l]}`]),
    ...TRANH_HINH.map((t) => `trong ${t.ten.toLowerCase()}`),
    ...TRANH_NOI.flatMap((t) => [`Đó là ${t.ten}`, `từ một đến ${docSo(t.diem.length)}`]),
    // Đếm hình, cộng trừ
    LOI_TRAI_PHAI, LOI_TREN_DUOI, ...LOI_HAI_CHIEU, LOI_HANG_TREN, LOI_PHAN_NAY, LOI_PHAN_KE,
    ...phepTinh.map(loiPhepTinh),
    ...DO_VAT.flatMap((v) => [
      v.ten, `Có mấy ${v.ten}?`, `Con đếm hết các ${v.ten} trước nhé`, `Con nhìn số ở ${v.ten} cuối cùng nhé`,
      ...so1.map((n) => loiCo(n, v)), ...cauSo.flatMap((p) => [loiThemBot(p, v), ...loiHoiDem(p, v)]),
    ]),
    ...Array.from({ length: 10 }, (_, i) => `Đây là số ${docSo(i + 1)}`),
    // Tập viết, trò chơi âm
    ...[...NHOM_NET.flatMap((n) => n.bai), ...CHU_CAI, ...CHU_SO, ...DAU_THANH].flatMap(loiGioiThieu),
    ...dl.amDau.filter((a) => a.tenDoc).map((a) => `Hình nào bắt đầu bằng âm ${a.tenDoc}?`),
  ]
}
