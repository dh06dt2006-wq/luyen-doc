/**
 * Đọc/ghi file .zip kiểu "store" (không nén) — đủ cho gói sao lưu bản thu,
 * vì WAV/MP3 nén thêm cũng không nhỏ đi bao nhiêu. Tên file dùng UTF-8.
 */
const BANG_CRC = (() => {
  const t = new Uint32Array(256)
  for (let n = 0; n < 256; n++) {
    let c = n
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1
    t[n] = c >>> 0
  }
  return t
})()

export function crc32(b: Uint8Array): number {
  let c = 0xffffffff
  for (let i = 0; i < b.length; i++) c = BANG_CRC[(c ^ b[i]) & 0xff] ^ (c >>> 8)
  return (c ^ 0xffffffff) >>> 0
}

export interface TepZip { ten: string; du: Uint8Array }

export function taoZip(tep: TepZip[]): Uint8Array {
  const ma = new TextEncoder()
  const phan: Uint8Array[] = []
  const muc: Uint8Array[] = []
  let viTri = 0
  for (const t of tep) {
    const ten = ma.encode(t.ten)
    const crc = crc32(t.du)
    const dau = new Uint8Array(30 + ten.length)
    const v = new DataView(dau.buffer)
    v.setUint32(0, 0x04034b50, true); v.setUint16(4, 20, true); v.setUint16(6, 0x0800, true)
    v.setUint32(14, crc, true); v.setUint32(18, t.du.length, true); v.setUint32(22, t.du.length, true)
    v.setUint16(26, ten.length, true); dau.set(ten, 30)
    const tt = new Uint8Array(46 + ten.length)
    const w = new DataView(tt.buffer)
    w.setUint32(0, 0x02014b50, true); w.setUint16(4, 20, true); w.setUint16(6, 20, true); w.setUint16(8, 0x0800, true)
    w.setUint32(16, crc, true); w.setUint32(20, t.du.length, true); w.setUint32(24, t.du.length, true)
    w.setUint16(28, ten.length, true); w.setUint32(42, viTri, true); tt.set(ten, 46)
    phan.push(dau, t.du)
    muc.push(tt)
    viTri += dau.length + t.du.length
  }
  const coMuc = muc.reduce((n, m) => n + m.length, 0)
  const cuoi = new Uint8Array(22)
  const e = new DataView(cuoi.buffer)
  e.setUint32(0, 0x06054b50, true); e.setUint16(8, tep.length, true); e.setUint16(10, tep.length, true)
  e.setUint32(12, coMuc, true); e.setUint32(16, viTri, true)
  const tatCa = [...phan, ...muc, cuoi]
  const ra = new Uint8Array(tatCa.reduce((n, p) => n + p.length, 0))
  let o = 0
  for (const p of tatCa) { ra.set(p, o); o += p.length }
  return ra
}

/** Đọc zip không nén (do taoZip ghi, hoặc zip "store" bất kỳ). */
export function docZip(b: Uint8Array): TepZip[] {
  const v = new DataView(b.buffer, b.byteOffset, b.byteLength)
  let e = b.length - 22
  while (e >= 0 && v.getUint32(e, true) !== 0x06054b50) e--
  if (e < 0) throw new Error('Không phải file .zip')
  const soMuc = v.getUint16(e + 10, true)
  let o = v.getUint32(e + 16, true)
  const giai = new TextDecoder()
  const kq: TepZip[] = []
  for (let i = 0; i < soMuc; i++) {
    if (v.getUint32(o, true) !== 0x02014b50) throw new Error('File .zip hỏng')
    const nen = v.getUint16(o + 10, true)
    const co = v.getUint32(o + 20, true)
    const dt = v.getUint16(o + 28, true), dp = v.getUint16(o + 30, true), dc = v.getUint16(o + 32, true)
    const ten = giai.decode(b.subarray(o + 46, o + 46 + dt))
    const dau = v.getUint32(o + 42, true)
    if (nen !== 0) throw new Error(`File ${ten} bị nén, chỉ nhận gói do app xuất ra`)
    const bd = dau + 30 + v.getUint16(dau + 26, true) + v.getUint16(dau + 28, true)
    if (!ten.endsWith('/')) kq.push({ ten, du: b.slice(bd, bd + co) })
    o += 46 + dt + dp + dc
  }
  return kq
}
