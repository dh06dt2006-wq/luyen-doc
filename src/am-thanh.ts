/**
 * Đọc to cho bé. Ưu tiên: bản thu trong Phòng thu trên máy này (IndexedDB) → file
 * thu âm đã xuất bản (public/am-thanh/) → giọng khen phụ huynh ghi kiểu cũ → giọng máy.
 *
 * Quy tắc: không bao giờ phát hai âm chồng nhau, cái sau cắt cái trước.
 * Tốc độ đọc, nghỉ giữa nhịp và bật/tắt rung lấy từ cài đặt của bé (GĐ2.3).
 */
import { layCaiDat } from './logic/cai-dat.ts'
import { chonGiong, locGiongViet, PHONG_CACH } from './logic/giong-doc.ts'
import { cacLoiKhen, LOI_NOI_TIEP } from './logic/loi-noi.ts'
import { thuAmNgay } from './logic/kho-thu-am.ts'
import { ghiThieu } from './logic/thieu-giong.ts'
import { giongNgay } from './logic/giong-phu-huynh.ts'

function timGiong(): SpeechSynthesisVoice | undefined {
  if (typeof speechSynthesis === 'undefined') return undefined
  return chonGiong(speechSynthesis.getVoices(), layCaiDat().giongMay)
}

/** Các giọng tiếng Việt có trên máy này. */
export function danhSachGiongViet(): SpeechSynthesisVoice[] {
  return typeof speechSynthesis === 'undefined' ? [] : locGiongViet(speechSynthesis.getVoices())
}

/** Báo khi máy nạp xong danh sách giọng (thường chậm hơn lúc mở app); trả về hàm huỷ. */
export function theoDoiGiong(f: () => void): () => void {
  if (typeof speechSynthesis === 'undefined') return () => {}
  speechSynthesis.addEventListener?.('voiceschanged', f)
  // Vài bản Safari không phát sự kiện voiceschanged: hỏi lại một lần.
  const hen = setTimeout(f, 1000)
  return () => { clearTimeout(hen); speechSynthesis.removeEventListener?.('voiceschanged', f) }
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

/** File tiếng (bản thu trên máy hoặc file đã xuất bản) của một chữ, để dựng thành tiếng hát. */
export const fileTieng = (cau: string): string | undefined => thuAmNgay(cau) ?? timFile(cau)

/** Câu đang phát ra loa: đọc gì, bắt đầu lúc nào (performance.now), dự kiến dài bao lâu (ms). */
export interface DangNoi { cau: string; luc: number; ms: number }
let dangNoi: DangNoi | undefined
const ngheNoi = new Set<(n?: DangNoi) => void>()

/** Theo dõi lời đang đọc (để khuôn mặt nói theo); báo ngay câu đang đọc dở. Trả về hàm huỷ. */
export function theoDoiNoi(f: (n?: DangNoi) => void): () => void {
  ngheNoi.add(f)
  if (dangNoi) f(dangNoi)
  return () => { ngheNoi.delete(f) }
}

function baoNoi(cau?: string, ms = 0): void {
  if (!cau && !dangNoi) return
  dangNoi = cau ? { cau, luc: performance.now(), ms } : undefined
  ngheNoi.forEach((f) => f(dangNoi))
}

/** Giọng máy không cho biết thời lượng: ước theo số tiếng, tiếng đọc rời thì ngân dài hơn. */
function uocMs(cau: string, tocDo: number): number {
  const so = cau.split(/\s+/).filter(Boolean).length
  return (so * 260 + 200) / tocDo
}

let luot = 0
let audioDangPhat: HTMLAudioElement | undefined

/**
 * Đang đọc tới tiếng thứ mấy khi phát cả câu bằng một file: chia thời lượng theo số chữ
 * của từng tiếng (đủ khớp để tô sáng, không cần mốc thời gian chính xác).
 */
export function tiengDangDoc(tieng: readonly string[], phan: number): number {
  const nang = tieng.map((t) => t.length + 2)
  let con = phan * nang.reduce((a, b) => a + b, 0)
  for (let i = 0; i < nang.length; i++) { con -= nang[i]; if (con < 0) return i }
  return tieng.length - 1
}

function phatFile(url: string, cau: string, laLuotHienTai: () => boolean, tienTrinh?: (phan: number) => void): Promise<void> {
  return new Promise((xong) => {
    if (!laLuotHienTai()) return xong()
    const a = new Audio(url)
    audioDangPhat = a
    const dem = tienTrinh && setInterval(() => {
      if (!laLuotHienTai()) clearInterval(dem)
      else if (a.duration > 0) tienTrinh(a.currentTime / a.duration)
    }, 60)
    const ket = () => { clearInterval(dem); if (laLuotHienTai()) baoNoi(); xong() }
    a.onplaying = () => { if (laLuotHienTai()) baoNoi(cau, a.duration > 0 ? a.duration * 1000 : uocMs(cau, 1)) }
    a.onended = ket
    a.onerror = ket
    a.play().catch(ket)
  })
}

/**
 * Giữ tham chiếu tới câu đang đọc: Chrome/Android có lỗi dọn rác mất utterance
 * nên không bao giờ gọi onend → bài học treo, không sang bước được.
 */
let cauDangDoc: SpeechSynthesisUtterance | undefined

function noiMay(cau: string, tocDo: number, caoDo: number, laLuotHienTai: () => boolean, toiKyTu?: (i: number) => void): Promise<void> {
  return new Promise((xong) => {
    if (typeof speechSynthesis === 'undefined' || !laLuotHienTai()) return xong()
    let daXong = false
    let hen: ReturnType<typeof setTimeout> | undefined
    const ket = () => { if (daXong) return; daXong = true; clearTimeout(hen); if (cauDangDoc === u) cauDangDoc = undefined; if (laLuotHienTai()) baoNoi(); xong() }
    const u = new SpeechSynthesisUtterance(cau)
    u.lang = 'vi-VN'
    const giong = timGiong()
    if (giong) u.voice = giong
    u.rate = tocDo
    u.pitch = caoDo
    u.onstart = () => { if (laLuotHienTai()) baoNoi(cau, uocMs(cau, tocDo)) }
    u.onboundary = (e) => {
      if (!laLuotHienTai()) return
      toiKyTu?.(e.charIndex)
      // Máy báo tới chữ nào thì khuôn mặt nói tiếp đúng từ chữ đó.
      if (e.charIndex > 0) baoNoi(cau.slice(e.charIndex), uocMs(cau.slice(e.charIndex), tocDo))
    }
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

/** Một nhịp đọc. Mảng các tiếng = một câu: đọc liền cả câu, khiDocNhip vẫn báo từng tiếng. */
export type Nhip = string | readonly string[]

/**
 * Đọc lần lượt các nhịp. Nhịp nào có file thu âm / giọng phụ huynh thì phát file,
 * không thì dùng giọng máy. Gọi doc() mới sẽ cắt ngay lần đọc trước.
 * Tham số tocDo/nghi vẫn truyền được để override (vd karaoke đọc chậm).
 */
export async function doc(nhip: string | Nhip[], tuyChon: TuyChonDoc | number = {}): Promise<void> {
  const cd = layCaiDat()
  const tc: TuyChonDoc = typeof tuyChon === 'number' ? { tocDo: tuyChon } : tuyChon
  const ds = (Array.isArray(nhip) ? nhip : [nhip]).filter((n) => n.length > 0)
  const pc = PHONG_CACH[cd.phongCachDoc]
  const tocDo = Math.max(0.5, (tc.tocDo ?? cd.tocDoDoc) * pc.heSoTocDo)
  const nghi = (tc.nghi ?? cd.nghiMs) * pc.heSoNghi
  dungDoc()
  const cuaToi = ++luot
  const laLuotHienTai = () => cuaToi === luot
  let dau = 0 // thứ tự của nhịp (tính từng tiếng trong câu) để báo khiDocNhip
  for (let i = 0; i < ds.length; i++) {
    if (!laLuotHienTai()) return
    const n = ds[i]
    const tieng = typeof n === 'string' ? undefined : n
    const cau = typeof n === 'string' ? n : n.join(' ')
    const goc = dau
    let bao = -1
    const toi = (k: number) => { if (k !== bao) { bao = k; tc.khiDocNhip?.(goc + k) } }
    toi(0)
    dau += tieng?.length ?? 1
    // Không được có `await` nào trước lệnh đọc nhịp đầu: iPhone/iPad/Safari chỉ cho
    // phát tiếng khi lệnh đọc chạy ngay trong lần bé chạm.
    const file = cd.dungGiongThu ? thuAmNgay(cau) ?? timFile(cau) ?? giongNgay(cau) : undefined
    if (file) await phatFile(file, cau, laLuotHienTai, tieng && ((p) => toi(tiengDangDoc(tieng, p))))
    else {
      if (cd.dungGiongThu) ghiThieu(cau)
      await noiMay(cau, tocDo, pc.caoDo, laLuotHienTai, tieng && ((vt) => toi(cau.slice(0, vt).split(' ').length - 1)))
    }
    // Lời dẫn còn nói tiếp ("Con tìm chữ" → "a") thì nối gần như liền, không ngắt giữa câu.
    const nghiSau = LOI_NOI_TIEP.has(cau) ? nghi * 0.25 : nghi
    if (nghiSau && i < ds.length - 1) await new Promise((r) => setTimeout(r, nghiSau))
  }
}

export function dungDoc(): void {
  luot++
  cauDangDoc = undefined
  baoNoi()
  if (typeof speechSynthesis !== 'undefined') speechSynthesis.cancel()
  if (audioDangPhat) { audioDangPhat.pause(); audioDangPhat = undefined }
}

let khenTruoc = -1

/** Lời khen ngẫu nhiên, không lặp lại câu vừa nói. */
export function loiKhen(): string {
  const ds = cacLoiKhen()
  let i = Math.floor(Math.random() * ds.length)
  if (i === khenTruoc) i = (i + 1) % ds.length
  khenTruoc = i
  return ds[i]
}

/** Rung nhẹ nếu thiết bị hỗ trợ VÀ bé không nhạy cảm xúc giác (tắt trong cài đặt). */
export function rung(ms: number | number[] = 10): void {
  if (!layCaiDat().coRung) return
  navigator.vibrate?.(ms)
}
