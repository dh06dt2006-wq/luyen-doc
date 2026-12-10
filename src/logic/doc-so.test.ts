import { describe, expect, it } from 'vitest'
import { docSo, NHOM_SO } from './doc-so.ts'

describe('docSo', () => {
  it.each([
    [1, 'một'], [4, 'bốn'], [5, 'năm'], [7, 'bảy'], [10, 'mười'],
    [11, 'mười một'], [14, 'mười bốn'], [15, 'mười lăm'], [19, 'mười chín'], [20, 'hai mươi'],
    [21, 'hai mươi mốt'], [24, 'hai mươi tư'], [25, 'hai mươi lăm'], [27, 'hai mươi bảy'],
    [50, 'năm mươi'], [55, 'năm mươi lăm'], [91, 'chín mươi mốt'], [99, 'chín mươi chín'], [100, 'một trăm'],
  ])('%i → %s', (n, chu) => expect(docSo(n)).toBe(chu))

  it('không nhận số ngoài 0–100', () => {
    expect(() => docSo(101)).toThrow()
    expect(() => docSo(2.5)).toThrow()
  })
})

describe('NHOM_SO', () => {
  it('phủ đủ 1–100, mỗi nhóm 10 số', () => {
    expect(NHOM_SO).toHaveLength(10)
    expect(NHOM_SO.flatMap((n) => n.so)).toEqual(Array.from({ length: 100 }, (_, i) => i + 1))
    expect(NHOM_SO[0].ten).toBe('1–10')
    expect(NHOM_SO[9].ten).toBe('91–100')
  })
})
