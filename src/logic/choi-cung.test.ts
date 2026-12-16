import { describe, expect, it } from 'vitest'
import type { BaiHoc } from '../engine/noi-dung.ts'
import { theChoiCung, TRO_TU_CHU } from './choi-cung.ts'

const bai = (n: number, chuMoi: string[], amDauMoi: string[], tuKhoa: string[]): BaiHoc =>
  ({ bai: n, ten: '', chuMoi, amDauMoi, vanMoi: [], thanhMoi: [], tuKhoa, cauDoc: [] })
const ten = (x: string) => ({ m: 'mờ', ch: 'chờ' } as Record<string, string>)[x] ?? x

describe('Chơi cùng ba mẹ', () => {
  it('ba thẻ: hộp đồ vật theo âm mới, đọc sách, trò tự chủ', () => {
    const t = theChoiCung(bai(12, ['m'], ['m'], ['mẹ', 'mũ']), ten)
    expect(t.map((x) => x.id)).toEqual(['hop-do-vat', 'doc-sach', 'tu-chu'])
    expect(t[0].ten).toBe('Hộp đồ vật âm "mờ"')
    expect(t[0].cach[0]).toContain('(như mẹ, mũ)')
    expect(t[1].cach[t[1].cach.length - 1]).toContain('"m"')
  })

  it('trò tự chủ đổi theo bài', () => {
    const a = theChoiCung(bai(1, [], ['ch'], []), ten)[2]
    const b = theChoiCung(bai(2, [], ['ch'], []), ten)[2]
    expect(a.ten).toBe(TRO_TU_CHU[0].ten)
    expect(b.ten).toBe(TRO_TU_CHU[1].ten)
  })

  it('bài không có âm mới thì bỏ hộp đồ vật', () => {
    expect(theChoiCung(bai(5, [], [], ['bà']), ten).map((x) => x.id)).toEqual(['doc-sach', 'tu-chu'])
  })
})

describe('Ví dụ trong hộp đồ vật', () => {
  it('chỉ lấy từ bắt đầu đúng âm', () => {
    expect(theChoiCung(bai(12, [], ['ch', 'kh'], ['chó', 'chè', 'khế']), ten)[0].cach[0]).toContain('(như chó, chè)')
    expect(theChoiCung(bai(3, ['c'], ['c'], ['cá', 'chó', 'cò']), ten)[0].cach[0]).toContain('(như cá, cò)')
  })
})
