import { describe, expect, it } from 'vitest'
import d from '../../public/data/noi-dung.json'
import type { DuLieuApp } from '../du-lieu.ts'
import { taoTraCuu } from '../engine/noi-dung.ts'
import { chonCauThu, khopTungChu, SO_CAU, tongKet, type KetQuaCau } from './nghe-cau.ts'

const k = (cau: string, nghe: string[], da?: boolean[], de = true) => {
  const chu = cau.split(' ')
  return khopTungChu(chu, da ?? chu.map(() => false), nghe, de).map(Number).join('')
}

describe('nghe từng chữ trong câu', () => {
  it('tô chữ nghe được theo đúng thứ tự, bỏ chữ lạ xen vào', () => {
    expect(k('bé đi bộ', ['Bé'])).toBe('100')
    expect(k('bé đi bộ', ['ờ bé đi à bộ.'])).toBe('111')
    expect(k('bé đi bộ', ['bộ đi bé'])).not.toBe('111')
    expect(k('bé đi bộ', ['mẹ nấu cơm'])).toBe('000')
  })
  it('chữ lặp lại: nghe một lần chỉ tô chữ đầu', () => {
    expect(k('bà bế bà', ['bà', 'bà'])).toBe('100')
    expect(k('bà bế bà', ['bà bế bà'])).toBe('111')
  })
  it('lượt nghe sau chỉ xét các chữ còn thiếu', () => {
    expect(k('bò có cỏ', ['có cỏ'], [true, false, false], false)).toBe('111')
  })
  it('bỏ qua hoặc tính dấu thanh', () => {
    expect(k('bé đi bộ', ['be đi bố'])).toBe('111')
    expect(k('bé đi bộ', ['be đi bố'], undefined, false)).toBe('010')
  })
})

describe('chọn câu và tổng kết', () => {
  const dl = d as unknown as DuLieuApp
  const lt = Object.values(dl.loTrinh)[0]
  it('luôn đủ 10 câu khác nhau, kể cả bé mới học', () => {
    for (const bai of [0, 10, 45]) expect(new Set(chonCauThu(dl.cau, lt, taoTraCuu(dl.tieng), bai)).size).toBe(SO_CAU)
  })
  it('đạt khi máy cùng ý ba mẹ từ 8 trên 10 câu, kể cả câu bé đọc sai', () => {
    const c = (beDung: boolean, mayDung: boolean): KetQuaCau => ({ cau: '', beDung, mayDung, mayDungThanh: false })
    const tam = [...Array(6).fill(c(true, true)), c(false, false), c(false, false), c(true, false), c(false, true)]
    expect(tongKet(tam)).toMatchObject({ khop: 8, choSaiOan: 1, dat: true })
    expect(tongKet([...tam.slice(1), c(true, false)]).dat).toBe(false)
    expect(tongKet(tam.slice(0, 8)).dat).toBe(false)
  })
})
