import { describe, expect, it } from 'vitest'
import { BANG_MAU, buocDangLam, cacBuoc, loiBuoc, tenMau, TRANH_TO } from './to-mau.ts'

describe('tô màu', () => {
  it('mỗi tranh có id không trùng, vùng có màu trong bảng màu', () => {
    const idTranh = new Set(TRANH_TO.map((t) => t.id))
    expect(idTranh.size).toBe(TRANH_TO.length)
    const mau = new Set(BANG_MAU.map((m) => m.id))
    for (const t of TRANH_TO) {
      expect(new Set(t.vung.map((v) => v.id)).size).toBe(t.vung.length)
      for (const v of t.vung) {
        expect(mau.has(v.mau), `${t.id}/${v.id}`).toBe(true)
        expect(v.d).toMatch(/^M[\d. -]/)
        expect(v.d).not.toMatch(/NaN/)
      }
    }
  })

  it('màu nào trong bảng cũng được dùng trong ít nhất một tranh', () => {
    const daDung = new Set(TRANH_TO.flatMap((t) => t.vung.map((v) => v.mau)))
    for (const m of BANG_MAU) expect(daDung.has(m.id), m.id).toBe(true)
  })

  it('một nhóm vùng chỉ có một màu, thứ tự tô khai báo đủ nhóm', () => {
    for (const t of TRANH_TO) {
      for (const b of cacBuoc(t)) {
        expect(new Set(t.vung.filter((v) => v.nhom === b.nhom).map((v) => v.mau)).size).toBe(1)
      }
      if (t.thuTu) expect([...t.thuTu].sort()).toEqual([...new Set(t.vung.map((v) => v.nhom))].sort())
    }
  })

  it('gộp vùng cùng nhóm thành một bước, theo thứ tự tô', () => {
    const hoa = cacBuoc(TRANH_TO.find((t) => t.id === 'bong-hoa')!)
    expect(hoa[0]).toMatchObject({ nhom: 'các cánh hoa', mau: 'hong' })
    expect(hoa[0].vung).toHaveLength(5)
    expect(cacBuoc(TRANH_TO.find((t) => t.id === 'con-ca')!)[0].nhom).toBe('thân cá')
  })

  it('bước đang làm là bước đầu còn vùng chưa tô đúng màu', () => {
    const tao = cacBuoc(TRANH_TO.find((t) => t.id === 'qua-tao')!)
    expect(buocDangLam(tao, {})).toBe(0)
    expect(buocDangLam(tao, { qua: 'do' })).toBe(1)
    expect(buocDangLam(tao, { qua: 'tim' })).toBe(0)
    expect(buocDangLam(tao, { qua: 'do', la: 'xanh-la', cuong: 'nau' })).toBe(-1)
  })

  it('đọc tên màu tiếng Việt', () => {
    expect(tenMau('xanh-la')).toBe('màu xanh lá cây')
    expect(loiBuoc({ nhom: 'quả táo', mau: 'do', vung: [] })).toEqual(['Con tô quả táo', 'màu đỏ'])
  })
})
