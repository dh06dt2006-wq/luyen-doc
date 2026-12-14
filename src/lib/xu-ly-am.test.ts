import { describe, expect, it } from 'vitest'
import { canAmLuong, catLang, dinhCua, doiTanSo, nhanXet, sangWav, TAN_SO_LUU, xuLyBanThu } from './xu-ly-am.ts'
import { crc32, docZip, taoZip } from './zip.ts'

const R = 22_050
/** 0,3 s lặng + 0,4 s sóng sin + 0,3 s lặng. */
function banThuMau(bienDo = 0.3, tanSo = R): Float32Array {
  const n = tanSo
  const m = new Float32Array(n)
  for (let i = Math.round(0.3 * n); i < Math.round(0.7 * n); i++) m[i] = bienDo * Math.sin((2 * Math.PI * 220 * i) / tanSo)
  return m
}

describe('xử lý bản thu', () => {
  it('cắt lặng đầu cuối, chừa đệm', () => {
    const cat = catLang(banThuMau(), R)
    const giay = cat.length / R
    expect(giay).toBeGreaterThan(0.4)
    expect(giay).toBeLessThan(0.6)
  })
  it('bản thu im lặng thì báo không có tiếng', () => {
    const im = new Float32Array(R)
    expect(nhanXet(im, catLang(im, R), R, 1.5)).toEqual(['khong-co-tieng'])
  })
  it('báo quá nhỏ, quá dài', () => {
    const nho = banThuMau(0.02)
    expect(nhanXet(nho, catLang(nho, R), R, 1.5)).toContain('qua-nho')
    const to = banThuMau(0.3)
    expect(nhanXet(to, catLang(to, R), R, 0.2)).toContain('qua-dai')
  })
  it('cân âm lượng: bản to và bản nhỏ ra gần bằng nhau, không vỡ', () => {
    const a = canAmLuong(catLang(banThuMau(0.05), R))
    const b = canAmLuong(catLang(banThuMau(0.6), R))
    expect(Math.abs(dinhCua(a) - dinhCua(b))).toBeLessThan(0.02)
    expect(dinhCua(b)).toBeLessThanOrEqual(0.95)
  })
  it('đổi tần số giữ đúng thời lượng', () => {
    expect(doiTanSo(new Float32Array(48_000), 48_000, TAN_SO_LUU).length).toBe(TAN_SO_LUU)
  })
  it('WAV có đầu RIFF đúng kích thước', () => {
    const w = sangWav(new Float32Array(100), R)
    const v = new DataView(w)
    expect(String.fromCharCode(...new Uint8Array(w, 0, 4))).toBe('RIFF')
    expect(v.getUint32(40, true)).toBe(200)
    expect(w.byteLength).toBe(244)
  })
  it('quy trình đủ: stereo 48 kHz → WAV 22 kHz đã cắt', () => {
    const k = banThuMau(0.3, 48_000)
    const kq = xuLyBanThu([k, k], 48_000, 1.5)
    expect(kq.nhanXet).toEqual([])
    expect(kq.giay).toBeGreaterThan(0.4)
    expect(kq.giay).toBeLessThan(0.6)
  })
})

describe('zip', () => {
  it('crc32 chuẩn', () => {
    expect(crc32(new TextEncoder().encode('123456789'))).toBe(0xcbf43926)
  })
  it('ghi rồi đọc lại, tên tiếng Việt', () => {
    const tep = [{ ten: 'bờ.wav', du: new Uint8Array([1, 2, 3]) }, { ten: 'bà bế bé.wav', du: new Uint8Array(0) }]
    const doc = docZip(taoZip(tep))
    expect(doc.map((t) => t.ten)).toEqual(['bờ.wav', 'bà bế bé.wav'])
    expect([...doc[0].du]).toEqual([1, 2, 3])
  })
})
