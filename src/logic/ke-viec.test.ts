import { describe, expect, it } from 'vitest'
import type { BaiHoc } from '../engine/noi-dung.ts'
import { keViec } from './ke-viec.ts'

const bai = (n: number, chuMoi: string[], amDauMoi: string[] = []): BaiHoc => ({ bai: n, ten: '', chuMoi, amDauMoi, vanMoi: [], thanhMoi: [], tuKhoa: [], cauDoc: [] })
const ds = [bai(1, ['a']), bai(2, ['b'], ['b']), bai(3, [], ['ch', 'kh'])]

describe('Kệ việc của con', () => {
  it('bài kế, ôn tập (nếu có), tập viết, một việc vui; tối đa 4', () => {
    const k = keViec({ dsBai: ds, baiDaXong: 2, soCanOn: 12, ngay: new Date(2026, 11, 16) })
    expect(k.map((v) => v.man).slice(0, 3)).toEqual(['hanh-trinh', 'on-tap', 'tap-viet'])
    expect(k).toHaveLength(4)
    expect(k[0].phu).toBe('Bài 3: ch kh')
    expect(k[1].phu).toBe('8 chữ')
  })

  it('không có gì cần ôn thì không bày ô Ôn tập', () => {
    const k = keViec({ dsBai: ds, baiDaXong: 0, soCanOn: 0, ngay: new Date(2026, 11, 16) })
    expect(k.map((v) => v.man)).not.toContain('on-tap')
    expect(k[0].phu).toBe('Bài 1: a')
  })

  it('việc vui đổi theo ngày', () => {
    const a = keViec({ dsBai: ds, baiDaXong: 9, soCanOn: 0, ngay: new Date(2026, 11, 16) })
    const b = keViec({ dsBai: ds, baiDaXong: 9, soCanOn: 0, ngay: new Date(2026, 11, 17) })
    expect(a[a.length - 1].man).not.toBe(b[b.length - 1].man)
    expect(a[0].phu).toBe('Học lại bài con thích') // học hết lộ trình
  })
})
