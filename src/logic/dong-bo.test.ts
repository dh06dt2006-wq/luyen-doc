import { readFileSync } from 'node:fs'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type { DuLieuApp } from '../du-lieu.ts'
import { choDongBo, dongBo } from './dong-bo.ts'
import { datNhap, donNhap, layDaDongBo, layNhap } from './noi-dung-nhap.ts'
import { luuCauHinh, sangBase64 } from './xuat-ban.ts'

const dl = JSON.parse(readFileSync(new URL('../../public/data/noi-dung.json', import.meta.url), 'utf8')) as DuLieuApp
const F = 'cau.csv'
const cau = (...d: string[]) => `cau,da_duyet\n${d.map((x) => `${x},\n`).join('')}`

/** GitHub giả: một nhánh main, một file; ghi commit thật để kiểm tra ghép và ghi đè. */
function gitHubGia(dau: string) {
  const g = { main: 'c0', noiDung: dau, luc: Date.parse('2026-12-01T00:00:00Z'), commit: 0, chenNgang: undefined as string | undefined, web: dau }
  const blob = new Map<string, string>()
  const tra = (x: unknown, status = 200) => new Response(JSON.stringify(x), { status })
  vi.stubGlobal('fetch', async (url: string, o: RequestInit = {}) => {
    const than = o.body ? JSON.parse(o.body as string) : undefined
    if (url.includes('data/csv/')) return new Response(g.web)
    if (url.endsWith('/git/ref/heads/main')) return tra({ object: { sha: g.main } })
    if (url.includes('/contents/content/cau.csv')) return tra({ content: sangBase64(new TextEncoder().encode(g.noiDung)) })
    if (url.includes('/git/commits/')) return tra({ sha: g.main, tree: { sha: 't' }, committer: { date: new Date(g.luc).toISOString() } })
    if (url.endsWith('/git/blobs')) {
      blob.set('b', new TextDecoder().decode(Uint8Array.from(atob(than.content), (c) => c.charCodeAt(0))))
      return tra({ sha: 'b' })
    }
    if (url.endsWith('/git/trees')) return tra({ sha: 't2' })
    if (url.endsWith('/git/commits')) return tra({ sha: `c${++g.commit}/${than.parents[0]}`, tree: { sha: 't2' }, committer: { date: new Date(g.luc + 60_000).toISOString() } })
    if (url.endsWith('/git/refs/heads/main') && o.method === 'PATCH') {
      expect(than.force).toBe(false)
      if (g.chenNgang) { g.noiDung = g.chenNgang; g.main = 'khac'; g.chenNgang = undefined }
      if (!than.sha.endsWith(`/${g.main}`)) return tra({ message: 'Update is not a fast forward' }, 422)
      g.main = than.sha.replace(/\//g, '-'); g.noiDung = blob.get('b')!; g.luc += 60_000
      return tra({})
    }
    return tra({ message: url }, 404)
  })
  return g
}

describe('đồng bộ lên GitHub', () => {
  beforeEach(() => {
    const kho = new Map<string, string>()
    vi.stubGlobal('localStorage', {
      getItem: (k: string) => kho.get(k) ?? null, setItem: (k: string, v: string) => kho.set(k, v), removeItem: (k: string) => kho.delete(k),
    })
    luuCauHinh({ token: 't', repo: 'ai/repo', nhanh: 'main' })
  })
  afterEach(() => vi.unstubAllGlobals())

  // Bản web được nhớ suốt một lần mở app, nên các bài dưới dùng chung một bản web.
  const WEB = cau('bà bế bé', 'bé có bò')

  it('ghi thẳng vào main; có người ghi trước thì ghép lại, không ghi đè', async () => {
    const g = gitHubGia(WEB)
    datNhap(F, cau('bà bế bé', 'bé có bò', 'bò có cỏ'), WEB)
    g.chenNgang = cau('bà bế bé', 'bé có bò', 'cò có cá')
    await dongBo(dl)
    expect(g.noiDung).toContain('bò có cỏ')
    expect(g.noiDung).toContain('cò có cá')
    expect(choDongBo(dl).cho).toEqual({})
  })

  it('web chưa cập nhật thì giữ nháp, cập nhật rồi thì dọn', async () => {
    const g = gitHubGia(WEB)
    datNhap(F, WEB.replace('bé có bò,', 'bé có bò,co'), WEB)
    await dongBo(dl)
    const { luc } = layDaDongBo(F)!
    expect(await donNhap({ loTrinh: {}, luc: luc - 1000 })).toEqual([F])
    expect(layNhap(F)).toBe(g.noiDung)
    // Cùng lúc web cập nhật (bản web giả vẫn là WEB vì được nhớ): nháp không còn gì mới so với lần gửi.
    expect(await donNhap({ loTrinh: {}, luc })).toEqual([])
    expect(layNhap(F)).toBeUndefined()
  })

  it('thêm, đồng bộ rồi bỏ đi: lần sau GitHub cũng bỏ, giữ phần người khác thêm', async () => {
    const g = gitHubGia(WEB)
    datNhap(F, cau('bà bế bé', 'bé có bò', 'bò có cỏ'), WEB)
    await dongBo(dl)
    g.noiDung += 'cò có cá,\n'
    datNhap(F, WEB, WEB)
    expect(Object.keys(choDongBo(dl).cho)).toEqual([F])
    await dongBo(dl)
    expect(g.noiDung).not.toContain('bò có cỏ')
    expect(g.noiDung).toContain('cò có cá')
  })

  it('bảng còn lỗi thì không gửi; mất mạng thì vẫn chờ', async () => {
    const g = gitHubGia(WEB)
    datNhap(F, cau('bà bế bée'), WEB)
    expect(choDongBo(dl)).toEqual({ cho: {}, loi: [F] })
    await dongBo(dl)
    expect(g.commit).toBe(0)
    datNhap(F, cau('bà bế bé'), WEB)
    vi.stubGlobal('fetch', async () => { throw new TypeError('Failed to fetch') })
    await dongBo(dl)
    expect(Object.keys(choDongBo(dl).cho)).toEqual([F])
  })
})
