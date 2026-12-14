import { beforeEach, describe, expect, it } from 'vitest'
import { coPin, dangMo, datPin, giaHan, khoaLai, kiemPin, pinHopLe, THOI_GIAN_MO_MS, xoaPin } from './ma-pin.ts'

const kho = new Map<string, string>()
globalThis.localStorage = {
  getItem: (k: string) => kho.get(k) ?? null,
  setItem: (k: string, v: string) => { kho.set(k, v) },
  removeItem: (k: string) => { kho.delete(k) },
} as Storage

describe('mã PIN', () => {
  beforeEach(() => { kho.clear(); khoaLai() })

  it('chỉ nhận 4–6 chữ số', () => {
    expect(pinHopLe('1234')).toBe(true)
    expect(pinHopLe('123')).toBe(false)
    expect(pinHopLe('12a4')).toBe(false)
  })
  it('đặt, kiểm đúng/sai, không lưu số gốc', async () => {
    expect(coPin()).toBe(false)
    await datPin('2468')
    expect(coPin()).toBe(true)
    expect([...kho.values()].join()).not.toContain('2468')
    khoaLai()
    expect(await kiemPin('1111')).toBe(false)
    expect(dangMo()).toBe(false)
    expect(await kiemPin('2468')).toBe(true)
    expect(dangMo()).toBe(true)
  })
  it('tự khoá sau 10 phút, gia hạn khi có thao tác', async () => {
    await datPin('1357')
    const t = Date.now()
    expect(dangMo(t + THOI_GIAN_MO_MS + 1)).toBe(false)
    giaHan(t + 5 * 60_000)
    expect(dangMo(t + THOI_GIAN_MO_MS + 1)).toBe(true)
  })
  it('xoá PIN thì khoá lại và cho đặt mới', async () => {
    await datPin('1357')
    xoaPin()
    expect(coPin()).toBe(false)
    expect(dangMo()).toBe(false)
  })
})
