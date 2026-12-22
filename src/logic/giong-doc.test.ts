import { describe, expect, it } from 'vitest'
import { chonGiong, locGiongViet, tenGiong } from './giong-doc.ts'
import { hopNhat, MAC_DINH } from './cai-dat.ts'

const g = (name: string, lang: string, voiceURI = name) => ({ name, lang, voiceURI })
const linh = g('Linh', 'vi-VN', 'com.apple.voice.compact.vi-VN.Linh')
const hoaiMy = g('Microsoft HoaiMy Online (Natural) - Vietnamese (Vietnam)', 'vi-VN')
const android = g('vi-vn-x-vic-network', 'vi_VN')
const anh = g('Samantha', 'en-US')

describe('giọng đọc', () => {
  it('chỉ lấy giọng tiếng Việt, bỏ trùng, nhận cả vi_VN của Android', () => {
    expect(locGiongViet([anh, linh, linh, android, g('Vigo', 'vii')])).toEqual([linh, android])
  })
  it('dùng giọng đã chọn; máy không có thì lấy giọng tiếng Việt đầu tiên', () => {
    expect(chonGiong([anh, linh, hoaiMy], hoaiMy.voiceURI)).toBe(hoaiMy)
    expect(chonGiong([anh, linh, hoaiMy], '')).toBe(linh)
    expect(chonGiong([anh, linh], hoaiMy.voiceURI)).toBe(linh)
    expect(chonGiong([anh], anh.voiceURI)).toBeUndefined()
  })
  it('tên gọn', () => {
    expect(tenGiong(linh)).toBe('Linh')
    expect(tenGiong(hoaiMy)).toBe('Microsoft HoaiMy (tự nhiên, cần mạng)')
    expect(tenGiong(android)).toBe('Google VIC (cần mạng)')
  })
  it('cài đặt cũ thiếu field vẫn nạp được, bỏ giá trị lạ', () => {
    expect(hopNhat({})).toMatchObject({ giongMay: '', phongCachDoc: 'thuong', dungGiongThu: true })
    expect(hopNhat({ giongMay: 5, phongCachDoc: 'toString', dungGiongThu: 'x' })).toEqual(MAC_DINH)
    expect(hopNhat({ giongMay: 'Linh', phongCachDoc: 'ke-chuyen', dungGiongThu: false }))
      .toMatchObject({ giongMay: 'Linh', phongCachDoc: 'ke-chuyen', dungGiongThu: false })
  })
})
