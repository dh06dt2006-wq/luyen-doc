/**
 * Bảng tuần cho phụ huynh: tóm tắt 7 ngày qua bằng lời dễ hiểu,
 * những chữ bé hay nhầm, và vài gợi ý chơi cùng bé ngoài app.
 * Hàm thuần, test được.
 */
import type { BaiHoc } from '../engine/noi-dung.ts'
import { ngayKhoa } from './chuyen-can.ts'
import { capHayNham, type CapNham, type SoNham } from './do-kho.ts'
import type { The } from './leitner.ts'

const MOT_NGAY = 86_400_000
const THU = ['CN', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7']

/** Khoá ngày giống chỗ ghi phút học (tien-do.ts congPhut dùng ngayKhoa: giờ trên máy). */
export type KhoaNgay = (d: Date) => string
export const khoaNgayMacDinh: KhoaNgay = ngayKhoa

export interface NgayHoc {
  khoa: string
  /** "T2", … "CN" */
  thu: string
  /** "16/12" */
  ngay: string
  phut: number
}

export interface ChuHayNham {
  /** Chữ/tiếng/vần, vd "b", "bà". */
  muc: string
  loai: 'chu' | 'tieng' | 'van'
  /** Số lần sai trong 10 lượt gần nhất. */
  saiGanDay: number
  luot: number
}

export interface TomTatTuan {
  ngay: NgayHoc[]
  tongPhut: number
  soNgayHoc: number
  /** Trung bình phút mỗi ngày có học. */
  tbPhut: number
  nham: ChuHayNham[]
  /** Cặp chữ bé hay lẫn khi nghe rồi chọn. */
  cap: CapNham[]
  goiY: string[]
}

/** 7 ngày gần nhất, cũ trước, hôm nay cuối. */
export function bayNgayQua(phutTheoNgay: Record<string, number>, bayGio: number, khoaNgay: KhoaNgay = khoaNgayMacDinh): NgayHoc[] {
  return [...Array(7)].map((_, i) => {
    const d = new Date(bayGio - (6 - i) * MOT_NGAY)
    const khoa = khoaNgay(d)
    return { khoa, thu: THU[d.getDay()], ngay: `${d.getDate()}/${d.getMonth() + 1}`, phut: phutTheoNgay[khoa] ?? 0 }
  })
}

/** Chữ bé hay nhầm: có ít nhất 2 lần sai trong 10 lượt gần nhất, sai nhiều trước. */
export function chuHayNham(bo: Record<string, The>, toiDa = 5): ChuHayNham[] {
  return Object.entries(bo)
    .map(([khoa, t]) => ({
      muc: khoa.slice(khoa.indexOf(':') + 1),
      loai: khoa.slice(0, khoa.indexOf(':')) as ChuHayNham['loai'],
      saiGanDay: t.ganNhat.filter((k) => k === 'sai').length,
      luot: t.ganNhat.length,
    }))
    .filter((x) => x.saiGanDay >= 2 && ['chu', 'tieng', 'van'].includes(x.loai))
    .sort((a, b) => b.saiGanDay / b.luot - a.saiGanDay / a.luot || b.saiGanDay - a.saiGanDay)
    .slice(0, toiDa)
}

/**
 * Ba gợi ý chơi cùng bé ngoài app, theo chữ bé hay nhầm và bài đang học.
 * Mỗi gợi ý là một việc cụ thể làm được trong 5 phút, không cần dụng cụ.
 */
export function goiYChoiCung(nham: ChuHayNham[], baiKeTiep: BaiHoc | undefined, baiVuaXong: BaiHoc | undefined, cap?: CapNham): string[] {
  const goiY: string[] = []
  const chuNham = nham.filter((n) => n.loai === 'chu').map((n) => n.muc)
  if (chuNham.length) {
    goiY.push(`Săn chữ: khi đi đường hay đi chợ, cùng bé tìm chữ "${chuNham[0]}" trên biển hiệu, bao bì. Tìm được thì bé đọc to.`)
  }
  const hai = cap ? [cap.a, cap.b] : chuNham
  if (hai.length >= 2) {
    goiY.push(`Ai nhanh hơn: viết "${hai[0]}" và "${hai[1]}" lên hai tờ giấy. Ba mẹ đọc một âm, bé chạm đúng tờ.`)
  }
  const tiengNham = nham.filter((n) => n.loai !== 'chu').map((n) => n.muc)
  if (tiengNham.length) {
    goiY.push(`Đọc lại cùng nhau: "${tiengNham.slice(0, 3).join('", "')}". Ba mẹ đánh vần chậm trước, bé đọc theo, rồi đổi vai.`)
  }
  const tu = baiVuaXong?.tuKhoa[0]
  if (tu) goiY.push(`Kể chuyện với từ "${tu}" (bé vừa học): mỗi người nói một câu có từ này.`)
  const moi = baiKeTiep ? [...baiKeTiep.chuMoi, ...baiKeTiep.vanMoi.filter((v) => v.length > 1)] : []
  if (moi.length) goiY.push(`Bài sắp tới có "${[...new Set(moi)].join(', ')}". Chỉ cho bé đồ vật trong nhà có âm này trước khi học.`)
  goiY.push('Đọc sách tranh 10 phút trước khi ngủ: ba mẹ chỉ tay theo chữ khi đọc, để bé thấy chữ đi từ trái sang phải.')
  return goiY.slice(0, 3)
}

export function tomTatTuan(
  phutTheoNgay: Record<string, number>, bo: Record<string, The>, dsBai: BaiHoc[], baiDaXong: number,
  bayGio = Date.now(), khoaNgay: KhoaNgay = khoaNgayMacDinh, soNham: SoNham = {},
): TomTatTuan {
  // Nhầm một lần (2 điểm) thì app tập thêm, nhưng chưa đủ để báo ba mẹ là hay lẫn.
  const cap = capHayNham(soNham).filter((c) => c.diem > 2)
  const ngay = bayNgayQua(phutTheoNgay, bayGio, khoaNgay)
  const tongPhut = ngay.reduce((n, d) => n + d.phut, 0)
  const soNgayHoc = ngay.filter((d) => d.phut > 0).length
  const nham = chuHayNham(bo)
  const baiVuaXong = dsBai.find((b) => b.bai === baiDaXong)
  const baiKeTiep = dsBai.find((b) => b.bai === baiDaXong + 1)
  return { ngay, tongPhut, soNgayHoc, tbPhut: soNgayHoc ? Math.round(tongPhut / soNgayHoc) : 0, nham, cap, goiY: goiYChoiCung(nham, baiKeTiep, baiVuaXong, cap[0]) }
}

/** Bản chữ để gửi qua Zalo/tin nhắn cho ông bà, cô giáo. */
export function vanBanTomTat(ten: string, tt: TomTatTuan, baiDaXong: number, tongBai: number): string {
  const dong = [
    `Tuần này của ${ten} (Luyện Đọc)`,
    `• Học ${tt.soNgayHoc}/7 ngày, tổng ${tt.tongPhut} phút.`,
    `• Đã xong ${baiDaXong}/${tongBai} bài.`,
    tt.nham.length ? `• Còn hay nhầm: ${tt.nham.map((n) => n.muc).join(', ')}.` : '• Không có chữ nào bé hay nhầm.',
    'Gợi ý chơi cùng bé:',
    ...tt.goiY.map((g, i) => `${i + 1}. ${g}`),
  ]
  return dong.join('\n')
}
