/** Logic trò Nhìn hình đoán chữ (thuần, có test). */
import type { KhoHinh, TuHinh } from '../engine/nhin-hinh.ts'
import { apLop, laIdRieng, theoLop, type LopDe } from './lop-de.ts'
import { tron, type Rng } from './tro-choi.ts'

export const SO_CAU_HINH = 8
export const SO_LUA_CHON = 3

export interface CauHinh { dich: TuHinh; luaChon: TuHinh[] }

/** Hai từ nhìn ảnh dễ nhầm (ghi ở một phía là đủ), không đặt cạnh nhau trong một câu hỏi. */
export function deNhamNhau(a: TuHinh, b: TuHinh): boolean {
  return a.deNham.includes(b.tu) || b.deNham.includes(a.tu)
}

/** Đáp án sai lấy cùng chủ đề trước, thiếu thì lấy chủ đề khác. */
export function taoCauHinh(dich: TuHinh, kho: TuHinh[], rng: Rng = Math.random, so = SO_LUA_CHON): CauHinh {
  const duoc = kho.filter((t) => t.id !== dich.id && !deNhamNhau(t, dich))
  const cung = tron(duoc.filter((t) => t.chuDe === dich.chuDe), rng)
  const khac = tron(duoc.filter((t) => t.chuDe !== dich.chuDe), rng)
  return { dich, luaChon: tron([dich, ...[...cung, ...khac].slice(0, so - 1)], rng) }
}

/** Một lượt chơi: hình bé chưa đoán đúng đi trước, rồi tới hình ít đoán đúng nhất. */
export function taoLuotHinh(
  ds: TuHinh[], kho: TuHinh[], daBiet: Record<string, number>, rng: Rng = Math.random, soCau = SO_CAU_HINH,
): CauHinh[] {
  const xep = tron(ds, rng).sort((a, b) => (daBiet[a.id] ?? 0) - (daBiet[b.id] ?? 0))
  return tron(xep.slice(0, soCau), rng).map((t) => taoCauHinh(t, kho, rng))
}

export function soDaBiet(ds: TuHinh[], daBiet: Record<string, number>): number {
  return ds.filter((t) => (daBiet[t.id] ?? 0) > 0).length
}

export const duongAnh = (t: Pick<TuHinh, 'chuDe' | 'id' | 'thuMuc'>) => `${import.meta.env.BASE_URL}anh/${t.thuMuc ?? t.chuDe}/${t.id}.webp`

/** Tải trước ảnh có sẵn để xem được khi mất mạng. Từ ba mẹ tự thêm thì không có file nào để tải. */
export function taiTruocAnh(t: TuHinh): void {
  if (!laIdRieng(t.id)) new Image().src = duongAnh(t)
}

/** Kho hình sau khi đè phần ba mẹ thêm, sửa, ẩn. */
export function apKhoHinh(goc: KhoHinh, chuDe: LopDe | undefined, tu: LopDe | undefined): KhoHinh {
  const cd = apLop(goc.chuDe, (c) => c.id, chuDe, (o, id) => ({ id, ten: String(o.ten), bieuTuong: String(o.bieuTuong) }))
  const co = new Set(cd.map((c) => c.id))
  return {
    chuDe: cd,
    tu: apLop(goc.tu, (t) => t.id, tu, (o, id, g) => ({ ...(o as unknown as TuHinh), id, thuMuc: g?.chuDe })).filter((t) => co.has(t.chuDe)),
  }
}
const lopHinh = theoLop(['hinh-chu-de', 'nhin-hinh'], (lop) => [lop('hinh-chu-de'), lop('nhin-hinh')] as const)

/** Kho hình bé đang dùng. */
export const taiKhoHinh = (): Promise<KhoHinh> => taiKhoHinhGoc().then((k) => apKhoHinh(k, ...lopHinh()))

let kho: Promise<KhoHinh> | undefined
/** Kho có sẵn của app. Tải một lần, chỉ khi cần. */
export function taiKhoHinhGoc(): Promise<KhoHinh> {
  kho ??= fetch(`${import.meta.env.BASE_URL}data/nhin-hinh.json`).then((r) => {
    if (!r.ok) throw new Error(`Không tải được kho hình (${r.status})`)
    return r.json() as Promise<KhoHinh>
  }).catch((e) => { kho = undefined; throw e })
  return kho
}
