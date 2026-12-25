/**
 * Tự lên bản web mới. Service worker tải bản mới ở nền, nhưng trang đang mở vẫn chạy mã cũ
 * tới lần mở sau; trên iPhone/iPad, app ở màn hình chính có thể mở nhiều ngày không tải lại.
 * Ở đây: quay lại app thì hỏi có bản mới không; tải xong thì chờ lúc bé ở trang chủ mới nạp lại.
 */
const CACH_NHAU = 10 * 60_000

let coBanMoi = false
let sanSang: () => boolean = () => false
let hoiLuc = 0

/** Đến lúc hỏi lại máy chủ chưa (không hỏi dồn khi bé mở ra mở vào). */
export function denLucHoi(lanTruoc: number, bayGio: number): boolean {
  return bayGio - lanTruoc >= CACH_NHAU
}

/** Nạp lại nếu đã có bản mới và không làm dở việc của bé. */
export function thuLenBanMoi(napLai: () => void = () => location.reload()): boolean {
  if (!coBanMoi || !sanSang()) return false
  coBanMoi = false
  napLai()
  return true
}

export function theoDoiBanMoi(kiemSanSang: () => boolean): () => void {
  sanSang = kiemSanSang
  const sw = navigator.serviceWorker
  if (!sw) return () => {}
  // Lần cài đầu tiên cũng có controllerchange, nhưng khi đó trang vốn đã là bản mới.
  let daCo = !!sw.controller
  const doiBan = () => {
    if (daCo) { coBanMoi = true; thuLenBanMoi() }
    daCo = true
  }
  hoiLuc = Date.now() // vừa mở trang: trình duyệt tự hỏi rồi
  const hien = () => {
    if (document.visibilityState !== 'visible' || thuLenBanMoi()) return
    if (!denLucHoi(hoiLuc, Date.now())) return
    hoiLuc = Date.now()
    sw.getRegistration().then((r) => r?.update()).catch(() => {}) // mất mạng: lần sau hỏi lại
  }
  sw.addEventListener('controllerchange', doiBan)
  document.addEventListener('visibilitychange', hien)
  return () => { sw.removeEventListener('controllerchange', doiBan); document.removeEventListener('visibilitychange', hien) }
}
