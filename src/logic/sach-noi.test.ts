import { beforeEach, describe, expect, it, vi } from 'vitest'
import { sangWav, TAN_SO_LUU } from '../lib/xu-ly-am.ts'
import { SACH_NHO } from './sach-nho.ts'
import { daDuTrang, ghepWav, sachNoiMoi, thayTrang, tongGiay } from './sach-noi.ts'

beforeEach(() => { vi.unstubAllGlobals() })
const wav = (giay: number, muc = 0.5) => sangWav(new Float32Array(Math.round(giay * TAN_SO_LUU)).fill(muc), TAN_SO_LUU)

describe('sách nói của con', () => {
  it('đủ mọi trang mới thành một cuốn; thu lại chỉ thay trang đó', () => {
    let s = sachNoiMoi(SACH_NHO[0])
    expect(s.trang).toHaveLength(SACH_NHO[0].trang.length)
    s.trang.forEach((_, i) => { expect(daDuTrang(s)).toBe(false); s = thayTrang(s, i, { wav: wav(0.1), giay: 1 }) })
    expect(daDuTrang(s)).toBe(true)
    const t = thayTrang(s, 1, { wav: wav(0.1), giay: 3 })
    expect(tongGiay(t)).toBe(tongGiay(s) + 2)
    expect(t.trang[0]).toBe(s.trang[0])
  })

  it('ghép các trang thành một file WAV đúng độ dài, có khoảng nghỉ im lặng ở giữa', () => {
    const v = new DataView(ghepWav([wav(1), wav(2, -0.5)], 0.5))
    expect(v.byteLength).toBe(44 + 3.5 * TAN_SO_LUU * 2)
    expect(v.getUint32(40, true)).toBe(v.byteLength - 44)
    expect(v.getUint32(4, true)).toBe(v.byteLength - 8)
    const mau = (giay: number) => v.getInt16(44 + Math.round(giay * TAN_SO_LUU) * 2, true)
    expect(mau(0.5)).toBeGreaterThan(10000)
    expect(mau(1.2)).toBe(0)
    expect(mau(2)).toBeLessThan(-10000)
  })
})
