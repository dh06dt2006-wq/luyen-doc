import { describe, expect, it } from 'vitest'
import {
  cacLuaChon, cacPhanDem, daySoDem, DO_VAT, doVatTiep, LOI_HANG_TREN, LOI_TRAI_PHAI, LOI_TREN_DUOI, loiChamSai, loiCo, loiHoiDem,
  loiPhepTinh, loiThemBot, loiThuTu, nhipDem, soCotDem, taoPhepTinh,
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
  it('3 lựa chọn: có số đúng, khác nhau, trong phạm vi', () => {
    for (let n = 1; n <= 10; n++) {
      for (let h = 1; h < 20; h++) {
        const c = cacLuaChon(n, 10, rngTu(h))
        expect(c).toHaveLength(3)
        expect(c).toContain(n)
        expect(new Set(c).size).toBe(3)
        c.forEach((x) => { expect(x).toBeGreaterThanOrEqual(1); expect(x).toBeLessThanOrEqual(10) })
      }
    }
  })
  it('số đúng nằm đều ở cả ba ô, số sai ngẫu nhiên trong cả phạm vi', () => {
    const rng = rngTu(3)
    const viTri = [0, 0, 0]
    const gap = new Set<number>()
    for (let i = 0; i < 3000; i++) {
      const c = cacLuaChon(5, 10, rng)
      viTri[c.indexOf(5)]++
      c.forEach((x) => gap.add(x))
    }
    viTri.forEach((v) => { expect(v).toBeGreaterThan(850); expect(v).toBeLessThan(1150) })
    expect(gap.size).toBe(10)
  })
  it('xếp nhiều nhất 5 cột, 2 hàng; phạm vi 5 cũng gặp cách xếp nhiều hàng', () => {
    for (let n = 1; n <= 10; n++) {
      for (let h = 1; h < 50; h++) {
        const cot = soCotDem(n, rngTu(h * 7919))
        expect(cot).toBeLessThanOrEqual(5)
        expect(cot).toBeGreaterThanOrEqual(1)
        expect(Math.ceil(n / cot)).toBeLessThanOrEqual(2)
      }
    }
    expect(soCotDem(5, () => 0)).toBe(3)
    expect(soCotDem(5, () => 0.99)).toBe(5)
  })
  it('lời dặn thứ tự và lời nhắc khi chạm nhảy cóc', () => {
    expect(loiThuTu(4, 4)).toEqual([LOI_TRAI_PHAI])
    expect(loiThuTu(2, 1)).toEqual([LOI_TREN_DUOI])
    expect(loiThuTu(5, 3)).toHaveLength(2)
    expect(loiChamSai(2, 0, 3)).toBe(LOI_TRAI_PHAI)
    expect(loiChamSai(3, 1, 3)).toBe(LOI_HANG_TREN)
    expect(loiChamSai(1, 0, 1)).toBe(LOI_TREN_DUOI)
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
  it('đếm xong từng phần: nhóm đầu, nhóm thêm/bớt, rồi cả hai theo thứ tự', () => {
    const cong = { a: 3, b: 2, dau: '+' as const, kq: 5 }
    expect(cacPhanDem(cong, 0)).toEqual([{ tu: 0, den: 3 }])
    expect(cacPhanDem(cong, 1)).toEqual([{ tu: 3, den: 5 }])
    expect(cacPhanDem(cong, 2)).toEqual([{ tu: 0, den: 3 }, { tu: 3, den: 5 }])
    const tru = { a: 5, b: 2, dau: '-' as const, kq: 3 }
    expect(cacPhanDem(tru, 0)).toEqual([{ tu: 0, den: 5 }])
    expect(cacPhanDem(tru, 1)).toEqual([{ tu: 3, den: 5 }])
    expect(cacPhanDem(tru, 2)).toEqual([{ tu: 0, den: 3 }])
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
