import { existsSync, readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { CACHE_ANH, doMB, taiNhieu, tongByte, type TepAnh } from './tai-san.ts'

const ds: TepAnh[] = Array.from({ length: 30 }, (_, i) => ({ duong: `/anh/${i}.webp`, byte: 1000 }))
const goc = new URL('../../', import.meta.url)

describe('tải sẵn ảnh', () => {
  it('danh sách sinh lúc build khớp với ảnh trong kho, dùng đúng cache của service worker', () => {
    const tep = JSON.parse(readFileSync(new URL('public/data/anh.json', goc), 'utf8')) as [string, number][]
    expect(tep.length).toBeGreaterThan(300)
    for (const [d, b] of tep) { expect(existsSync(new URL(`public/anh/${d}`, goc)), d).toBe(true); expect(b).toBeGreaterThan(0) }
    const cauHinh = readFileSync(new URL('vite.config.ts', goc), 'utf8')
    expect(cauHinh).toContain(`cacheName: '${CACHE_ANH}'`)
    expect(Number(cauHinh.match(/maxEntries: (\d+)/)![1])).toBeGreaterThan(tep.length)
  })
  it('tải đủ mọi ảnh, không quá số ảnh cùng lúc, ảnh lỗi một lần thì thử lại', async () => {
    let dang = 0, dinh = 0
    const loi = new Set(['/anh/3.webp', '/anh/20.webp'])
    const xong: string[] = []
    const con = await taiNhieu(ds, (t) => xong.push(t.duong), undefined, async (t) => {
      dinh = Math.max(dinh, ++dang)
      await new Promise((r) => setTimeout(r, 1))
      dang--
      if (loi.delete(t.duong)) throw new Error()
    }, 4)
    expect(con).toBe(0)
    expect(new Set(xong).size).toBe(30)
    expect(dinh).toBeLessThanOrEqual(4)
  })
  it('mất mạng thì dừng sớm và báo còn thiếu; bấm dừng thì thôi', async () => {
    let goi = 0
    expect(await taiNhieu(ds, () => {}, undefined, async () => { goi++; throw new Error() })).toBe(30)
    expect(goi).toBeLessThan(15)
    const dung = new AbortController()
    let n = 0
    expect(await taiNhieu(ds, () => { if (++n === 5) dung.abort() }, dung.signal, async () => {}, 1)).toBe(25)
  })
  it('hiện dung lượng dễ đọc', () => {
    expect(doMB(tongByte(ds) * 100)).toBe('3 MB')
    expect(doMB(23_400_000)).toBe('23 MB')
  })
})
