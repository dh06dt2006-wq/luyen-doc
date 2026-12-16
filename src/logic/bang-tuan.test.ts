import { describe, expect, it } from 'vitest'
import type { BaiHoc } from '../engine/noi-dung.ts'
import { theMoi, type KetQua, type The } from './leitner.ts'
import { bayNgayQua, chuHayNham, goiYChoiCung, tomTatTuan, vanBanTomTat } from './bang-tuan.ts'

const khoa = (d: Date) => `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`
const BAY_GIO = new Date(2026, 11, 16, 12).getTime() // Thứ Tư

function the(ganNhat: KetQua[]): The {
  return { ...theMoi(0), ganNhat }
}

function bai(so: number, chuMoi: string[], tuKhoa: string[] = []): BaiHoc {
  return { bai: so, ten: `Bài ${so}`, chuMoi, amDauMoi: [], vanMoi: [], thanhMoi: [], tuKhoa, cauDoc: [] }
}

describe('Bảng tuần', () => {
  it('7 ngày, hôm nay cuối, có thứ và ngày', () => {
    const n = bayNgayQua({ '2026-12-16': 8, '2026-12-10': 5 }, BAY_GIO, khoa)
    expect(n).toHaveLength(7)
    expect(n[6]).toEqual({ khoa: '2026-12-16', thu: 'T4', ngay: '16/12', phut: 8 })
    expect(n[0]).toMatchObject({ khoa: '2026-12-10', thu: 'T5', phut: 5 })
  })

  it('chữ hay nhầm: ≥2 lần sai gần đây, tỉ lệ sai cao trước', () => {
    const bo = {
      'chu:b': the(['sai', 'sai', 'doc-lap', 'sai']),
      'chu:d': the(['sai', 'doc-lap', 'doc-lap', 'doc-lap', 'sai', 'doc-lap']),
      'tieng:bà': the(['sai', 'doc-lap']),
      'chu:a': the(['doc-lap', 'doc-lap']),
    }
    expect(chuHayNham(bo).map((x) => x.muc)).toEqual(['b', 'd'])
  })

  it('gợi ý dùng đúng chữ bé nhầm và bài sắp học, tối đa 3', () => {
    const g = goiYChoiCung(
      [{ muc: 'b', loai: 'chu', saiGanDay: 3, luot: 4 }, { muc: 'd', loai: 'chu', saiGanDay: 2, luot: 6 }],
      bai(3, ['c']), bai(2, ['b'], ['ba']),
    )
    expect(g).toHaveLength(3)
    expect(g[0]).toContain('"b"')
    expect(g[1]).toContain('"d"')
  })

  it('chưa có dữ liệu vẫn có gợi ý chung', () => {
    const tt = tomTatTuan({}, {}, [bai(1, ['a'])], 0, BAY_GIO, khoa)
    expect(tt.tongPhut).toBe(0)
    expect(tt.soNgayHoc).toBe(0)
    expect(tt.goiY.length).toBeGreaterThan(0)
  })

  it('bản chữ để gửi', () => {
    const tt = tomTatTuan({ '2026-12-16': 10, '2026-12-15': 5 }, {}, [bai(1, ['a'])], 1, BAY_GIO, khoa)
    const s = vanBanTomTat('Na', tt, 1, 76)
    expect(s).toContain('Tuần này của Na')
    expect(s).toContain('Học 2/7 ngày, tổng 15 phút')
    expect(s).toContain('Đã xong 1/76 bài')
  })
})
