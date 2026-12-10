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
