import { describe, expect, it } from 'vitest'
import { dauCua, hatTieng, TAN_SO_MAU, tachTieng } from '../lib/giong-hat.ts'
import { phoiBai } from '../lib/phoi-nhac.ts'
import { BAI_HAT, CAC_DIEU, cachTim, dangHat, dieuCua, docNot, kiemLoi, tiengCua, tiengThay, tiengTron, xepBai, xepTheoMoc } from './bai-hat.ts'
import { daCanh, mocSauKhiSua, type BaiNha } from './bai-hat-nha.ts'

/** Độ cao thanh khi hát: thấp, vừa, cao. */
const CAO = { huyen: 0, nang: 0, hoi: 0.5, ngang: 1, nga: 2, sac: 2 }

describe('bài hát', () => {
  it('lời khớp số nốt, có hình cho từng câu, id không trùng', () => {
    for (const b of BAI_HAT) {
      expect(kiemLoi(b.dieu, b.loi), b.ten).toEqual([])
      expect(b.canh, b.ten).toHaveLength(b.loi.length)
      expect(b.nguon).toBeTruthy()
    }
    expect(new Set(BAI_HAT.map((b) => b.id)).size).toBe(BAI_HAT.length)
  })
  it('giai điệu nằm trong tầm giọng trẻ (la 3 tới đô 5)', () => {
    for (const d of CAC_DIEU) for (const c of d.cau) for (const n of docNot(c)) {
      const hz = d.doHz * 2 ** (n.cao / 12)
      expect(hz, `${d.id} ${c}`).toBeGreaterThan(215)
      expect(hz, `${d.id} ${c}`).toBeLessThan(530)
    }
  })
  it('dấu thanh không đi ngược giai điệu quá 1 chỗ mỗi 12 tiếng', () => {
    for (const b of BAI_HAT) {
      const cau = dieuCua(b.dieu)!.cau
      const nguoc: string[] = []
      let n = 0
      b.loi.forEach((c, i) => {
        const not = docNot(cau[i % cau.length]), t = tiengCua(c)
        for (let k = 1; k < t.length; k++) {
          n++
          if (/[,.]$/.test(t[k - 1])) continue
          const nhac = Math.sign(not[k].cao - not[k - 1].cao), dau = Math.sign(CAO[dauCua(t[k])] - CAO[dauCua(t[k - 1])])
          if (nhac * dau < 0) nguoc.push(`${t[k - 1]} ${t[k]}`)
        }
      })
      expect(nguoc.length / n, `${b.ten}: ${nguoc.join('; ')}`).toBeLessThanOrEqual(1 / 12)
    }
  })
  it('báo lỗi khi lời thiếu tiếng hoặc thiếu câu', () => {
    expect(kiemLoi('keo-cua', ['Kéo cưa lừa'])).toHaveLength(2)
    expect(kiemLoi('khong-co', ['a'])).toHaveLength(1)
  })
  it('đọc nốt', () => {
    expect(docNot("1 5,:2 1'")).toEqual([{ cao: 0, dai: 1 }, { cao: -5, dai: 2 }, { cao: 12, dai: 1 }])
    expect(() => docNot('8')).toThrow()
  })
})

describe('dòng thời gian', () => {
  const bai = BAI_HAT.find((b) => b.id === 'keo-cua')!
  it('câu nối nhau, từng câu thì hát mẫu rồi tới lượt bé', () => {
    const t = xepBai(bai, 'tap')
    expect(t.cau).toHaveLength(bai.loi.length * 2)
    expect(t.cau.slice(0, 4).map((c) => [c.cau, c.mau])).toEqual([[0, true], [0, false], [1, true], [1, false]])
    for (let i = 1; i < t.cau.length; i++) expect(t.cau[i].tu).toBeCloseTo(t.cau[i - 1].den)
    expect(xepBai(bai, 'karaoke').cau.every((c) => !c.mau)).toBe(true)
  })
  it('chậm thì dài hơn, câu kết về hợp âm chủ', () => {
    expect(xepBai(bai, 'nghe', 0.75).giay).toBeGreaterThan(xepBai(bai, 'nghe').giay)
    for (const b of BAI_HAT) expect(xepBai(b, 'nghe').hop.at(-1)!.goc).toBe(0)
  })
  it('biết đang hát tiếng nào', () => {
    const t = xepBai(bai, 'nghe')
    expect(dangHat(t, 0)).toEqual({ muc: 0, tieng: -1 })
    expect(dangHat(t, t.cau[1].not[2].luc + 0.1)).toEqual({ muc: 1, tieng: 2 })
  })
  it('bài của nhà mình: chia tiếng trong câu theo mốc ba mẹ chạm', () => {
    const t = xepTheoMoc(['một hai', 'ba bốn năm'], [2, 5], 9)
    expect(dangHat(t, 1).tieng).toBe(-1)
    expect(dangHat(t, 2.1)).toEqual({ muc: 0, tieng: 0 })
    expect(dangHat(t, 8.9)).toEqual({ muc: 1, tieng: 2 })
  })
  it('đổi số câu thì phải canh lại, đổi chữ thì không', () => {
    const b: BaiNha = { id: 'x', ten: 'x', hinh: '🎵', loi: ['a', 'b'], luc: 0, moc: { hat: [1, 2] } }
    expect(daCanh(b, 'hat')).toBe(true)
    expect(daCanh(b, 'nen')).toBe(false)
    expect(mocSauKhiSua(b, ['a', 'c'])).toEqual({ hat: [1, 2] })
    expect(mocSauKhiSua(b, ['a'])).toEqual({ hat: [] })
  })
})

describe('giọng hát', () => {
  it('tiếng chưa có bản thu thì mượn tiếng cùng âm khác dấu', () => {
    expect(tiengThay('nống')).toContain('nông')
    expect(tiengThay('xe')).toContain('xẻ')
    expect(tiengThay('cấp')).toContain('cập')
    expect(cachTim('dăng')).toContain('giăng')
    expect(cachTim('ca')[0]).toBe('ca')
    expect(tiengTron('Bơi,')).toBe('bơi')
  })
  /** Giọng giả: xung thanh môn 210 Hz qua một hoạ âm, phía trước có hơi. */
  const giongGia = () => {
    const x = new Float32Array(TAN_SO_MAU * 0.45)
    for (let i = 1200, r = 1; i < 1900; i++) { r = (r * 48271) % 2147483647; x[i] = (r / 2147483647) * 0.06 - 0.03 }
    for (let i = 1900; i < x.length - 1200; i++) for (let k = 1; k < 9; k++) x[i] += (0.2 / k) * Math.sin((2 * Math.PI * 210 * k * i) / TAN_SO_MAU)
    return x
  }
  it('đổi cao độ đúng nốt và ngân đúng độ dài', () => {
    const t = tachTieng(giongGia())!
    expect(TAN_SO_MAU / t.chuKy[5]).toBeCloseTo(210, -1)
    for (const hz of [262, 330, 392, 440]) {
      const { am, som } = hatTieng(t, 'la', hz, 1)
      const r = tachTieng(am)!
      const ky = [...r.chuKy].sort((a, b) => a - b)[r.chuKy.length >> 1]
      expect(Math.abs(1200 * Math.log2(TAN_SO_MAU / ky / hz)), `${hz} Hz`).toBeLessThan(45)
      expect((r.cuoi - som) / TAN_SO_MAU).toBeGreaterThan(0.8)
    }
  })
  it('im lặng thì không tách được, bài vẫn dựng bằng tiếng đàn', async () => {
    expect(tachTieng(new Float32Array(9000))).toBeUndefined()
    const t = xepBai(BAI_HAT.find((b) => b.id === 'keo-cua')!, 'nghe')
    const am = await phoiBai(t)
    expect(am.length / TAN_SO_MAU).toBeCloseTo(t.giay, 1)
    expect(Math.max(...am.subarray(0, 100_000))).toBeLessThanOrEqual(0.91)
  })
})
