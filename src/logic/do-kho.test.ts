import { describe, expect, it } from 'vitest'
import { hopNhat } from './cai-dat.ts'
import { botNham, botO, capHayNham, chuanHoaDoKho, DO_KHO_DAU, taoCauCapNham, taoCauTuChinh, themLuot, themNham, type DoKho } from './do-kho.ts'
import { goiYChoiCung } from './bang-tuan.ts'

const chay = (d: DoKho, s: string) => [...s].reduce((x, c) => themLuot(x, c === '1'), d)
const kho = [['b', 'bờ'], ['d', 'dờ'], ['đ', 'đờ'], ['p', 'pờ'], ['m', 'mờ'], ['a', 'a'], ['o', 'o'], ['c', 'cờ'], ['k', 'cờ']].map(([chu, tenAm]) => ({ chu, tenAm }))

describe('Tự chỉnh số ô', () => {
  it('đúng từ 8 trên 10 thì lên một mức và đếm lại; chưa đủ 10 lượt thì chưa lên', () => {
    expect(chay(DO_KHO_DAU, '111111111')).toEqual({ so: 2, luot: Array(9).fill(true) })
    expect(chay(DO_KHO_DAU, '1111111100')).toEqual({ so: 4, luot: [] })
    expect(chay(DO_KHO_DAU, '1'.repeat(40)).so).toBe(6)
  })
  it('từ 60% tới dưới 80% thì giữ, thấp hơn thì lùi, sai liền nhiều thì lùi sớm', () => {
    expect(chay({ so: 4, luot: [] }, '1110110110').so).toBe(4)
    expect(chay({ so: 4, luot: [] }, '1101010101').so).toBe(4)
    expect(chay({ so: 4, luot: [] }, '1010101010').so).toBe(2)
    expect(chay({ so: 6, luot: [] }, '10000')).toEqual({ so: 4, luot: [] })
    expect(chay(DO_KHO_DAU, '0'.repeat(20)).so).toBe(2)
  })
  it('dữ liệu cũ hoặc hỏng về mức đầu', () => {
    expect(chuanHoaDoKho(undefined)).toEqual(DO_KHO_DAU)
    expect(chuanHoaDoKho({ so: 5, luot: [1, true] })).toEqual({ so: 2, luot: [true] })
  })
  it('ba mẹ đã tự chọn 2 hoặc 4 ô từ bản trước thì không tự chỉnh', () => {
    expect(hopNhat({}).tuChinhDoKho).toBe(true)
    expect(hopNhat({ soLuaChon: 6 }).tuChinhDoKho).toBe(true)
    expect(hopNhat({ soLuaChon: 4 }).tuChinhDoKho).toBe(false)
    expect(hopNhat({ soLuaChon: 4, tuChinhDoKho: true }).tuChinhDoKho).toBe(true)
  })
})

describe('Cặp chữ hay nhầm', () => {
  it('gộp hai chiều, phân biệt đúng nhiều lần thì hết', () => {
    let s = themNham(themNham(themNham({}, 'b', 'd'), 'd', 'b'), 'a', 'o')
    expect(capHayNham(s).map((c) => [c.a, c.b, c.diem])).toEqual([['b', 'd', 4], ['a', 'o', 2]])
    s = botNham(botNham(s, 'a', ['o', 'm']), 'a', ['o'])
    expect(capHayNham(s)).toHaveLength(1)
    expect(goiYChoiCung([], undefined, undefined, capHayNham(s)[0])[0]).toContain('"b" và "d"')
  })
  it('câu tập cặp nhầm có đủ hai chữ, các ô kia là chữ đã vững, không trùng cách đọc', () => {
    const nham = themNham({}, 'b', 'd')
    for (let i = 0; i < 50; i++) {
      const q = taoCauCapNham(kho, 4, nham, new Set(['m', 'a']), Math.random, 'b')!
      expect(q.dich.chu).toBe('d')
      expect(q.luaChon.map((x) => x.chu).sort()).toEqual(['a', 'b', 'd', 'm'])
      const r = taoCauTuChinh(kho, 6, true, { nham, vung: new Set(), denHan: [] })
      expect(new Set(r.luaChon.map((x) => x.tenAm)).size).toBe(r.luaChon.length)
    }
    expect(taoCauCapNham(kho, 4, {}, new Set())).toBeUndefined()
  })
  it('bớt ô giữ lại đáp án và chữ hay nhầm', () => {
    const l = ['b', 'd', 'đ', 'p'].map((chu) => ({ chu }))
    expect(botO(l, (x) => x.chu === 'p', 2, { 'p>đ': 2 }).map((x) => x.chu)).toEqual(['đ', 'p'])
    expect(botO(l, (x) => x.chu === 'p', 4, {})).toHaveLength(4)
  })
})
