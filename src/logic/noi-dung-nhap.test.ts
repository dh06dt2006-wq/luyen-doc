import { readFileSync } from 'node:fs'
import { afterEach, describe, expect, it, vi } from 'vitest'
import type { DuLieuApp } from '../du-lieu.ts'
import { apDungNhap, demThayDoi, docBang, donNhap, kiemTraNhap, layGocNhap, layNhap, luuNhap } from './noi-dung-nhap.ts'

const dl = JSON.parse(readFileSync(new URL('../../public/data/noi-dung.json', import.meta.url), 'utf8')) as DuLieuApp
const goc = (f: string) => readFileSync(new URL(`../../content/${f}`, import.meta.url), 'utf8')

describe('bản nháp nội dung', () => {
  it('bảng gốc không có lỗi', () => {
    expect(kiemTraNhap(dl, { 'cau.csv': goc('cau.csv'), 'tu-ngu.csv': goc('tu-ngu.csv') })).toEqual([])
  })
  it('báo tiếng viết sai trong câu nháp', () => {
    const loi = kiemTraNhap(dl, { 'cau.csv': 'cau,da_duyet\nbà bế bée,\n' })
    expect(loi.join()).toMatch(/cau\.csv: tiếng "bée"/)
  })
  it('báo lộ trình đánh số sai', () => {
    const lt = goc('lo-trinh/chan-troi-sang-tao.csv').replace('\n2,', '\n5,')
    expect(kiemTraNhap(dl, { 'lo-trinh/chan-troi-sang-tao.csv': lt }).join()).toMatch(/số bài phải là 2/)
  })
  it('áp nháp: câu mới có mặt, tiếng của từ mới thành thông dụng', () => {
    const t = dl.tieng.find((x) => x.muc !== 'thong_dung' && x.tieng.length === 3 && !x.tieng.includes('y'))!
    const moi = apDungNhap(dl, { 'cau.csv': `cau,da_duyet\n"bé, ${t.tieng}",co\n` })
    expect(moi.cau).toEqual([`bé, ${t.tieng}`])
    expect(moi.tieng.find((x) => x.tieng === t.tieng)!.muc).toBe('thong_dung')
    expect(dl.tieng.find((x) => x.tieng === t.tieng)!.muc).not.toBe('thong_dung')
  })
  it('đọc bảng giữ tên cột, đếm thay đổi', () => {
    expect(docBang('tu,hinh\nbà,👵\n').cot).toEqual(['tu', 'hinh'])
    expect(demThayDoi('a\nb\nc', 'a\nc\nd\ne')).toEqual({ them: 2, bo: 1 })
  })
})

describe('web có bản mới khi đang có nháp', () => {
  afterEach(() => vi.unstubAllGlobals())
  it('ghép nháp vào bản mới; nháp đã lên web thì tự xoá', async () => {
    const kho = new Map<string, string>()
    vi.stubGlobal('localStorage', {
      getItem: (k: string) => kho.get(k) ?? null, setItem: (k: string, v: string) => kho.set(k, v), removeItem: (k: string) => kho.delete(k),
    })
    const web: Record<string, string> = {
      'cau.csv': 'cau,da_duyet\nbà bế bé,\ncò có cá,\n',
      'tu-khoa.csv': 'tu,hinh\nbà,🧓\nbé,👶\n',
    }
    vi.stubGlobal('fetch', async (u: string) => new Response(web[u.split('/csv/')[1]]))
    luuNhap('cau.csv', 'cau,da_duyet\nbà bế bé,co\n', 'cau,da_duyet\nbà bế bé,\n')
    luuNhap('tu-khoa.csv', 'tu,hinh\nbà,🧓\n', 'tu,hinh\nbà,👵\n')
    expect(await donNhap({ loTrinh: {} })).toEqual(['cau.csv'])
    expect(layNhap('cau.csv')).toBe('cau,da_duyet\nbà bế bé,co\ncò có cá,\n')
    expect(layGocNhap('cau.csv')).toBe(web['cau.csv'])
    expect(kho.size).toBe(2)
  })
})
