/**
 * Đọc to cho bé. Giai đoạn 1 dùng giọng máy của trình duyệt (vi-VN) làm tạm;
 * Giai đoạn 2 thay bằng file thu âm thật trong public/am-thanh/ (giữ nguyên API).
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

/** Đọc một danh sách nhịp, mỗi nhịp cách nhau một chút. Cắt mọi âm đang đọc. */
export function doc(nhip: string | string[], tocDo = 0.8): Promise<void> {
  const ds = (Array.isArray(nhip) ? nhip : [nhip]).filter(Boolean)
  if (typeof speechSynthesis === 'undefined' || ds.length === 0) return Promise.resolve()
  speechSynthesis.cancel()
  const giong = timGiong()
  return new Promise((xong) => {
    ds.forEach((cau, i) => {
      const u = new SpeechSynthesisUtterance(cau)
      u.lang = 'vi-VN'
      if (giong) u.voice = giong
      u.rate = tocDo
      if (i === ds.length - 1) { u.onend = () => xong(); u.onerror = () => xong() }
      speechSynthesis.speak(u)
    })
  })
}

export function dungDoc(): void {
  if (typeof speechSynthesis !== 'undefined') speechSynthesis.cancel()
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
