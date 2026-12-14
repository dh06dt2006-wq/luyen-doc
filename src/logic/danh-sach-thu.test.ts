import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import type { DuLieuApp } from '../du-lieu.ts'
import { lapDanhSachThu } from './danh-sach-thu.ts'

const dl = JSON.parse(readFileSync(new URL('../../public/data/noi-dung.json', import.meta.url), 'utf8')) as DuLieuApp

describe('danh sách cần thu', () => {
  const nhom = lapDanhSachThu(dl, 'chan-troi-sang-tao')
  const tim = (id: string) => nhom.find((n) => n.id === id)!
  const chu = (id: string) => tim(id).muc.map((m) => m.chu)

  it('có đủ nhóm cốt lõi, đợt 1 trước', () => {
    expect(nhom.slice(0, 4).map((n) => n.id)).toEqual(['thanh', 'am', 'van', 'chu-cai'])
    expect(chu('thanh')).toEqual(['huyền', 'sắc', 'hỏi', 'ngã', 'nặng'])
    expect(chu('am')).toContain('bờ')
    expect(chu('am')).toContain('nờ')
    expect(chu('van')).toContain('an')
  })
  it('không chữ nào phải thu hai lần', () => {
    const tat = nhom.flatMap((n) => n.muc.map((m) => m.chu.toLowerCase()))
    expect(new Set(tat).size).toBe(tat.length)
  })
  it('bài có tiếng và nhịp đánh vần mà nhóm cốt lõi chưa có', () => {
    expect(chu('bai-2')).toContain('ba')
    const b3 = chu('bai-3')
    expect(b3).toContain('bà')
    expect(b3).not.toContain('ba')
    expect(b3).not.toContain('bờ')
  })
  it('đợt 1 khoảng 200 bản thu', () => {
    const n = nhom.filter((x) => x.dot === 1).reduce((s, x) => s + x.muc.length, 0)
    expect(n).toBeGreaterThan(150)
    expect(n).toBeLessThan(260)
  })
})
