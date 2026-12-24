import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import type { DuLieuApp } from '../du-lieu.ts'
import type { KhoHinh } from '../engine/nhin-hinh.ts'
import { chayMayGhep } from './may-ghep.ts'
import { lapDanhSachThu } from './danh-sach-thu.ts'

const dl = JSON.parse(readFileSync(new URL('../../public/data/noi-dung.json', import.meta.url), 'utf8')) as DuLieuApp
const khoHinh = JSON.parse(readFileSync(new URL('../../public/data/nhin-hinh.json', import.meta.url), 'utf8')) as KhoHinh

describe('danh sách cần thu', () => {
  const nhom = lapDanhSachThu(dl, 'chan-troi-sang-tao', khoHinh)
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
  it('đủ câu của các trò: phép tính tới 10, Nhìn hình, bài chưa mở', () => {
    const co = new Set(nhom.flatMap((n) => n.muc.map((m) => m.chu.toLowerCase())))
    for (const c of ['Bảy cộng ba bằng mười', 'bảy cộng ba bằng mấy?', 'Bớt đi chín con mèo', 'Con học tới bài 12 nhé', 'đổi thành', 'Màn năm']) {
      expect(co.has(c.toLowerCase()), c).toBe(true)
    }
    for (const t of khoHinh.tu) expect(co.has(t.tu.toLowerCase()) && co.has(t.kienThuc.toLowerCase()), t.tu).toBe(true)
  })
  it('mọi tiếng app ghép ra được đều có cả nhịp đánh vần', () => {
    const co = new Set(nhom.flatMap((n) => n.muc.map((m) => m.chu.toLowerCase())))
    const thieu = dl.tieng.filter((t) => t.muc !== 'khong').flatMap((t) => {
      const kq = chayMayGhep(dl, t.amDau, t.van, t.thanh)
      return kq?.hopLe ? [...kq.nhipVan, ...kq.nhip, t.tieng].filter((x) => !co.has(x)) : [t.tieng]
    })
    expect(thieu).toEqual([])
  })
})
