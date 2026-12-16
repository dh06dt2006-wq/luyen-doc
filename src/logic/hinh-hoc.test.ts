import { describe, expect, it } from 'vitest'
import { CAC_LOAI, dichTiep, duongHinh, GIOI_THIEU, loaiTrongTranh, taoHinh, taoLuot, TRANH_HINH, type Diem } from './hinh-hoc.ts'

/** Rng tất định để test lặp lại được. */
function rngTu(hat: number) {
  let s = hat
  return () => { s = (s * 1103515245 + 12345) % 2147483648; return s / 2147483648 }
}

const dai = (a: Diem, b: Diem) => Math.hypot(a[0] - b[0], a[1] - b[1])

describe('hình học', () => {
  it('hình sinh ra nằm trọn trong khung 100×100', () => {
    const rng = rngTu(7)
    for (let i = 0; i < 400; i++) {
      for (const l of CAC_LOAI) {
        const h = taoHinh(l, i, rng)
        if (h.tam) {
          expect(h.tam[0] - h.r!).toBeGreaterThanOrEqual(4)
          expect(h.tam[0] + h.r!).toBeLessThanOrEqual(96)
        } else {
          for (const [x, y] of h.dinh!) {
            expect(x, `${l} x`).toBeGreaterThanOrEqual(3)
            expect(x, `${l} x`).toBeLessThanOrEqual(97)
            expect(y, `${l} y`).toBeGreaterThanOrEqual(3)
            expect(y, `${l} y`).toBeLessThanOrEqual(97)
          }
        }
        expect(duongHinh(h)).not.toMatch(/NaN|undefined/)
      }
    }
  })

  it('hình vuông có 4 cạnh bằng nhau, hình chữ nhật dài hẳn hơn rộng, tam giác 3 đỉnh', () => {
    const rng = rngTu(3)
    for (let i = 0; i < 100; i++) {
      const v = taoHinh('vuong', 0, rng).dinh!
      expect(v).toHaveLength(4)
      expect(Math.abs(dai(v[0], v[1]) - dai(v[1], v[2]))).toBeLessThan(0.5)
      const c = taoHinh('chu-nhat', 0, rng).dinh!
      expect(dai(c[0], c[1]) / dai(c[1], c[2])).toBeGreaterThan(1.6)
      expect(taoHinh('tam-giac', 0, rng).dinh).toHaveLength(3)
    }
  })

  it('mỗi lượt có đúng 2 hình cần tìm, 6 hình, đủ loại khác để chọn', () => {
    const rng = rngTu(11)
    for (const l of CAC_LOAI) {
      const luot = taoLuot(l, rng)
      expect(luot).toHaveLength(6)
      expect(luot.filter((h) => h.loai === l)).toHaveLength(2)
      expect(new Set(luot.filter((h) => h.loai !== l).map((h) => h.loai)).size).toBe(3)
      expect(new Set(luot.map((h) => h.id)).size).toBe(6)
    }
  })

  it('không hỏi lại hình vừa hỏi', () => {
    const rng = rngTu(5)
    for (let i = 0; i < 50; i++) expect(dichTiep('tron', rng)).not.toBe('tron')
    expect(dichTiep('tron', rng, ['tron'])).toBe('tron')
  })

  it('tranh ghép hình có đủ cả 4 loại hình', () => {
    for (const t of TRANH_HINH) expect(loaiTrongTranh(t), t.id).toEqual(CAC_LOAI)
  })

  it('số nhịp đếm cạnh đúng số cạnh', () => {
    expect(GIOI_THIEU['tam-giac'].dem).toHaveLength(3)
    expect(GIOI_THIEU.vuong.dem).toHaveLength(4)
    expect(GIOI_THIEU['chu-nhat'].dem).toHaveLength(4)
    expect(GIOI_THIEU.tron.dem).toHaveLength(0)
  })
})
