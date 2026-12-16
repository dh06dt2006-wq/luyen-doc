import { describe, expect, it } from 'vitest'
import type { BaiHoc } from '../engine/noi-dung.ts'
import { chiaChang, ngayGiayKhen, tenChang } from './hanh-trinh.ts'

function bai(so: number, ten: string, chuMoi: string[] = [], vanMoi: string[] = []): BaiHoc {
  return { bai: so, ten, chuMoi, amDauMoi: [], vanMoi, thanhMoi: [], tuKhoa: [], cauDoc: [] }
}

const LO_TRINH = [
  bai(1, 'Chủ đề 1: A a', ['a']),
  bai(2, 'Chủ đề 1: B b', ['b']),
  bai(3, 'Chủ đề 2: O o', ['o']),
  bai(4, 'Chủ đề 2: Ô ô', ['ô']),
  bai(5, 'Chủ đề 3: an · ăn', [], ['an', 'ăn']),
]

describe('Bản đồ hành trình', () => {
  it('lấy tên chặng trước dấu hai chấm', () => {
    expect(tenChang('Chủ đề 10: at · ăt')).toBe('Chủ đề 10')
    expect(tenChang('Ôn tập')).toBe('Ôn tập')
  })

  it('gom bài liền nhau cùng chủ đề, tính trạng thái', () => {
    const c = chiaChang(LO_TRINH, 3)
    expect(c.map((x) => x.ten)).toEqual(['Chủ đề 1', 'Chủ đề 2', 'Chủ đề 3'])
    expect(c.map((x) => x.trangThai)).toEqual(['xong', 'dang-hoc', 'chua-mo'])
    expect(c[1].soXong).toBe(1)
    expect(c[0].chuMoi).toEqual(['a', 'b'])
    expect(c[2].chuMoi).toEqual(['an', 'ăn'])
    expect(new Set(c.map((x) => x.nhan)).size).toBe(3)
  })

  it('chưa học bài nào: chặng đầu đang học', () => {
    expect(chiaChang(LO_TRINH, 0)[0].trangThai).toBe('dang-hoc')
  })

  it('xong hết: mọi chặng xong', () => {
    expect(chiaChang(LO_TRINH, 5).every((x) => x.trangThai === 'xong')).toBe(true)
  })

  it('ngày tiếng Việt cho giấy khen', () => {
    expect(ngayGiayKhen(new Date(2026, 11, 16))).toBe('16 tháng 12 năm 2026')
  })
})
