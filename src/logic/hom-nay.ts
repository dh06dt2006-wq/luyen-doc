/**
 * "Hôm nay con đã làm" (Montessori PR 6): thay cho sao đổi quà, bé tự nhìn lại những
 * gì mình đã làm. Ghép từ dữ liệu sẵn có: thẻ Leitner chạm tới hôm nay + số phút học.
 * Nghiên cứu: phần thưởng vật chất báo trước làm giảm hứng thú tự thân của trẻ, còn
 * phản hồi bằng lời về việc làm được thì làm tăng (Deci, Koestner, Ryan 1999).
 */
import { ngayKhoa } from './chuyen-can.ts'
import type { The } from './leitner.ts'

export interface ViecHomNay {
  phut: number
  chu: string[]
  van: string[]
  tieng: string[]
}

export function viecHomNay(the: Record<string, The>, phutTheoNgay: Record<string, number>, bayGio = new Date()): ViecHomNay {
  const k = ngayKhoa(bayGio)
  const kq: ViecHomNay = { phut: phutTheoNgay[k] ?? 0, chu: [], van: [], tieng: [] }
  const ds = Object.entries(the)
    .filter(([, t]) => t.lanCuoi > 0 && ngayKhoa(new Date(t.lanCuoi)) === k)
    .sort((a, b) => a[1].lanCuoi - b[1].lanCuoi)
  for (const [khoa] of ds) {
    const [loai, gt] = [khoa.slice(0, khoa.indexOf(':')), khoa.slice(khoa.indexOf(':') + 1)]
    if (loai === 'chu') kq.chu.push(gt)
    else if (loai === 'van') kq.van.push(gt)
    else if (loai === 'tieng') kq.tieng.push(gt)
  }
  return kq
}

/** Câu app đọc cho bé nghe, mô tả việc đã làm, không chấm điểm. */
export function loiHomNay(v: ViecHomNay, toiDa = 6): string[] {
  const loi: string[] = []
  if (v.phut > 0) loi.push(`Hôm nay con đã học ${v.phut} phút`)
  const gap = [...v.chu, ...v.van, ...v.tieng]
  if (gap.length) loi.push('Con đã gặp', ...gap.slice(0, toiDa))
  if (!loi.length) loi.push('Hôm nay mình bắt đầu nhé')
  return loi
}
