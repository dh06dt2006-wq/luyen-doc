import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { docKhoHinh, giayPhepDuoc, kiemTraKhoHinh, tenKhongDau } from '../engine/nhin-hinh.ts'
import { deNhamNhau, soDaBiet, taoCauHinh, taoLuotHinh } from './nhin-hinh.ts'

const doc = (f: string) => readFileSync(new URL(`../../content/${f}`, import.meta.url), 'utf8')
const kho = docKhoHinh(doc('hinh-chu-de.csv'), doc('hinh-tu.csv'))

describe('kho hình', () => {
  it('chủ đề nào cũng đủ từ cho một lượt và một câu hỏi', () => {
    for (const c of kho.chuDe) expect(kho.tu.filter((t) => t.chuDe === c.id).length, c.ten).toBeGreaterThanOrEqual(8)
  })
  it('báo lỗi khi trùng tên ảnh, chủ đề lạ, từ dễ nhầm không có', () => {
    const hong = docKhoHinh('id,ten,bieu_tuong\na,A,x', 'chu_de,tu,tim,de_nham,kien_thuc\na,cá,x,cua,Cá bơi.\nb,cá,x,,Cá lặn.')
    expect(kiemTraKhoHinh(hong, new Set(['cá']))).toHaveLength(3)
  })
  it('tên file không dấu', () => {
    expect(tenKhongDau('con hươu cao cổ')).toBe('con-hu7o7u-cao-co63')
    expect(tenKhongDau('con dê')).not.toBe(tenKhongDau('con dế'))
    expect(tenKhongDau('Trái Đất')).toBe('tra1i-d9a61t')
  })
  it('chỉ nhận giấy phép cho phát hành lại', () => {
    for (const g of ['CC BY-SA 4.0', 'CC BY 2.0', 'CC0', 'Public domain', 'CC BY-SA 3.0 de']) expect(giayPhepDuoc(g), g).toBe(true)
    for (const g of ['CC BY-NC 2.0', 'CC BY-NC-SA 4.0', 'CC BY-ND 3.0', 'GFDL', 'Fair use', '']) expect(giayPhepDuoc(g), g).toBe(false)
  })
})

describe('câu hỏi', () => {
  it('có 3 đáp án khác nhau, có đáp án đúng, không có từ dễ nhầm', () => {
    for (const t of kho.tu) {
      const c = taoCauHinh(t, kho.tu)
      expect(new Set(c.luaChon.map((x) => x.id)).size).toBe(3)
      expect(c.luaChon).toContain(t)
      for (const x of c.luaChon) if (x !== t) { expect(deNhamNhau(x, t)).toBe(false); expect(x.chuDe).toBe(t.chuDe) }
    }
  })
  it('từ dễ nhầm có hiệu lực hai chiều', () => {
    const tim = (tu: string) => kho.tu.find((t) => t.tu === tu)!
    expect(deNhamNhau(tim('quả cam'), tim('quả bưởi'))).toBe(true)
    expect(deNhamNhau(tim('quả bưởi'), tim('quả cam'))).toBe(true)
  })
  it('hình chưa đoán đúng được hỏi trước', () => {
    const ds = kho.tu.filter((t) => t.chuDe === 'hoa')
    const daBiet = Object.fromEntries(ds.slice(8).map((t) => [t.id, 1]))
    const luot = taoLuotHinh(ds, kho.tu, daBiet)
    expect(new Set(luot.map((c) => c.dich.id))).toEqual(new Set(ds.slice(0, 8).map((t) => t.id)))
    expect(soDaBiet(ds, daBiet)).toBe(ds.length - 8)
  })
})
