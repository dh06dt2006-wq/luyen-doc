import { describe, expect, it } from 'vitest'
import { tuUngDung } from './tu-ung-dung.ts'

describe('tuUngDung', () => {
  it('lấy từ nhiều tiếng có chứa tiếng trong bảng, ưu tiên từ có nhiều tiếng thuộc bảng', () => {
    const kq = tuUngDung(['phở', 'phố', 'pha', 'bò'], ['phở', 'phở bò', 'cá vàng', 'phố cổ', 'pha trà'], ['mẹ pha trà', 'bé đi học', 'phở bò ngon'])
    expect(kq.tu).toEqual(['phở bò', 'phố cổ', 'pha trà'])
    expect(kq.cau).toEqual(['phở bò ngon', 'mẹ pha trà'])
  })
  it('giới hạn số từ và không trùng', () => {
    const kq = tuUngDung(['ba'], ['ba mẹ', 'ba mẹ', 'ông ba', 'ba ba'], [], { tu: 2, cau: 1 })
    expect(kq.tu).toEqual(['ba ba', 'ba mẹ'])
  })
})
