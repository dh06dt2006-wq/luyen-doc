import { describe, expect, it } from 'vitest'
import { khungBao, pathThanhDiem } from '../engine/net-viet.ts'
import { themTrang, moNet, nenNet, type TrangVo } from '../logic/vo-cua-be.ts'
import { doiPath, ghepChu, tachThanh, vietDuoc } from './ghep-net.ts'
import { baiVan, baiVietCuaBai, tiengTheoBai, vanTheoBai } from './mau.ts'

describe('ghép chữ thành vần/tiếng', () => {
  it('tách thanh giữ mũ, râu', () => {
    expect(tachThanh('ồ')).toEqual({ goc: 'ô', thanh: 'huyen' })
    expect(tachThanh('ự')).toEqual({ goc: 'ư', thanh: 'nang' })
    expect(tachThanh('a')).toEqual({ goc: 'a', thanh: undefined })
  })

  it('dời path', () => {
    expect(doiPath('M1 2 L1 0 C0 0 0 1 0.5 1', 2, 1)).toBe('M3 3 L3 1 C2 1 2 2 2.5 2')
  })

  it('chỉ viết được chữ có dữ liệu, không dấu cách', () => {
    expect(vietDuoc('nghiêng')).toBe(true)
    expect(vietDuoc('bà ba')).toBe(false)
    expect(ghepChu('w')).toBeUndefined()
  })

  it('thứ tự: thân chữ trái → phải, rồi dấu phụ, rồi dấu thanh', () => {
    const b = ghepChu('bố')!
    // b: 1 nét, o: 1 nét, mũ ô: 1, dấu sắc: 1
    expect(b.net).toHaveLength(4)
    expect(b.net[3].ten).toBe('Dấu sắc')
    const x0 = (i: number) => khungBao(b.net[i].diem).x0
    expect(x0(1)).toBeGreaterThan(x0(0))
    // dấu sắc nằm trên mũ ô
    expect(khungBao(b.net[3].diem).y0).toBeGreaterThan(khungBao(b.net[2].diem).y1 - 0.4)
  })

  it('chữ sau đặt sát chữ trước, không chồng thân lên nhau', () => {
    const an = ghepChu('an')!
    const a = khungBao(an.net[0].diem)
    const n = khungBao(an.net[2].diem)
    expect(n.x0).toBeGreaterThan(a.x0 + 1.5)
    expect(n.x0 - a.x1).toBeLessThan(1.4)
  })

  it('dấu nặng nằm dưới dòng kẻ', () => {
    const b = ghepChu('mẹ')!
    expect(khungBao(b.net[b.net.length - 1].diem).y1).toBeLessThan(0)
  })

  it('mép trái về gần 0', () => {
    expect(khungBao(ghepChu('oanh')!.net.flatMap((n) => n.diem)).x0).toBeCloseTo(0.1, 1)
  })

  it('vần, tiếng theo lộ trình', () => {
    const lt = [
      { bai: 30, ten: '', chuMoi: [], amDauMoi: [], vanMoi: ['an', 'ăn'], thanhMoi: [], tuKhoa: ['bàn', 'bé ăn'], cauDoc: [] },
      { bai: 31, ten: '', chuMoi: [], amDauMoi: [], vanMoi: ['an'], thanhMoi: [], tuKhoa: ['bàn', 'cá', 'lá', 'mẹ'], cauDoc: [] },
    ]
    expect(vanTheoBai(lt).map((x) => x.viet.id)).toEqual(['van:an', 'van:ăn'])
    expect(tiengTheoBai(lt).map((x) => x.viet.id)).toEqual(['tieng:bàn', 'tieng:cá', 'tieng:lá'])
    expect(baiVietCuaBai(lt[0]).map((b) => b.id)).toEqual(['van:an', 'van:ăn'])
    expect(baiVan('an')!.ten).toBe('Vần an')
  })

  it('mọi nét của tiếng ghép đọc lại được', () => {
    for (const t of ['nghiêng', 'khuya', 'quả', 'giữ', 'thưởng']) {
      const b = ghepChu(t)!
      for (const n of b.net) expect(() => pathThanhDiem(n.d)).not.toThrow()
    }
  })
})

describe('vở của bé', () => {
  it('nén rồi mở lại nét', () => {
    const net = [[{ x: 1.234, y: -0.5 }, { x: 2, y: 3.456 }]]
    expect(moNet(nenNet(net))).toEqual([[{ x: 1.23, y: -0.5 }, { x: 2, y: 3.46 }]])
  })

  it('giữ 5 lần gần nhất mỗi chữ', () => {
    let vo: TrangVo[] = []
    for (let i = 0; i < 8; i++) vo = themTrang(vo, { id: 'chu:a', ten: 'a', luc: i, sao: 3, net: [] })
    vo = themTrang(vo, { id: 'chu:b', ten: 'b', luc: 9, sao: 2, net: [] })
    expect(vo.filter((t) => t.id === 'chu:a').map((t) => t.luc)).toEqual([7, 6, 5, 4, 3])
    expect(vo[0].id).toBe('chu:b')
  })
})
