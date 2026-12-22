/**
 * Cắt khoảng lặng đầu/cuối file MP3 bằng cách bỏ nguyên khung, không nén lại.
 * Giữ định dạng MP3 vì nhẹ hơn WAV nhiều lần và để phân biệt giọng tạo sẵn với bản người thu.
 */
const BITRATE_V1 = [0, 32, 40, 48, 56, 64, 80, 96, 112, 128, 160, 192, 224, 256, 320]
const BITRATE_V2 = [0, 8, 16, 24, 32, 40, 48, 56, 64, 80, 96, 112, 128, 144, 160]
const TAN_SO = [44_100, 48_000, 32_000]

export interface KhungMp3 { dau: number; dai: number; giay: number }

/** Các khung âm thanh (Layer III) trong file, bỏ thẻ ID3 và khung thông tin Xing/Info. */
export function cacKhung(du: Uint8Array): KhungMp3[] {
  let i = 0
  if (du[0] === 0x49 && du[1] === 0x44 && du[2] === 0x33) i = 10 + ((du[6] << 21) | (du[7] << 14) | (du[8] << 7) | du[9])
  const kq: KhungMp3[] = []
  while (i + 4 <= du.length) {
    const ban = (du[i + 1] >> 3) & 3 // 3 = MPEG1, 2 = MPEG2, 0 = MPEG2.5
    const br = du[i + 2] >> 4
    const ts = (du[i + 2] >> 2) & 3
    if (du[i] !== 0xff || du[i + 1] >> 5 !== 7 || ((du[i + 1] >> 1) & 3) !== 1 || ban === 1 || br === 0 || br === 15 || ts === 3) { i++; continue }
    const v1 = ban === 3
    const hz = TAN_SO[ts] / (v1 ? 1 : ban === 2 ? 2 : 4)
    const kbps = (v1 ? BITRATE_V1 : BITRATE_V2)[br]
    const dai = Math.floor(((v1 ? 144 : 72) * kbps * 1000) / hz) + ((du[i + 2] >> 1) & 1)
    if (i + dai > du.length) break
    if (kq.length || !laKhungThongTin(du.subarray(i, i + dai))) kq.push({ dau: i, dai, giay: (v1 ? 1152 : 576) / hz })
    i += dai
  }
  return kq
}

function laKhungThongTin(k: Uint8Array): boolean {
  const s = String.fromCharCode(...k.subarray(0, 44))
  return s.includes('Xing') || s.includes('Info')
}

/** Giữ đoạn [tu, den] giây. Lấy dư một khung ở đầu vì khung MP3 có thể mượn dữ liệu khung trước. */
export function catMp3(du: Uint8Array, tu: number, den: number): { du: Uint8Array; giay: number } {
  const khung = cacKhung(du)
  if (!khung.length) throw new Error('File âm thanh không đọc được')
  const g = khung[0].giay
  const a = Math.max(0, Math.min(khung.length - 1, Math.floor(tu / g) - 1))
  const giu = khung.slice(a, Math.max(a + 1, Math.ceil(den / g) + 1))
  const ra = new Uint8Array(giu.reduce((s, k) => s + k.dai, 0))
  let o = 0
  for (const k of giu) { ra.set(du.subarray(k.dau, k.dau + k.dai), o); o += k.dai }
  return { du: ra, giay: giu.length * g }
}
