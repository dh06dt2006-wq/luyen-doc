import { describe, expect, it } from 'vitest'
import { danhVanTieng, danhVanVan } from './danh-van.ts'
import type { NhomVan } from './ghep.ts'

const v = (van: string, nhom: NhomVan) => ({ van, nhom })

describe('đánh vần', () => {
  it.each([
    [v('a', 'nguyen_am'), []],
    [v('an', 'am_cuoi'), ['a', 'nờ', 'an']],
    [v('ach', 'am_cuoi'), ['a', 'chờ', 'ach']],
    [v('ai', 'am_cuoi'), ['a', 'i', 'ai']],
    [v('ênh', 'am_cuoi'), ['ê', 'nhờ', 'ênh']],
    [v('ia', 'nguyen_am_doi'), []],
    [v('ưa', 'nguyen_am_doi'), []],
    [v('iên', 'nguyen_am_doi'), ['ia', 'nờ', 'iên']],
    [v('uông', 'nguyen_am_doi'), ['ua', 'ngờ', 'uông']],
    [v('ươi', 'nguyen_am_doi'), ['ưa', 'i', 'ươi']],
    [v('oa', 'am_dem'), ['o', 'a', 'oa']],
    [v('oan', 'am_dem'), ['o', 'an', 'oan']],
  ] as const)('vần %o', (van, kq) => {
    expect(danhVanVan(van)).toEqual(kq)
  })

  it('bờ – a – ba – huyền – bà', () => {
    expect(danhVanTieng({ tenAmDau: 'bờ', van: v('a', 'nguyen_am'), thanh: 'huyen', vietKhongDau: 'ba', tieng: 'bà' }))
      .toEqual({ van: [], tieng: ['bờ', 'a', 'ba', 'huyền', 'bà'] })
  })

  it('bàn: đánh vần vần trước', () => {
    expect(danhVanTieng({ tenAmDau: 'bờ', van: v('an', 'am_cuoi'), thanh: 'huyen', vietKhongDau: 'ban', tieng: 'bàn' }))
      .toEqual({ van: ['a', 'nờ', 'an'], tieng: ['bờ', 'an', 'ban', 'huyền', 'bàn'] })
  })

  it('không âm đầu, thanh ngang: chỉ một nhịp', () => {
    expect(danhVanTieng({ tenAmDau: '', van: v('a', 'nguyen_am'), thanh: 'ngang', vietKhongDau: 'a', tieng: 'a' }).tieng).toEqual(['a'])
    expect(danhVanTieng({ tenAmDau: '', van: v('ăn', 'am_cuoi'), thanh: 'sac', vietKhongDau: 'ăn', tieng: 'ắn' }).tieng).toEqual(['ăn', 'sắc', 'ắn'])
  })
})
