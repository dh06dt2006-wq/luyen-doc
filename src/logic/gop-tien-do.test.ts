import { describe, expect, it } from 'vitest'
import { theMoi } from './leitner.ts'
import { gopTienDo } from './gop-tien-do.ts'

const the = (hop: number, lanCuoi: number) => ({ ...theMoi(0), hop, lanCuoi, dung: hop })

const IPAD = {
  phienBan: 1, loTrinh: 'chan-troi-sang-tao', baiDaXong: 5, sao: 4, phutMoiPhien: 10, nghiDen: 0,
  the: { 'chu:a': the(3, 100), 'chu:b': the(1, 200) },
  phutTheoNgay: { '2026-12-15': 10, '2026-12-16': 4 },
  tapViet: { 'net-1': 2 },
}
const IPHONE = {
  phienBan: 1, loTrinh: 'chan-troi-sang-tao', baiDaXong: 7, sao: 2, phutMoiPhien: 20, nghiDen: 999,
  the: { 'chu:b': the(2, 300), 'chu:a': the(1, 50), 'tieng:ba': the(1, 10) },
  phutTheoNgay: { '2026-12-16': 9, '2026-12-14': 6 },
  tapViet: { 'net-1': 3, 'chu-a': 1 },
}

describe('Gộp tiến độ hai máy', () => {
  it('thẻ: giữ bản trả lời gần nhất; số: lấy lớn hơn', () => {
    const { tienDo, theMoi: n } = gopTienDo(IPAD, IPHONE)
    expect(tienDo.baiDaXong).toBe(7)
    expect(tienDo.sao).toBe(4)
    expect(tienDo.the['chu:a'].hop).toBe(3) // iPad mới hơn
    expect(tienDo.the['chu:b'].hop).toBe(2) // iPhone mới hơn
    expect(tienDo.the['tieng:ba']).toBeDefined()
    expect(n).toBe(2)
    expect(tienDo.phutTheoNgay).toEqual({ '2026-12-14': 6, '2026-12-15': 10, '2026-12-16': 9 })
    expect(tienDo.tapViet).toEqual({ 'net-1': 3, 'chu-a': 1 })
  })

  it('giữ cài đặt riêng của máy này', () => {
    const { tienDo } = gopTienDo(IPAD, IPHONE)
    expect(tienDo.phutMoiPhien).toBe(10)
    expect(tienDo.nghiDen).toBe(0)
  })

  it('nhập cùng file hai lần không cộng dồn', () => {
    const mot = gopTienDo(IPAD, IPHONE).tienDo
    const hai = gopTienDo(mot, IPHONE)
    expect(hai.tienDo).toEqual(mot)
    expect(hai.theMoi).toBe(0)
  })

  it('máy mới chưa có gì thì lấy hết của máy kia', () => {
    const { tienDo } = gopTienDo(undefined, IPHONE)
    expect(tienDo.baiDaXong).toBe(7)
    expect(Object.keys(tienDo.the)).toHaveLength(3)
    expect(tienDo.phutMoiPhien).toBe(20)
  })

  it('dữ liệu hỏng không làm lỗi', () => {
    const { tienDo } = gopTienDo(IPAD, { the: 'x', baiDaXong: 'nhiều', phutTheoNgay: [1] })
    expect(tienDo.baiDaXong).toBe(5)
    expect(Object.keys(tienDo.the)).toHaveLength(2)
  })
})
