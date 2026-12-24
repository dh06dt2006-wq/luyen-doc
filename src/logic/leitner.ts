/**
 * Ôn tập kiểu Leitner 5 hộp, có ghi nhận MỨC NHẮC của mỗi lượt trả lời.
 * Hộp 1–5 đến hạn ôn sau 1, 2, 4, 7, 14 ngày.
 *
 * App chạy theo hướng "học không sai": bé chạm nhầm chưa bị coi là thất bại,
 * app chỉ gợi ý rồi cho bé làm lại. Vì vậy một lượt trả lời không chỉ có đúng/sai
 * mà còn có mức nhắc:
 *  - `doc-lap`: bé tự làm đúng → được lên hộp.
 *  - `co-nhac`: đúng sau khi app đã gợi ý → giữ nguyên hộp.
 *  - `theo-mau`: bé chạm theo đáp án app đã tô sáng → giữ nguyên hộp.
 * Chỉ lần đúng ĐỘC LẬP mới tính vào chuỗi `lienTiep` (tiêu chí thành thạo).
 */
export const KHOANG_ON_NGAY = [1, 2, 4, 7, 14] as const
const MOT_NGAY = 24 * 60 * 60 * 1000
const MOT_PHIEN = 10 * 60 * 1000
const TOI_DA_LUU = 10

export type MucNhac = 'doc-lap' | 'co-nhac' | 'theo-mau'
/** Kết quả một lượt: ba mức nhắc, thêm `sai` khi bé vẫn chạm nhầm dù đã được gợi ý. */
export type KetQua = MucNhac | 'sai'

export interface The {
  /** 1..5 */
  hop: number
  /** Thời điểm đến hạn ôn (ms). */
  han: number
  dung: number
  sai: number
  lanCuoi: number
  /** Số lần đúng độc lập liên tiếp; về 0 khi sai hoặc khi có nhắc. */
  lienTiep: number
  /** Các ngày (YYYY-MM-DD) có ít nhất một lần đúng độc lập, giữ 5 ngày gần nhất. */
  ngayDocLap: string[]
  /** 10 lượt gần nhất, cũ nhất trước — để báo cáo cho giáo viên. */
  ganNhat: KetQua[]
}

/** Khoá thẻ: "chu:b", "tieng:bà", "van:an". */
export type KhoaThe = `${'chu' | 'tieng' | 'van'}:${string}`

/**
 * Ngưỡng "thành thạo": chuỗi đúng độc lập và số buổi khác nhau.
 * Đây là chỗ duy nhất để chỉnh theo IEP của từng bé.
 */
export const THANH_THAO = { lienTiep: 8, soBuoi: 2 } as const

export function theMoi(bayGio: number): The {
  return { hop: 1, han: bayGio, dung: 0, sai: 0, lanCuoi: 0, lienTiep: 0, ngayDocLap: [], ganNhat: [] }
}

/** Bù các field mới cho thẻ lưu từ phiên bản trước (không làm mất dữ liệu cũ). */
export function chuanHoaThe(t: Partial<The> | undefined, bayGio = 0): The {
  const moi = theMoi(bayGio)
  if (!t) return moi
  return {
    ...moi,
    ...t,
    lienTiep: t.lienTiep ?? 0,
    ngayDocLap: Array.isArray(t.ngayDocLap) ? t.ngayDocLap : [],
    ganNhat: Array.isArray(t.ganNhat) ? t.ganNhat : [],
  }
}

const ngayCua = (ms: number) => new Date(ms).toISOString().slice(0, 10)

export function capNhatThe(the: The | undefined, dung: boolean, bayGio: number, mucNhac: MucNhac = 'doc-lap'): The {
  const cu = chuanHoaThe(the, bayGio)
  // Trả lời nhiều lần trong cùng một phiên (trong vòng 10 phút) chỉ tính lần đầu cho việc lên hộp.
  const cungPhien = cu.lanCuoi > 0 && bayGio - cu.lanCuoi < MOT_PHIEN
  const docLap = dung && mucNhac === 'doc-lap'
  let hop = cu.hop
  if (!dung) hop = 1
  else if (docLap && (!cungPhien || !the)) hop = Math.min(5, cu.hop + (the ? 1 : 0))
  const ngay = ngayCua(bayGio)
  return {
    hop,
    han: bayGio + KHOANG_ON_NGAY[hop - 1] * MOT_NGAY,
    dung: cu.dung + (dung ? 1 : 0),
    sai: cu.sai + (dung ? 0 : 1),
    lanCuoi: bayGio,
    lienTiep: docLap ? cu.lienTiep + 1 : 0,
    ngayDocLap: docLap && !cu.ngayDocLap.includes(ngay) ? [...cu.ngayDocLap, ngay].slice(-5) : cu.ngayDocLap,
    ganNhat: [...cu.ganNhat, (dung ? mucNhac : 'sai') as KetQua].slice(-TOI_DA_LUU),
  }
}

/** Ôn bằng hình chỉ đưa thẻ lên tới hộp này: dưới mức "đã nhớ" (hộp 3), vì bé chưa phải tự đọc chữ. */
export const HOP_ON_HINH = 2

/**
 * Sau một lượt ôn bằng hình (nghe – chỉ hình – nói theo): dời hạn ôn.
 * Bé đã nghe mẫu ngay trước đó nên lượt này không tính vào chuỗi đọc độc lập hay báo cáo,
 * cũng không xoá chuỗi đang có. `tuLam`: bé chỉ đúng hình ngay lần đầu.
 */
export function onBangHinh(the: The | undefined, bayGio: number, tuLam: boolean): The {
  const cu = chuanHoaThe(the, bayGio)
  const hop = tuLam && the && cu.hop < HOP_ON_HINH ? cu.hop + 1 : cu.hop
  return { ...cu, hop, han: bayGio + KHOANG_ON_NGAY[hop - 1] * MOT_NGAY, lanCuoi: bayGio }
}

/** Thẻ đã đạt tiêu chí thành thạo chưa (đủ chuỗi đúng độc lập, đủ số buổi). */
export function daThanhThao(the: The | undefined): boolean {
  if (!the) return false
  return the.lienTiep >= THANH_THAO.lienTiep && new Set(the.ngayDocLap).size >= THANH_THAO.soBuoi
}

/** Các thẻ đến hạn, hộp thấp (đang quên) trước. */
export function theDenHan(bo: Record<string, The>, bayGio: number, loai?: 'chu' | 'tieng' | 'van'): string[] {
  return Object.entries(bo)
    .filter(([k, t]) => t.han <= bayGio && (!loai || k.startsWith(`${loai}:`)))
    .sort(([, a], [, b]) => a.hop - b.hop || a.han - b.han)
    .map(([k]) => k)
}
