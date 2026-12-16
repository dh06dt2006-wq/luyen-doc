/**
 * Vở của bé: lưu nét bé tự viết (mức 4) để ba mẹ xem tiến bộ theo ngày.
 * Chỉ lưu toạ độ (li, làm tròn 2 số lẻ), không lưu ảnh; mỗi chữ giữ 5 lần gần nhất,
 * cả vở tối đa 300 lần. Lưu trong IndexedDB theo hồ sơ bé, không gửi đi đâu.
 */
import type { Diem } from '../engine/net-viet.ts'
import { idbGet, idbSet } from '../lib/idb.ts'
import { layHoSoHienTai } from './ho-so.ts'

export interface TrangVo {
  id: string
  ten: string
  /** Thời điểm viết (ms). */
  luc: number
  sao: number
  /** Mỗi nét: [x0, y0, x1, y1, …]. */
  net: number[][]
}

const MOI_CHU = 5
const TOI_DA = 300
const khoa = () => `vo:${layHoSoHienTai().id}`

export function nenNet(net: Diem[][]): number[][] {
  return net.map((ds) => ds.flatMap((p) => [Math.round(p.x * 100) / 100, Math.round(p.y * 100) / 100]))
}

export function moNet(net: number[][]): Diem[][] {
  return net.map((ds) => {
    const ra: Diem[] = []
    for (let i = 0; i + 1 < ds.length; i += 2) ra.push({ x: ds[i], y: ds[i + 1] })
    return ra
  })
}

/** Thêm một trang, bỏ bớt lần cũ (giữ MOI_CHU lần mỗi chữ, TOI_DA lần cả vở). */
export function themTrang(vo: TrangVo[], moi: TrangVo): TrangVo[] {
  const ra = [moi, ...vo]
  const dem = new Map<string, number>()
  return ra.filter((t) => {
    const n = (dem.get(t.id) ?? 0) + 1
    dem.set(t.id, n)
    return n <= MOI_CHU
  }).slice(0, TOI_DA)
}

export async function docVo(): Promise<TrangVo[]> {
  try { return (await idbGet<TrangVo[]>(khoa())) ?? [] } catch { return [] }
}

export async function luuVaoVo(id: string, ten: string, sao: number, net: Diem[][]): Promise<void> {
  try {
    const vo = await docVo()
    await idbSet(khoa(), themTrang(vo, { id, ten, luc: Date.now(), sao, net: nenNet(net) }))
  } catch { /* hết bộ nhớ: bỏ qua, không làm phiền bé */ }
}
