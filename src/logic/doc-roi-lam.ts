/**
 * Đọc rồi làm: bé tự đọc một câu lệnh ngắn rồi làm theo ("Bé vỗ tay."), ba mẹ xem và chạm 👍.
 * Làm đúng việc là bé đã hiểu câu vừa đọc, không cần hỏi lại. Câu chỉ dùng chữ bé đã học.
 *
 * Thêm câu: viết vào CAU_LAM. Bài cần học tính tự động từ chữ trong câu. Chọn việc làm được
 * ngay tại chỗ, an toàn, không cần tìm đồ đặc biệt.
 */
import type { BaiHoc, Tieng } from '../engine/noi-dung.ts'
import { apLop, theoLop } from './lop-de.ts'
import { tron, type Rng } from './tro-choi.ts'
import { baiCanHoc } from './truyen.ts'

export interface CauLam {
  id: string
  cau: string
  /** Hiện sau khi bé làm xong, không hiện trước để bé phải đọc chữ. */
  hinh: string
}

export const CAU_LAM: readonly CauLam[] = ([
  ['bo', 'Bé bò.', '👶'], ['ve-bo', 'Bé vẽ bò.', '🐄'], ['vo-ve-ba', 'Bé vỗ về ba.', '👨'],
  ['di-bo', 'Bé đi bộ.', '🚶'], ['di-khe', 'Bé đi khẽ.', '🤫'], ['chi-co', 'Bé chỉ cổ.', '👉'],
  ['vo-ma', 'Bé vỗ má.', '😊'], ['chi-me', 'Bé chỉ mẹ.', '👩'], ['go-ghe', 'Bé gõ ghế.', '🪑'],
  ['ho-to', 'Bé hô to.', '📣'], ['tho-ra', 'Bé thở ra.', '🌬️'], ['bo-nhu-rua', 'Bé bò như rùa.', '🐢'],
  ['mua', 'Bé múa.', '💃'], ['go-cua', 'Bé gõ cửa.', '🚪'], ['so-ma', 'Bé sờ má.', '☺️'],
  ['gia-ngu', 'Bé giả vờ ngủ.', '😴'], ['chao-me', 'Bé chào mẹ.', '👋'], ['keu-nhu-meo', 'Bé kêu như mèo.', '🐱'],
  ['so-dau', 'Bé sờ đầu.', '🙂'], ['goi-ba', 'Bé gọi ba.', '👨'], ['thoi-phu-phu', 'Bé thổi phù phù.', '🌬️'],
  ['chi-mui', 'Bé chỉ mũi.', '👃'], ['vo-tay', 'Bé vỗ tay.', '👏'], ['vay-tay', 'Bé vẫy tay.', '👋'],
  ['nhay-nhu-tho', 'Bé nhảy như thỏ.', '🐇'], ['gio-hai-tay', 'Bé giơ hai tay.', '🙌'], ['bay-nhu-co', 'Bé vẫy hai tay như cò bay.', '🕊️'],
  ['lac-dau', 'Bé lắc đầu.', '🙅'], ['so-toc', 'Bé sờ tóc.', '💇'], ['gat-dau', 'Bé gật đầu.', '🙆'],
  ['bat-tay', 'Bé bắt tay mẹ.', '🤝'], ['hit-vao', 'Bé hít vào, thở ra.', '😌'], ['hat', 'Bé hát một câu.', '🎤'],
  ['dat-tay-len-ban', 'Bé đặt tay lên bàn.', '🖐️'], ['nhin-len', 'Bé nhìn lên trên.', '👀'], ['di-nhu-gau', 'Bé đi như con gấu.', '🐻'],
] as const).map(([id, cau, hinh]) => ({ id, cau, hinh }))

/** Các câu đang dùng, đã tính cả phần ba mẹ thêm, sửa, ẩn. */
export const cacCauLam = theoLop(['doc-roi-lam'], (lop): CauLam[] =>
  apLop(CAU_LAM, (c) => c.id, lop('doc-roi-lam'), (o, id) => ({ id, cau: String(o.cau), hinh: String(o.hinh) })))

export const baiCuaCau = (c: Pick<CauLam, 'cau'>, loTrinh: BaiHoc[], traCuu: Map<string, Tieng>): number | undefined =>
  baiCanHoc({ trang: [{ canh: '', cau: [c.cau] }] }, loTrinh, traCuu)

/** Số câu mỗi lần chơi. */
export const SO_CAU_LAM = 3

/**
 * Chọn câu cho một lần: chỉ câu bé đọc được, ưu tiên câu ít làm nhất, câu vừa mở trước,
 * rồi xếp lại từ dễ tới khó. `moHet`: ba mẹ tắt học theo lộ trình.
 */
export function chonCauLam(
  loTrinh: BaiHoc[], traCuu: Map<string, Tieng>, baiDaXong: number, moHet: boolean, daLam: Record<string, number>, rng: Rng = Math.random,
): CauLam[] {
  const mo = cacCauLam().flatMap((c) => { const bai = baiCuaCau(c, loTrinh, traCuu); return bai !== undefined && (moHet || bai <= baiDaXong) ? [{ c, bai }] : [] })
  return tron(mo, rng)
    .sort((a, b) => (daLam[a.c.id] ?? 0) - (daLam[b.c.id] ?? 0) || b.bai - a.bai)
    .slice(0, SO_CAU_LAM)
    .sort((a, b) => a.bai - b.bai)
    .map((x) => x.c)
}

/** Bài cần học xong để đủ câu cho một lần chơi. */
export function baiMoDocRoiLam(loTrinh: BaiHoc[], traCuu: Map<string, Tieng>): number | undefined {
  return cacCauLam().flatMap((c) => baiCuaCau(c, loTrinh, traCuu) ?? []).sort((a, b) => a - b)[SO_CAU_LAM - 1]
}
