/**
 * Nghe bé đọc bằng Web Speech API (SpeechRecognition, tiếng Việt).
 *
 * - Chrome/Android: có, máy gửi tiếng lên dịch vụ của Google để nhận dạng.
 * - Safari iPhone/iPad (iOS 14.5+): có webkitSpeechRecognition, cần bật Đọc chính tả
 *   (Cài đặt › Cài đặt chung › Bàn phím › Bật Đọc chính tả) và cho phép micro.
 *   Khi mở app từ biểu tượng ngoài màn hình chính (chế độ PWA), iOS có lúc báo lỗi
 *   hoặc không trả kết quả → luôn có nút để ba mẹ xác nhận.
 * - Firefox: không có → chỉ dùng nút ba mẹ.
 *
 * Safari iOS hay không đánh dấu kết quả "final" và có khi không gọi onend, nên ta bật
 * interimResults, gom mọi phương án nghe được, dừng ngay khi khớp hoặc khi hết giờ.
 */

export type KetQuaNghe =
  | { loai: 'dung'; nghe: string[] }
  | { loai: 'sai'; nghe: string[] }
  | { loai: 'im-lang' }
  /** Trình duyệt không có nhận giọng nói / không có tiếng Việt. */
  | { loai: 'khong-ho-tro' }
  /** Bị từ chối micro hoặc dịch vụ nhận giọng. */
  | { loai: 'bi-chan' }
  | { loai: 'loi' }

interface KetQuaSR { length: number; [i: number]: { transcript: string } }
interface SuKienSR { results: { length: number; [i: number]: KetQuaSR } }
interface SR {
  lang: string; continuous: boolean; interimResults: boolean; maxAlternatives: number
  onresult: ((e: SuKienSR) => void) | null
  onerror: ((e: { error: string }) => void) | null
  onend: (() => void) | null
  start(): void; stop(): void; abort(): void
}
type HamTaoSR = new () => SR

function layHamTao(): HamTaoSR | undefined {
  if (typeof window === 'undefined') return undefined
  const w = window as unknown as { SpeechRecognition?: HamTaoSR; webkitSpeechRecognition?: HamTaoSR }
  return w.SpeechRecognition ?? w.webkitSpeechRecognition
}

export function coNhanGiong(): boolean {
  return layHamTao() !== undefined
}

/**
 * Nghe một lượt. `khop` được gọi mỗi khi có phương án mới; trả true là dừng ngay, báo đúng.
 * Gọi trong lần chạm của bé (iOS chỉ cho mở micro trong cử chỉ người dùng).
 */
export function ngheMotLan(tuyChon: { khop: (nghe: string[]) => boolean; choToiDa?: number }): {
  xong: Promise<KetQuaNghe>
  huy: () => void
} {
  const HamTao = layHamTao()
  if (!HamTao) return { xong: Promise.resolve({ loai: 'khong-ho-tro' }), huy: () => {} }
  let r: SR
  try {
    r = new HamTao()
  } catch {
    return { xong: Promise.resolve({ loai: 'khong-ho-tro' }), huy: () => {} }
  }
  const nghe = new Set<string>()
  let daXong = false
  let tra: (k: KetQuaNghe) => void = () => {}
  const xong = new Promise<KetQuaNghe>((res) => { tra = res })
  let hen: ReturnType<typeof setTimeout> | undefined
  const ket = (k: KetQuaNghe) => {
    if (daXong) return
    daXong = true
    clearTimeout(hen)
    try { r.abort() } catch { /* bỏ qua */ }
    tra(k)
  }
  const ketTheoNghe = () => {
    const ds = [...nghe]
    if (ds.length === 0) ket({ loai: 'im-lang' })
    else ket(tuyChon.khop(ds) ? { loai: 'dung', nghe: ds } : { loai: 'sai', nghe: ds })
  }

  r.lang = 'vi-VN'
  r.continuous = false
  r.interimResults = true
  r.maxAlternatives = 5
  r.onresult = (e) => {
    for (let i = 0; i < e.results.length; i++) {
      const kq = e.results[i]
      for (let j = 0; j < kq.length; j++) {
        const t = kq[j]?.transcript?.trim()
        if (t) nghe.add(t)
      }
    }
    if (tuyChon.khop([...nghe])) ket({ loai: 'dung', nghe: [...nghe] })
  }
  r.onerror = (e) => {
    if (e.error === 'not-allowed' || e.error === 'service-not-allowed') ket({ loai: 'bi-chan' })
    else if (e.error === 'language-not-supported') ket({ loai: 'khong-ho-tro' })
    else if (e.error === 'no-speech' || e.error === 'aborted') ketTheoNghe()
    else if (nghe.size > 0) ketTheoNghe()
    else ket({ loai: 'loi' })
  }
  // Chờ chút sau onend: Safari đôi khi gửi kết quả cuối ngay sau khi kết thúc.
  r.onend = () => { setTimeout(ketTheoNghe, 150) }
  hen = setTimeout(ketTheoNghe, tuyChon.choToiDa ?? 6000)
  try {
    r.start()
  } catch {
    ket({ loai: 'loi' })
  }
  return { xong, huy: () => ket({ loai: 'im-lang' }) }
}
