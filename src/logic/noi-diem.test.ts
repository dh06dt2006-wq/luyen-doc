import { describe, expect, it } from 'vitest'
import { chamTrung, khoangCachNhoNhat, TRANH_NOI, viTriSo } from './noi-diem.ts'

describe('nối điểm', () => {
  it('tranh xếp từ ít chấm đến nhiều chấm, id không trùng', () => {
    const so = TRANH_NOI.map((t) => t.diem.length)
    expect(so).toEqual([...so].sort((a, b) => a - b))
    expect(so[so.length - 1]).toBe(20)
    expect(new Set(TRANH_NOI.map((t) => t.id)).size).toBe(TRANH_NOI.length)
  })

  it('chấm và số nằm trong khung, chấm không dính nhau', () => {
    for (const t of TRANH_NOI) {
      for (const [x, y] of [...t.diem, ...viTriSo(t.diem)]) {
        expect(x, t.id).toBeGreaterThanOrEqual(0)
        expect(x, t.id).toBeLessThanOrEqual(200)
        expect(y, t.id).toBeGreaterThanOrEqual(0)
        expect(y, t.id).toBeLessThanOrEqual(200)
      }
      expect(khoangCachNhoNhat(t.diem), t.id).toBeGreaterThanOrEqual(12)
    }
  })

  it('chạm trúng chấm gần nhất trong bán kính', () => {
    const d: [number, number][] = [[0, 0], [20, 0], [40, 0]]
    expect(chamTrung(d, [18, 3], 10)).toBe(1)
    expect(chamTrung(d, [11, 0], 10)).toBe(1)
    expect(chamTrung(d, [100, 100], 10)).toBe(-1)
  })
})
