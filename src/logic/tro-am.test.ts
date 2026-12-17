import { describe, expect, it } from 'vitest'
import type { BaiHoc, Tieng } from '../engine/noi-dung.ts'
import { amDeChoi, amDeLan, khoHinhAm, loiHoi, quyAm, taoCauAm, toChuTranh, vanDeLan, type HinhAm } from './tro-am.ts'

const tg = (tieng: string, amDau: string, van: string): Tieng => ({ tieng, amDau, van, thanh: 'ngang', muc: 'thong_dung' })
const dl = {
  tieng: [tg('mèo', 'm', 'eo'), tg('mũ', 'm', 'u'), tg('mẹ', 'm', 'e'), tg('kẹo', 'k', 'eo'), tg('cá', 'c', 'a'), tg('bò', 'b', 'o'),
    tg('bé', 'b', 'e'), tg('gà', 'g', 'a'), tg('ghế', 'gh', 'ê'), tg('dê', 'd', 'ê'), tg('rổ', 'r', 'ô'), tg('ăn', '', 'ăn'), tg('hổ', 'h', 'ô')],
  tuCoHinh: [{ tu: 'mèo', hinh: '🐈' }, { tu: 'mũ len', hinh: '🧢' }, { tu: 'mẹ', hinh: '👩' }, { tu: 'kẹo', hinh: '🍬' }, { tu: 'cá', hinh: '🐟' },
    { tu: 'bò', hinh: '🐄' }, { tu: 'bé', hinh: '👶' }, { tu: 'gà', hinh: '🐔' }, { tu: 'ghế', hinh: '🪑' }, { tu: 'dê', hinh: '🐐' },
    { tu: 'rổ', hinh: '🧺' }, { tu: 'ăn', hinh: '🍚' }, { tu: 'hổ', hinh: '🐯' }],
}
const bai = (n: number, amDauMoi: string[]): BaiHoc => ({ bai: n, ten: '', chuMoi: [], amDauMoi, vanMoi: [], thanhMoi: [], tuKhoa: [], cauDoc: [] })
let hat = 1
const rng = () => { hat = (hat * 16807) % 2147483647; return (hat - 1) / 2147483646 }

describe('Trò chơi âm', () => {
  const kho = khoHinhAm(dl)

  it('quy các cách viết của cùng một âm', () => {
    expect(quyAm('k')).toBe('c')
    expect(quyAm('gh')).toBe('g')
    expect(quyAm('ngh')).toBe('ng')
    expect(kho.find((h) => h.tu === 'kẹo')?.am).toBe('c')
    expect(kho.find((h) => h.tu === 'ghế')?.am).toBe('g')
  })

  it('bỏ tranh không có âm đầu, đánh dấu từ nhiều tiếng', () => {
    expect(kho.some((h) => h.tu === 'ăn')).toBe(false)
    expect(kho.find((h) => h.tu === 'mũ len')?.motTieng).toBe(false)
  })

  it('âm dễ lẫn theo vùng miền và vần dễ lẫn', () => {
    expect(amDeLan('d', 'r')).toBe(true)
    expect(amDeLan('gi', 'v')).toBe(true)
    expect(amDeLan('s', 'x')).toBe(true)
    expect(amDeLan('c', 'k')).toBe(true)
    expect(amDeLan('b', 'm')).toBe(false)
    expect(vanDeLan('an', 'ang')).toBe(true)
    expect(vanDeLan('at', 'ac')).toBe(true)
    expect(vanDeLan('eo', 'ao')).toBe(false)
  })

  it('âm để chơi theo bài, quá ít thì lấy mọi âm có đủ tranh', () => {
    expect(amDeChoi(kho, [bai(1, ['m']), bai(2, ['b']), bai(3, ['c'])], 0).sort()).toEqual(['b', 'c', 'm'])
    expect(amDeChoi(kho, [bai(1, ['m'])], 0).sort()).toEqual(['b', 'c', 'g', 'm'])
  })

  it('câu âm đầu: đúng một tranh có âm đó, không tranh nào dễ lẫn', () => {
    for (let i = 0; i < 50; i++) {
      const c = taoCauAm(kho, ['m', 'b', 'c', 'g'], 'am-dau', 4, rng)!
      expect(c.luaChon).toHaveLength(4)
      const dung = c.luaChon.filter((h) => amDeLan(h.am, c.am!))
      expect(dung.map((h) => h.tu)).toEqual([c.dapAn])
      const khac = c.luaChon.filter((h) => h.tu !== c.dapAn)
      for (const a of khac) for (const b of khac) if (a !== b) expect(amDeLan(a.am, b.am)).toBe(false)
    }
  })

  it('câu khác âm: các tranh còn lại cùng âm, tranh khác không dễ lẫn', () => {
    for (let i = 0; i < 30; i++) {
      const c = taoCauAm(kho, ['m'], 'khac-am', 2, rng)!
      expect(c.luaChon).toHaveLength(3)
      const con = c.luaChon.filter((h) => h.tu !== c.dapAn)
      expect(con.every((h) => h.am === 'm')).toBe(true)
      expect(amDeLan(c.luaChon.find((h) => h.tu === c.dapAn)!.am, 'm')).toBe(false)
    }
  })

  it('câu cùng vần: một tranh cùng vần với tranh mẫu, chỉ dùng từ một tiếng', () => {
    for (let i = 0; i < 30; i++) {
      const c = taoCauAm(kho, [], 'cung-van', 3, rng)!
      expect(c.mau).toBeDefined()
      const cung = c.luaChon.filter((h: HinhAm) => vanDeLan(h.van, c.mau!.van))
      expect(cung.map((h) => h.tu)).toEqual([c.dapAn])
      expect(c.luaChon.every((h) => h.motTieng && h.tu !== c.mau!.tu)).toBe(true)
    }
  })

  it('lời hỏi đọc âm và tên các tranh', () => {
    const c = { loai: 'am-dau' as const, am: 'm', luaChon: kho.slice(0, 2), dapAn: 'mèo' }
    expect(loiHoi(c, (a) => (a === 'm' ? 'mờ' : a))).toEqual(['Hình nào bắt đầu bằng âm mờ?', 'mèo', 'mũ len'])
  })

  it('tránh hỏi lại tranh đã làm đáp án trong lượt', () => {
    for (let i = 0; i < 30; i++) {
      const daHoi = new Set(['mèo', 'mẹ'])
      const c = taoCauAm(kho, ['m'], 'am-dau', 3, rng, { daHoi })!
      expect(c.dapAn).toBe('mũ len')
    }
    // Hết tranh mới thì vẫn hỏi được.
    expect(taoCauAm(kho, ['m'], 'am-dau', 3, rng, { daHoi: new Set(['mèo', 'mẹ', 'mũ len']) })).toBeDefined()
  })

  it('âm bé vừa chọn sai được hỏi lại', () => {
    for (let i = 0; i < 20; i++) expect(taoCauAm(kho, ['m', 'b', 'c', 'g'], 'am-dau', 3, rng, { amOn: 'g' })!.am).toBe('g')
  })

  it('chữ dưới tranh: tô âm đầu hoặc vần theo cách viết thật', () => {
    const h = (tu: string) => kho.find((x) => x.tu === tu)!
    expect(toChuTranh(h('kẹo'), 'am-dau')).toEqual([{ chu: 'k', dam: true }, { chu: 'ẹo', dam: false }])
    expect(toChuTranh(h('ghế'), 'khac-am')).toEqual([{ chu: 'gh', dam: true }, { chu: 'ế', dam: false }])
    expect(toChuTranh(h('mũ len'), 'am-dau')).toEqual([{ chu: 'm', dam: true }, { chu: 'ũ len', dam: false }])
    expect(toChuTranh(h('mèo'), 'cung-van')).toEqual([{ chu: 'm', dam: false }, { chu: 'èo', dam: true }])
  })
})
