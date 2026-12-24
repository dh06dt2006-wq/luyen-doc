import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { taoTraCuu, tachTieng } from '../engine/noi-dung.ts'
import type { DuLieuApp } from '../du-lieu.ts'
import { theMoi, type The } from './leitner.ts'
import { cacBuocOn, loiMau, soCanOn, taoBuoiOn, taoCacCau, type KhoOn } from './on-tap.ts'

const NGAY = 24 * 60 * 60 * 1000
const BAY_GIO = 100 * NGAY

const dl = JSON.parse(readFileSync(new URL('../../public/data/noi-dung.json', import.meta.url), 'utf8')) as DuLieuApp
const kho: KhoOn = {
  tenAm: new Map([...dl.chuCai.map((c) => [c.chu, c.tenAm] as const), ...dl.amDau.map((a) => [a.am, a.tenDoc] as const)]),
  tuCoHinh: dl.tuCoHinh,
  traCuu: taoTraCuu(dl.tieng),
}

function rngCoDinh(seed: number) {
  let s = seed
  return () => ((s = (s * 16807) % 2147483647) - 1) / 2147483646
}

function the(hop: number, han: number): The {
  return { ...theMoi(0), hop, han, dung: 1, lanCuoi: 1 }
}

describe('Ôn tập hôm nay', () => {
  const bo: Record<string, The> = {
    'chu:b': the(2, BAY_GIO - NGAY),
    'chu:c': the(1, BAY_GIO - 1),
    'tieng:bà': the(3, BAY_GIO),
    'van:an': the(1, BAY_GIO - 5),
    'chu:m': the(4, BAY_GIO + NGAY), // chưa tới hạn
  }

  it('chỉ lấy thẻ đến hạn, hộp thấp trước', () => {
    expect(taoBuoiOn(bo, BAY_GIO, kho, rngCoDinh(1)).map((c) => c.dich.khoa)).toEqual(['van:an', 'chu:c', 'chu:b', 'tieng:bà'])
    expect(soCanOn(bo, BAY_GIO)).toBe(4)
  })

  it('không quá số mục tối đa; mục không có hình chỉ một, để cuối', () => {
    const nhieu: Record<string, The> = {}
    for (const v of ['oăng', 'oam', 'uych']) nhieu[`van:${v}`] = the(1, 0)
    for (const t of ['bà', 'bé', 'cá', 'mẹ', 'gà']) nhieu[`tieng:${t}`] = the(1, 0)
    const buoi = taoBuoiOn(nhieu, BAY_GIO, kho, rngCoDinh(2))
    expect(buoi).toHaveLength(4)
    expect(buoi.map((c) => !!c.tu)).toEqual([true, true, true, false])
  })

  it('luôn hai hình khác hẳn nhau, chỉ một hình có chữ/vần/tiếng đang ôn', () => {
    const khoa = ['chu:b', 'chu:ch', 'chu:a', 'van:an', 'van:uôt', 'tieng:bà', 'tieng:lợn']
    for (let seed = 1; seed < 60; seed++) {
      for (const c of taoCacCau(khoa, {}, kho, rngCoDinh(seed))) {
        expect(c.luaChon).toHaveLength(2)
        expect(c.luaChon).toContain(c.tu)
        const kia = c.luaChon.find((t) => t !== c.tu)!
        expect(kia.hinh).not.toBe(c.tu!.hinh)
        expect(tachTieng(kia.tu).some((x) => tachTieng(c.tu!.tu).includes(x))).toBe(false)
        if (c.dich.hien === 'b') expect(tachTieng(kia.tu).some((x) => x.startsWith('b'))).toBe(false)
        if (c.dich.hien === 'lợn') expect(kia.tu).not.toBe('heo')
      }
    }
  })

  it('hình đại diện: đúng từ đó, không thì ưu tiên từ bé đã học', () => {
    expect(taoCacCau(['tieng:bà'], {}, kho)[0].tu?.tu).toBe('bà')
    expect(taoCacCau(['chu:b'], { 'tieng:bò': the(1, 0) }, kho)[0].tu?.tu).toBe('bò')
  })

  it('trong một buổi không lặp lại hình khi còn hình khác', () => {
    for (let seed = 1; seed < 40; seed++) {
      const hinh = taoCacCau(['chu:b', 'van:an', 'chu:c'], {}, kho, rngCoDinh(seed)).map((c) => c.tu!.hinh)
      expect(new Set(hinh).size).toBe(3)
    }
  })

  it('lời đọc mẫu và các bước', () => {
    const [chu, tieng, khongHinh] = taoCacCau(['chu:b', 'tieng:bà', 'van:oăng'], { 'tieng:bò': the(1, 0) }, kho)
    expect(loiMau(chu)).toEqual(['bờ', 'bò'])
    expect(loiMau(tieng)).toEqual(['bà'])
    expect(cacBuocOn(chu, false)).toEqual(['nghe', 'chi', 'noi'])
    expect(cacBuocOn(chu, true)).toEqual(['nghe', 'chi'])
    expect(cacBuocOn(khongHinh, false)).toEqual(['nghe', 'noi'])
  })

  it('chưa có gì đến hạn thì buổi ôn rỗng', () => {
    expect(taoBuoiOn({}, BAY_GIO, kho)).toEqual([])
    expect(soCanOn({ 'chu:m': the(4, BAY_GIO + NGAY) }, BAY_GIO)).toBe(0)
  })
})
