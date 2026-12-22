import { describe, expect, it } from 'vitest'
import type { BaiHoc } from '../engine/noi-dung.ts'
import { CAO_DICH, duongCong, RONG, veBanDo } from './ban-do.ts'
import { chiaChang } from './hanh-trinh.ts'

const bai = (so: number, cd: number): BaiHoc => ({ bai: so, ten: `Chủ đề ${cd}: x`, chuMoi: [], amDauMoi: [], vanMoi: [], thanhMoi: [], tuKhoa: [], cauDoc: [] })
const LO_TRINH = Array.from({ length: 76 }, (_, i) => bai(i + 1, Math.floor(i / 4) + 1))
const bd = veBanDo(chiaChang(LO_TRINH, 0))

describe('Bản đồ level', () => {
  it('đủ mọi bài, bài sau luôn cao hơn bài trước', () => {
    const d = bd.vung.flatMap((v) => v.cacBai)
    expect(d.map((x) => x.bai.bai)).toEqual(LO_TRINH.map((b) => b.bai))
    for (let i = 1; i < bd.duong.length; i++) expect(bd.duong[i].y).toBeLessThan(bd.duong[i - 1].y)
  })

  it('các vùng xếp kín bản đồ, mọi điểm nằm trong vùng của nó và không sát mép', () => {
    let day = bd.vung[0].tren + bd.vung[0].cao
    expect(day).toBeLessThan(bd.cao)
    for (const v of bd.vung) {
      expect(v.tren + v.cao).toBe(day)
      day = v.tren
      for (const p of [...v.cacBai, v.nhan]) {
        expect(p.y).toBeGreaterThan(v.tren)
        expect(p.y).toBeLessThan(v.tren + v.cao)
        expect(p.x).toBeGreaterThan(60)
        expect(p.x).toBeLessThan(RONG - 60)
      }
    }
    expect(day).toBe(CAO_DICH)
  })

  it('hai vùng liền nhau khác cảnh', () => {
    for (let i = 1; i < bd.vung.length; i++) expect(bd.vung[i].canh).not.toBe(bd.vung[i - 1].canh)
  })

  it('đường cong bắt đầu và kết thúc đúng điểm; không có điểm nào thì rỗng', () => {
    const s = duongCong(bd.duong)
    expect(s.startsWith(`M${bd.duong[0].x} ${bd.duong[0].y}C`)).toBe(true)
    expect(s.endsWith(` ${bd.dich.x} ${bd.dich.y}`)).toBe(true)
    expect(duongCong([])).toBe('')
  })
})
