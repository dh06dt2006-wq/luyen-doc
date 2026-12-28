import { beforeEach, describe, expect, it, vi } from 'vitest'
import { hienMa, khoaLai, lapKhoa, moKhoa, sangHex, taoMa } from '../lib/khoa-goi.ts'
import { taoZip } from '../lib/zip.ts'
import type { GoiGiong } from './giong-kem.ts'

const kho = new Map<string, unknown>()
vi.mock('../lib/idb.ts', () => ({
  idbGet: async (k: string) => kho.get(k),
  idbGhiNhieu: async (ghi: [string, unknown][], xoa: string[] = []) => { ghi.forEach(([k, v]) => kho.set(k, v)); xoa.forEach((k) => kho.delete(k)) },
  idbDocHet: async (t: string, viec: (ds: [string, unknown][]) => void) => viec([...kho].filter(([k]) => k.startsWith(t))),
}))

const MA = 'ACDE-FGHJ-KMNP-QRTU'
const MUOI = '00112233445566778899aabbccddeeff'
const khoa = await lapKhoa(MA, MUOI)
const ma8 = new TextEncoder()
/** Một phần đã khoá, mỗi chữ một bản MP3 giả. */
const phan = (...chu: string[]) => khoaLai(khoa, new Uint8Array(taoZip([
  { ten: 'danh-muc.json', du: ma8.encode(JSON.stringify(Object.fromEntries(chu.map((c, i) => [`am-thanh/${i}.mp3`, c])))) },
  ...chu.map((_, i) => ({ ten: `am-thanh/${i}.mp3`, du: new Uint8Array(8000) })),
])))
const goi: GoiGiong = { muoi: MUOI, thu: sangHex(await khoaLai(khoa, ma8.encode('luyen-doc'))), phan: [{ ten: 'p1', so: 2, byte: 1 }, { ten: 'p2', so: 1, byte: 1 }] }
const file: Record<string, Uint8Array<ArrayBuffer>> = { p1: await phan('bờ', 'cờ'), p2: await phan('mẹ') }

let hong: string | undefined
const daTai: string[] = []
const luu = () => JSON.parse(localStorage.getItem('luyen-doc:giong-kem') ?? '{}') as { ma?: string; co?: string[] }

/** Mở app lại từ đầu, giữ nguyên dữ liệu trên máy. */
async function moApp() {
  vi.resetModules()
  const k = await import('./giong-kem.ts')
  await k.capNhatGiong()
  return { ...k, ...(await import('./kho-thu-am.ts')) }
}

describe('giọng đi kèm app', () => {
  beforeEach(() => {
    const ls = new Map<string, string>()
    vi.stubGlobal('localStorage', { getItem: (k: string) => ls.get(k) ?? null, setItem: (k: string, v: string) => ls.set(k, v) })
    vi.stubGlobal('fetch', async (url: string) => {
      const ten = url.split('/').pop()!.replace('.bin', '')
      if (ten === 'goi.json') return Response.json(goi)
      if (ten === hong) throw new TypeError('mất mạng')
      daTai.push(ten)
      return new Response(file[ten])
    })
    kho.clear(); daTai.length = 0; hong = undefined
  })

  it('chưa nhập mã thì không tải; mã sai bị từ chối', async () => {
    const a = await moApp()
    expect(await a.nhapMa('AAAA-AAAA')).toMatch(/chưa đúng/)
    expect(daTai).toEqual([])
    expect(luu().ma).toBeUndefined()
  })

  it('nhập đúng mã (gõ thường, thiếu gạch) thì tải đủ, lần mở sau không tải lại', async () => {
    const a = await moApp()
    expect(await a.nhapMa('acde fghj kmnp qrtu')).toBeUndefined()
    await a.capNhatGiong()
    expect(['bờ', 'cờ', 'mẹ'].every(a.daThu)).toBe(true)
    await moApp()
    expect(daTai).toEqual(['p1', 'p2'])
  })

  it('đứt mạng giữa chừng thì lần sau chỉ tải phần còn thiếu', async () => {
    hong = 'p2'
    const a = await moApp()
    await a.nhapMa(MA)
    await a.capNhatGiong()
    expect(luu().co).toEqual(['p1'])
    hong = undefined
    expect((await moApp()).daThu('mẹ')).toBe(true)
    expect(daTai).toEqual(['p1', 'p2'])
  })

  it('không đè bản người thu và bản ba mẹ tự tạo', async () => {
    const a = await moApp()
    await a.luuThuAm('bờ', { wav: new Blob(['x'], { type: 'audio/wav' }), giay: 1, luc: 0 })
    await a.luuThuAm('mẹ', { wav: new Blob(['x'], { type: 'audio/mpeg' }), giay: 1, luc: 0, tuTao: true })
    await a.nhapMa(MA)
    await a.capNhatGiong()
    expect((await a.layBanThu('bờ'))?.wav.type).toBe('audio/wav')
    expect((await a.layBanThu('mẹ'))?.tuTao).toBe(true)
    expect(a.daThu('cờ')).toBe(true)
  })

  it('kho trên máy bị xoá thì tải lại từ đầu', async () => {
    const a = await moApp()
    await a.nhapMa(MA)
    await a.capNhatGiong()
    kho.clear()
    expect((await moApp()).daThu('bờ')).toBe(true)
  })
})

describe('mã gia đình', () => {
  it('tạo mã 16 chữ chia nhóm bốn, không trùng', () => {
    const [a, b] = [taoMa(), taoMa()]
    expect(a).toMatch(/^([A-Z0-9]{4}-){3}[A-Z0-9]{4}$/)
    expect(a).not.toBe(b)
    expect(hienMa(a.toLowerCase())).toBe(a)
  })
  it('sai mã thì không mở được file', async () => {
    await expect(moKhoa(await lapKhoa('khac', MUOI), file.p1)).rejects.toThrow()
  })
})
