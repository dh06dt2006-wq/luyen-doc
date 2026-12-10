import { readFileSync, readdirSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import {
  docCau, docLoTrinh, docNoiDung, docTiengItGap, docTuCoHinh, docTuNgu, dungBangTieng, ganNghia, kiemTraNoiDung, taoTraCuu, type BaiHoc,
} from './noi-dung.ts'

const doc = (p: string) => readFileSync(join(__dirname, '../../content', p), 'utf8')
const nd = docNoiDung({ chuCai: doc('chu-cai.csv'), amDau: doc('am-dau.csv'), van: doc('van.csv'), thanh: doc('thanh.csv') })
const loTrinh: Record<string, BaiHoc[]> = Object.fromEntries(
  readdirSync(join(__dirname, '../../content/lo-trinh'))
    .filter((f) => f.endsWith('.csv'))
    .map((f) => [f, docLoTrinh(doc(`lo-trinh/${f}`))]),
)
const bang = dungBangTieng(nd)
const tuNgu = docTuNgu(doc('tu-ngu.csv')).flatMap((n) => n.tu)
const tiengItGap = docTiengItGap(doc('tieng-it-gap.csv'))
const cau = docCau(doc('cau.csv'))
const tuCoHinh = docTuCoHinh(doc('tu-khoa.csv'))

describe('dữ liệu nội dung trong content/', () => {
  it('có lộ trình mặc định Chân trời sáng tạo', () => {
    expect(loTrinh['chan-troi-sang-tao.csv']?.length).toBe(76)
  })

  it('không có lỗi', () => {
    expect(kiemTraNoiDung(nd, bang, loTrinh, tuCoHinh, { tuNgu, tiengItGap, cau })).toEqual([])
  })

  it('kho tiếng có nghĩa đủ lớn, có ví dụ và hình', () => {
    const b = dungBangTieng(nd)
    ganNghia(b, { tuThongDung: [...tuNgu, ...cau], tiengItGap, tuCoHinh })
    const tra = taoTraCuu(b)
    expect(b.filter((t) => t.muc === 'thong_dung').length).toBeGreaterThan(1400)
    expect(tra.get('gà')).toMatchObject({ muc: 'thong_dung', viDu: 'con gà', hinh: '🐔' })
    expect(tra.get('cam')).toMatchObject({ viDu: 'quả cam' })
    expect(tra.get('gững')?.muc).toBe('khong')
    expect(tra.get('cã')?.muc).toBe('khong')
    expect(cau.length).toBeGreaterThan(150)
  })

  it('bắt được tiếng thô tục hoặc không ghép được trong kho từ', () => {
    const loi = kiemTraNoiDung(nd, bang, {}, [], { tuNgu: ['đít', 'con gà', 'bàc'] })
    expect(loi.some((l) => l.includes('không hợp với bé'))).toBe(true)
    expect(loi.some((l) => l.includes('"bàc"'))).toBe(true)
    expect(loi).toHaveLength(2)
  })

  it('có 29 chữ cái, 6 thanh, và không có "q", "p" đứng riêng trong làn âm đầu', () => {
    expect(nd.chuCai).toHaveLength(29)
    expect(nd.thanh).toHaveLength(6)
    const am = nd.amDau.map((a) => a.am)
    expect(am).toContain('qu')
    expect(am).not.toContain('q')
    expect(am).not.toContain('p')
  })

  it('mọi tiếng là duy nhất và ở dạng NFC', () => {
    const ds = bang.map((t) => t.tieng)
    expect(new Set(ds).size).toBe(ds.length)
    expect(ds.every((t) => t === t.normalize('NFC'))).toBe(true)
  })

  it('tra ngược tiếng → âm đầu, vần, thanh', () => {
    const tra = taoTraCuu(bang)
    expect(tra.get('bà')).toMatchObject({ amDau: 'b', van: 'a', thanh: 'huyen' })
    expect(tra.get('gì')).toMatchObject({ amDau: 'gi', van: 'i', thanh: 'huyen' })
    expect(tra.get('quả')).toMatchObject({ amDau: 'qu', van: 'a', thanh: 'hoi' })
    expect(tra.get('bàc')).toBeUndefined()
  })

  it('kiểm tra lộ trình bắt được tiếng dùng âm chưa học', () => {
    const sai: BaiHoc[] = [{ bai: 1, ten: 'thử', chuMoi: ['a'], amDauMoi: [], vanMoi: ['a'], thanhMoi: [], tuKhoa: ['bà'], cauDoc: [] }]
    const loi = kiemTraNoiDung(nd, bang, { thu: sai })
    expect(loi.some((l) => l.includes('âm đầu "b"') && l.includes('thanh "huyen"'))).toBe(true)
  })

  it('kiểm tra cả câu đọc', () => {
    const sai: BaiHoc[] = [{ bai: 1, ten: 'thử', chuMoi: ['a'], amDauMoi: ['b'], vanMoi: ['a'], thanhMoi: [], tuKhoa: [], cauDoc: ['ba ca.'] }]
    const loi = kiemTraNoiDung(nd, bang, { thu: sai })
    expect(loi).toEqual(['thu bài 1: tiếng "ca" dùng âm đầu "c" chưa học tới bài này'])
  })
})
