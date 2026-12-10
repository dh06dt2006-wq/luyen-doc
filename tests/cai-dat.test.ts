import { describe, it, expect } from 'vitest'
import { hopNhat, MAC_DINH } from '../src/logic/cai-dat'

describe('hopNhat (cài đặt)', () => {
  it('trả về mặc định với input rỗng', () => {
    expect(hopNhat({})).toEqual(MAC_DINH)
  })

  it('nhận giá trị hợp lệ', () => {
    const kq = hopNhat({ soLuaChon: 2, choGiay: 10, coRung: false, tocDoDoc: 0.7 })
    expect(kq.soLuaChon).toBe(2)
    expect(kq.choGiay).toBe(10)
    expect(kq.coRung).toBe(false)
    expect(kq.tocDoDoc).toBe(0.7)
  })

  it('chặn giá trị ngoài danh sách cho phép', () => {
    const kq = hopNhat({ soLuaChon: 5, choGiay: 7, phutBuoiHoc: 99, thachThucChu: 9 })
    expect(kq.soLuaChon).toBe(MAC_DINH.soLuaChon)
    expect(kq.choGiay).toBe(MAC_DINH.choGiay)
    expect(kq.phutBuoiHoc).toBe(MAC_DINH.phutBuoiHoc)
    expect(kq.thachThucChu).toBe(MAC_DINH.thachThucChu)
  })

  it('kiểu dữ liệu sai → giữ mặc định', () => {
    const kq = hopNhat({ coRung: 'có', giamHoatAnh: 1, khongTuNhayBuoc: 'không' })
    expect(kq.coRung).toBe(true)
    expect(kq.giamHoatAnh).toBe(false)
    expect(kq.khongTuNhayBuoc).toBe(true)
  })

  it('tocDoDoc / nghiMs ngoài vùng → mặc định', () => {
    const kq = hopNhat({ tocDoDoc: 5, nghiMs: -3 })
    expect(kq.tocDoDoc).toBe(MAC_DINH.tocDoDoc)
    expect(kq.nghiMs).toBe(MAC_DINH.nghiMs)
  })

  it('làm sạch kho báu: chỉ chuỗi, cắt ngắn, tối đa 20 món', () => {
    const kq = hopNhat({ khoBau: ['x', 5, 'y'.repeat(20), ...Array(30).fill('z')] as unknown as string[] })
    expect(kq.khoBau).toEqual(['x', 'yyyyyyyyyy', ...Array(18).fill('z')])
  })
})
