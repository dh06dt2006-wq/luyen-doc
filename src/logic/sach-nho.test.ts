import { describe, expect, it } from 'vitest'
import d from '../../public/data/noi-dung.json'
import type { DuLieuApp } from '../du-lieu.ts'
import { TIENG_CAM, taoTraCuu } from '../engine/noi-dung.ts'
import { gopTienDo } from './gop-tien-do.ts'
import { keViec } from './ke-viec.ts'
import { baiCuaSach, keSach, SACH_NHO, sachMoi } from './sach-nho.ts'
import { cauDeDoc, hinhTrongCanh, tiengCuaTruyen } from './truyen.ts'

const dl = d as unknown as DuLieuApp
const loTrinh = Object.values(dl.loTrinh)[0]
const traCuu = taoTraCuu(dl.tieng)
const bai = SACH_NHO.map((s) => baiCuaSach(s, loTrinh, traCuu)!)

describe('Sách nhỏ bé tự đọc', () => {
  it('có ít nhất 20 cuốn, đọc được từ những bài đầu tới bài 45, không cuốn nào dùng chữ chưa học', () => {
    expect(SACH_NHO.length).toBeGreaterThanOrEqual(20)
    expect(new Set(SACH_NHO.map((s) => s.id)).size).toBe(SACH_NHO.length)
    SACH_NHO.forEach((s, i) => expect(bai[i], s.ten).toBeLessThanOrEqual(45))
    expect(Math.min(...bai)).toBeLessThanOrEqual(5)
  })

  it('không để bé chờ quá 6 bài mới có sách mới', () => {
    const xep = [...new Set(bai)].sort((a, b) => a - b)
    for (let i = 1; i < xep.length; i++) expect(xep[i] - xep[i - 1], `sau bài ${xep[i - 1]}`).toBeLessThanOrEqual(6)
  })

  it('mỗi trang một câu ngắn, viết hoa đầu câu, tranh nào cũng có tên', () => {
    for (const s of SACH_NHO) {
      expect(s.trang.length, s.ten).toBeGreaterThanOrEqual(4)
      expect(s.trang.length, s.ten).toBeLessThanOrEqual(6)
      for (const t of s.trang) {
        expect(t.cau).toHaveLength(1)
        expect(t.cau[0].split(' ').length, t.cau[0]).toBeLessThanOrEqual(6)
        expect(cauDeDoc(t.cau[0])).toBe(t.cau[0])
        const h = hinhTrongCanh(s, t)
        expect(h.map((x) => x.hinh).join(''), s.ten).toBe(t.canh)
        for (const x of h) expect(x.ten, `${s.ten}: ${x.hinh}`).toBeTruthy()
      }
      for (const x of tiengCuaTruyen(s)) expect(TIENG_CAM.has(x), x).toBe(false)
    }
  })

  it('kệ xếp dễ tới khó, sách mở theo bài đã học', () => {
    expect(keSach(loTrinh, traCuu, 0, true).some((x) => x.mo)).toBe(false)
    const ke = keSach(loTrinh, traCuu, 12, true)
    expect(ke.map((x) => x.bai)).toEqual([...bai].sort((a, b) => a - b))
    expect(ke.every((x) => x.mo === x.bai <= 12)).toBe(true)
    expect(keSach(loTrinh, traCuu, 0, false).every((x) => x.mo)).toBe(true)
  })

  it('mời cuốn vừa sức nhất chưa đọc', () => {
    const ke = keSach(loTrinh, traCuu, 6, true)
    expect(sachMoi(ke, {})?.id).toBe('ba-co-o')
    expect(sachMoi(ke, { 'ba-co-o': 1 })?.id).toBe('bo-co-co')
    expect(sachMoi(ke, { 'ba-co-o': 1, 'bo-co-co': 2 })).toBeUndefined()
    const k = keViec({ dsBai: loTrinh, baiDaXong: 6, soCanOn: 3, ngay: new Date(2026, 11, 16), sachMoi: 'Ba có ô' })
    expect(k.map((v) => v.man)).toEqual(['hanh-trinh', 'on-tap', 'tap-viet', 'sach-nho'])
  })

  it('gộp tiến độ hai máy giữ sách đã đọc', () => {
    expect(gopTienDo({ sachDaDoc: { a: 1 } }, { sachDaDoc: { a: 3, b: 1 } }).tienDo.sachDaDoc).toEqual({ a: 3, b: 1 })
  })
})
