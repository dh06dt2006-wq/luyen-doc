import { describe, expect, it } from 'vitest'
import d from '../../public/data/noi-dung.json'
import type { DuLieuApp } from '../du-lieu.ts'
import { boDauThanh, chuDaHoc, docAmTiet, docTu, dungTu, tachAmTiet, traTieng, tuDeGhep } from './bang-chu.ts'

const dl = d as unknown as DuLieuApp

describe('Bảng chữ di động', () => {
  it('bỏ dấu thanh, giữ dấu mũ, móc, trăng', () => {
    expect(boDauThanh('mẹ')).toBe('me')
    expect(boDauThanh('người')).toBe('ngươi')
    expect(boDauThanh('ăn')).toBe('ăn')
    expect(boDauThanh('hoà')).toBe('hoa')
  })

  it('chữ + dấu thanh ra tiếng viết đúng, dấu đặt đúng chỗ', () => {
    expect(traTieng(dl, { chu: [...'meo'], thanh: 'huyen' })?.tieng).toBe('mèo')
    expect(traTieng(dl, { chu: [...'nguoi'], thanh: 'huyen' })).toBeUndefined() // thiếu móc
    expect(traTieng(dl, { chu: [...'ngươi'], thanh: 'huyen' })?.tieng).toBe('người')
  })

  it('không đọc tiếng không hợp với bé', () => {
    expect(traTieng(dl, { chu: [...'đai'], thanh: 'sac' })).toBeUndefined()
    expect(docAmTiet(dl, { chu: [...'đai'], thanh: 'sac' }).hopLe).toBe(false)
  })

  it('tiếng hợp lệ: đánh vần rồi đọc', () => {
    const kq = docAmTiet(dl, { chu: [...'ba'], thanh: 'huyen' })
    expect(kq.hopLe).toBe(true)
    expect(kq.viet).toBe('bà')
    expect(kq.nhip[kq.nhip.length - 1]).toBe('bà')
    expect(kq.nhip.length).toBeGreaterThan(1)
  })

  it('chưa thành tiếng: đọc từng âm của chữ', () => {
    const kq = docAmTiet(dl, { chu: [...'bm'], thanh: 'ngang' })
    expect(kq.hopLe).toBe(false)
    expect(kq.viet).toBe('bm')
    expect(kq.nhip).toEqual(['bờ', 'mờ'])
  })

  it('cả từ: đọc từng tiếng rồi cả từ, có hình nếu có', () => {
    const t = docTu(dl, [{ chu: [...'con'], thanh: 'ngang' }, { chu: [...'meo'], thanh: 'huyen' }])
    expect(t.viet).toBe('con mèo')
    expect(t.hopLe).toBe(true)
    expect(t.nhip[t.nhip.length - 1]).toBe('con mèo')
    expect(docTu(dl, [{ chu: [...'meo'], thanh: 'huyen' }]).hinh).toBeTruthy()
    expect(docTu(dl, [{ chu: [], thanh: 'ngang' }]).nhip).toEqual([])
  })

  it('đố ghép: chỉ từ một tiếng có hình, so cả dấu', () => {
    const ds = tuDeGhep(dl, chuDaHoc(dl.loTrinh['chan-troi-sang-tao'], 10))
    expect(ds.length).toBeGreaterThanOrEqual(5)
    expect(ds.every((h) => !h.tu.includes(' '))).toBe(true)
    const da = tachAmTiet(dl, 'mèo')!
    expect(dungTu([{ chu: [...'meo'], thanh: 'huyen' }], da)).toBe(true)
    expect(dungTu([{ chu: [...'meo'], thanh: 'sac' }], da)).toBe(false)
  })
})
