import { beforeEach, describe, expect, it, vi } from 'vitest'
import { docZip, taoZip } from '../lib/zip.ts'

const kho = new Map<string, unknown>()
vi.mock('../lib/idb.ts', () => ({
  idbGet: async (k: string) => kho.get(k),
  idbGhiNhieu: async (ghi: [string, unknown][], xoa: string[] = []) => { ghi.forEach(([k, v]) => kho.set(k, v)); xoa.forEach((k) => kho.delete(k)) },
  idbDocHet: async (t: string, viec: (ds: [string, unknown][]) => void) => viec([...kho].filter(([k]) => k.startsWith(t))),
  idbDel: async (k: string) => { kho.delete(k) },
  idbKeys: async (t: string) => [...kho.keys()].filter((k) => k.startsWith(t)),
}))

const { nhapGoiSaoLuu, taoGoiSaoLuu } = await import('./sao-luu-thu-am.ts')
const { layBanThu, luuThuAm } = await import('./kho-thu-am.ts')
const goi = (dm: Record<string, string>) => taoZip([
  { ten: 'danh-muc.json', du: new TextEncoder().encode(JSON.stringify(dm)) },
  ...Object.keys(dm).map((ten) => ({ ten, du: new Uint8Array(8000) })),
])

describe('gói bản thu', () => {
  beforeEach(() => kho.clear())

  it('nhập giọng MP3, không đè bản người thật đã thu', async () => {
    await luuThuAm('bờ', { wav: new Blob(['x'], { type: 'audio/wav' }), giay: 1, luc: 0 })
    expect(await nhapGoiSaoLuu(goi({ 'am-thanh/1.mp3': 'bờ', 'am-thanh/2.mp3': 'cờ' }))).toBe(1)
    expect((await layBanThu('bờ'))?.wav.type).toBe('audio/wav')
    expect(await layBanThu('cờ')).toMatchObject({ giay: 1 })
    expect((await layBanThu('cờ'))?.wav.type).toBe('audio/mpeg')
  })

  it('nhập lại gói MP3 mới thì thay bản MP3 cũ; bản WAV trong gói luôn thay', async () => {
    await nhapGoiSaoLuu(goi({ 'am-thanh/1.mp3': 'bờ' }))
    expect(await nhapGoiSaoLuu(goi({ 'am-thanh/1.mp3': 'bờ' }))).toBe(1)
    await nhapGoiSaoLuu(goi({ 'am-thanh/1.wav': 'bờ' }))
    expect((await layBanThu('bờ'))?.wav.type).toBe('audio/wav')
  })

  it('bộ giọng MP3 mới thay hẳn bộ cũ, bản người thật vẫn còn', async () => {
    await luuThuAm('mẹ', { wav: new Blob(['x'], { type: 'audio/wav' }), giay: 1, luc: 0 })
    await nhapGoiSaoLuu(goi({ 'am-thanh/1.mp3': 'bờ', 'am-thanh/2.mp3': 'cờ' }))
    await nhapGoiSaoLuu(goi({ 'am-thanh/1.mp3': 'bờ' }))
    expect(await layBanThu('bờ')).toBeDefined()
    expect(await layBanThu('cờ')).toBeUndefined()
    expect(await layBanThu('mẹ')).toBeDefined()
  })

  it('xuất ra giữ đúng đuôi file của từng loại', async () => {
    await nhapGoiSaoLuu(goi({ 'am-thanh/1.mp3': 'cờ', 'am-thanh/2.wav': 'bờ' }))
    const ten = docZip((await taoGoiSaoLuu()).zip).map((t) => t.ten)
    expect(ten).toEqual(['danh-muc.json', 'am-thanh/bờ.wav', 'am-thanh/cờ.mp3'])
  })

  it('đọc được bản lưu kiểu cũ (Blob) và thay bằng bộ mới', async () => {
    kho.set('thu-am:mẹ', { wav: new Blob(['x'], { type: 'audio/wav' }), giay: 1, luc: 0 })
    kho.set('thu-am:cũ', { wav: new Blob(['x'], { type: 'audio/mpeg' }), giay: 1, luc: 0 })
    expect(await (await layBanThu('mẹ'))?.wav.text()).toBe('x')
    await nhapGoiSaoLuu(goi({ 'am-thanh/1.mp3': 'bờ' }))
    expect(await layBanThu('mẹ')).toBeDefined()
    expect(await layBanThu('cũ')).toBeUndefined()
  })

  it('nhập bộ giọng mới vẫn giữ bản ba mẹ tự tạo thêm', async () => {
    await luuThuAm('câu mới', { wav: new Blob(['x'], { type: 'audio/mpeg' }), giay: 1, luc: 0, tuTao: true })
    await nhapGoiSaoLuu(goi({ 'am-thanh/1.mp3': 'bờ' }))
    expect(await layBanThu('câu mới')).toBeDefined()
  })
})
