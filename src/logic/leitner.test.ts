import { describe, expect, it } from 'vitest'
import { capNhatThe, onBangHinh, theDenHan, theMoi, type The } from './leitner.ts'

const NGAY = 24 * 60 * 60 * 1000

describe('Leitner', () => {
  it('thẻ mới trả lời đúng ở hộp 1, ôn sau 1 ngày', () => {
    const t = capNhatThe(undefined, true, 0)
    expect(t).toMatchObject({ hop: 1, han: NGAY, dung: 1 })
  })

  it('đúng ở các phiên khác nhau thì lên hộp, tối đa hộp 5', () => {
    let t: The | undefined
    let now = 0
    for (let i = 0; i < 8; i++) { t = capNhatThe(t, true, now); now += 3 * NGAY }
    expect(t!.hop).toBe(5)
    expect(t!.han - t!.lanCuoi).toBe(14 * NGAY)
  })

  it('đúng nhiều lần trong cùng phiên không nhảy hộp', () => {
    let t = capNhatThe(undefined, true, 0)
    t = capNhatThe(t, true, 2 * NGAY)
    t = capNhatThe(t, true, 2 * NGAY + 1000)
    t = capNhatThe(t, true, 2 * NGAY + 2000)
    expect(t.hop).toBe(2)
  })

  it('sai thì về hộp 1', () => {
    let t = capNhatThe(undefined, true, 0)
    t = capNhatThe(t, true, 2 * NGAY)
    t = capNhatThe(t, false, 5 * NGAY)
    expect(t).toMatchObject({ hop: 1, sai: 1, han: 6 * NGAY })
  })

  it('thẻ đến hạn xếp hộp thấp trước, lọc theo loại', () => {
    const moi = { lienTiep: 0, ngayDocLap: [], ganNhat: [] }
    const bo: Record<string, The> = {
      'chu:b': { hop: 3, han: 0, dung: 3, sai: 0, lanCuoi: 0, ...moi },
      'chu:c': { hop: 1, han: 5, dung: 0, sai: 1, lanCuoi: 0, ...moi },
      'tieng:bà': { hop: 1, han: 0, dung: 0, sai: 1, lanCuoi: 0, ...moi },
      'chu:d': { hop: 1, han: 99, dung: 0, sai: 1, lanCuoi: 0, ...moi },
    }
    expect(theDenHan(bo, 10)).toEqual(['tieng:bà', 'chu:c', 'chu:b'])
    expect(theDenHan(bo, 10, 'chu')).toEqual(['chu:c', 'chu:b'])
  })
})

describe('onBangHinh', () => {
  const NGAY = 24 * 60 * 60 * 1000
  it('dời hạn, lên tối đa hộp 2, không đụng chuỗi đọc độc lập và báo cáo', () => {
    const cu = { ...theMoi(0), lienTiep: 5, ngayDocLap: ['2026-01-01'], ganNhat: ['doc-lap' as const], dung: 5 }
    const moi = onBangHinh(cu, NGAY, true)
    expect(moi).toEqual({ ...cu, hop: 2, han: 3 * NGAY, lanCuoi: NGAY })
    expect(onBangHinh(moi, 3 * NGAY, true).hop).toBe(2)
    expect(onBangHinh({ ...cu, hop: 4 }, NGAY, true)).toMatchObject({ hop: 4, han: 8 * NGAY })
  })
  it('cần chỉ giúp thì giữ hộp, mai ôn lại', () => {
    expect(onBangHinh(theMoi(0), NGAY, false)).toMatchObject({ hop: 1, han: 2 * NGAY })
  })
})
