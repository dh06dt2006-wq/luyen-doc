import { describe, expect, it } from 'vitest'
import d from '../../public/data/noi-dung.json'
import type { DuLieuApp } from '../du-lieu.ts'
import { taoTraCuu } from '../engine/noi-dung.ts'
import { luotHoiTruyen, baiCanHoc, cauDeDoc, dsTruyen, HINH, KE_TRUYEN, hinhTrongCanh, nhipTungChu, tachCau, tiengCuaTruyen, TRUYEN } from './truyen.ts'

const dl = d as unknown as DuLieuApp
const loTrinh = Object.values(dl.loTrinh)[0]
const traCuu = taoTraCuu(dl.tieng)

describe('Đọc truyện cùng bé', () => {
  it('tách câu thành chữ, tranh, dấu câu', () => {
    expect(tachCau('[thỏ] chê: “[rùa] ơi!”')).toEqual([
      { loai: 'hinh', tu: 'thỏ', hinh: '🐇' },
      { loai: 'chu', chu: 'chê' },
      { loai: 'dau', chu: ':' },
      { loai: 'dau', chu: '“' },
      { loai: 'hinh', tu: 'rùa', hinh: '🐢' },
      { loai: 'chu', chu: 'ơi' },
      { loai: 'dau', chu: '!”' },
    ])
  })

  it('câu để đọc: tranh thành chữ, viết hoa đầu câu', () => {
    expect(cauDeDoc('[gà] mẹ đi ra bờ [hồ].')).toBe('Gà mẹ đi ra bờ hồ.')
    expect(nhipTungChu('[gà con] đi kề mẹ.')).toEqual(['gà con', 'đi', 'kề', 'mẹ'])
  })

  it('mọi tranh đều có hình, mọi chữ đều là tiếng viết đúng chính tả', () => {
    for (const t of TRUYEN) {
      for (const tr of t.trang) for (const c of tr.cau) for (const m of tachCau(c)) if (m.loai === 'hinh') expect(HINH[m.tu.toLowerCase()], `${t.id}: ${m.tu}`).toBeTruthy()
      for (const x of tiengCuaTruyen(t)) expect(traCuu.get(x), `${t.id}: ${x}`).toBeTruthy()
      expect(baiCanHoc(t, loTrinh, traCuu), t.id).toBeGreaterThan(0)
    }
  })

  it('truyện nào cũng có ý nghĩa và câu hỏi', () => {
    for (const t of TRUYEN) {
      expect(t.yNghia.length, t.id).toBeGreaterThan(0)
      expect(t.hoi.endsWith('?'), t.id).toBe(true)
    }
  })

  it('id không trùng, truyện xếp từ dễ tới khó, có truyện cho bé mới học', () => {
    expect(new Set(TRUYEN.map((t) => t.id)).size).toBe(TRUYEN.length)
    const ds = dsTruyen(loTrinh, traCuu)
    expect(ds.map((x) => x.bai)).toEqual([...ds.map((x) => x.bai)].sort((a, b) => a - b))
    expect(ds[0].bai).toBeLessThanOrEqual(12)
  })

  it('bài cần học là bài dạy phần chữ khó nhất', () => {
    const t = { id: 'x', ten: 'x', bia: '', yNghia: [], hoi: '', trang: [{ canh: '', cau: ['Bé có [bò].'] }] }
    expect(baiCanHoc(t, loTrinh, traCuu)).toBe(8) // "bé": e ở bài 8
    expect(baiCanHoc({ ...t, trang: [{ canh: '', cau: ['xyz'] }] }, loTrinh, traCuu)).toBeUndefined()
  })
})

describe('gom dấu câu', () => {
  it('dấu câu dính vào chữ, ngoặc mở dính chữ sau', async () => {
    const { gomCum } = await import('./truyen.ts')
    const c = gomCum(tachCau('[chim sẻ] hót: “Chào [mèo con]!”'))
    expect(c.map((x) => `${x.truoc}|${x.m.loai === 'chu' ? x.m.chu : x.m.tu}|${x.sau}`)).toEqual(['|chim sẻ|', '|hót|:', '“|Chào|', '|mèo con|!”'])
    expect(c.length).toBe(nhipTungChu('[chim sẻ] hót: “Chào [mèo con]!”').length)
  })
})

describe('tranh lớn đầu trang', () => {
  const ten = (id: string, trang: number) => {
    const t = TRUYEN.find((x) => x.id === id)!
    return hinhTrongCanh(t, t.trang[trang]).map((x) => x.ten)
  }

  it('mọi hình đều có tên để đọc, không sót emoji nào', () => {
    for (const t of TRUYEN) for (const tr of t.trang) {
      const ds = hinhTrongCanh(t, tr)
      expect(ds.map((x) => x.hinh).join(''), t.id).toBe(tr.canh)
      for (const x of ds) expect(x.ten, `${t.id}: ${x.hinh}`).toBeTruthy()
    }
  })

  it('gọi đúng tên nhân vật trong truyện', () => {
    expect(ten('di-bo', 0)).toEqual(['bà', 'bé', 'cây'])
    expect(ten('meo-di-hoc', 2)).toEqual(['lớp', 'cô giáo'])
    expect(ten('qua-khat-nuoc', 1)).toEqual(['quạ', 'cái bình'])
    expect(ten('hai-de-qua-cau', 0)).toEqual(['dê đen', 'cầu', 'dê trắng'])
    expect(ten('hai-de-qua-cau', 2)).toEqual(['dê đen', 'húc nhau', 'dê trắng'])
    expect(ten('bo-dua', 0)).toEqual(['ba', 'con trai', 'con gái'])
  })
})

describe('hỏi chuyện khi đọc', () => {
  it('10 truyện đầu có câu hỏi: nhân vật hỏi trước, ba mẹ hỏi ở cuối', () => {
    for (const t of TRUYEN.slice(0, 10)) {
      const ai = t.trang.flatMap((_, i) => luotHoiTruyen(t, i)?.ai ?? [])
      expect(ai.filter((x) => x === 'nhan-vat'), t.id).toHaveLength(2)
      expect(ai.at(-1), t.id).toBe('ba-me')
      for (const tr of t.trang) if (tr.hoi) expect(tr.hoi, t.id).toMatch(/\?$/)
    }
  })
  it('trang không có câu hỏi, hoặc ba mẹ xoá trống, thì không hỏi', () => {
    const t = TRUYEN[0]
    expect(luotHoiTruyen(t, 1)).toBeUndefined()
    expect(luotHoiTruyen({ ...t, trang: [{ ...t.trang[0], hoi: ' ' }] }, 0)).toBeUndefined()
  })
})

describe('kệ truyện', () => {
  it('mỗi loại người dùng cần có ít nhất 20 truyện, truyện nào cũng nằm đúng một kệ', () => {
    for (const k of KE_TRUYEN.slice(1)) expect(k.ds.length, k.ten).toBeGreaterThanOrEqual(20)
    expect(KE_TRUYEN.flatMap((k) => k.ds)).toEqual(TRUYEN)
    expect(new Set(TRUYEN.map((t) => t.ten)).size).toBe(TRUYEN.length)
    expect(TRUYEN).toHaveLength(165)
  })

  it('tên riêng giữ chữ hoa dưới tranh, đọc chậm vẫn theo chữ thường', () => {
    expect(tachCau('[Rùa Vàng]')).toEqual([{ loai: 'hinh', tu: 'Rùa Vàng', hinh: '🐢' }])
    expect(nhipTungChu('[Rùa Vàng]')).toEqual(['rùa vàng'])
  })

  it('trang nào cũng vừa một màn: có tranh, từ 1 tới 3 câu, câu không quá dài', () => {
    for (const t of TRUYEN) for (const tr of t.trang) {
      expect(tr.canh, t.id).not.toBe('')
      expect(tr.cau.length, t.id).toBeGreaterThan(0)
      expect(tr.cau.length, `${t.id}: ${tr.cau[0]}`).toBeLessThanOrEqual(3)
      for (const c of tr.cau) expect(cauDeDoc(c).length, `${t.id}: ${c}`).toBeLessThanOrEqual(95)
    }
  })
})
