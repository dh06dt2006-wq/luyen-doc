import { describe, expect, it } from 'vitest'
import { datDauThanh, laVanTac } from './thanh.ts'

describe('đặt dấu thanh', () => {
  it.each([
    ['a', 'huyen', 'à'],
    ['an', 'huyen', 'àn'],
    ['ai', 'sac', 'ái'], // hai nguyên âm, không âm cuối → nguyên âm đầu
    ['ia', 'sac', 'ía'],
    ['ua', 'sac', 'úa'],
    ['ưa', 'nga', 'ữa'], // có ư → dấu trên ư
    ['ưu', 'sac', 'ứu'],
    ['ươi', 'huyen', 'ười'], // ươ → dấu trên ơ
    ['ươu', 'nang', 'ượu'],
    ['uôi', 'sac', 'uối'],
    ['iêu', 'huyen', 'iều'],
    ['uyên', 'huyen', 'uyền'],
    ['oan', 'sac', 'oán'], // có âm cuối → nguyên âm cuối của cụm
    ['oai', 'huyen', 'oài'], // ba nguyên âm → giữa
    ['uyu', 'hoi', 'uỷu'],
    ['ooc', 'sac', 'oóc'],
    ['ac', 'nang', 'ạc'],
  ] as const)('%s + %s = %s', (van, thanh, kq) => {
    expect(datDauThanh(van, thanh)).toBe(kq)
  })

  it('oa, oe, uy theo kiểu mới và kiểu cũ', () => {
    expect(datDauThanh('oa', 'huyen', 'moi')).toBe('oà')
    expect(datDauThanh('oa', 'huyen', 'cu')).toBe('òa')
    expect(datDauThanh('oe', 'hoi', 'moi')).toBe('oẻ')
    expect(datDauThanh('uy', 'hoi', 'moi')).toBe('uỷ')
    expect(datDauThanh('uy', 'hoi', 'cu')).toBe('ủy')
  })

  it('kết quả là Unicode NFC', () => {
    const t = datDauThanh('ê', 'sac')
    expect(t).toBe(t.normalize('NFC'))
    expect([...t]).toHaveLength(1)
  })

  it('nhận ra vần tắc', () => {
    expect(['ap', 'at', 'ac', 'ach', 'iêt', 'uôc'].every(laVanTac)).toBe(true)
    expect(['an', 'ang', 'anh', 'ai'].some(laVanTac)).toBe(false)
  })
})
