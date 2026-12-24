import { describe, expect, it } from 'vitest'
import type { BaiHoc, Tieng } from '../engine/noi-dung.ts'
import { amDeTim, canKhoa, hetGioNgay, khungMoKeTiep, nhiemVuNgoai, sangMai, trongKhungGio, VIEC_VAN_DONG } from './gio-hoc.ts'

const bai = (n: number, amDauMoi: string[]): BaiHoc => ({ bai: n, ten: `Bài ${n}`, chuMoi: [], amDauMoi, vanMoi: [], thanhMoi: [], tuKhoa: [], cauDoc: [] })
const tieng = (t: string, amDau: string): Tieng => ({ tieng: t, amDau, van: 'a', thanh: 'ngang', muc: 'thong_dung' })
const dl = {
  amDau: [{ am: 'b', tenDoc: 'bờ', loai: 'don' as const, tuViDu: 'bé', hinh: '' }, { am: 'm', tenDoc: 'mờ', loai: 'don' as const, tuViDu: 'mẹ', hinh: '' }],
  tieng: [tieng('bò', 'b'), tieng('bà', 'b'), tieng('mèo', 'm'), tieng('mũ', 'm'), tieng('cá', 'c')],
  tuCoHinh: [{ tu: 'bò', hinh: '🐄' }, { tu: 'mèo', hinh: '🐈' }, { tu: 'mũ len', hinh: '🧢' }, { tu: 'cá', hinh: '🐟' }],
}
const dsBai = [bai(1, []), bai(2, ['b']), bai(3, []), bai(4, ['m'])]

describe('Giờ học lành mạnh', () => {
  it('giới hạn cả ngày, 0 là không giới hạn', () => {
    expect(hetGioNgay(19, 20)).toBe(false)
    expect(hetGioNgay(20, 20)).toBe(true)
    expect(hetGioNgay(500, 0)).toBe(false)
  })

  it('nghỉ tới 6 giờ sáng hôm sau theo giờ máy', () => {
    const t = new Date(sangMai(new Date(2026, 11, 31, 20, 15)))
    expect([t.getFullYear(), t.getMonth(), t.getDate(), t.getHours(), t.getMinutes()]).toEqual([2027, 0, 1, 6, 0])
  })

  it('âm để tìm là âm đầu mới nhất bé đã học hoặc đang học', () => {
    expect(amDeTim(dl, dsBai, 0)).toBeUndefined() // mới bài 1: chưa có âm đầu
    expect(amDeTim(dl, dsBai, 1)?.am).toBe('b') // đang học bài 2
    const m = amDeTim(dl, dsBai, 3)
    expect(m?.tenDoc).toBe('mờ')
    expect(m?.viDu.map((v) => v.tu)).toEqual(['mèo', 'mũ len'])
  })

  it('nhiệm vụ có việc tìm đồ vật theo âm và một việc vận động', () => {
    const nv = nhiemVuNgoai(amDeTim(dl, dsBai, 3), 0)
    expect(nv.loi[0]).toBe('Con đi tìm 3 đồ vật có âm mờ')
    expect(nv.loi.slice(1, 4)).toEqual(['Như là', 'mèo', 'mũ len'])
    expect(nv.dong).toHaveLength(2)
    expect(nv.dong[1].chu).toBe(VIEC_VAN_DONG[0].loi)
  })

  it('chưa học âm đầu thì chỉ có việc vận động', () => {
    const nv = nhiemVuNgoai(undefined, VIEC_VAN_DONG.length + 1)
    expect(nv.dong).toHaveLength(1)
    expect(nv.loi).toEqual([VIEC_VAN_DONG[1].loi])
  })

  it('khung giờ được học', () => {
    expect(trongKhungGio(0, 24, new Date(2026, 0, 1, 23, 30))).toBe(true)
    expect(trongKhungGio(7, 20, new Date(2026, 0, 1, 6, 59))).toBe(false)
    expect(trongKhungGio(7, 20, new Date(2026, 0, 1, 7, 0))).toBe(true)
    expect(trongKhungGio(7, 20, new Date(2026, 0, 1, 20, 0))).toBe(false)
    expect(new Date(khungMoKeTiep(7, new Date(2026, 0, 1, 5))).getHours()).toBe(7)
    expect(new Date(khungMoKeTiep(7, new Date(2026, 0, 1, 21))).getDate()).toBe(2)
  })

  it('khoá theo giới hạn ngày / khung giờ, trừ khi đang nghỉ hoặc ba mẹ cho học tiếp', () => {
    const t = { phutMoiNgay: 20, gioHocLai: 6, gioTu: 7, gioDen: 20, nghiDen: 0 }
    const toi = new Date(2026, 0, 1, 21, 0)
    expect(canKhoa(t, 5, new Date(2026, 0, 1, 9))).toBeUndefined()
    expect(canKhoa(t, 5, toi)?.lyDo).toBe('khung')
    const ngay = canKhoa(t, 20, new Date(2026, 0, 1, 9))
    expect(ngay?.lyDo).toBe('ngay')
    expect(new Date(ngay!.den).getHours()).toBe(7) // mở lại theo giờ muộn hơn: 6 giờ hay khung 7 giờ
    expect(canKhoa({ ...t, boQuaDen: toi.getTime() + 1 }, 5, toi)).toBeUndefined()
    expect(canKhoa({ ...t, nghiDen: toi.getTime() + 1 }, 5, toi)).toBeUndefined()
  })
})
