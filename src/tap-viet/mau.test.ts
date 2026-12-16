import { describe, expect, it } from 'vitest'
import { chamNet } from '../engine/cham-net.ts'
import { doDai, khungBao, layDeu, type Diem } from '../engine/net-viet.ts'
import { baiVietCuaBai, CHU_CAI, CHU_SO, DAU_THANH, khungOLi, loiGioiThieu, TAT_CA_BAI } from './mau.ts'

/** Chiều cao chữ thường cỡ vừa theo mẫu chữ của Bộ (li). */
const CAO: Record<string, number> = {}
for (const c of 'aăâceêimnoôơuưvx') CAO[c] = 2
for (const c of 'rs') CAO[c] = 2.5
CAO.t = 3
for (const c of 'dđpq') CAO[c] = 4
for (const c of 'bghkly') CAO[c] = 5
const XUONG_DUOI = new Set(['g', 'p', 'q', 'y'])

const tayBe = (ds: Diem[]) => layDeu(ds, 40).map((p, i) => ({ x: p.x + Math.sin(i * 1.7) * 0.12, y: p.y + Math.cos(i * 2.3) * 0.12 }))

describe('dữ liệu chữ viết', () => {
  it('đủ 29 chữ, 10 chữ số, 5 dấu thanh; id không trùng', () => {
    expect(CHU_CAI).toHaveLength(29)
    expect(CHU_SO).toHaveLength(10)
    expect(DAU_THANH).toHaveLength(5)
    expect(new Set(TAT_CA_BAI.map((b) => b.id)).size).toBe(TAT_CA_BAI.length)
  })

  it('chữ cao đúng số li, chữ có phần dưới mới kéo xuống dưới dòng kẻ', () => {
    for (const c of CHU_CAI) {
      const chinh = c.net.filter((n) => khungBao(n.diem).y1 - khungBao(n.diem).y0 > 0.9) // bỏ mũ, râu, dấu, chấm
      const k = khungBao(chinh.flatMap((n) => n.diem))
      const chu = c.nhan!
      const caoTren = Math.max(k.y1, 2)
      expect(Math.abs(caoTren - (XUONG_DUOI.has(chu) ? 2 : CAO[chu])), chu).toBeLessThanOrEqual(0.35)
      if (XUONG_DUOI.has(chu)) expect(k.y0, chu).toBeLessThan(-1.5)
      else expect(k.y0, chu).toBeGreaterThan(-0.3)
    }
  })

  it('chữ số cao 4 li', () => {
    for (const s of CHU_SO) {
      const k = khungBao(s.net.flatMap((n) => n.diem))
      expect(k.y1, s.id).toBeGreaterThan(3.7)
      expect(k.y1, s.id).toBeLessThan(4.35)
      expect(k.y0, s.id).toBeGreaterThan(-0.3)
    }
  })

  it('mỗi nét tô sát thì tự đạt', () => {
    for (const b of TAT_CA_BAI) for (const n of b.net) {
      const be = doDai(n.diem) > 0.3 ? tayBe(n.diem) : [n.diem[0], { x: n.diem[0].x + 0.05, y: n.diem[0].y }]
      expect(chamNet(be, n.diem, 'to').dat, b.id).toBe(true)
    }
  })

  it('khung ô li chứa trọn chữ', () => {
    for (const b of TAT_CA_BAI) {
      const k = khungBao(b.net.flatMap((n) => n.diem))
      const o = khungOLi(b)
      expect(o.x0 <= k.x0 && o.x1 >= k.x1 && o.y0 <= k.y0 && o.y1 >= k.y1, b.id).toBe(true)
    }
  })

  it('giới thiệu chữ đọc được tên các nét', () => {
    expect(loiGioiThieu(CHU_CAI[0])).toEqual(['Chữ a', 'Gồm nét cong kín và nét móc ngược'])
  })

  it('bài học lấy chữ mới và dấu mới', () => {
    const ds = baiVietCuaBai({ bai: 3, ten: '', chuMoi: ['c'], amDauMoi: ['c'], vanMoi: [], thanhMoi: ['huyen', 'sac'], tuKhoa: [], cauDoc: [] })
    expect(ds.map((b) => b.id)).toEqual(['chu:c', 'dau:huyen', 'dau:sac'])
  })
})
