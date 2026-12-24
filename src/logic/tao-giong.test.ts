import { readFileSync } from 'node:fs'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import type { DuLieuApp } from '../du-lieu.ts'
import { cacKhung, catMp3 } from '../lib/cat-mp3.ts'
import { lapDanhSachThu } from './danh-sach-thu.ts'
import { khoaAm } from './kho-thu-am.ts'
import { chayHang, goiFpt, LoiDung, timChuThieu, vanBanDoc } from './tao-giong.ts'

const dl = JSON.parse(readFileSync(new URL('../../public/data/noi-dung.json', import.meta.url), 'utf8')) as DuLieuApp
const LT = 'chan-troi-sang-tao'

describe('tìm từ, câu chưa có giọng', () => {
  const co = new Set(lapDanhSachThu(dl, LT).flatMap((n) => n.muc.map((m) => khoaAm(m.chu))))
  const daCo = (c: string) => co.has(khoaAm(c))

  it('đã đủ giọng thì không còn gì', () => {
    expect(timChuThieu(lapDanhSachThu(dl, LT), daCo, ['Đây là'])).toEqual([])
  })
  it('thêm câu vào bài học thì chỉ câu mới bị thiếu', () => {
    const bai = dl.loTrinh[LT]
    const moi = { ...dl, loTrinh: { ...dl.loTrinh, [LT]: bai.map((b, i) => (i === 5 ? { ...b, cauDoc: [...b.cauDoc, 'bà có cá cờ to'] } : b)) } }
    expect(timChuThieu(lapDanhSachThu(moi, LT), daCo).flatMap((n) => n.chu)).toEqual(['bà có cá cờ to'])
  })
  it('câu của tính năng mới lấy từ sổ ghi, không trùng', () => {
    expect(timChuThieu(lapDanhSachThu(dl, LT), daCo, ['Trò mới nè', 'trò mới nè', 'bờ'])).toMatchObject([{ id: 'da-nghe', chu: ['Trò mới nè'] }])
  })
})

it('viết chữ gửi FPT sao cho đọc đúng', () => {
  expect(['Chữ g, r, k', 'Vần có ng, nh', 'Vần ac', 'Chữ nhám h', 'Chữ này không mang dấu'].map(vanBanDoc))
    .toEqual(['Chữ gờ, rờ, cờ.', 'Vần có ngờ, nhờ.', 'Vần ác.', 'Chữ nhám hờ.', 'Chữ này không mang dấu.'])
  expect(['bé có bò', 'Đây là', 'ac', 'ich', 'i', 'bà', 'Con giỏi lắm!', 'Chữ h', 'Chữ k', 'Chữ ê'].map(vanBanDoc))
    .toEqual(['Bé có bò.', 'Đây là,', 'ác.', 'ích', 'y..', 'bà.', 'Con giỏi lắm!', 'Chữ hờ.', 'Chữ cờ.', 'Chữ ê.'])
})

describe('gọi FPT', () => {
  const tra = (status: number) => new Response(status === 200 ? new Uint8Array([1]) : 'x', { status, headers: { 'content-type': 'audio/mpeg' } })
  const cho = async () => {}
  beforeEach(() => vi.unstubAllGlobals())

  it('quá tải thì chờ rồi thử lại', async () => {
    const f = vi.fn().mockResolvedValueOnce(tra(429)).mockResolvedValueOnce(tra(200))
    vi.stubGlobal('fetch', f)
    expect(await goiFpt('bà', 'k', { cho })).toHaveLength(1)
    expect(f).toHaveBeenCalledTimes(2)
  })
  it('sai khoá thì dừng cả hàng, không gọi tiếp cho từng chữ', async () => {
    const f = vi.fn(async () => tra(401))
    vi.stubGlobal('fetch', f)
    const kq = await chayHang(['a', 'b', 'c'], async (c) => { await goiFpt(c, 'k', { cho }) }, new AbortController().signal, 1)
    expect(f).toHaveBeenCalledTimes(1)
    expect(kq).toMatchObject({ xong: 0, loi: [], dung: expect.stringContaining('khoá') })
  })
  it('một chữ lỗi thì vẫn làm các chữ sau', async () => {
    const kq = await chayHang(['a', 'b', 'c'], async (c) => { if (c === 'b') throw new Error('hỏng') }, new AbortController().signal, 1)
    expect(kq).toEqual({ xong: 2, loi: [{ chu: 'b', bao: 'hỏng' }], dung: undefined })
    expect(new LoiDung('x')).toBeInstanceOf(Error)
  })
})

it('cắt MP3 theo khung, bỏ khung thông tin', () => {
  // MPEG2 Layer III, 64 kbps, 24 kHz: khung 192 byte, 24 ms.
  const khung = (n: number) => { const k = new Uint8Array(192).fill(n); k.set([0xff, 0xf3, 0x84, 0xc4]); return k }
  const tt = khung(0); tt.set([...'Xing'].map((c) => c.charCodeAt(0)), 13)
  const file = new Uint8Array(192 * 51)
  file.set(tt)
  for (let i = 0; i < 50; i++) file.set(khung(i + 1), 192 * (i + 1))
  expect(cacKhung(file)).toHaveLength(50)
  const { du, giay } = catMp3(file, 0.24, 0.48)
  expect(du[4]).toBe(10) // khung thứ 10 (dư một khung trước 0,24 giây)
  expect(du.length).toBe(192 * 12)
  expect(giay).toBeCloseTo(0.288)
})
