import { describe, expect, it } from 'vitest'
import type { BaiHoc } from '../engine/noi-dung.ts'
import { luaChonGiaiDoan2, luotHoi, mucDaHoc, mucMoiCuaBai, SO_LAN_HOI } from './ba-giai-doan.ts'

const bai = (n: number, chuMoi: string[], amDauMoi: string[] = [], vanMoi: string[] = []): BaiHoc =>
  ({ bai: n, ten: '', chuMoi, amDauMoi, vanMoi, thanhMoi: [], tuKhoa: [], cauDoc: [] })
const ds = [bai(1, ['a'], [], ['a']), bai(2, ['b'], ['b']), bai(3, ['c'], ['c']), bai(4, ['o'], [], ['o']), bai(5, [], ['ch', 'kh']), bai(6, [], [], ['an', 'at', 'am', 'ap'])]
let hat = 7
const rng = () => { hat = (hat * 16807) % 2147483647; return (hat - 1) / 2147483646 }

describe('Bài học 3 giai đoạn', () => {
  it('âm/vần mới: không trùng, tối đa 3, khoá thẻ đúng loại', () => {
    expect(mucMoiCuaBai(ds[0])).toEqual([{ chu: 'a', khoa: 'van:a' }])
    expect(mucMoiCuaBai(ds[1])).toEqual([{ chu: 'b', khoa: 'chu:b' }])
    expect(mucMoiCuaBai(ds[4]).map((m) => m.chu)).toEqual(['ch', 'kh'])
    expect(mucMoiCuaBai(ds[5]).map((m) => m.chu)).toEqual(['an', 'at', 'am'])
  })

  it('đã học: các bài trước, gần nhất trước', () => {
    expect(mucDaHoc(ds, 4).map((m) => m.chu)).toEqual(['c', 'b', 'a'])
    expect(mucDaHoc(ds, 1)).toEqual([])
  })

  it('lượt hỏi: mỗi âm hỏi đủ số lần, không hai lần liền', () => {
    for (let k = 0; k < 30; k++) {
      const moi = mucMoiCuaBai(ds[5])
      const l = luotHoi(moi, rng)
      expect(l).toHaveLength(moi.length * SO_LAN_HOI)
      for (const m of moi) expect(l.filter((x) => x.chu === m.chu)).toHaveLength(SO_LAN_HOI)
      for (let i = 1; i < l.length; i++) expect(l[i].chu).not.toBe(l[i - 1].chu)
    }
    expect(luotHoi(mucMoiCuaBai(ds[1]), rng)).toHaveLength(SO_LAN_HOI)
  })

  it('lựa chọn: có đủ âm mới, thêm âm đã học cho đủ 2–3 ô', () => {
    const lc = luaChonGiaiDoan2(mucMoiCuaBai(ds[1]), mucDaHoc(ds, 2), rng)
    expect(lc.map((m) => m.chu).sort()).toEqual(['a', 'b'])
    const lc2 = luaChonGiaiDoan2(mucMoiCuaBai(ds[4]), mucDaHoc(ds, 5), rng)
    expect(lc2).toHaveLength(3)
    expect(lc2.map((m) => m.chu)).toEqual(expect.arrayContaining(['ch', 'kh']))
    expect(luaChonGiaiDoan2(mucMoiCuaBai(ds[5]), mucDaHoc(ds, 6), rng)).toHaveLength(3)
    expect(luaChonGiaiDoan2(mucMoiCuaBai(ds[5]), mucDaHoc(ds, 6), rng, 4)).toHaveLength(4)
  })

  it('bài 1 chưa có gì để so sánh thì không có giai đoạn 2', () => {
    expect(luaChonGiaiDoan2(mucMoiCuaBai(ds[0]), [], rng)).toEqual([])
  })
})
