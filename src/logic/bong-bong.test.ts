import { describe, expect, it } from 'vitest'
import {
  cacMucChoi, chonNhieu, chuBongTiep, heSoCo, tachDanhSach, dichTiep, diemSau, hopNhatBongBong, ketThuc, MAC_DINH_BONG_BONG, tocDoLuot, viTriNgang,
} from './bong-bong.ts'
import { hopNhat } from './cai-dat.ts'

const rngCo = (...ds: number[]) => { let i = 0; return () => ds[i++ % ds.length] }

describe('điểm và kết thúc', () => {
  it('đúng +1, sai −1 khi bật trừ điểm, sai giữ nguyên khi tắt', () => {
    expect(diemSau(0, true, { truDiem: true })).toBe(1)
    expect(diemSau(0, false, { truDiem: true })).toBe(-1)
    expect(diemSau(3, false, { truDiem: false })).toBe(3)
  })
  it('mặc định: 10 điểm thắng, âm 10 điểm thua', () => {
    const ch = MAC_DINH_BONG_BONG
    expect(ketThuc(9, ch)).toBeUndefined()
    expect(ketThuc(10, ch)).toBe('thang')
    expect(ketThuc(-9, ch)).toBeUndefined()
    expect(ketThuc(-10, ch)).toBe('thua')
  })
  it('diemThua = 0 thì không bao giờ thua', () => {
    expect(ketThuc(-100, { diemThang: 10, diemThua: 0 })).toBeUndefined()
  })
})

describe('tốc độ mỗi lượt', () => {
  it('bé chọn: giữ tốc độ bé đang chọn', () => {
    expect(tocDoLuot({ cheDoTocDo: 'be-chon', diemThang: 10 }, 'nhanh', 0)).toBe('nhanh')
  })
  it('nhanh dần theo điểm', () => {
    const ch = { cheDoTocDo: 'nhanh-dan' as const, diemThang: 9 }
    expect(tocDoLuot(ch, 'cham', -3)).toBe('cham')
    expect(tocDoLuot(ch, 'cham', 3)).toBe('vua')
    expect(tocDoLuot(ch, 'cham', 6)).toBe('nhanh')
  })
  it('ngẫu nhiên lấy từ 3 mức', () => {
    expect(tocDoLuot({ cheDoTocDo: 'ngau-nhien', diemThang: 10 }, 'cham', 0, () => 0.99)).toBe('nhanh')
    expect(tocDoLuot({ cheDoTocDo: 'ngau-nhien', diemThang: 10 }, 'nhanh', 0, () => 0)).toBe('cham')
  })
})

describe('thả bóng', () => {
  it('trên màn chưa có chữ cần tìm thì quả tiếp chắc chắn là chữ đó', () => {
    expect(chuBongTiep('b', ['d', 'p'], ['d'], () => 0.99)).toBe('b')
  })
  it('đã có chữ cần tìm thì có thể thả chữ nhiễu', () => {
    expect(chuBongTiep('b', ['d', 'p'], ['b'], rngCo(0.99, 0.6))).toBe('p')
  })
  it('vị trí ngang nằm trong màn', () => {
    for (let i = 0; i < 50; i++) {
      const x = viTriNgang([10, 50], 30)
      expect(x).toBeGreaterThanOrEqual(2); expect(x).toBeLessThanOrEqual(68)
    }
  })
  it('tránh chỗ quả vừa thả khi còn chỗ', () => {
    expect(Math.abs(viTriNgang([10], 25, rngCo(0.1, 0.1, 0.9)) - 10)).toBeGreaterThanOrEqual(25)
  })
  it('chữ nhiễu ưu tiên chữ dễ lẫn, không có chữ cần tìm', () => {
    const ds = chonNhieu('b', ['a', 'b', 'c', 'd', 'e', 'p', 'q'], [['b', 'd', 'p']], 3)
    expect(ds).not.toContain('b')
    expect(ds.slice(0, 2).sort()).toEqual(['d', 'p'])
  })
  it('chữ cần tìm lượt sau khác lượt trước', () => {
    const ds = [{ chu: 'a' }, { chu: 'b' }]
    for (let i = 0; i < 20; i++) expect(dichTiep(ds, 'a').chu).toBe('b')
    expect(dichTiep([{ chu: 'a' }], 'a').chu).toBe('a')
  })
})

describe('cấu hình', () => {
  it('bỏ giá trị lạ, giữ giá trị hợp lệ', () => {
    const c = hopNhatBongBong({ diemThang: 7, diemThua: 5, truDiem: false, cheDoTocDo: 'xxx', nguonChu: 'tat-ca', soBong: 6, hienChu: 'co' })
    expect(c.diemThang).toBe(10)
    expect(c.diemThua).toBe(5)
    expect(c.truDiem).toBe(false)
    expect(c.cheDoTocDo).toBe('be-chon')
    expect(c.nguonChu).toBe('tat-ca')
    expect(c.soBong).toBe(6)
    expect(c.hienChu).toBe(false)
  })
  it('nằm trong cài đặt của bé; dữ liệu cũ chưa có vẫn nạp mặc định', () => {
    expect(hopNhat({}).bongBong).toEqual(MAC_DINH_BONG_BONG)
    expect(hopNhat({ bongBong: { diemThang: 20 } }).bongBong.diemThang).toBe(20)
  })
})

describe('danh sách ba mẹ tự nhập', () => {
  const chuCai = [{ chu: 'b', tenAm: 'bờ', tenChu: 'bê' }, { chu: 'd', tenAm: 'dờ', tenChu: 'dê' }, { chu: 'a', tenAm: 'a', tenChu: 'a' }]
  it('tách theo dấu phẩy / xuống dòng, viết thường, bỏ trùng, giữ từ hai tiếng', () => {
    expect(tachDanhSach(' B, bà;bà\ncon   mèo,, ')).toEqual(['b', 'bà', 'con mèo'])
  })
  it('chữ cái đọc theo âm, tiếng/từ đọc nguyên', () => {
    const ds = cacMucChoi({ nguonChu: 'tu-nhap', danhSachNhap: ['b', 'bà', 'con mèo'], docTheo: 'am' }, chuCai, chuCai)
    expect(ds).toEqual([
      { chu: 'b', doc: 'bờ', laChuCai: true },
      { chu: 'bà', doc: 'bà', laChuCai: false },
      { chu: 'con mèo', doc: 'con mèo', laChuCai: false },
    ])
  })
  it('ít hơn 2 mục thì dùng chữ đã học', () => {
    const ds = cacMucChoi({ nguonChu: 'tu-nhap', danhSachNhap: ['bà'], docTheo: 'ten' }, chuCai, chuCai.slice(0, 2))
    expect(ds.map((m) => m.doc)).toEqual(['bê', 'dê'])
  })
  it('lưu trong cài đặt, bỏ mục không phải chữ', () => {
    expect(hopNhat({ bongBong: { nguonChu: 'tu-nhap', danhSachNhap: ['Bà', 3, 'bà', 'cá'] } }).bongBong.danhSachNhap).toEqual(['bà', 'cá'])
  })
  it('chữ dài thì nhỏ lại', () => {
    expect(heSoCo('b')).toBe(1)
    expect(heSoCo('bà')).toBe(0.75)
    expect(heSoCo('nghỉ')).toBeCloseTo(0.375)
    expect(heSoCo('con mèo')).toBe(0.5)
  })
})
