import { describe, expect, it } from 'vitest'
import { chuaDonVi, daMoToiBai } from './mo-khoa.ts'
import type { BaiHoc } from '../engine/noi-dung.ts'

const bai = (chu: string[], amDau: string[], van: string[], thanh: string[]): BaiHoc =>
  ({ bai: 1, ten: '', chuMoi: chu, amDauMoi: amDau, vanMoi: van, thanhMoi: thanh as never, tuKhoa: [], cauDoc: [] })

describe('mở khoá theo bài', () => {
  it('cộng dồn tới bài đang xét', () => {
    const ds = [bai(['a'], [], ['a'], []), bai(['b'], ['b'], [], ['huyen']), bai(['c'], ['c'], [], ['sac'])]
    const mo = daMoToiBai(ds, 2)
    expect([...mo.amDau].sort()).toEqual(['', 'b'])
    expect(mo.thanh.has('huyen')).toBe(true)
    expect(mo.thanh.has('sac')).toBe(false)
  })

  it('chữ nguyên âm chỉ tính khi là đầu vần, chữ phụ âm chỉ tính khi là âm đầu', () => {
    const keo = { tieng: 'kéo', amDau: 'k', van: 'eo', thanh: 'sac' as const, coTrongNoiDung: true }
    expect(chuaDonVi(keo, 'kéo', { amDau: [], van: [], chu: ['o'] })).toBe(false)
    expect(chuaDonVi(keo, 'kéo', { amDau: [], van: [], chu: ['e'] })).toBe(true)
    const nha = { tieng: 'nhà', amDau: 'nh', van: 'a', thanh: 'huyen' as const, coTrongNoiDung: true }
    expect(chuaDonVi(nha, 'nhà', { amDau: [], van: [], chu: ['h'] })).toBe(false)
  })

  it('nhận ra tiếng chứa chữ mới, bỏ qua dấu thanh nhưng giữ mũ, móc', () => {
    const t = { tieng: 'bộ', amDau: 'b', van: 'ô', thanh: 'nang' as const, coTrongNoiDung: true }
    expect(chuaDonVi(t, 'bộ', { amDau: [], van: [], chu: ['ô'] })).toBe(true)
    expect(chuaDonVi(t, 'bộ', { amDau: [], van: [], chu: ['o'] })).toBe(false)
    expect(chuaDonVi({ ...t, tieng: 'cờ', amDau: 'c', van: 'ơ', thanh: 'huyen' }, 'cờ', { amDau: [], van: [], chu: ['ơ'] })).toBe(true)
  })
})
