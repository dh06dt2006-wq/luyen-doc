import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import type { DuLieuApp } from '../du-lieu.ts'
import { boDauThanh, tachAmTiet } from './bang-chu.ts'
import { hopChu, SO_CAU_BANG_CHU, taoKho, XUONG_BANG_CHU, XUONG_TRO, type TroChon } from './level-tro.ts'

const dl = JSON.parse(readFileSync(new URL('../../public/data/noi-dung.json', import.meta.url), 'utf8')) as DuLieuApp
const kho = taoKho(dl)
const CAC_TRO = Object.keys(XUONG_TRO) as TroChon[]

describe('level các trò', () => {
  it.each(CAC_TRO)('%s: 9 màn, màn nào cũng tạo đủ câu hợp lệ', (tro) => {
    const man = XUONG_TRO[tro].flatMap((x) => x.man)
    expect(man.map((m) => m.id)).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9])
    for (const m of man) for (let lan = 0; lan < 25; lan++) {
      const ds = m.tao(kho)
      expect(ds.length, `màn ${m.id}`).toBeGreaterThanOrEqual(3)
      for (const c of ds) {
        expect(c.cau || c.buoc.length, `màn ${m.id}`).toBeTruthy()
        for (const b of c.buoc) {
          const id = b.luaChon.map((l) => l.id)
          const nhan = `màn ${m.id}: ${b.loiHoi.join(' ')} [${id}]`
          expect(new Set(id).size, nhan).toBe(id.length)
          expect(id.length, nhan).toBeGreaterThan(b.dung.length)
          for (const d of b.dung) expect(id, nhan).toContain(d)
          // Tranh phải khác nhau thì bé mới chọn được.
          const hinh = b.luaChon.flatMap((l) => l.hinh ?? [])
          if (tro !== 'tro-am') expect(new Set(hinh).size, nhan).toBe(hinh.length)
          for (const l of b.luaChon) expect(l.hinh || l.chu || l.thanh, nhan).toBeTruthy()
        }
      }
    }
  })

  it('màn đầu ít lựa chọn hơn màn cuối', () => {
    const so = (tro: TroChon, i: number) => XUONG_TRO[tro].flatMap((x) => x.man)[i].tao(kho)[0].buoc[0].luaChon.length
    for (const tro of ['tach-tieng', 'thang-chu', 'tim-van', 'tro-am', 'nghe-tim', 'phan-biet'] as TroChon[]) {
      expect(so(tro, 0), tro).toBeLessThan(so(tro, 8))
    }
  })

  it('bảng chữ di động: đủ tiếng có hình, hộp chữ có đủ chữ của tiếng', () => {
    for (const m of XUONG_BANG_CHU.flatMap((x) => x.man)) {
      expect(m.tieng.length, m.ten).toBeGreaterThanOrEqual(SO_CAU_BANG_CHU)
      for (const t of m.tieng) {
        expect(kho.tra.get(t)?.hinh, t).toBeTruthy()
        expect(tachAmTiet(dl, t), t).toBeDefined()
        if (!m.coDau) expect(boDauThanh(t)).toBe(t)
        const hop = hopChu(t, m.soChu)
        if (hop) for (const c of boDauThanh(t)) expect(hop.has(c), `${t} ${c}`).toBe(true)
      }
    }
  })
})
