import { beforeEach, describe, expect, it, vi } from 'vitest'

// Kho giả trong bộ nhớ: bản dự phòng localStorage của idb.ts không giữ được mảng byte.
const kho = new Map<string, unknown>()
vi.mock('../lib/idb.ts', () => ({
  idbGet: async (k: string) => kho.get(k),
  idbSet: async (k: string, v: unknown) => { kho.set(k, v) },
  idbDel: async (k: string) => { kho.delete(k) },
  idbKeys: async (t: string) => [...kho.keys()].filter((k) => k.startsWith(t)),
}))
const { cacDoan, khoaCuaAm, khoaCuaBuoc, khoaCuaTieng, layDoan, luuDoan, TOI_DA_BUOC, TOI_DA_DOAN, xoaDoan } = await import('./nguoi-than.ts')

const video = (n = 3) => new Blob([new Uint8Array(n)], { type: 'video/mp4' })
beforeEach(() => kho.clear())

describe('người thân nói mẫu', () => {
  it('âm "a" và tiếng "a" là hai đoạn khác nhau; lưu, lấy lại, xoá được', async () => {
    expect(khoaCuaAm('a')).not.toBe(khoaCuaTieng('a'))
    await luuDoan(khoaCuaTieng('Bà'), video(7))
    const b = await layDoan(khoaCuaTieng('bà'))
    expect([b?.size, b?.type]).toEqual([7, 'video/mp4'])
    await xoaDoan(khoaCuaTieng('bà'))
    expect(await cacDoan()).toEqual(new Set())
    expect(await layDoan(khoaCuaTieng('bà'))).toBeUndefined()
  })
  it('đủ số đoạn thì không thêm nữa, nhưng vẫn quay lại đoạn cũ được', async () => {
    for (let i = 0; i < TOI_DA_DOAN; i++) expect(await luuDoan(`am:${i}`, video())).toBe(true)
    expect(await luuDoan('am:moi', video())).toBe(false)
    expect(await luuDoan('am:0', video(9))).toBe(true)
    expect((await cacDoan()).size).toBe(TOI_DA_DOAN)
  })
  it('video làm mẫu kỹ năng đếm riêng, không lấn chỗ của Tập phát âm', async () => {
    for (let i = 0; i < TOI_DA_BUOC; i++) expect(await luuDoan(khoaCuaBuoc('rua-tay', `b${i}`), video())).toBe(true)
    expect(await luuDoan(khoaCuaBuoc('danh-rang', 'chai-rang'), video())).toBe(false)
    expect(await luuDoan('am:a', video())).toBe(true)
  })
})
