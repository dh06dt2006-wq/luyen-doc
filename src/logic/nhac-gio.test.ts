import { describe, expect, it } from 'vitest'
import { denGioHoc, gapDong, hopNhacGio, ngayBatDau, taoFileLich, type NhacGio } from './nhac-gio.ts'

const T4_TRUA = new Date(2026, 11, 16, 12, 0) // Thứ Tư 16/12/2026
const NHAC: NhacGio = { gio: '19:30', thu: ['MO', 'WE', 'FR'], baoTruoc: 5 }

describe('Nhắc giờ học', () => {
  it('lần đầu là hôm nay nếu chưa tới giờ, không thì thứ kế tiếp', () => {
    expect(ngayBatDau(NHAC, T4_TRUA)).toEqual(new Date(2026, 11, 16, 19, 30))
    expect(ngayBatDau(NHAC, new Date(2026, 11, 16, 20, 0))).toEqual(new Date(2026, 11, 18, 19, 30))
    expect(ngayBatDau({ ...NHAC, thu: ['MO'] }, T4_TRUA)).toEqual(new Date(2026, 11, 21, 19, 30))
  })

  it('file lịch đúng chuẩn: lặp theo thứ, chuông báo trước, xuống dòng CRLF', () => {
    const s = taoFileLich(NHAC, 'Na, Bi', 'https://vi-du.github.io/luyen-doc/', T4_TRUA)
    expect(s.startsWith('BEGIN:VCALENDAR\r\n')).toBe(true)
    expect(s.endsWith('END:VCALENDAR\r\n')).toBe(true)
    expect(s).toContain('DTSTART:20261216T193000\r\n')
    expect(s).toContain('RRULE:FREQ=WEEKLY;BYDAY=MO,WE,FR\r\n')
    expect(s).toContain('TRIGGER:-PT5M\r\n')
    expect(s).toContain('SUMMARY:📖 Giờ tập đọc của Na\\, Bi')
    expect(s.split('\r\n').every((d) => new TextEncoder().encode(d).length <= 75)).toBe(true)
  })

  it('gấp dòng dài không cắt giữa chữ có dấu', () => {
    const dai = 'DESCRIPTION:' + 'Ằ'.repeat(60)
    const gap = gapDong(dai)
    expect(gap.replace(/\r\n /g, '')).toBe(dai)
    expect(gap.split('\r\n').every((d) => new TextEncoder().encode(d).length <= 75)).toBe(true)
  })

  it('tới giờ học chỉ vào thứ đã chọn và sau giờ hẹn', () => {
    expect(denGioHoc(NHAC, new Date(2026, 11, 16, 19, 30))).toBe(true)
    expect(denGioHoc(NHAC, new Date(2026, 11, 16, 19, 29))).toBe(false)
    expect(denGioHoc(NHAC, new Date(2026, 11, 17, 21, 0))).toBe(false) // Thứ Năm
    expect(denGioHoc(undefined)).toBe(false)
  })

  it('dữ liệu lưu hỏng thì bỏ qua', () => {
    expect(hopNhacGio({ gio: '25:00', thu: ['MO'] })).toBeUndefined()
    expect(hopNhacGio({ gio: '07:05', thu: [] })).toBeUndefined()
    expect(hopNhacGio({ gio: '07:05', thu: ['XX', 'SU'], baoTruoc: 7 })).toEqual({ gio: '07:05', thu: ['SU'], baoTruoc: 0 })
  })
})
