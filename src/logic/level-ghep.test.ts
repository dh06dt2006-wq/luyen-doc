import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import type { DuLieuApp } from '../du-lieu.ts'
import { taoTraCuu } from '../engine/noi-dung.ts'
import { CAC_MAN_GHEP, ngheGiong, saoManGhep, SO_CAU_MAN, taoManGhep } from './level-ghep.ts'
import { chayMayGhep } from './may-ghep.ts'

const dl = JSON.parse(readFileSync(new URL('../../public/data/noi-dung.json', import.meta.url), 'utf8')) as DuLieuApp
const tra = taoTraCuu(dl.tieng)

describe('máy ghép vần theo màn', () => {
  it('12 màn đánh số liền nhau, tiếng nào cũng ghép được, có nghĩa và có hình', () => {
    expect(CAC_MAN_GHEP.map((m) => m.id)).toEqual(Array.from({ length: 12 }, (_, i) => i + 1))
    for (const m of CAC_MAN_GHEP) {
      expect(new Set(m.tieng).size, `màn ${m.id}`).toBeGreaterThanOrEqual(SO_CAU_MAN)
      for (const x of m.tieng) {
        const t = tra.get(x)
        expect(t?.muc, x).toBe('thong_dung')
        expect(t!.hinh, x).toBeTruthy()
        expect(chayMayGhep(dl, t!.amDau, t!.van, t!.thanh)).toMatchObject({ hopLe: true, tieng: x })
        // Dấu của tiếng phải nằm trong các dấu của màn; màn chưa có dấu chỉ dùng thanh ngang.
        expect(m.coThanh ? m.thanh : ['ngang'], `${m.id} ${x}`).toContain(t!.thanh)
      }
    }
  })

  it('mỗi câu có đúng một khối đúng, đủ khối để chọn, không khối nào nghe giống nhau', () => {
    for (const m of CAC_MAN_GHEP) for (let lan = 0; lan < 60; lan++) {
      const ds = taoManGhep(m, tra)
      expect(new Set(ds.map((c) => c.dich.tieng)).size).toBe(SO_CAU_MAN)
      for (const c of ds) {
        expect(c.khe.length).toBeGreaterThan(0)
        for (const p of c.khe) {
          const k = c.khoi[p]!
          expect(k.filter((x) => x === c.dich[p])).toHaveLength(1)
          expect(k.length, `${m.id} ${c.dich.tieng} ${p}`).toBeGreaterThanOrEqual(2)
          expect(k.length).toBeLessThanOrEqual(m.soKhoi)
          k.forEach((a, i) => k.slice(i + 1).forEach((b) => expect(ngheGiong(p, a, b), `${a} ${b}`).toBe(false)))
        }
      }
    }
  })

  it('âm, vần, dấu nghe giống nhau theo giọng Nam', () => {
    expect(ngheGiong('thanh', 'hoi', 'nga')).toBe(true)
    expect(ngheGiong('van', 'an', 'ang')).toBe(true)
    expect(ngheGiong('van', 'oc', 'ot')).toBe(true)
    expect(ngheGiong('amDau', 'd', 'v')).toBe(true)
    expect(ngheGiong('van', 'an', 'on')).toBe(false)
  })

  it('sao theo số lần nhầm', () => {
    expect([0, 1, 2, 4, 5, 20].map(saoManGhep)).toEqual([3, 3, 2, 2, 1, 1])
  })
})
