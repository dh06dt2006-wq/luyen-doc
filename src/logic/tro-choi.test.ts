import { describe, expect, it } from 'vitest'
import { chuBayTiep, doDaiTiepTheo, dungThuTu, kiemTraChuoi, taoBoThe, taoChuoi, taoNutChuoi, taoXepCau, thoiGianBay } from './tro-choi.ts'

function rng(seed: number) {
  let s = seed
  return () => ((s = (s * 16807) % 2147483647) - 1) / 2147483646
}

const tu = [
  { tu: 'bà', hinh: '👵', docDuoc: true },
  { tu: 'cá', hinh: '🐟', docDuoc: true },
  { tu: 'gà', hinh: '🐔', docDuoc: false },
  { tu: 'xe', hinh: '🚗', docDuoc: false },
]

describe('Lật thẻ', () => {
  it('mỗi cặp có đúng 2 thẻ; từ đọc được thì ghép chữ với hình', () => {
    const bo = taoBoThe(tu, 3, rng(3))
    expect(bo).toHaveLength(6)
    const dem = new Map<string, number>()
    for (const t of bo) dem.set(t.cap, (dem.get(t.cap) ?? 0) + 1)
    expect([...dem.values()]).toEqual([2, 2, 2])
    for (const t of bo.filter((t) => t.kieu === 'chu')) expect(['bà', 'cá']).toContain(t.noiDung)
  })

  it('ưu tiên từ đến hạn ôn', () => {
    for (let s = 1; s < 30; s++) expect(taoBoThe(tu, 2, rng(s), ['xe']).some((t) => t.cap === 'xe')).toBe(true)
  })
})

describe('Nhớ chuỗi', () => {
  it('chuỗi không lặp chữ, nút chứa đủ chữ của chuỗi', () => {
    const c = taoChuoi(['a', 'b', 'c', 'd', 'e'], 3, rng(2))
    expect(new Set(c).size).toBe(3)
    const nut = taoNutChuoi(c, ['a', 'b', 'c', 'd', 'e'], 4, rng(2))
    expect(nut).toHaveLength(4)
    for (const x of c) expect(nut).toContain(x)
  })

  it('kiểm tra từng bước', () => {
    expect(kiemTraChuoi(['b', 'a'], ['b'])).toBe('dung-tiep')
    expect(kiemTraChuoi(['b', 'a'], ['b', 'a'])).toBe('xong')
    expect(kiemTraChuoi(['b', 'a'], ['a'])).toBe('sai')
  })

  it('độ dài tăng sau 3 lần đúng, giảm khi sai, trong khoảng 2–5', () => {
    expect(doDaiTiepTheo(2, 3, true)).toBe(3)
    expect(doDaiTiepTheo(2, 2, true)).toBe(2)
    expect(doDaiTiepTheo(5, 6, true)).toBe(5)
    expect(doDaiTiepTheo(3, 0, false)).toBe(2)
    expect(doDaiTiepTheo(2, 0, false)).toBe(2)
  })
})

describe('Xếp câu', () => {
  it('xáo khác thứ tự gốc', () => {
    for (let s = 1; s < 50; s++) {
      const x = taoXepCau('bố bế bé', rng(s))
      expect(x.map((t) => t.tieng).join(' ')).not.toBe('bố bế bé')
    }
  })

  it('thẻ trùng chữ đổi chỗ vẫn tính đúng', () => {
    const the = [{ id: 2, tieng: 'bé' }, { id: 1, tieng: 'bế' }, { id: 0, tieng: 'bé' }]
    expect(dungThuTu('bé bế bé', the)).toBe(true)
    expect(dungThuTu('bé bế bé', [the[1], the[0], the[2]])).toBe(false)
  })
})

describe('Sao băng chữ', () => {
  it('nhanh dần nhưng không dưới 2,5 giây', () => {
    expect(thoiGianBay(0)).toBe(6000)
    expect(thoiGianBay(5)).toBe(4000)
    expect(thoiGianBay(50)).toBe(2500)
  })

  it('có cả chữ cần tìm và chữ nhiễu', () => {
    const r = rng(7)
    const ra = Array.from({ length: 200 }, () => chuBayTiep('b', ['d', 'p'], r))
    const tiLe = ra.filter((x) => x === 'b').length / ra.length
    expect(tiLe).toBeGreaterThan(0.2)
    expect(tiLe).toBeLessThan(0.5)
  })
})
