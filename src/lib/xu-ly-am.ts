/**
 * Xử lý bản thu cho Phòng thu (hàm thuần, chạy được trong test):
 * gộp về một kênh, đổi tần số mẫu, cắt khoảng lặng đầu cuối, cân âm lượng,
 * nhận xét chất lượng và ghi ra WAV 16-bit (phát được trên mọi máy).
 */
export const TAN_SO_LUU = 22_050

/** Đổi tần số mẫu bằng nội suy tuyến tính (đủ tốt cho giọng nói). */
export function doiTanSo(mau: Float32Array, tu: number, sang: number): Float32Array {
  if (tu === sang) return mau
  const n = Math.max(1, Math.round((mau.length * sang) / tu))
  const ra = new Float32Array(n)
  const ty = tu / sang
  for (let i = 0; i < n; i++) {
    const x = i * ty
    const a = Math.floor(x)
    const b = Math.min(a + 1, mau.length - 1)
    ra[i] = mau[a] + (mau[b] - mau[a]) * (x - a)
  }
  return ra
}

/** Độ lớn RMS theo từng khung 10 ms. */
function rmsKhung(mau: Float32Array, tanSo: number): { khung: number; rms: number[] } {
  const khung = Math.max(1, Math.round(tanSo / 100))
  const rms: number[] = []
  for (let i = 0; i < mau.length; i += khung) {
    let s = 0
    const het = Math.min(i + khung, mau.length)
    for (let j = i; j < het; j++) s += mau[j] * mau[j]
    rms.push(Math.sqrt(s / (het - i)))
  }
  return { khung, rms }
}

/**
 * Cắt khoảng lặng đầu và cuối. Ngưỡng tính theo khung to nhất (−30 dB so với
 * đỉnh, tối thiểu 0,005), chừa đệm 80 ms hai đầu để không mất phụ âm đầu/cuối.
 */
export function catLang(mau: Float32Array, tanSo: number, demMs = 80): Float32Array {
  const v = vungCoTieng(mau, tanSo, demMs)
  return v ? mau.slice(Math.round(v.tu * tanSo), Math.round(v.den * tanSo)) : mau.slice(0, 0)
}

/** Đoạn có tiếng (giây, đã chừa đệm), im lặng hết thì undefined. */
export function vungCoTieng(mau: Float32Array, tanSo: number, demMs = 80): { tu: number; den: number } | undefined {
  const { khung, rms } = rmsKhung(mau, tanSo)
  const dinh = Math.max(0, ...rms)
  if (dinh === 0) return undefined
  const nguong = Math.max(dinh * 0.0316, 0.005)
  const dau = rms.findIndex((r) => r >= nguong)
  let cuoi = rms.length - 1
  while (cuoi > dau && rms[cuoi] < nguong) cuoi--
  const dem = Math.round((tanSo * demMs) / 1000)
  return { tu: Math.max(0, dau * khung - dem) / tanSo, den: Math.min(mau.length, (cuoi + 1) * khung + dem) / tanSo }
}

export function dinhCua(mau: Float32Array): number {
  let d = 0
  for (let i = 0; i < mau.length; i++) d = Math.max(d, Math.abs(mau[i]))
  return d
}

/**
 * Cân âm lượng: đưa RMS phần có tiếng về mức chung (~ −20 dBFS) để các bản
 * thu nhiều buổi nghe đều nhau, nhưng không để đỉnh vượt 0,95 (khỏi vỡ tiếng).
 */
export function canAmLuong(mau: Float32Array, rmsDich = 0.1): Float32Array {
  let s = 0
  for (let i = 0; i < mau.length; i++) s += mau[i] * mau[i]
  const rms = Math.sqrt(s / Math.max(1, mau.length))
  const dinh = dinhCua(mau)
  if (rms === 0 || dinh === 0) return mau
  const he = Math.min(rmsDich / rms, 0.95 / dinh)
  return mau.map((x) => x * he)
}

export type NhanXet = 'qua-nho' | 'bi-re' | 'qua-dai' | 'khong-co-tieng'

/** Nhận xét bản thu gốc (trước khi cân âm lượng). */
export function nhanXet(goc: Float32Array, daCat: Float32Array, tanSo: number, toiDaGiay: number): NhanXet[] {
  const kq: NhanXet[] = []
  if (daCat.length === 0) return ['khong-co-tieng']
  const dinh = dinhCua(goc)
  if (dinh < 0.06) kq.push('qua-nho')
  let vo = 0
  for (let i = 0; i < goc.length; i++) if (Math.abs(goc[i]) >= 0.99) vo++
  if (vo / goc.length > 0.002) kq.push('bi-re')
  if (daCat.length / tanSo > toiDaGiay) kq.push('qua-dai')
  return kq
}

export const LOI_NHAN_XET: Record<NhanXet, string> = {
  'khong-co-tieng': 'Không nghe thấy tiếng. Ba mẹ nói gần micro hơn nhé.',
  'qua-nho': 'Tiếng hơi nhỏ, nên thu lại gần micro hơn.',
  'bi-re': 'Tiếng bị rè (quá to). Nên lùi xa micro một chút.',
  'qua-dai': 'Bản thu hơi dài so với một âm/tiếng. Nên đọc gọn hơn.',
}

/** Ghi WAV PCM 16-bit một kênh. */
export function sangWav(mau: Float32Array, tanSo: number): ArrayBuffer {
  const buf = new ArrayBuffer(44 + mau.length * 2)
  const v = new DataView(buf)
  const ghiChu = (o: number, s: string) => { for (let i = 0; i < s.length; i++) v.setUint8(o + i, s.charCodeAt(i)) }
  ghiChu(0, 'RIFF'); v.setUint32(4, 36 + mau.length * 2, true); ghiChu(8, 'WAVE')
  ghiChu(12, 'fmt '); v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true)
  v.setUint32(24, tanSo, true); v.setUint32(28, tanSo * 2, true); v.setUint16(32, 2, true); v.setUint16(34, 16, true)
  ghiChu(36, 'data'); v.setUint32(40, mau.length * 2, true)
  for (let i = 0; i < mau.length; i++) {
    const x = Math.max(-1, Math.min(1, mau[i]))
    v.setInt16(44 + i * 2, x < 0 ? x * 0x8000 : x * 0x7fff, true)
  }
  return buf
}

/** Trọn quy trình cho một bản thu đã giải mã. */
export function xuLyBanThu(kenh: Float32Array[], tanSo: number, toiDaGiay: number): { wav: ArrayBuffer; giay: number; nhanXet: NhanXet[] } {
  const mono = new Float32Array(kenh[0].length)
  for (const k of kenh) for (let i = 0; i < mono.length; i++) mono[i] += k[i] / kenh.length
  const mau = doiTanSo(mono, tanSo, TAN_SO_LUU)
  const cat = catLang(mau, TAN_SO_LUU)
  const nx = nhanXet(mau, cat, TAN_SO_LUU, toiDaGiay)
  const can = canAmLuong(cat)
  return { wav: sangWav(can, TAN_SO_LUU), giay: can.length / TAN_SO_LUU, nhanXet: nx }
}
