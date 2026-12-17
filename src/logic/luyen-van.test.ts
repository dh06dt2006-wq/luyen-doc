import { describe, expect, it } from 'vitest'
import type { Tieng } from '../engine/noi-dung.ts'
import {
  cauDocDuoc, coVan, hangXom, luaChonBac, phanKhac, taoCauDocTu, taoCauTach, taoCauTimVan, taoThang, tiengLuyen, toVanTrongTu, vanTimDuoc,
} from './luyen-van.ts'
import type { DaMo } from './mo-khoa.ts'

const T = (tieng: string, amDau: string, van: string, thanh: Tieng['thanh'], muc: Tieng['muc'] = 'thong_dung'): Tieng =>
  ({ tieng, amDau, van, thanh, muc })
const ds = [
  T('ba', 'b', 'a', 'ngang'), T('bà', 'b', 'a', 'huyen'), T('bé', 'b', 'e', 'sac'), T('cà', 'c', 'a', 'huyen'),
  T('cá', 'c', 'a', 'sac'), T('cỏ', 'c', 'o', 'hoi'), T('bò', 'b', 'o', 'huyen'), T('bỏ', 'b', 'o', 'hoi'),
  T('ca', 'c', 'a', 'ngang'), T('có', 'c', 'o', 'sac'), T('cò', 'c', 'o', 'huyen'), T('o', '', 'o', 'ngang'),
  T('cã', 'c', 'a', 'nga', 'khong'),
]
const traCuu = new Map(ds.map((t) => [t.tieng, t]))
const mo: DaMo = { chu: new Set(), amDau: new Set(['', 'b', 'c']), van: new Set(['a', 'o', 'e']), thanh: new Set(['ngang', 'huyen', 'sac', 'hoi']) }
let hat = 1
const rng = () => { hat = (hat * 16807) % 2147483647; return (hat - 1) / 2147483646 }

describe('luyện ghép vần', () => {
  it('chỉ luyện tiếng thông dụng bé đọc được', () => {
    const l = tiengLuyen(ds, mo, 3)
    expect(l.map((t) => t.tieng)).not.toContain('cã')
    expect(l).toHaveLength(12)
  })

  it('phân biệt phần khác nhau của hai tiếng', () => {
    expect(phanKhac(ds[0], ds[1])).toBe('thanh')
    expect(phanKhac(ds[1], ds[3])).toBe('amDau')
    expect(phanKhac(ds[0], ds[2])).toBeUndefined()
  })

  it('tách tiếng: có đáp án đúng trong lựa chọn, không chọn tiếng không có âm đầu', () => {
    for (let i = 0; i < 20; i++) {
      const c = taoCauTach(ds.slice(0, 12), rng)!
      expect(c.dich.amDau).not.toBe('')
      expect(c.amDau).toContain(c.dich.amDau)
      expect(c.van).toContain(c.dich.van)
      expect(new Set(c.van).size).toBe(c.van.length)
    }
  })

  it('thang chữ: mỗi bậc khác bậc trước đúng một phần, không lặp', () => {
    const l = ds.slice(0, 12)
    const thang = taoThang(l, 5, rng)
    expect(thang).toHaveLength(5)
    expect(new Set(thang.map((t) => t.tieng)).size).toBe(5)
    for (let i = 1; i < thang.length; i++) expect(phanKhac(thang[i - 1], thang[i])).toBeDefined()
    const lc = luaChonBac(thang[0], thang[1], l, rng)
    expect(lc).toContain(thang[1])
    expect(lc).toHaveLength(3)
    expect(hangXom(ds[0], l).map((t) => t.tieng).sort()).toEqual(['bà', 'ca'].sort())
  })

  it('tìm vần: có ít nhất 2 tranh đúng, tranh sai không chứa vần', () => {
    const tu = [
      { tu: 'bà', hinh: '👵' }, { tu: 'cá', hinh: '🐟' }, { tu: 'cà', hinh: '🍆' }, { tu: 'cỏ', hinh: '🌿' },
      { tu: 'bò', hinh: '🐄' }, { tu: 'bé', hinh: '👶' }, { tu: 'có', hinh: '✅' },
    ]
    expect(vanTimDuoc(['a', 'e', 'o'], tu, traCuu)).toEqual(['a', 'o'])
    const c = taoCauTimVan('o', tu, traCuu, rng)!
    expect(c.o.filter((o) => o.dung).length).toBeGreaterThanOrEqual(2)
    for (const o of c.o) expect(coVan(o.tu, 'o', traCuu)).toBe(o.dung)
    expect(taoCauTimVan('e', tu, traCuu, rng)).toBeUndefined()
    // "a" trong "cá cờ"... chỉ ở từ chỉ loại thì mơ hồ, không dùng.
    const tra2 = new Map([...traCuu, ['quả', T('quả', 'qu', 'a', 'hoi')], ['con', T('con', 'c', 'on', 'ngang')]])
    expect(coVan('quả cỏ', 'a', tra2)).toBeUndefined()
    expect(coVan('quả cỏ', 'o', tra2)).toBe(true)
  })

  it('tìm vần: tô đúng phần vần trong chữ dưới tranh', () => {
    const tra2 = new Map([...traCuu, ['quả', T('quả', 'qu', 'a', 'hoi')], ['gì', T('gì', 'gi', 'i', 'huyen')]])
    expect(toVanTrongTu('cá', 'a', tra2)).toEqual([{ chu: 'c', dam: false }, { chu: 'á', dam: true }])
    expect(toVanTrongTu('bò cỏ', 'o', tra2)).toEqual([
      { chu: 'b', dam: false }, { chu: 'ò', dam: true }, { chu: ' c', dam: false }, { chu: 'ỏ', dam: true },
    ])
    // Từ chỉ loại đứng đầu không tô.
    expect(toVanTrongTu('quả cà', 'a', tra2)).toEqual([{ chu: 'quả c', dam: false }, { chu: 'à', dam: true }])
    expect(toVanTrongTu('o', 'o', tra2)).toEqual([{ chu: 'o', dam: true }])
    expect(toVanTrongTu('gì', 'i', tra2)).toEqual([{ chu: 'gì', dam: true }])
    expect(toVanTrongTu('bé', 'a', tra2)).toEqual([{ chu: 'bé', dam: false }])
  })

  it('đọc từ: tranh đúng có trong lựa chọn, các tranh khác nhau', () => {
    const tu = [{ tu: 'bà', hinh: '👵' }, { tu: 'cá', hinh: '🐟' }, { tu: 'cà', hinh: '🍆' }, { tu: 'cỏ', hinh: '🌿' }]
    const c = taoCauDocTu(tu, tu, rng)!
    expect(c.luaChon).toContainEqual(c.dich)
    expect(new Set(c.luaChon.map((t) => t.hinh)).size).toBe(3)
  })

  it('câu: chỉ lấy câu đọc được, ngắn trước', () => {
    const cau = cauDocDuoc({ cau: ['bà có cá', 'bò có cỏ to', 'bé có bò', 'xe đỏ'] }, traCuu, mo, 1)
    expect(cau).toEqual(['bà có cá', 'bé có bò'])
  })
})
