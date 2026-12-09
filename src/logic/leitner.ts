/**
 * Ôn tập kiểu Leitner 5 hộp. Đúng thì lên hộp, sai thì về hộp 1.
 * Hộp 1–5 đến hạn ôn sau 1, 2, 4, 7, 14 ngày.
 */
export const KHOANG_ON_NGAY = [1, 2, 4, 7, 14] as const
const MOT_NGAY = 24 * 60 * 60 * 1000

export interface The {
  /** 1..5 */
  hop: number
  /** Thời điểm đến hạn ôn (ms). */
  han: number
  dung: number
  sai: number
  lanCuoi: number
}

/** Khoá thẻ: "chu:b", "tieng:bà", "van:an". */
export type KhoaThe = `${'chu' | 'tieng' | 'van'}:${string}`

export function capNhatThe(the: The | undefined, dung: boolean, bayGio: number): The {
  const cu = the ?? { hop: 1, han: bayGio, dung: 0, sai: 0, lanCuoi: 0 }
  // Trả lời nhiều lần trong cùng một phiên (trong vòng 10 phút) chỉ tính lần đầu cho việc lên hộp.
  const cungPhien = cu.lanCuoi > 0 && bayGio - cu.lanCuoi < 10 * 60 * 1000
  let hop = cu.hop
  if (!dung) hop = 1
  else if (!cungPhien || !the) hop = Math.min(5, cu.hop + (the ? 1 : 0))
  return {
    hop,
    han: bayGio + KHOANG_ON_NGAY[hop - 1] * MOT_NGAY,
    dung: cu.dung + (dung ? 1 : 0),
    sai: cu.sai + (dung ? 0 : 1),
    lanCuoi: bayGio,
  }
}

/** Các thẻ đến hạn, hộp thấp (đang quên) trước. */
export function theDenHan(bo: Record<string, The>, bayGio: number, loai?: 'chu' | 'tieng' | 'van'): string[] {
  return Object.entries(bo)
    .filter(([k, t]) => t.han <= bayGio && (!loai || k.startsWith(`${loai}:`)))
    .sort(([, a], [, b]) => a.hop - b.hop || a.han - b.han)
    .map(([k]) => k)
}
