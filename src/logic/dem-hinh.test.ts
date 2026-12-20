import { describe, expect, it } from 'vitest'
import {
  cacLuaChon, daySoDem, DO_VAT, doVatTiep, loiCo, loiHoiDem, loiPhepTinh, loiThemBot, nhipDem, taoPhepTinh,
} from './dem-hinh.ts'

/** Rng cố định để test lặp lại được. */
function rngTu(hat: number) {
  let s = hat
  return () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646 }
}

describe('Đếm hình', () => {
  it('dãy số đủ lượt, trong phạm vi, hai lượt liền nhau không trùng', () => {
    for (const max of [5, 10]) {
      for (let h = 1; h < 30; h++) {
        const d = daySoDem(8, max, rngTu(h))
        expect(d).toHaveLength(8)
        d.forEach((n) => { expect(n).toBeGreaterThanOrEqual(1); expect(n).toBeLessThanOrEqual(max) })
        for (let i = 1; i < d.length; i++) expect(d[i]).not.toBe(d[i - 1])
      }
    }
  })
  it('phạm vi 10, 8 lượt: không lặp số nào', () => {
    expect(new Set(daySoDem(8, 10, rngTu(7))).size).toBe(8)
  })
  it('3 lựa chọn: có số đúng, khác nhau, xếp tăng dần, trong phạm vi', () => {
    for (let n = 1; n <= 10; n++) {
      for (let h = 1; h < 20; h++) {
        const c = cacLuaChon(n, 10, rngTu(h))
        expect(c).toHaveLength(3)
        expect(c).toContain(n)
        expect(new Set(c).size).toBe(3)
        expect([...c].sort((a, b) => a - b)).toEqual(c)
        c.forEach((x) => { expect(x).toBeGreaterThanOrEqual(1); expect(x).toBeLessThanOrEqual(10) })
      }
    }
  })
  it('lựa chọn là số gần số đúng để bé phải đếm', () => {
    const c = cacLuaChon(5, 10, rngTu(3))
    c.forEach((x) => expect(Math.abs(x - 5)).toBeLessThanOrEqual(2))
  })
  it('đồ vật lượt sau khác lượt trước', () => {
    for (const d of DO_VAT) for (let h = 1; h < 10; h++) expect(doVatTiep(d, rngTu(h))).not.toBe(d)
  })
  it('lời đếm và lời "Có …"', () => {
    expect(nhipDem(5)).toEqual(['một', 'hai', 'ba', 'bốn', 'năm'])
    expect(loiCo(2, { ten: 'bông hoa', emoji: '🌸' })).toBe('Có hai bông hoa')
  })
})

describe('Cộng trừ', () => {
  it('phép cộng: hai số ≥ 1, tổng trong phạm vi', () => {
    for (const max of [5, 10]) {
      for (let h = 1; h < 200; h++) {
        const p = taoPhepTinh('+', max, rngTu(h))
        expect(p.a).toBeGreaterThanOrEqual(1)
        expect(p.b).toBeGreaterThanOrEqual(1)
        expect(p.kq).toBe(p.a + p.b)
        expect(p.kq).toBeLessThanOrEqual(max)
      }
    }
  })
  it('phép trừ: không ra số 0, số bị trừ trong phạm vi', () => {
    for (const max of [5, 10]) {
      for (let h = 1; h < 200; h++) {
        const p = taoPhepTinh('-', max, rngTu(h))
        expect(p.a).toBeLessThanOrEqual(max)
        expect(p.b).toBeGreaterThanOrEqual(1)
        expect(p.kq).toBe(p.a - p.b)
        expect(p.kq).toBeGreaterThanOrEqual(1)
      }
    }
  })
  it('không lặp đúng phép tính vừa làm', () => {
    const rng = rngTu(5)
    let truoc = taoPhepTinh('+', 5, rng)
    for (let i = 0; i < 50; i++) {
      const p = taoPhepTinh('+', 5, rng, truoc)
      expect(p.a === truoc.a && p.b === truoc.b).toBe(false)
      truoc = p
    }
  })
  it('lời từng bước', () => {
    const tao = { ten: 'quả táo', emoji: '🍎' }
    expect(loiPhepTinh({ a: 3, b: 2, dau: '+', kq: 5 })).toBe('Ba cộng hai bằng năm')
    expect(loiPhepTinh({ a: 5, b: 1, dau: '-', kq: 4 })).toBe('Năm trừ một bằng bốn')
    expect(loiThemBot({ a: 3, b: 2, dau: '+', kq: 5 }, tao)).toBe('Thêm hai quả táo')
    expect(loiThemBot({ a: 5, b: 2, dau: '-', kq: 3 }, tao)).toBe('Bớt đi hai quả táo')
    expect(loiHoiDem({ a: 5, b: 2, dau: '-', kq: 3 }, tao)[0]).toBe('Còn lại mấy quả táo?')
    expect(loiHoiDem({ a: 3, b: 2, dau: '+', kq: 5 }, tao)[0]).toBe('Gộp lại, có tất cả mấy quả táo?')
  })
})
