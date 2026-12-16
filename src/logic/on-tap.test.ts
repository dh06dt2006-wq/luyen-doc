import { describe, expect, it } from 'vitest'
import { theMoi, type The } from './leitner.ts'
import { loiHoi, soCanOn, taoBuoiOn, type KhoOn } from './on-tap.ts'

const NGAY = 24 * 60 * 60 * 1000
const BAY_GIO = 100 * NGAY

const kho: KhoOn = {
  tenAm: new Map([['a', 'a'], ['b', 'bờ'], ['c', 'cờ'], ['k', 'cờ'], ['d', 'dờ'], ['đ', 'đờ'], ['p', 'pờ'], ['m', 'mờ'], ['n', 'nờ']]),
  tieng: ['ba', 'bà', 'bé', 'cá', 'cò', 'mẹ', 'bố', 'na'],
  van: ['an', 'am', 'ăn', 'ôm', 'inh'],
}

function rngCoDinh(seed: number) {
  let s = seed
  return () => ((s = (s * 16807) % 2147483647) - 1) / 2147483646
}

function the(hop: number, han: number): The {
  return { ...theMoi(0), hop, han, dung: 1, lanCuoi: 1 }
}

describe('Ôn tập hôm nay', () => {
  const bo: Record<string, The> = {
    'chu:b': the(2, BAY_GIO - NGAY),
    'chu:c': the(1, BAY_GIO - 1),
    'tieng:bà': the(3, BAY_GIO),
    'van:an': the(1, BAY_GIO - 5),
    'chu:m': the(4, BAY_GIO + NGAY), // chưa tới hạn
  }

  it('chỉ lấy thẻ đến hạn, hộp thấp trước', () => {
    const buoi = taoBuoiOn(bo, BAY_GIO, kho, 3, rngCoDinh(1))
    expect(buoi.map((c) => c.dich.khoa)).toEqual(['van:an', 'chu:c', 'chu:b', 'tieng:bà'])
    expect(soCanOn(bo, BAY_GIO)).toBe(4)
  })

  it('không quá số câu tối đa', () => {
    const nhieu: Record<string, The> = {}
    for (const t of kho.tieng) nhieu[`tieng:${t}`] = the(1, 0)
    expect(taoBuoiOn(nhieu, BAY_GIO, kho, 3, rngCoDinh(2), 5)).toHaveLength(5)
  })

  it('đủ lựa chọn cùng loại, có đáp án, không hai lựa chọn đọc giống nhau', () => {
    for (let seed = 1; seed < 100; seed++) {
      for (const c of taoBuoiOn(bo, BAY_GIO, kho, 4, rngCoDinh(seed))) {
        expect(c.luaChon).toHaveLength(4)
        expect(c.luaChon).toContainEqual(c.dich)
        expect(new Set(c.luaChon.map((m) => m.doc)).size).toBe(4)
        expect(c.luaChon.every((m) => m.loai === c.dich.loai)).toBe(true)
      }
    }
  })

  it('chữ đọc bằng tên âm, tiếng đọc chính nó', () => {
    const buoi = taoBuoiOn(bo, BAY_GIO, kho, 3, rngCoDinh(3))
    expect(loiHoi(buoi.find((c) => c.dich.khoa === 'chu:b')!.dich)).toEqual(['Con tìm chữ', 'bờ'])
    expect(loiHoi(buoi.find((c) => c.dich.khoa === 'tieng:bà')!.dich)).toEqual(['Con tìm tiếng', 'bà'])
  })

  it('chưa có gì đến hạn thì buổi ôn rỗng', () => {
    expect(taoBuoiOn({}, BAY_GIO, kho)).toEqual([])
    expect(soCanOn({ 'chu:m': the(4, BAY_GIO + NGAY) }, BAY_GIO)).toBe(0)
  })
})
