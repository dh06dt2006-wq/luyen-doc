import { describe, expect, it } from 'vitest'
import { choPhep, khoaDuoc, nhomCua } from './khoa-man.ts'

describe('khoá màn hình học', () => {
  it('không khoá thì đi đâu cũng được', () => {
    expect(choPhep(undefined, 'trang-chu')).toBe(true)
  })
  it('khoá ở Ghép vần: đi lại trong các trò ghép vần, không về nhà, không sang trò chơi', () => {
    expect(choPhep('ghep-van', 'tach-tieng')).toBe(true)
    expect(choPhep('tim-van', 'ghep-van')).toBe(true)
    expect(choPhep('ghep-van', 'trang-chu')).toBe(false)
    expect(choPhep('ghep-van', 'lat-the')).toBe(false)
    expect(choPhep('ghep-van', 'bai-hoc')).toBe(false)
  })
  it('khoá ở Hành trình: đi lại giữa bản đồ và bài học, không ra ngoài', () => {
    expect(choPhep('hanh-trinh', 'bai-hoc')).toBe(true)
    expect(choPhep('bai-hoc', 'hanh-trinh')).toBe(true)
    expect(choPhep('hanh-trinh', 'trang-chu')).toBe(false)
    expect(choPhep('bai-hoc', 'chu-cai')).toBe(false)
  })
  it('cổng phụ huynh luôn vào được (đã có câu hỏi chặn)', () => {
    expect(choPhep('chu-cai', 'cong')).toBe(true)
    expect(choPhep('chu-cai', 'nguoi-lon')).toBe(true)
  })
  it('không khoá ở trang chủ hay khu người lớn', () => {
    expect(khoaDuoc('trang-chu')).toBe(false)
    expect(khoaDuoc('nguoi-lon')).toBe(false)
    expect(khoaDuoc('so-dem')).toBe(true)
    expect(nhomCua('sao-bang')).toBe('tro-choi')
    expect(nhomCua('to-mau')).toBe('tro-choi')
    expect(nhomCua('hinh-hoc')).toBe('tro-choi')
    expect(nhomCua('noi-diem')).toBe('tro-choi')
    expect(nhomCua('bong-bong')).toBe('tro-choi')
    expect(nhomCua('nhin-hinh')).toBe('tro-choi')
    expect(nhomCua('bang-chu')).toBe('ghep-van')
  })
})
