/**
 * Đọc to cho bé. Ưu tiên: bản thu trong Phòng thu trên máy này (IndexedDB) → file
 * thu âm đã xuất bản (public/am-thanh/) → giọng khen phụ huynh ghi kiểu cũ → giọng máy.
 *
 * Quy tắc: không bao giờ phát hai âm chồng nhau, cái sau cắt cái trước.
 * Tốc độ đọc, nghỉ giữa nhịp và bật/tắt rung lấy từ cài đặt của bé (GĐ2.3).
 */
import { layCaiDat } from './logic/cai-dat.ts'
import { LOI_KHEN } from './logic/loi-noi.ts'
import { thuAmNgay } from './logic/kho-thu-am.ts'
import { giongNgay } from './logic/giong-phu-huynh.ts'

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
  for (const duoi of ['mp3', 'm4a', 'ogg', 'wav']) {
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

/**
 * Giữ tham chiếu tới câu đang đọc: Chrome/Android có lỗi dọn rác mất utterance
 * nên không bao giờ gọi onend → bài học treo, không sang bước được.
 */
let cauDangDoc: SpeechSynthesisUtterance | undefined

function noiMay(cau: string, tocDo: number, laLuotHienTai: () => boolean): Promise<void> {
  return new Promise((xong) => {
    if (typeof speechSynthesis === 'undefined' || !laLuotHienTai()) return xong()
    let daXong = false
    let hen: ReturnType<typeof setTimeout> | undefined
    const ket = () => { if (daXong) return; daXong = true; clearTimeout(hen); if (cauDangDoc === u) cauDangDoc = undefined; xong() }
    const u = new SpeechSynthesisUtterance(cau)
    u.lang = 'vi-VN'
    const giong = timGiong()
    if (giong) u.voice = giong
    u.rate = tocDo
    u.onend = ket
    u.onerror = ket
    // Lưới an toàn: máy không báo đọc xong thì sau một lúc vẫn coi như xong.
    hen = setTimeout(ket, 2500 + (cau.length * 180) / tocDo)
    cauDangDoc = u
    if (speechSynthesis.paused) speechSynthesis.resume()
    speechSynthesis.speak(u)
  })
}

let daMoKhoa = false

/**
 * iPhone/iPad/Safari chỉ mở giọng đọc khi lệnh đọc đầu tiên nằm trong một lần chạm.
 * Gắn một lần lúc mở app: lần chạm đầu đọc một câu rỗng để "mở khoá" loa.
 */
export function moKhoaAmThanh(): void {
  if (typeof window === 'undefined' || typeof speechSynthesis === 'undefined') return
  const mo = () => {
    if (daMoKhoa) return
    daMoKhoa = true
    try {
      const u = new SpeechSynthesisUtterance(' ')
      u.volume = 0
      speechSynthesis.speak(u)
    } catch { /* bỏ qua */ }
    for (const ev of ['pointerdown', 'touchend', 'keydown'] as const) window.removeEventListener(ev, mo, true)
  }
  for (const ev of ['pointerdown', 'touchend', 'keydown'] as const) window.addEventListener(ev, mo, true)
}

export interface TuyChonDoc {
  tocDo?: number
  /** Gọi ngay trước khi đọc nhịp thứ i (dùng để tô sáng chữ đang đọc). */
  khiDocNhip?: (i: number) => void
  /** Nghỉ giữa các nhịp (ms). */
  nghi?: number
}

/**
 * Đọc lần lượt các nhịp. Nhịp nào có file thu âm / giọng phụ huynh thì phát file,
 * không thì dùng giọng máy. Gọi doc() mới sẽ cắt ngay lần đọc trước.
 * Tham số tocDo/nghi vẫn truyền được để override (vd karaoke đọc chậm).
 */
export async function doc(nhip: string | string[], tuyChon: TuyChonDoc | number = {}): Promise<void> {
  const cd = layCaiDat()
  const tc: TuyChonDoc = typeof tuyChon === 'number' ? { tocDo: tuyChon } : tuyChon
  const ds = (Array.isArray(nhip) ? nhip : [nhip]).filter(Boolean)
  const tocDo = tc.tocDo ?? cd.tocDoDoc
  const nghi = tc.nghi ?? cd.nghiMs
  dungDoc()
  const cuaToi = ++luot
  const laLuotHienTai = () => cuaToi === luot
  for (let i = 0; i < ds.length; i++) {
    if (!laLuotHienTai()) return
    tc.khiDocNhip?.(i)
    // Không được có `await` nào trước lệnh đọc nhịp đầu: iPhone/iPad/Safari chỉ cho
    // phát tiếng khi lệnh đọc chạy ngay trong lần bé chạm.
    const file = thuAmNgay(ds[i]) ?? timFile(ds[i]) ?? giongNgay(ds[i])
    if (file) await phatFile(file, laLuotHienTai)
    else await noiMay(ds[i], tocDo, laLuotHienTai)
    if (nghi && i < ds.length - 1) await new Promise((r) => setTimeout(r, nghi))
  }
}

export function dungDoc(): void {
  luot++
  cauDangDoc = undefined
  if (typeof speechSynthesis !== 'undefined') speechSynthesis.cancel()
  if (audioDangPhat) { audioDangPhat.pause(); audioDangPhat = undefined }
}

let khenTruoc = -1

/** Lời khen ngẫu nhiên, không lặp lại câu vừa nói. */
export function loiKhen(): string {
  let i = Math.floor(Math.random() * LOI_KHEN.length)
  if (i === khenTruoc) i = (i + 1) % LOI_KHEN.length
  khenTruoc = i
  return LOI_KHEN[i]
}

/** Rung nhẹ nếu thiết bị hỗ trợ VÀ bé không nhạy cảm xúc giác (tắt trong cài đặt). */
export function rung(ms: number | number[] = 10): void {
  if (!layCaiDat().coRung) return
  navigator.vibrate?.(ms)
}
