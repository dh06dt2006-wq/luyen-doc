/**
 * Đọc to cho bé. Ưu tiên file thu âm thật trong public/am-thanh/; nhịp nào chưa
 * có file thì dùng giọng đọc tiếng Việt của máy.
 *
 * Quy tắc: không bao giờ phát hai âm chồng nhau, cái sau cắt cái trước.
 */

let giongViet: SpeechSynthesisVoice | undefined
let daTimGiong = false

function timGiong(): SpeechSynthesisVoice | undefined {
  if (typeof speechSynthesis === 'undefined') return undefined
  if (!daTimGiong || !giongViet) {
    const ds = speechSynthesis.getVoices()
    giongViet = ds.find((g) => g.lang === 'vi-VN') ?? ds.find((g) => g.lang.toLowerCase().startsWith('vi'))
    daTimGiong = ds.length > 0
  }
  return giongViet
}

if (typeof speechSynthesis !== 'undefined') {
  speechSynthesis.addEventListener?.('voiceschanged', () => { daTimGiong = false; timGiong() })
}

export function coGiongViet(): boolean {
  return timGiong() !== undefined
}

let fileCoSan = new Set<string>()
let goc = '/'

/** Khai báo các file thu âm có trong public/am-thanh/ (lấy từ dữ liệu build). */
export function khaiBaoFileAm(ds: string[], baseUrl: string): void {
  fileCoSan = new Set(ds.map((f) => f.normalize('NFC')))
  goc = baseUrl
}

function timFile(cau: string): string | undefined {
  const ten = cau.normalize('NFC').toLowerCase()
  for (const duoi of ['mp3', 'm4a', 'ogg']) {
    if (fileCoSan.has(`${ten}.${duoi}`)) return `${goc}am-thanh/${encodeURIComponent(ten)}.${duoi}`
  }
  return undefined
}

let luot = 0
let audioDangPhat: HTMLAudioElement | undefined

function phatFile(url: string, laLuotHienTai: () => boolean): Promise<void> {
  return new Promise((xong) => {
    if (!laLuotHienTai()) return xong()
    const a = new Audio(url)
    audioDangPhat = a
    a.onended = () => xong()
    a.onerror = () => xong()
    a.play().catch(() => xong())
  })
}

function noiMay(cau: string, tocDo: number, laLuotHienTai: () => boolean): Promise<void> {
  return new Promise((xong) => {
    if (typeof speechSynthesis === 'undefined' || !laLuotHienTai()) return xong()
    const u = new SpeechSynthesisUtterance(cau)
    u.lang = 'vi-VN'
    const giong = timGiong()
    if (giong) u.voice = giong
    u.rate = tocDo
    u.onend = () => xong()
    u.onerror = () => xong()
    speechSynthesis.speak(u)
  })
}

export interface TuyChonDoc {
  tocDo?: number
  /** Gọi ngay trước khi đọc nhịp thứ i (dùng để tô sáng chữ đang đọc). */
  khiDocNhip?: (i: number) => void
  /** Nghỉ giữa các nhịp (ms). */
  nghi?: number
}

/**
 * Đọc lần lượt các nhịp. Nhịp nào có file thu âm thì phát file, không thì dùng giọng máy.
 * Gọi doc() mới sẽ cắt ngay lần đọc trước (không bao giờ có hai âm chồng nhau).
 */
export async function doc(nhip: string | string[], tuyChon: TuyChonDoc | number = {}): Promise<void> {
  const tc: TuyChonDoc = typeof tuyChon === 'number' ? { tocDo: tuyChon } : tuyChon
  const ds = (Array.isArray(nhip) ? nhip : [nhip]).filter(Boolean)
  dungDoc()
  const cuaToi = ++luot
  const laLuotHienTai = () => cuaToi === luot
  for (let i = 0; i < ds.length; i++) {
    if (!laLuotHienTai()) return
    tc.khiDocNhip?.(i)
    const file = timFile(ds[i])
    if (file) await phatFile(file, laLuotHienTai)
    else await noiMay(ds[i], tc.tocDo ?? 0.8, laLuotHienTai)
    if (tc.nghi && i < ds.length - 1) await new Promise((r) => setTimeout(r, tc.nghi))
  }
}

export function dungDoc(): void {
  luot++
  if (typeof speechSynthesis !== 'undefined') speechSynthesis.cancel()
  if (audioDangPhat) { audioDangPhat.pause(); audioDangPhat = undefined }
}

const LOI_KHEN = ['Giỏi quá!', 'Con làm đúng rồi!', 'Tuyệt vời!', 'Đúng rồi, siêu thật!', 'Hay lắm!']
let khenTruoc = -1

/** Lời khen ngẫu nhiên, không lặp lại câu vừa nói. */
export function loiKhen(): string {
  let i = Math.floor(Math.random() * LOI_KHEN.length)
  if (i === khenTruoc) i = (i + 1) % LOI_KHEN.length
  khenTruoc = i
  return LOI_KHEN[i]
}

/** Rung nhẹ nếu thiết bị hỗ trợ. */
export function rung(ms: number | number[] = 10): void {
  navigator.vibrate?.(ms)
}
