import { describe, expect, it } from 'vitest'
import type { BaiHoc } from '../engine/noi-dung.ts'
import { hopNhat, MAC_DINH } from './cai-dat.ts'
import { baiDaMo, baiDayAmDau, baiDayThanh, baiDayVan, baiMoToi, loiChuaMo, moTheoThuTu } from './lo-trinh.ts'

function bai(so: number, p: Partial<BaiHoc> = {}): BaiHoc {
  return { bai: so, ten: `Bài ${so}`, chuMoi: [], amDauMoi: [], vanMoi: [], thanhMoi: [], tuKhoa: [], cauDoc: [], ...p }
}

const LO_TRINH = [
  bai(1, { chuMoi: ['a'], vanMoi: ['a'] }),
  bai(2, { chuMoi: ['b'], amDauMoi: ['b'], thanhMoi: ['huyen'] }),
  bai(3, { amDauMoi: ['ph'], vanMoi: ['an'], thanhMoi: ['sac'] }),
]

describe('Học theo lộ trình', () => {
  it('mặc định bật, đọc được từ máy cũ chưa có field', () => {
    expect(MAC_DINH.hocTheoLoTrinh).toBe(true)
    expect(hopNhat({}).hocTheoLoTrinh).toBe(true)
    expect(hopNhat({ hocTheoLoTrinh: false }).hocTheoLoTrinh).toBe(false)
    expect(hopNhat({ hocTheoLoTrinh: 'x' }).hocTheoLoTrinh).toBe(true)
  })

  it('chỉ mở tới bài đang học (đã xong + 1)', () => {
    expect(baiMoToi(2, true)).toBe(3)
    expect(baiDaMo(3, 2, true)).toBe(true)
    expect(baiDaMo(4, 2, true)).toBe(false)
    expect(baiDaMo(1, 0, true)).toBe(true)
    expect(baiDaMo(2, 0, true)).toBe(false)
  })

  it('tắt thì mở hết; mục không gắn bài luôn mở', () => {
    expect(baiDaMo(50, 0, false)).toBe(true)
    expect(baiDaMo(undefined, 0, true)).toBe(true)
  })

  it('danh sách theo thứ tự: xong mục trước mới mở mục sau, mục đã xong giữ mở', () => {
    const xong = new Set(['b'])
    expect(moTheoThuTu(['a', 'b', 'c', 'd'], (x) => xong.has(x), true)).toEqual([true, true, true, false])
    expect(moTheoThuTu(['a', 'b', 'c'], () => false, true)).toEqual([true, false, false])
    expect(moTheoThuTu(['a', 'b', 'c'], () => false, false)).toEqual([true, true, true])
  })

  it('tìm bài dạy vần, chữ đầu, dấu thanh', () => {
    expect(baiDayVan(LO_TRINH, 'a')).toBe(1)
    expect(baiDayVan(LO_TRINH, 'an')).toBe(3)
    expect(baiDayAmDau(LO_TRINH, 'b')).toBe(2)
    expect(baiDayAmDau(LO_TRINH, 'ph')).toBe(3)
    expect(baiDayAmDau(LO_TRINH, '')).toBeUndefined()
    expect(baiDayThanh(LO_TRINH, 'sac')).toBe(3)
    expect(baiDayThanh(LO_TRINH, 'nga')).toBeUndefined()
  })

  it('lời nhắc nói bài cần học tới', () => {
    expect(loiChuaMo(4).join(' ')).toContain('bài 4')
    expect(loiChuaMo().length).toBe(2)
  })
})
