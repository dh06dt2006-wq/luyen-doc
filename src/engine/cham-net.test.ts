import { describe, expect, it } from 'vitest'
import netCoBan from '../../content/tap-viet/net-co-ban.json'
import { chamNet, doiCho, frechet, tinhDoDoi, tinhSao } from './cham-net.ts'
import { doDai, docPath, khungBao, layDeu, netTayThanhPath, pathThanhDiem, vietPath, type Diem } from './net-viet.ts'

/** Giả lập tay bé: lấy điểm đều trên nét mẫu, rung nhẹ có quy luật. */
function tayBe(mau: Diem[], rungLi = 0.15, n = 40): Diem[] {
  return layDeu(mau, n).map((p, i) => ({ x: p.x + Math.sin(i * 1.7) * rungLi, y: p.y + Math.cos(i * 2.3) * rungLi }))
}

describe('net-viet', () => {
  it('đọc path M/L/C/Q', () => {
    const { dau, doan } = docPath('M0 0 L1 0 Q2 0 2 1 C2 2 1 2 1 3')
    expect(dau).toEqual({ x: 0, y: 0 })
    expect(doan.map((d) => d.kieu)).toEqual(['L', 'Q', 'C'])
    expect(() => docPath('L1 1')).toThrow()
  })

  it('đường thẳng dài đúng', () => {
    expect(doDai(pathThanhDiem('M1 2 L1 0'))).toBeCloseTo(2)
  })

  it('lấy điểm đều giữ hai đầu', () => {
    const ds = layDeu(pathThanhDiem('M0 0 L4 0'), 5)
    expect(ds.map((p) => p.x)).toEqual([0, 1, 2, 3, 4])
  })
})

describe('chấm nét', () => {
  const doc = pathThanhDiem('M1 2 L1 0')
  const cong = pathThanhDiem('M1.6 1.6 C1.3 2.15 0.1 2.1 0.1 1 C0.1 -0.1 1.3 -0.15 1.7 0.45')

  it('fréchet của hai đường trùng nhau là 0', () => {
    expect(frechet(layDeu(doc, 10), layDeu(doc, 10))).toBe(0)
  })

  it('tô sát đường mờ thì đạt', () => {
    expect(chamNet(tayBe(doc), doc, 'to').dat).toBe(true)
    expect(chamNet(tayBe(cong), cong, 'to').dat).toBe(true)
  })

  it('viết ngược chiều thì báo chiều', () => {
    const kq = chamNet([...tayBe(doc)].reverse(), doc, 'to')
    expect(kq).toMatchObject({ dat: false, lyDo: 'chieu' })
    expect(chamNet([...tayBe(cong)].reverse(), cong, 'to')).toMatchObject({ dat: false, lyDo: 'chieu' })
    const kin = pathThanhDiem(netCoBan.net.find((n) => n.id === 'cong-kin')!.d)
    expect(chamNet([...tayBe(kin)].reverse(), kin, 'to')).toMatchObject({ dat: false, lyDo: 'chieu' })
  })

  it('bắt đầu sai chỗ thì báo chấm xanh', () => {
    const lech = pathThanhDiem('M3 2 L3 0')
    expect(chamNet(lech, doc, 'to')).toMatchObject({ dat: false, lyDo: 'diem-dau' })
  })

  it('viết nửa nét thì báo thiếu', () => {
    const nua = pathThanhDiem('M1 2 L1 1.1')
    expect(chamNet(nua, doc, 'to').dat).toBe(false)
  })

  it('chạm một cái thì báo ngắn', () => {
    expect(chamNet([{ x: 1, y: 2 }], doc, 'to')).toMatchObject({ dat: false, lyDo: 'ngan' })
  })

  it('sai hình thì không đạt', () => {
    const ngang = pathThanhDiem('M1 2 L3 2')
    expect(chamNet(ngang, doc, 'to').dat).toBe(false)
  })

  it('mức tự viết: dời theo nét đầu, lệch ngang vẫn đạt', () => {
    const be = doiCho(tayBe(cong), 1.6, 0.2)
    const dd = tinhDoDoi(be, cong)
    expect(chamNet(doiCho(be, dd.x, dd.y), cong, 'viet').dat).toBe(true)
  })

  it('độ khó Dễ nhận nét run tay hơn Chuẩn', () => {
    const run = tayBe(cong, 0.55)
    expect(chamNet(run, cong, 'to', 'de').diem).toBeGreaterThan(chamNet(run, cong, 'to', 'chuan').diem - 1e-9)
  })

  it('tô lệch hẳn khỏi đường mờ (song song, cách 0,6 li) thì không đạt', () => {
    const lech = pathThanhDiem('M1.6 2 L1.6 0')
    expect(chamNet(lech, doc, 'to').dat).toBe(false)
    const congLech = cong.map((p) => ({ x: p.x * 1.3, y: p.y * 1.3 }))
    expect(chamNet(congLech, cong, 'to').dat).toBe(false)
  })

  it('tô lệch nhẹ (0,25 li) vẫn đạt ở mức Dễ', () => {
    expect(chamNet(pathThanhDiem('M1.25 2 L1.25 0'), doc, 'to', 'de').dat).toBe(true)
  })

  it('ngoáy đi ngoáy lại trên nét thì không đạt', () => {
    const ngoay: Diem[] = []
    for (let k = 0; k < 4; k++) for (let i = 0; i <= 10; i++) ngoay.push({ x: 1, y: k % 2 ? i / 5 : 2 - i / 5 })
    expect(chamNet(ngoay, doc, 'to').dat).toBe(false)
  })

  it('nét chấm (dấu nặng)', () => {
    const cham = [{ x: 1, y: -0.5 }]
    expect(chamNet([{ x: 1.1, y: -0.4 }, { x: 1.15, y: -0.45 }], cham, 'to').dat).toBe(true)
    expect(chamNet([{ x: 3, y: 2 }, { x: 3.1, y: 2 }], cham, 'to').dat).toBe(false)
  })

  it('sao 1–3', () => {
    expect(tinhSao([1, 0.9])).toBe(3)
    expect(tinhSao([0.6, 0.55])).toBe(2)
    expect(tinhSao([0.1])).toBe(1)
    expect(tinhSao([0.8], 3)).toBe(2)
  })
})

describe('dữ liệu 17 nét cơ bản', () => {
  it('đủ 17 nét, id không trùng, nhóm có thật', () => {
    expect(netCoBan.net).toHaveLength(17)
    expect(new Set(netCoBan.net.map((n) => n.id)).size).toBe(17)
    const nhom = new Set(netCoBan.nhom.map((n) => n.id))
    for (const n of netCoBan.net) expect(nhom.has(n.nhom), n.id).toBe(true)
  })

  it('mỗi nét đọc được, nằm trong ô li hợp lý và tự chấm đạt chính nó', () => {
    for (const n of netCoBan.net) {
      const ds = pathThanhDiem(n.d)
      const k = khungBao(ds)
      expect(k.y1, n.id).toBeLessThanOrEqual(5.2)
      expect(k.y0, n.id).toBeGreaterThanOrEqual(-3.2)
      expect(doDai(ds), n.id).toBeGreaterThan(1)
      expect(chamNet(tayBe(ds), ds, 'to').dat, n.id).toBe(true)
    }
  })
})

describe('viết lại path, nét vẽ tay', () => {
  it('đọc rồi viết lại giữ nguyên hình', () => {
    const d = 'M1.6 1.7 C1.3 2.05 0.1 2.1 0.1 1 L1.9 1.3 Q2 2 3 2'
    expect(vietPath(docPath(d))).toBe(d)
  })

  it('nét vẽ tay thành path mượt, cùng chiều, ít điểm', () => {
    const tay = layDeu(pathThanhDiem('M1.6 1.7 C1.3 2.05 0.1 2.1 0.1 1 C0.1 -0.1 1.3 -0.15 1.7 0.45'), 80)
    const d = netTayThanhPath(tay)
    expect(d.match(/C/g)!.length).toBeLessThanOrEqual(12)
    const ds = pathThanhDiem(d)
    expect(chamNet(tay, ds, 'to').dat).toBe(true)
  })

  it('chạm một cái thành chấm', () => {
    expect(netTayThanhPath([{ x: 1, y: 2 }])).toBe('M1 2 L1 2')
  })
})
