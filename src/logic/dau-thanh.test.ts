import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import type { DuLieuApp } from '../du-lieu.ts'
import { CAC_THANH, type ThanhId } from '../engine/thanh.ts'
import {
  chamDat, DAU, dauDeChoi, khoTuDau, nhamKhiNghe, SO_LUOT, soNguyenAm, taoChonDau, taoDatDau, taoTimDau, thuTuDau, trangThaiDau, viTriDau,
} from './dau-thanh.ts'

const dl = JSON.parse(readFileSync(new URL('../../public/data/noi-dung.json', import.meta.url), 'utf8')) as DuLieuApp
const loTrinh = dl.loTrinh['chan-troi-sang-tao']
const kho = khoTuDau(dl)
const NAM_DAU = CAC_THANH.filter((t) => t !== 'ngang')
const tu = (t: string) => kho.find((k) => k.tu === t)!

describe('dấu thanh', () => {
  it('ví dụ của mỗi dấu có hình và đúng dấu đó', () => {
    for (const t of CAC_THANH) for (const v of DAU[t].viDu) {
      expect(dl.tuCoHinh.some((x) => x.tu === v), v).toBe(true)
      expect(dl.tieng.find((x) => x.tieng === v)?.thanh, v).toBe(t)
    }
  })

  it('dấu mở lần lượt theo lộ trình; dấu đã học trong bài coi như đã quen', () => {
    expect(thuTuDau(loTrinh)).toEqual(['ngang', 'huyen', 'sac', 'hoi', 'nang', 'nga'])
    const dau = trangThaiDau(loTrinh, 0, {}, true)
    expect([...dau.mo]).toEqual(['ngang'])
    expect(dauDeChoi(dau, true)).toEqual([])
    const sau = trangThaiDau(loTrinh, 3, { hoi: 1 }, true)
    expect([...sau.mo]).toEqual(['ngang', 'huyen', 'sac', 'hoi', 'nang'])
    expect(dauDeChoi(sau, true)).toEqual(['huyen', 'sac', 'hoi'])
    expect(dauDeChoi(trangThaiDau(loTrinh, 0, {}, false), false)).toHaveLength(5)
  })

  it('chỗ đặt dấu', () => {
    expect([viTriDau('mèo'), viTriDau('muỗi'), viTriDau('ba'), viTriDau('ếch')]).toEqual([1, 2, -1, 0])
    expect(chamDat(tu('mèo'), 1, 'tren')).toBe('dung')
    expect(chamDat(tu('mèo'), 2, 'tren')).toBe('sai-chu')
    expect(chamDat(tu('mèo'), 0, 'tren')).toBe('phu-am')
    expect(chamDat(tu('mẹ'), 1, 'tren')).toBe('sai-phia')
    expect(chamDat(tu('mẹ'), 1, 'duoi')).toBe('dung')
    expect(kho.some((k) => k.tu === 'khoá')).toBe(false)
  })

  // Thử nhiều lần và nhiều bộ dấu vì câu hỏi bốc ngẫu nhiên.
  const cacBo: ThanhId[][] = [['huyen', 'sac'], ['huyen', 'sac', 'hoi'], ['hoi', 'nga', 'nang'], NAM_DAU]
  it('Tìm dấu: đủ lượt, luôn có đúng một đáp án', () => {
    for (const bo of cacBo) for (let n = 0; n < 40; n++) {
      const ds = taoTimDau(bo, kho)
      expect(ds).toHaveLength(SO_LUOT)
      ds.forEach((c, i) => {
        if (i) expect(c.dich).not.toBe(ds[i - 1].dich)
        const lc = c.kieu === 'dau' ? c.luaChon : c.tu.map((k) => k.thanh)
        expect(lc.length).toBeGreaterThan(1)
        expect(lc.filter((t) => t === c.dich)).toHaveLength(1)
      })
    }
  })
  it('Chọn dấu: không bao giờ để hỏi và ngã cạnh nhau', () => {
    for (const bo of cacBo) for (let n = 0; n < 40; n++) {
      const ds = taoChonDau(bo, kho)
      expect(ds).toHaveLength(SO_LUOT)
      for (const c of ds) {
        expect(c.luaChon).toContain(c.tu.thanh)
        expect(c.luaChon.length).toBeGreaterThan(1)
        expect(c.luaChon.some((a) => c.luaChon.some((b) => nhamKhiNghe(a, b)))).toBe(false)
      }
    }
  })
  it('Đặt dấu: nửa đầu tiếng một nguyên âm, nửa sau nhiều hơn', () => {
    for (const bo of cacBo) for (let n = 0; n < 40; n++) {
      const ds = taoDatDau(bo, kho)
      expect(ds).toHaveLength(SO_LUOT)
      ds.forEach((k, i) => expect(soNguyenAm(k) > 1).toBe(i >= SO_LUOT / 2))
    }
  })
})
