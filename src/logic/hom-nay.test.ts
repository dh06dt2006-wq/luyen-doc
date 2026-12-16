import { describe, expect, it } from 'vitest'
import { theMoi, type The } from './leitner.ts'
import { loiHomNay, viecHomNay } from './hom-nay.ts'

const luc = (gio: number, ngay = 16) => new Date(2026, 11, ngay, gio).getTime()
const the = (lanCuoi: number): The => ({ ...theMoi(lanCuoi), lanCuoi })

describe('Hôm nay con đã làm', () => {
  it('chỉ lấy thẻ chạm tới hôm nay, theo thứ tự', () => {
    const v = viecHomNay({
      'chu:m': the(luc(9)), 'van:an': the(luc(10)), 'tieng:mèo': the(luc(8)), 'chu:b': the(luc(9, 15)), 'chu:c': the(0),
    }, { '2026-12-16': 12 }, new Date(2026, 11, 16, 20))
    expect(v).toEqual({ phut: 12, chu: ['m'], van: ['an'], tieng: ['mèo'] })
  })

  it('lời đọc mô tả việc đã làm', () => {
    expect(loiHomNay({ phut: 5, chu: ['m'], van: [], tieng: ['mèo'] })).toEqual(['Hôm nay con đã học 5 phút', 'Con đã gặp', 'm', 'mèo'])
    expect(loiHomNay({ phut: 0, chu: [], van: [], tieng: [] })).toEqual(['Hôm nay mình bắt đầu nhé'])
  })
})
