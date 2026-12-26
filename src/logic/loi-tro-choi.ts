/**
 * Các câu cố định trong trò chơi, tính từ dữ liệu của trò (tên màu, tranh, đồ vật…) để
 * Phòng thu và màn Tạo giọng đọc biết trước. Câu nào sót ở đây thì sổ thieu-giong.ts vẫn
 * ghi lại khi app phải đọc bằng giọng máy.
 */
import type { DuLieuApp } from '../du-lieu.ts'
import { CHU_CAI, CHU_SO, DAU_RIENG, DAU_THANH, loiGioiThieu, NHOM_NET, tiengTheoBai, vanTheoBai } from '../tap-viet/mau.ts'
import { CAC_TOC_DO, TOC_DO } from './bong-bong.ts'
import {
  DO_VAT, LOI_HAI_CHIEU, LOI_HANG_TREN, LOI_PHAN_KE, LOI_PHAN_NAY, LOI_TRAI_PHAI, LOI_TREN_DUOI,
  loiBangMay, loiCo, loiDaBot, loiHoiDem, loiPhepNgan, loiPhepTinh, loiThemBot, type Dau, type PhepTinh,
} from './dem-hinh.ts'
import { HUY_HIEU } from './chuyen-can.ts'
import { LOI_DAU_THANH } from './dau-thanh.ts'
import { docSo } from './doc-so.ts'
import { VIEC_VAN_DONG } from './gio-hoc.ts'
import { CAC_LOAI, GIOI_THIEU, TEN_HINH, TRANH_HINH } from './hinh-hoc.ts'
import { chiaChang } from './hanh-trinh.ts'
import { loiKyNang } from './ky-nang.ts'
import { loiMayGhep } from './level-ghep.ts'
import { loiLevelTro } from './level-tro.ts'
import { loiChuaMo } from './lo-trinh.ts'
import { LOI_NHAC_BE } from './may-ghep.ts'
import { TRANH_NOI } from './noi-diem.ts'
import { loiPhatAm } from './phat-am.ts'
import { loiBaiHat } from './bai-hat.ts'
import { GIA_QUA } from './tien-do.ts'
import { BANG_MAU, cacBuoc, loiBuoc, tenMau, TRANH_TO } from './to-mau.ts'
import { khoHinhAm } from './tro-am.ts'

/** Phạm vi lớn nhất của Đếm hình, Cộng trừ. */
const MAX = 10
const so1 = Array.from({ length: MAX }, (_, i) => i + 1)

const CAU_LE = [
  // Sách của con
  'Con có sách để tự đọc', 'Con tự đọc nhé', 'Chữ nào khó thì con chạm vào', 'Con tự đọc hết cuốn sách rồi',
  'Con đọc và làm được hết rồi', 'Con bấm micro rồi đọc to nhé', 'Con làm xong một cuốn sách nói rồi', 'Sách nói của con',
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
  // Trong bài học, ôn tập, xếp lớp
  'Con chạm vào', 'Còn đây là', 'Con nghe rồi chỉ', 'Con nghe rồi chỉ vào tranh đúng nhé', 'Mình cùng nghe chuyện', 'Con tìm tiếng có',
  'Xếp lớp', 'biết rồi', 'Bé bắt đầu từ bài', 'Chơi lại',
  // Các trò và màn khác
  'Con nhìn tranh', 'rồi ghép tiếng gọi tên tranh nhé', 'rồi ghép lại tiếng đó nhé', 'đổi thành', 'Tiếng nào cùng vần với', 'Như là',
  'Con chạm vào hình để nghe tên nhé', 'Con nhìn hình', 'rồi chạm vào tên đúng nhé', 'Con tô màu tùy thích',
  'Xong rồi, con nghỉ một chút nhé', 'Con được một phần thưởng', `Chưa đủ ${GIA_QUA} sao`,
]

/** Nhiều phút hơn thì hiếm gặp: để sổ câu thiếu ghi lại. */
const PHUT_TOI_DA = 60

export function loiTroChoi(dl: DuLieuApp, loTrinh: string): string[] {
  const dsBai = dl.loTrinh[loTrinh] ?? []
  const phepTinh = so1.flatMap((a) => so1.flatMap((b) => (['+', '-'] as Dau[]).map((dau): PhepTinh => ({ a, b, dau, kq: dau === '+' ? a + b : a - b }))))
    .filter((p) => p.kq >= 1 && p.kq <= MAX)
  const cauSo = (['+', '-'] as Dau[]).flatMap((dau) => so1.slice(0, -1).map((b): PhepTinh => ({ a: MAX, b, dau, kq: 1 })))
  const amDau = dl.amDau.filter((a) => a.tenDoc)
  const soNoi = Math.max(...TRANH_NOI.map((t) => t.diem.length))
  return [
    ...CAU_LE, ...LOI_DAU_THANH, ...loiKyNang(), ...loiPhatAm(), ...loiBaiHat(),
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
    ...phepTinh.flatMap((p) => [loiPhepTinh(p), loiBangMay(p), loiPhepNgan(p)]),
    ...DO_VAT.flatMap((v) => [
      v.ten, loiDaBot(v), `Có mấy ${v.ten}?`, `Con đếm hết các ${v.ten} trước nhé`, `Con nhìn số ở ${v.ten} cuối cùng nhé`,
      ...so1.map((n) => loiCo(n, v)), ...cauSo.flatMap((p) => [loiThemBot(p, v), ...loiHoiDem(p, v)]),
    ]),
    ...Array.from({ length: Math.max(MAX, soNoi) }, (_, i) => `Đây là số ${docSo(i + 1)}`),
    ...Array.from({ length: soNoi }, (_, i) => `Con tìm số ${docSo(i + 1)}`),
    // Tập viết, trò chơi âm
    ...[...NHOM_NET.flatMap((n) => n.bai), ...CHU_CAI, ...CHU_SO, ...DAU_THANH].flatMap(loiGioiThieu),
    ...[1, 2, 3].map((n) => `Con được ${n} sao`),
    ...[...vanTheoBai(dsBai), ...tiengTheoBai(dsBai)].flatMap((x) => loiGioiThieu(x.viet)), ...DAU_RIENG.flatMap(loiGioiThieu),
    ...CHU_CAI.map((b) => `Chữ nhám ${b.nhan}`),
    ...amDau.flatMap((a) => [`Hình nào bắt đầu bằng âm ${a.tenDoc}?`, `âm ${a.tenDoc}`, `Con đi tìm 3 đồ vật có âm ${a.tenDoc}`]),
    ...[...new Set(khoHinhAm(dl).map((h) => h.van))].map((v) => `vần ${v}`),
    // Mở khoá theo lộ trình, hành trình, lịch của con
    ...dsBai.flatMap((b) => loiChuaMo(b.bai)), ...dsBai.map((b) => `Xếp lớp — bài ${b.bai}`),
    ...chiaChang(dsBai, 0).flatMap((c) => [`Con đã học xong ${c.ten}`, `Con học xong ${c.ten} thì được một nhãn dán nhé`]),
    ...HUY_HIEU.map((h) => h.ten), ...Array.from({ length: HUY_HIEU[HUY_HIEU.length - 1].soNgay }, (_, i) => `Còn ${i + 1} ngày nữa`),
    ...Array.from({ length: CAC_LOAI.length - 1 }, (_, i) => `Còn ${i + 1} hình nữa`),
    ...Array.from({ length: PHUT_TOI_DA }, (_, i) => `Hôm nay con đã học ${i + 1} phút`),
  ]
}
