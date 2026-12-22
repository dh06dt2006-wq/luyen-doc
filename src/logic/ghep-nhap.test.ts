import { describe, expect, it } from 'vitest'
import { ghepNhap } from './ghep-nhap.ts'

const cau = (...d: string[]) => `cau,da_duyet\n${d.join('\n')}\n`
const GOC = cau('bà bế bé,', 'bé có bò,', 'bò có cỏ,')

describe('ghép bản nháp với bản mới trên GitHub', () => {
  it('GitHub không đổi: giữ nguyên bản nháp', () => {
    const nhap = cau('bé có bò,co', 'bà bế bé,')
    expect(ghepNhap('cau.csv', GOC, nhap, GOC)).toEqual({ noiDung: nhap, luuY: [] })
  })
  it('giữ câu mới trên GitHub, vẫn mang theo chỗ ba mẹ thêm, sửa, xoá', () => {
    const nhap = cau('bà bế bé,co', 'bò có cỏ,', 'mẹ ru bé,co')
    const moi = cau('bà bế bé,', 'bé có bò,', 'cò có cá,', 'bò có cỏ,')
    expect(ghepNhap('cau.csv', GOC, nhap, moi)).toEqual({
      noiDung: cau('bà bế bé,co', 'cò có cá,', 'bò có cỏ,', 'mẹ ru bé,co'), luuY: [],
    })
  })
  it('từ ngữ: ghép từng từ trong cùng một nhóm', () => {
    const t = (tu: string, d = '') => `nhom,tu,da_duyet\ngia đình,${tu},${d}\n`
    expect(ghepNhap('tu-ngu.csv', t('ba|mẹ|ông'), t('ba|mẹ|cô', 'co'), t('ba|mẹ|ông|bà')).noiDung).toBe(t('ba|mẹ|bà|cô', 'co'))
  })
  it('hai bên sửa cùng một ô: giữ bản ba mẹ và báo để xem lại', () => {
    const t = (h: string) => `tu,hinh\nbà,${h}\n`
    const kq = ghepNhap('tu-khoa.csv', t('👵'), t('🧓'), t('👩'))
    expect(kq.noiDung).toBe(t('🧓'))
    expect(kq.luuY).toHaveLength(1)
  })
  it('một bên xoá, một bên sửa: không làm mất dòng, có báo', () => {
    const a = ghepNhap('cau.csv', GOC, cau('bà bế bé,', 'bò có cỏ,'), cau('bà bế bé,', 'bé có bò,co', 'bò có cỏ,'))
    expect(a.noiDung).toContain('bé có bò,co')
    expect(a.luuY).toHaveLength(1)
    const b = ghepNhap('cau.csv', GOC, cau('bà bế bé,', 'bé có bò,co', 'bò có cỏ,'), cau('bà bế bé,', 'bò có cỏ,'))
    expect(b.noiDung).toContain('bé có bò,co')
    expect(b.luuY).toHaveLength(1)
  })
  it('lộ trình: chèn bài ở hai bên thì đánh số lại', () => {
    const lt = (...ten: string[]) => `bai,ten,tu_khoa\n${ten.map((t, i) => `${i + 1},${t},`).join('\n')}\n`
    const kq = ghepNhap('lo-trinh/x.csv', lt('A', 'B', 'C'), lt('A', 'Của ba mẹ', 'B', 'C'), lt('A', 'B', 'Mới', 'C'))
    expect(kq).toEqual({ noiDung: lt('A', 'Của ba mẹ', 'B', 'Mới', 'C'), luuY: [] })
  })
  it('ba mẹ đổi thứ tự bài thì giữ thứ tự của ba mẹ', () => {
    const lt = (...ten: string[]) => `bai,ten,tu_khoa\n${ten.map((t, i) => `${i + 1},${t},`).join('\n')}\n`
    expect(ghepNhap('lo-trinh/x.csv', lt('A', 'B', 'C'), lt('B', 'A', 'C'), lt('A', 'B', 'C', 'D')).noiDung).toBe(lt('B', 'A', 'C', 'D'))
  })
  it('bản đã xuất bản và merge xong thì ghép lại không còn gì khác', () => {
    const nhap = cau('bà bế bé,co', 'bò có cỏ,', 'mẹ ru bé,co')
    const web = ghepNhap('cau.csv', GOC, nhap, cau('bà bế bé,', 'bé có bò,', 'cò có cá,', 'bò có cỏ,')).noiDung
    expect(ghepNhap('cau.csv', GOC, nhap, web)).toEqual({ noiDung: web, luuY: [] })
  })
})
