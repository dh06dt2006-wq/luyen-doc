import { describe, expect, it } from 'vitest'
import { cacNgayDat, huyHieuDaCo, huyHieuKeTiep, ngayKhoa, nhanCuaNgay, NHAN_DAN, tuanNay, vuaDat } from './chuyen-can.ts'

describe('Lịch chuyên cần', () => {
  it('khoá ngày theo giờ trên máy', () => {
    expect(ngayKhoa(new Date(2026, 11, 16, 6, 0))).toBe('2026-12-16')
    expect(ngayKhoa(new Date(2026, 0, 5))).toBe('2026-01-05')
  })

  it('tuần bắt đầu Thứ Hai, đánh dấu hôm nay và ngày chưa tới', () => {
    // 16/12/2026 là Thứ Tư
    const t = tuanNay({ '2026-12-14': 12, '2026-12-15': 4, '2026-12-16': 10 }, 10, new Date(2026, 11, 16, 9))
    expect(t.map((d) => d.khoa)).toEqual(['2026-12-14', '2026-12-15', '2026-12-16', '2026-12-17', '2026-12-18', '2026-12-19', '2026-12-20'])
    expect(t.map((d) => d.dat)).toEqual([true, false, true, false, false, false, false])
    expect(t[2].laHomNay).toBe(true)
    expect(t[3].chuaToi).toBe(true)
    expect(t[0].thu).toBe('T2')
    expect(t[6].thu).toBe('CN')
  })

  it('Chủ Nhật vẫn thuộc tuần bắt đầu Thứ Hai trước đó', () => {
    const t = tuanNay({}, 10, new Date(2026, 11, 20))
    expect(t[0].khoa).toBe('2026-12-14')
    expect(t[6].laHomNay).toBe(true)
  })

  it('đếm ngày đạt, không cần liên tiếp; huy hiệu theo tổng', () => {
    const ngay = cacNgayDat({ '2026-12-01': 10, '2026-12-05': 3, '2026-12-09': 15, '2026-11-30': 11 }, 10)
    expect(ngay).toEqual(['2026-11-30', '2026-12-01', '2026-12-09'])
    expect(huyHieuDaCo(3).map((h) => h.soNgay)).toEqual([1, 3])
    expect(huyHieuKeTiep(3)?.soNgay).toBe(7)
    expect(huyHieuKeTiep(1000)).toBeUndefined()
  })

  it('nhãn dán cố định theo ngày', () => {
    expect(nhanCuaNgay('2026-12-16')).toBe(nhanCuaNgay('2026-12-16'))
    expect(NHAN_DAN).toContain(nhanCuaNgay('2026-12-17'))
  })

  it('khen đúng lúc vừa chạm mục tiêu', () => {
    expect(vuaDat(9, 10, 10)).toBe(true)
    expect(vuaDat(10, 11, 10)).toBe(false)
    expect(vuaDat(3, 4, 10)).toBe(false)
  })
})
