import { existsSync, readFileSync, statSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import MO_TA from '../mieng.json'
import type { DuLieuApp } from '../du-lieu.ts'
import DL from '../../public/data/noi-dung.json'
import { gopTienDo } from './gop-tien-do.ts'
import { hinhCat, lanCat, vomO, DAT_LUOI } from './hinh-cat.ts'
import { BAI_HOI, CAC_AM, dangCuaTieng, lichDang, danhVanCua, KHAU_HINH, loiPhatAm, NGHI, tachAm, tiengCoAm, timAm } from './phat-am.ts'

const dl = DL as unknown as DuLieuApp
const hinh = (s: string) => dangCuaTieng(s).map((d) => d.hinh)

describe('tập phát âm', () => {
  it('tách tiếng có dấu thành âm đầu, nguyên âm, âm cuối', () => {
    expect(tachAm('nghiêng')).toEqual({ dau: 'ngh', giua: ['i', 'ê'], cuoi: 'ng' })
    expect(tachAm('gìn')).toEqual({ dau: 'gi', giua: ['i'], cuoi: 'n' })
    expect(tachAm('giếng')).toEqual({ dau: 'gi', giua: ['ê'], cuoi: 'ng' })
    expect(tachAm('quả')).toEqual({ dau: 'qu', giua: ['a'], cuoi: '' })
    expect(tachAm('mẹ')).toEqual({ dau: 'm', giua: ['e'], cuoi: '' })
    expect(tachAm('ậm')).toEqual({ dau: '', giua: ['â'], cuoi: 'm' })
  })

  it('khẩu hình theo thứ tự đọc', () => {
    expect(hinh('bờ')).toEqual(['moi', 'o3'])
    expect(hinh('bà')).toEqual(['moi', 'a'])
    expect(hinh('phở')).toEqual(['rang-moi', 'o3'])
    expect(hinh('mưa')).toEqual(['moi', 'u2', 'o3'])
    expect(hinh('hoa')).toEqual(['h', 'u', 'a'])
    expect(hinh('ong')).toEqual(['o', 'moi'])
    expect(hinh('sao')).toEqual(['s', 'a', 'u'])
    expect(hinh('ngờ kép')).toEqual(['cuoi-luoi', 'o3', 'cuoi-luoi', 'e', 'moi'])
  })

  it('âm mũi thì hơi ra mũi, th bật hơi còn t thì không', () => {
    for (const a of ['m', 'n', 'nh', 'ng']) expect(timAm(a)!.dang.hoi, a).toBe('mui')
    expect(timAm('th')!.dang.hoi).toBe('manh')
    expect(timAm('t')!.dang.hoi).toBe('khong')
  })

  it('đủ mọi chữ cái và âm đầu của app', () => {
    for (const a of dl.amDau.filter((x) => x.am)) expect(timAm(a.am), a.am).toBeDefined()
    for (const c of dl.chuCai.filter((x) => x.loai === 'nguyen_am' && x.chu !== 'y')) expect(timAm(c.chu)?.doc, c.chu).toBe(c.tenAm)
  })

  it('mọi nhịp đánh vần của mọi tiếng thông dụng đều có khẩu hình', () => {
    for (const t of dl.tieng.filter((x) => x.muc === 'thong_dung')) {
      for (const n of danhVanCua(dl, t).nhip) expect(dangCuaTieng(n).length, `${t.tieng}: ${n}`).toBeGreaterThan(0)
    }
  })

  it('âm nào cũng có tiếng để đánh vần, và tiếng đó có âm này', () => {
    for (const a of CAC_AM) {
      const ds = tiengCoAm(dl, a)
      expect(ds.length, a.chu).toBeGreaterThan(0)
      for (const { t } of ds) expect(t.tieng.normalize('NFD').replace(/[\u0300\u0301\u0303\u0309\u0323]/g, '').normalize('NFC'), t.tieng).toMatch(new RegExp([a.chu, ...(a.cung ?? [])].join('|')))
    }
    expect(tiengCoAm(dl, timAm('b')!).every(({ t }) => t.amDau === 'b')).toBe(true)
  })

  it('lời dặn không trùng nhau thừa, không rỗng', () => {
    for (const s of loiPhatAm()) expect(s.trim()).toBe(s)
    expect(new Set(CAC_AM.map((a) => a.chu)).size).toBe(CAC_AM.length)
    for (const b of BAI_HOI) { expect(b.pha[0].vao).toBe(true); expect(b.pha.at(-1)!.vao).toBe(false) }
  })

  it('gộp tiến độ giữ số lần tập lớn hơn, dữ liệu cũ không có vẫn chạy', () => {
    expect(gopTienDo({ amDaTap: { a: 2, b: 1 } }, { amDaTap: { a: 1, m: 3 } }).tienDo.amDaTap).toEqual({ a: 2, b: 1, m: 3 })
    expect(gopTienDo({}, {}).tienDo.amDaTap).toEqual({})
  })
})

describe('lịch khuôn mặt nói theo', () => {
  it('đủ các khẩu hình theo thứ tự, vừa thời lượng, cuối cùng khép miệng', () => {
    const l = lichDang('ba', 600)
    expect(l.map((x) => x.dang.hinh)).toEqual(['moi', 'a', 'nghi'])
    expect(l[0].luc).toBe(0)
    expect(l.at(-1)!.luc).toBe(600)
  })
  it('đọc nhanh thì bỏ bớt khẩu hình khó thấy, vẫn đủ nguyên âm của từng tiếng', () => {
    const l = lichDang('chị cho bé cá', 700)
    expect(l.map((x) => x.dang.hinh)).toEqual(['i', 'o', 'moi', 'e', 'a', 'nghi'])
    expect(lichDang('chị cho bé cá', 440).map((x) => x.dang.hinh)).toEqual(['i', 'o', 'e', 'a', 'nghi'])
  })
  it('không có chữ nào đọc được thì để yên', () => { expect(lichDang('…', 500)).toEqual([]) })
})

describe('ảnh và lưới khuôn mặt', () => {
  const goc = new URL('../../public/mieng/', import.meta.url)
  it('đủ ảnh hai góc nhìn cho mọi khẩu hình', () => {
    expect(MO_TA.khauHinh).toEqual([...KHAU_HINH])
    for (const g of ['front', 'side']) for (const k of KHAU_HINH) expect(existsSync(new URL(`${g}-${k}.webp`, goc)), `${g}-${k}`).toBe(true)
  })
  it('file lưới đúng kích thước, chỉ số tam giác hợp lệ', () => {
    const f = new URL('mieng.bin', goc)
    const het = MO_TA.dinh * 6 * MO_TA.khauHinh.length
    expect(statSync(f).size).toBe(het + MO_TA.tam * 6)
    const b = readFileSync(f)
    for (let i = het; i < b.length; i += 2) expect(b.readUInt16LE(i)).toBeLessThan(MO_TA.dinh)
  })
})

describe('hình cắt nhìn nghiêng', () => {
  it('lưỡi không xuyên qua vòm miệng ở mọi âm', () => {
    for (const a of [{ chu: 'nghỉ', dang: NGHI }, ...CAC_AM]) {
      for (const [z, y] of lanCat(a.dang, a.dang, 1).luoi) if (z > 0.74 && z < 1.175) expect(y, `${a.chu} tại ${z}`).toBeLessThanOrEqual(vomO(z) + 0.005)
    }
  })
  it('âm chặn hơi thì lưỡi chạm vòm, âm xì thì còn khe', () => {
    const khe = (l: keyof typeof DAT_LUOI) => Math.min(...Object.values(DAT_LUOI[l]).filter((p) => p![0] >= 0.74).map((p) => vomO(p![0]) - p![1]))
    for (const l of ['loi', 'tr', 'ch', 'c', 'l'] as const) expect(khe(l), l).toBeLessThan(0.025)
    for (const l of ['x', 's', 'kh', 'd'] as const) expect(khe(l), l).toBeGreaterThan(0.025)
  })
  it('chặn hơi thì không vẽ đường hơi; mọi đường vẽ đều là số', () => {
    expect(hinhCat(NGHI, timAm('b')!.dang, 1).hoi).toBe('')
    for (const a of CAC_AM) for (const p of Object.values(hinhCat(NGHI, a.dang, 0.5))) expect(p).not.toMatch(/NaN|undefined|Infinity/)
  })
})
