import { describe, expect, it } from 'vitest'
import { taoCauHoi, type MucChu } from './nghe-tim.ts'

const kho: MucChu[] = [
  ['a', 'a'], ['b', 'bờ'], ['c', 'cờ'], ['k', 'cờ'], ['d', 'dờ'], ['đ', 'đờ'], ['p', 'pờ'], ['m', 'mờ'], ['n', 'nờ'], ['s', 'sờ'], ['x', 'xờ'],
].map(([chu, tenAm]) => ({ chu, tenAm }))

function rngCoDinh(seed: number) {
  let s = seed
  return () => ((s = (s * 16807) % 2147483647) - 1) / 2147483646
}

describe('Nghe và tìm', () => {
  it('đủ số lựa chọn, có đáp án, không trùng tên âm', () => {
    for (let seed = 1; seed < 200; seed++) {
      const q = taoCauHoi(kho, 4, false, rngCoDinh(seed))
      expect(q.luaChon).toHaveLength(4)
      expect(q.luaChon).toContainEqual(q.dich)
      expect(new Set(q.luaChon.map((m) => m.tenAm)).size).toBe(4)
    }
  })

  it('chế độ phân biệt ưu tiên chữ dễ lẫn', () => {
    let coChuGan = 0
    for (let seed = 1; seed < 100; seed++) {
      const q = taoCauHoi(kho.filter((m) => m.chu !== 'a'), 3, true, rngCoDinh(seed))
      if (q.dich.chu === 'b' && q.luaChon.some((m) => ['d', 'đ', 'p'].includes(m.chu))) coChuGan++
      if (q.dich.chu === 'b') expect(q.luaChon.filter((m) => ['d', 'đ', 'p'].includes(m.chu)).length).toBe(2)
    }
    expect(coChuGan).toBeGreaterThan(0)
  })

  it('không lặp chữ vừa hỏi', () => {
    for (let seed = 1; seed < 50; seed++) expect(taoCauHoi(kho, 3, false, rngCoDinh(seed), 'b').dich.chu).not.toBe('b')
  })
})
