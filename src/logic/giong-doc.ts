/**
 * Chọn giọng đọc của máy và phong cách đọc (ba mẹ chỉnh trong khu người lớn).
 * Giọng là các giọng tiếng Việt có sẵn trên thiết bị; app không nhái giọng người có thật.
 */

/** Phần của SpeechSynthesisVoice mà app cần (tách ra để test được). */
export interface GiongMay { name: string; lang: string; voiceURI: string }

export type PhongCachDoc = 'thuong' | 'truyen-cam' | 'thieu-nhi' | 'ban-tin' | 'ke-chuyen'

export interface ThongSoPhongCach {
  ten: string
  /** Cao độ giọng máy: 1 = bình thường, lớn hơn là trong/cao hơn. */
  caoDo: number
  /** Nhân với tốc độ đọc ba mẹ đã chọn. */
  heSoTocDo: number
  /** Nhân với khoảng nghỉ giữa các nhịp. */
  heSoNghi: number
}

export const PHONG_CACH: Record<PhongCachDoc, ThongSoPhongCach> = {
  'thuong': { ten: 'bình thường', caoDo: 1, heSoTocDo: 1, heSoNghi: 1 },
  'truyen-cam': { ten: 'MC truyền cảm (trầm, chậm rãi)', caoDo: 0.9, heSoTocDo: 0.9, heSoNghi: 1.4 },
  'thieu-nhi': { ten: 'MC thiếu nhi (trong, vui)', caoDo: 1.25, heSoTocDo: 1.05, heSoNghi: 1 },
  'ban-tin': { ten: 'MC bản tin (rõ, dứt khoát)', caoDo: 0.95, heSoTocDo: 1.15, heSoNghi: 0.8 },
  'ke-chuyen': { ten: 'kể chuyện (chậm, nghỉ lâu)', caoDo: 1.05, heSoTocDo: 0.85, heSoNghi: 1.7 },
}

export const CAC_PHONG_CACH = Object.keys(PHONG_CACH) as PhongCachDoc[]

/** Android ghi "vi_VN", nơi khác ghi "vi-VN". */
const maTiengViet = (lang: string) => /^vi([-_]|$)/i.test(lang)

/** Các giọng tiếng Việt của máy, bỏ trùng. */
export function locGiongViet<T extends GiongMay>(ds: readonly T[]): T[] {
  const daCo = new Set<string>()
  return ds.filter((g) => {
    if (!maTiengViet(g.lang) || daCo.has(g.voiceURI)) return false
    daCo.add(g.voiceURI)
    return true
  })
}

/** Giọng ba mẹ đã chọn; máy này không có giọng đó thì lấy giọng tiếng Việt đầu tiên. */
export function chonGiong<T extends GiongMay>(ds: readonly T[], uri: string): T | undefined {
  const viet = locGiongViet(ds)
  return viet.find((g) => g.voiceURI === uri) ?? viet.find((g) => g.lang === 'vi-VN') ?? viet[0]
}

/** Tên gọn để hiện cho ba mẹ, giữ nguyên tên giọng nhà cung cấp đặt. */
export function tenGiong(g: GiongMay): string {
  const goc = /vi-vn-x-(\w+)-(network|local)/i.exec(g.name)
  if (goc) return `Google ${goc[1].toUpperCase()}${goc[2].toLowerCase() === 'network' ? ' (cần mạng)' : ''}`
  const ten = g.name.replace(/\s+-\s+Vietnamese.*$/i, '').replace(/\s*Online \(Natural\)/i, ' (tự nhiên, cần mạng)').trim()
  return ten || g.voiceURI
}
