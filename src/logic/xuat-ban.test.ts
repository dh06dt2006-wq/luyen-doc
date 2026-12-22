import { describe, expect, it, vi } from 'vitest'
import { sangBase64, xuatBan } from './xuat-ban.ts'

const c = { token: 't', repo: 'ai/repo', nhanh: 'main' }

describe('xuất bản lên GitHub', () => {
  it('base64 đúng cả chữ có dấu', () => {
    const du = new TextEncoder().encode('bà bế bé')
    expect(new TextDecoder().decode(Uint8Array.from(atob(sangBase64(du)), (ch) => ch.charCodeAt(0)))).toBe('bà bế bé')
  })

  it('một commit trên nhánh mới rồi mở PR vào main', async () => {
    const goi: { url: string; than?: Record<string, unknown> }[] = []
    vi.stubGlobal('fetch', async (url: string, o: RequestInit) => {
      const than = o.body ? JSON.parse(o.body as string) : undefined
      goi.push({ url, than })
      const tra = (x: unknown) => new Response(JSON.stringify(x), { status: 200 })
      if (url.endsWith('/git/ref/heads/main')) return tra({ object: { sha: 'goc' } })
      if (url.endsWith('/contents/content/cau.csv?ref=goc')) return tra({ content: sangBase64(new TextEncoder().encode('cau,da_duyet\nbé,\n')) })
      if (url.endsWith('/git/commits/goc')) return tra({ tree: { sha: 'cay-goc' } })
      if (url.endsWith('/git/blobs')) return tra({ sha: `blob${goi.length}` })
      if (url.endsWith('/git/trees')) return tra({ sha: 'cay-moi' })
      if (url.endsWith('/git/commits')) return tra({ sha: 'commit-moi' })
      if (url.endsWith('/git/refs')) return tra({})
      if (url.endsWith('/pulls')) return tra({ html_url: 'https://github.com/ai/repo/pull/9' })
      return new Response('{}', { status: 404 })
    })
    const url = await xuatBan(c, async (docMoiNhat) => ({ moTa: 'mô tả', tep: [
      { duongDan: 'content/cau.csv', noiDung: (await docMoiNhat('content/cau.csv')) + 'bà bế bé,co\n' },
      { duongDan: 'public/am-thanh/bờ.wav', noiDung: new Uint8Array([1, 2]) },
    ] }), 'Nội dung mới', new Date(2026, 11, 14, 9, 5, 7))
    expect(url).toBe('https://github.com/ai/repo/pull/9')
    const cay = goi.find((g) => g.url.endsWith('/git/trees'))!.than!
    const blob = goi.find((g) => g.url.endsWith('/git/blobs'))!.than!.content as string
    expect(blob).toBe(sangBase64(new TextEncoder().encode('cau,da_duyet\nbé,\nbà bế bé,co\n')))
    expect(cay.base_tree).toBe('cay-goc')
    expect((cay.tree as { path: string }[]).map((t) => t.path)).toEqual(['content/cau.csv', 'public/am-thanh/bờ.wav'])
    expect(goi.find((g) => g.url.endsWith('/git/commits'))!.than!.parents).toEqual(['goc'])
    expect(goi.find((g) => g.url.endsWith('/git/refs'))!.than).toEqual({ ref: 'refs/heads/noi-dung/20261214-090507', sha: 'commit-moi' })
    expect(goi.at(-1)!.than).toMatchObject({ head: 'noi-dung/20261214-090507', base: 'main', title: 'Nội dung mới', body: 'mô tả' })
    vi.unstubAllGlobals()
  })

  it('token sai báo lỗi dễ hiểu', async () => {
    vi.stubGlobal('fetch', async () => new Response('{"message":"Bad credentials"}', { status: 401 }))
    await expect(xuatBan(c, async () => ({ tep: [{ duongDan: 'a', noiDung: 'b' }], moTa: 'm' }), 't')).rejects.toThrow(/Token không hợp lệ/)
    vi.unstubAllGlobals()
  })
})
