import { describe, expect, it } from 'vitest'
import { docCsv, tachDong, vietCsv } from './csv.ts'

describe('CSV có ngoặc kép', () => {
  it('đọc ô có dấu phẩy và ngoặc kép', () => {
    const kq = docCsv('bai,ten\n1,"Bài 1, ôn tập"\n2,"Cô nói ""chào"""\n3,thường\n')
    expect(kq).toEqual([
      { bai: '1', ten: 'Bài 1, ôn tập' },
      { bai: '2', ten: 'Cô nói "chào"' },
      { bai: '3', ten: 'thường' },
    ])
  })
  it('ô rỗng và ngoặc kép giữa chữ giữ nguyên', () => {
    expect(tachDong('a,,b"c')).toEqual(['a', '', 'b"c'])
  })
  it('báo lỗi khi thiếu ngoặc đóng', () => {
    expect(() => docCsv('a\n"x')).toThrow(/ngoặc kép/)
  })
  it('viết rồi đọc lại ra đúng như cũ', () => {
    const dong = [{ cau: 'bà, bé', tu: 'a|b' }, { cau: 'nói "à"', tu: '' }]
    expect(docCsv(vietCsv(['cau', 'tu'], dong))).toEqual(dong)
  })
})
