import { describe, expect, it } from 'vitest'
import type { ChuCai } from '../engine/noi-dung.ts'
import { baiTieng, baiVan, TAT_CA_BAI, timBai } from '../tap-viet/mau.ts'
import { docLaiViet } from './doc-lai-viet.ts'

const chuCai = [{ chu: 'b', hoa: 'B', tenChu: 'bê', tenAm: 'bờ', loai: 'phu_am', viDu: '', hinh: '' }] as ChuCai[]

describe('docLaiViet', () => {
  it('chữ cái nhận tên âm, tên chữ và chữ', () => {
    const r = docLaiViet(timBai('chu:b')!, chuCai)!
    expect(r.dapAn).toEqual(['bờ', 'bê', 'b'])
    expect(r.mau).toBe('bờ')
  })
  it('chữ số đọc bằng chữ', () => {
    expect(docLaiViet(timBai('so:4')!, chuCai)!.dapAn).toContain('bốn')
  })
  it('vần và tiếng đọc chính nó', () => {
    expect(docLaiViet(baiVan('an')!, chuCai)!.dapAn).toEqual(['an'])
    expect(docLaiViet(baiTieng('bà')!, chuCai)!.dapAn).toEqual(['bà'])
  })
  it('dấu thanh nhận cả "sắc" và "dấu sắc"', () => {
    const r = docLaiViet(timBai('dau:sac')!, chuCai)
    expect(r?.dapAn).toEqual(['dấu sắc', 'sắc'])
  })
  it('nét cơ bản không bắt đọc', () => {
    const net = TAT_CA_BAI.find((b) => b.id.startsWith('net:'))!
    expect(docLaiViet(net, chuCai)).toBeUndefined()
  })
})
