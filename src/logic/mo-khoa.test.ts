import { describe, expect, it } from 'vitest'
import { chuaDonVi, daMoToiBai, phamViGhep } from './mo-khoa.ts'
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
    const keo = { tieng: 'kéo', amDau: 'k', van: 'eo', thanh: 'sac' as const, muc: 'thong_dung' as const }
    expect(chuaDonVi(keo, 'kéo', { amDau: [], van: [], chu: ['o'] })).toBe(false)
    expect(chuaDonVi(keo, 'kéo', { amDau: [], van: [], chu: ['e'] })).toBe(true)
    const nha = { tieng: 'nhà', amDau: 'nh', van: 'a', thanh: 'huyen' as const, muc: 'thong_dung' as const }
    expect(chuaDonVi(nha, 'nhà', { amDau: [], van: [], chu: ['h'] })).toBe(false)
  })

  it('nhận ra tiếng chứa chữ mới, bỏ qua dấu thanh nhưng giữ mũ, móc', () => {
    const t = { tieng: 'bộ', amDau: 'b', van: 'ô', thanh: 'nang' as const, muc: 'thong_dung' as const }
    expect(chuaDonVi(t, 'bộ', { amDau: [], van: [], chu: ['ô'] })).toBe(true)
    expect(chuaDonVi(t, 'bộ', { amDau: [], van: [], chu: ['o'] })).toBe(false)
    expect(chuaDonVi({ ...t, tieng: 'cờ', amDau: 'c', van: 'ơ', thanh: 'huyen' }, 'cờ', { amDau: [], van: [], chu: ['ơ'] })).toBe(true)
  })
})

describe('phạm vi máy ghép vần', () => {
  const ds = [
    bai(['a'], [], ['a'], []), bai(['b'], ['b'], [], ['huyen']), bai(['c'], ['c'], [], ['sac']),
    bai(['o'], [], ['o'], ['hoi']), bai(['ơ'], [], ['ơ'], ['nang']), bai(['ô'], [], ['ô'], ['nga']),
    bai(['v'], ['v'], [], []), bai(['e', 'ê'], [], ['e', 'ê'], []), bai(['d', 'đ'], ['d', 'đ'], [], []),
  ]
  it('chưa học bài nào vẫn mở sẵn vài bài đầu', () => {
    const pv = phamViGhep(ds, 0)
    expect(pv.denBai).toBe(6)
    expect([...pv.mo.van].sort()).toEqual(['a', 'o', 'ô', 'ơ'].sort())
    expect(pv.mo.amDau.has('v')).toBe(false)
  })
  it('mở thêm bài đang học và chỉ hiện sẵn tối đa 6 nút mới nhất mỗi làn', () => {
    const pv = phamViGhep(ds, 8)
    expect(pv.denBai).toBe(9)
    expect(pv.mo.amDau.has('đ')).toBe(true)
    expect(pv.ganDay.amDau).toEqual(['', 'b', 'c', 'v', 'd', 'đ'])
    expect(pv.ganDay.van).toEqual(['a', 'o', 'ơ', 'ô', 'e', 'ê'])
  })
})
