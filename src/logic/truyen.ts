/**
 * Đọc truyện cùng bé: truyện tranh-chữ, một số danh từ được thay bằng tranh nhỏ
 * để bé tự đọc phần chữ (bé "đọc" tranh bằng cách nói tên con vật, đồ vật).
 *
 * Mọi truyện ở đây do app tự soạn (truyện dân gian, ngụ ngôn kể lại bằng lời mới),
 * không chép câu chữ hay hình từ sách có bản quyền. Tranh tạm là emoji.
 *
 * Cách viết: `[thỏ]` là một tranh (tra emoji trong HINH), chữ còn lại bé tự đọc.
 * Bài cần học để đọc được truyện tính tự động từ phần chữ (không tính tranh),
 * nên truyện tự mở đúng lúc theo lộ trình.
 */
import type { BaiHoc, Tieng } from '../engine/noi-dung.ts'
import { daMoToiBai, docDuoc } from './mo-khoa.ts'

export interface TrangTruyen {
  /** Tranh lớn đầu trang (emoji ghép thành cảnh). */
  canh: string
  /** Các câu của trang, viết theo cách trên. */
  cau: string[]
}

export interface Truyen {
  id: string
  ten: string
  bia: string
  trang: TrangTruyen[]
}

/** Tranh nhỏ thay chữ. */
export const HINH: Record<string, string> = {
  'bê': '🐮', 'dê': '🐐', 'cờ': '🚩', 'cà': '🍆', 'cá': '🐟', 'bò': '🐄', 'bé': '👧',
  'gà': '🐔', 'gà con': '🐥', 'chó': '🐕', 'hồ': '🏞️', 'mồi': '🪱', 'nhà': '🏡',
  'thỏ': '🐇', 'rùa': '🐢', 'con đường': '🛣️', 'đường': '🛣️', 'trời': '🌤️', 'mây': '☁️', 'cỏ': '🌿',
  'gốc cây': '🌳', 'cầu': '🌉', 'đồi': '⛰️', 'đích': '🏁', 'rừng': '🌲',
  'mèo con': '🐱', 'cặp': '🎒', 'chim sẻ': '🐦', 'cô giáo': '👩‍🏫', 'lớp': '🏫', 'sách': '📕', 'mẹ': '👩',
  'hạt bí': '🌰', 'vườn': '🏡', 'mưa': '🌧️', 'nắng': '☀️', 'mầm': '🌱', 'giàn': '🪜',
  'hoa bí': '🌼', 'quả bí': '🎃', 'canh bí': '🍲', 'bà': '👵',
  'quạ': '🐦‍⬛', 'nước': '💧', 'cái bình': '🏺', 'bình': '🏺', 'sỏi': '🪨', 'cây': '🌳',
}

export const TRUYEN: Truyen[] = [
  {
    id: 'di-bo',
    ten: 'Bé đi bộ',
    bia: '👵👧',
    trang: [
      { canh: '👵👧🌳', cau: ['Bà và bé đi bộ.', 'Bé đi, bà đi.'] },
      { canh: '🐮🐐', cau: ['Bé có [bê], có [dê].', 'Bé có [cờ] đỏ.'] },
      { canh: '🍆🐟', cau: ['Bà có [cà], có [cá].'] },
      { canh: '🖍️🐄', cau: ['Bé về, bé vẽ [bò].', 'Bé vẽ cả bà.'] },
    ],
  },
  {
    id: 'nha-ba',
    ten: 'Về nhà bà',
    bia: '🏡🐔',
    trang: [
      { canh: '🏡👵', cau: ['Bé về [nhà] bà.', 'Nhà bà có [gà], có [chó], có [hồ].'] },
      { canh: '🐔🐥🐥🐥', cau: ['[gà] mẹ đi ra bờ [hồ].', 'Ba [gà con] đi kề mẹ.'] },
      { canh: '🏞️🐟', cau: ['Hồ có [cá] to, [cá] nhỏ.', 'Bé thả [mồi] cho [cá].'] },
      { canh: '🌙😴', cau: ['Bà ru bé ngủ.', 'Bé mơ có [gà], có [cá].'] },
    ],
  },
  {
    id: 'cay-bi',
    ten: 'Cây bí của bé',
    bia: '🌱🌼',
    trang: [
      { canh: '👵👧🏡', cau: ['Bà cho bé [hạt bí].', 'Bé gieo [hạt bí] ở góc [vườn].'] },
      { canh: '🌧️☀️🌱', cau: ['[mưa] rơi, rồi [nắng] lên.', '[hạt bí] nảy [mầm].'] },
      { canh: '🌿🌼', cau: ['[cây] bí bò lên [giàn].', '[hoa bí] nở to.'] },
      { canh: '🎃🍲', cau: ['Ít lâu sau, có [quả bí] to.', '[bà] và bé nấu [canh bí].', 'Cả nhà ăn ngon.'] },
    ],
  },
  {
    id: 'meo-di-hoc',
    ten: 'Mèo con đi học',
    bia: '🐱🎒',
    trang: [
      { canh: '🐱🎒☀️', cau: ['Sáng nay, [mèo con] đeo [cặp] đi học.'] },
      { canh: '🐱🐦', cau: ['Ở bờ ao, [mèo con] gặp [chim sẻ].', '[chim sẻ] hót: “Chào [mèo con]!”'] },
      { canh: '🏫👩‍🏫', cau: ['Đến [lớp], [cô giáo] cho cả lớp đọc [sách].', '[mèo con] đọc to, rõ ràng.'] },
      { canh: '🐱👩❤️', cau: ['Về nhà, [mèo con] kể cho [mẹ] nghe.', '[mẹ] ôm [mèo con] thật chặt.'] },
    ],
  },
  {
    id: 'tho-rua',
    ten: 'Thỏ và rùa thi chạy',
    bia: '🐇🐢',
    trang: [
      { canh: '🌲🐇🐢', cau: ['Ở bìa [rừng] có [thỏ] và [rùa].', '[thỏ] chạy rất nhanh.', '[rùa] bò rất chậm.'] },
      { canh: '🐇💬🐢', cau: ['[thỏ] chê: “[rùa] ơi, bạn chậm quá!”', '[rùa] nói: “Mình thi chạy nhé!”'] },
      { canh: '🛣️🐇💨', cau: ['Hai bạn chạy trên [con đường] nhỏ.', '[thỏ] vọt lên trước.', '[rùa] cứ bò, bò mãi.'] },
      { canh: '🌤️☁️🌿', cau: ['[thỏ] ngắm [trời], ngắm [mây].', 'Nó nhai mấy lá [cỏ] non, rồi nằm ngủ.'] },
      { canh: '🐢🌉⛰️', cau: ['[rùa] không nghỉ chút nào.', 'Nó bò qua [cầu], bò qua [đồi].'] },
      { canh: '🏁🐢🏆', cau: ['Lúc [thỏ] thức dậy, [rùa] đã về [đích].', 'Chậm mà chăm thì vẫn thắng.'] },
    ],
  },
  {
    id: 'qua-khat-nuoc',
    ten: 'Quạ khát nước',
    bia: '🐦‍⬛🏺',
    trang: [
      { canh: '☀️🐦‍⬛', cau: ['Trời nắng to.', '[quạ] khát [nước] lắm.'] },
      { canh: '🐦‍⬛🏺', cau: ['[quạ] bay mãi, thấy một [cái bình].', 'Trong [bình] có ít [nước], [quạ] không uống được.'] },
      { canh: '🐦‍⬛🪨🪨', cau: ['[quạ] nghĩ ra một cách.', 'Nó gắp từng hòn [sỏi] thả vào [bình].'] },
      { canh: '🏺💧🐦‍⬛', cau: ['[nước] dâng lên dần dần.', '[quạ] uống no rồi bay đi.'] },
    ],
  },
]

/** Một mẩu trong câu: chữ bé tự đọc, tranh, hoặc dấu câu (không chạm được). */
export type Manh =
  | { loai: 'chu'; chu: string }
  | { loai: 'hinh'; tu: string; hinh: string }
  | { loai: 'dau'; chu: string }

/** Tách một câu thành chữ, tranh, dấu câu. Chữ viết hoa đầu câu giữ nguyên để hiện. */
export function tachCau(cau: string): Manh[] {
  const ra: Manh[] = []
  const re = /\[([^\]]+)\]|([\p{L}]+)|([^\s\p{L}[\]]+)/gu
  for (const m of cau.normalize('NFC').matchAll(re)) {
    if (m[1]) {
      const tu = m[1].toLowerCase()
      ra.push({ loai: 'hinh', tu, hinh: HINH[tu] ?? '❓' })
    } else if (m[2]) ra.push({ loai: 'chu', chu: m[2] })
    else if (m[3]) ra.push({ loai: 'dau', chu: m[3] })
  }
  return ra
}

/** Một chữ/tranh kèm dấu câu dính hai bên, để dấu câu không bị xuống dòng một mình. */
export interface Cum { truoc: string; m: Exclude<Manh, { loai: 'dau' }>; sau: string }

export function gomCum(ds: Manh[]): Cum[] {
  const ra: Cum[] = []
  let cho = ''
  for (const m of ds) {
    if (m.loai !== 'dau') { ra.push({ truoc: cho, m, sau: '' }); cho = ''; continue }
    // Ngoặc mở dính vào chữ sau; dấu khác dính vào chữ trước.
    const mo = m.chu.match(/^[“"(]+$/) || !ra.length
    if (mo) cho += m.chu
    else ra[ra.length - 1].sau += m.chu
  }
  return ra
}

/** Câu để máy đọc: tranh đổi thành chữ, viết hoa chữ đầu câu. */
export function cauDeDoc(cau: string): string {
  const s = cau.normalize('NFC').replace(/\[([^\]]+)\]/g, '$1').trim()
  return s.charAt(0).toUpperCase() + s.slice(1)
}

/** Các nhịp đọc chậm từng chữ (tranh đọc nguyên cụm). */
export function nhipTungChu(cau: string): string[] {
  return tachCau(cau).flatMap((m) => (m.loai === 'chu' ? [m.chu.toLowerCase()] : m.loai === 'hinh' ? [m.tu] : []))
}

/** Mọi tiếng bé phải tự đọc trong truyện (không tính tranh). */
export function tiengCuaTruyen(t: Truyen): string[] {
  const ra = new Set<string>()
  for (const tr of t.trang) for (const c of tr.cau) for (const m of tachCau(c)) if (m.loai === 'chu') ra.add(m.chu.toLowerCase())
  return [...ra]
}

/**
 * Bài nhỏ nhất mà học xong thì đọc được mọi chữ trong truyện.
 * undefined: có tiếng không có trong bảng tiếng (viết sai) hoặc lộ trình chưa dạy.
 */
export function baiCanHoc(t: Truyen, loTrinh: BaiHoc[], traCuu: Map<string, Tieng>): number | undefined {
  let lon = 1
  for (const x of tiengCuaTruyen(t)) {
    const tg = traCuu.get(x)
    if (!tg) return undefined
    const k = loTrinh.findIndex((_, i) => docDuoc(tg, daMoToiBai(loTrinh, i + 1)))
    if (k < 0) return undefined
    lon = Math.max(lon, k + 1)
  }
  return lon
}

/** Truyện xếp từ dễ tới khó, kèm bài cần học. */
export function dsTruyen(loTrinh: BaiHoc[], traCuu: Map<string, Tieng>): { truyen: Truyen; bai: number }[] {
  return TRUYEN.map((truyen) => ({ truyen, bai: baiCanHoc(truyen, loTrinh, traCuu) ?? loTrinh.length }))
    .sort((a, b) => a.bai - b.bai)
}

// ---------- Truyện bé đã đọc xong (lưu trên máy) ----------

const KHOA = 'luyen-doc:truyen-da-doc'

export function truyenDaDoc(): Set<string> {
  try {
    const s = localStorage.getItem(KHOA)
    const ds = s ? JSON.parse(s) : []
    return new Set(Array.isArray(ds) ? ds.filter((x) => typeof x === 'string') : [])
  } catch {
    return new Set()
  }
}

export function ghiDaDoc(id: string): void {
  try {
    const ds = truyenDaDoc()
    ds.add(id)
    localStorage.setItem(KHOA, JSON.stringify([...ds]))
  } catch { /* máy không cho lưu thì thôi */ }
}
