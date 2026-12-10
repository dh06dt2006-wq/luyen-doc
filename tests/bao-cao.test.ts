import { describe, it, expect } from 'vitest'
import { theTheoKho, theoSaiGiam, dangQuanTam, chuoiGanNhat, thanhThao } from '../src/logic/bao-cao'
import { capNhatThe, type The } from '../src/logic/leitner'

const bayGio = Date.parse('2026-12-10T09:00:00Z')

function theCo(ketQua: ('doc-lap' | 'co-nhac' | 'theo-mau' | 'sai')[]): The {
  let t: The | undefined
  for (const k of ketQua) t = capNhatThe(t, k !== 'sai', bayGio, k === 'sai' ? 'doc-lap' : k)
  return t!
}

describe('bao-cao', () => {
  const bo = {
    'tieng:bà': theCo(['doc-lap', 'doc-lap', 'doc-lap']),
    'tieng:bố': theCo(['sai', 'co-nhac']),
    'chu:b': theCo(['theo-mau']),
  }

  it('theoKho liệt kê đủ các thẻ', () => {
    expect(theTheoKho(bo)).toHaveLength(3)
  })

  it('theoSaiGiam: hộp thấp trước, sai nhiều trước', () => {
    const ds = theoSaiGiam(theTheoKho(bo))
    expect(ds[0].khoa).toBe('tieng:bố') // hộp 1, có sai
    expect(ds.map((d) => d.khoa)).toContain('chu:b')
  })

  it('dangQuanTam loại thẻ chưa từng trả lời', () => {
    const rong = capNhatThe(undefined, false, bayGio) // tạo thẻ rỗng (sai đầu tiên → có hoạt động)
    expect(dangQuanTam(rong)).toBe(true)
    expect(dangQuanTam({ ...rong, sai: 0, dung: 0 })).toBe(false)
  })

  it('chuoiGanNhat vẽ đúng ký hiệu 3 mức', () => {
    expect(chuoiGanNhat(theCo(['doc-lap', 'co-nhac', 'theo-mau', 'sai']))).toBe('●◐◐○')
  })

  it('thanhThao chỉ đúng khi chuỗi độc lập đủ dài', () => {
    expect(thanhThao(theCo(['doc-lap', 'doc-lap']))).toBe(false)
  })
})
