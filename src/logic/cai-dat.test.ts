import { describe, expect, it } from 'vitest'
import { hopNhat, MAC_DINH } from './cai-dat.ts'

describe('khoaBangTieng', () => {
  it('mặc định khoá đến khi đọc xong', () => {
    expect(MAC_DINH.khoaBangTieng).toBe(-1)
    expect(hopNhat({}).khoaBangTieng).toBe(-1)
  })
  it('nhận giá trị hợp lệ, bỏ giá trị lạ', () => {
    expect(hopNhat({ khoaBangTieng: 5 }).khoaBangTieng).toBe(5)
    expect(hopNhat({ khoaBangTieng: 0 }).khoaBangTieng).toBe(0)
    expect(hopNhat({ khoaBangTieng: 7 }).khoaBangTieng).toBe(-1)
  })
})

describe('choBeDocLai', () => {
  it('mặc định bật mức dễ, dữ liệu cũ thiếu field vẫn nạp được', () => {
    expect(MAC_DINH.choBeDocLai).toBe(1)
    expect(hopNhat({ khoaBangTieng: 5 }).choBeDocLai).toBe(1)
  })
  it('nhận 0/1/2, bỏ giá trị lạ', () => {
    expect(hopNhat({ choBeDocLai: 0 }).choBeDocLai).toBe(0)
    expect(hopNhat({ choBeDocLai: 2 }).choBeDocLai).toBe(2)
    expect(hopNhat({ choBeDocLai: 3 }).choBeDocLai).toBe(1)
  })
})

describe('tuDocTrang', () => {
  it('mặc định tắt, nhận bật/tắt, bỏ giá trị lạ', () => {
    expect(hopNhat({}).tuDocTrang).toBe(false)
    expect(hopNhat({ tuDocTrang: true }).tuDocTrang).toBe(true)
    expect(hopNhat({ tuDocTrang: 'co' }).tuDocTrang).toBe(false)
  })
})
