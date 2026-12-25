import { describe, expect, it } from 'vitest'
import d from '../../public/data/noi-dung.json'
import type { DuLieuApp } from '../du-lieu.ts'
import { taoTraCuu } from '../engine/noi-dung.ts'
import { baiCuaCau, baiMoDocRoiLam, CAU_LAM, chonCauLam, SO_CAU_LAM } from './doc-roi-lam.ts'

const dl = d as unknown as DuLieuApp
const loTrinh = Object.values(dl.loTrinh)[0]
const traCuu = taoTraCuu(dl.tieng)
const bai = (cau: string) => baiCuaCau({ cau }, loTrinh, traCuu)!

describe('Đọc rồi làm', () => {
  it('có ít nhất 30 câu ngắn, không trùng, chữ nào cũng học trong 45 bài đầu', () => {
    expect(CAU_LAM.length).toBeGreaterThanOrEqual(30)
    expect(new Set(CAU_LAM.map((c) => c.id)).size).toBe(CAU_LAM.length)
    expect(new Set(CAU_LAM.map((c) => c.cau)).size).toBe(CAU_LAM.length)
    for (const c of CAU_LAM) {
      expect(bai(c.cau), c.cau).toBeLessThanOrEqual(45)
      expect(c.cau, c.id).toMatch(/^Bé .*\.$/)
      expect(c.cau.split(' ').length, c.cau).toBeLessThanOrEqual(7)
      expect(c.hinh, c.id).toMatch(/^\p{Extended_Pictographic}/u)
    }
  })

  it('chỉ chọn câu bé đọc được, xếp từ dễ, chưa đủ bài thì không đủ câu', () => {
    const mo = baiMoDocRoiLam(loTrinh, traCuu)!
    expect(chonCauLam(loTrinh, traCuu, mo - 1, false, {}).length).toBeLessThan(SO_CAU_LAM)
    for (const n of [mo, 20, 45]) {
      const ds = chonCauLam(loTrinh, traCuu, n, false, {}).map((c) => bai(c.cau))
      expect(ds).toHaveLength(SO_CAU_LAM)
      expect(Math.max(...ds)).toBeLessThanOrEqual(n)
      expect(ds).toEqual([...ds].sort((a, b) => a - b))
    }
    expect(chonCauLam(loTrinh, traCuu, 0, true, {})).toHaveLength(SO_CAU_LAM)
  })

  it('câu ít làm nhất được chọn trước', () => {
    const lan1 = chonCauLam(loTrinh, traCuu, 20, false, {})
    const daLam = Object.fromEntries(lan1.map((c) => [c.id, 1]))
    const lan2 = chonCauLam(loTrinh, traCuu, 20, false, daLam)
    expect(lan2.filter((c) => daLam[c.id])).toEqual([])
  })
})
