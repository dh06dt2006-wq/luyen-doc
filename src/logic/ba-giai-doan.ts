/**
 * Bài học 3 giai đoạn của Montessori (Montessori PR 3):
 *  1. "Đây là mờ"            → bước Làm quen (đã có).
 *  2. "Con chạm vào mờ"      → bé nhận ra âm mới giữa vài chữ đã học.
 *  3. "Đây là gì?"           → bé tự nói tên âm.
 * Mỗi lần tối đa 3 âm/vần mới. Bé chạm nhầm ở giai đoạn 2 thì app quay lại giai đoạn 1
 * cho âm đó ("Đây là mờ") rồi hỏi lại, không báo sai.
 */
import type { BaiHoc } from '../engine/noi-dung.ts'
import type { KhoaThe } from './leitner.ts'

export const TOI_DA_MOI = 3
/** Mỗi âm mới được hỏi mấy lần ở giai đoạn 2. */
export const SO_LAN_HOI = 2

export interface MucHoc {
  /** Chữ hiện ra ("m", "ch", "an"). */
  chu: string
  /** Khoá thẻ Leitner ("chu:m", "van:an"). */
  khoa: KhoaThe
}

/** Các âm/vần mới của bài, theo thứ tự xuất hiện, tối đa 3. */
export function mucMoiCuaBai(b: BaiHoc): MucHoc[] {
  const ds: MucHoc[] = []
  const them = (chu: string, laVan: boolean) => {
    if (ds.some((m) => m.chu === chu)) return
    ds.push({ chu, khoa: laVan ? `van:${chu}` : `chu:${chu}` })
  }
  for (const c of b.chuMoi) them(c, b.vanMoi.includes(c))
  for (const a of b.amDauMoi) them(a, false)
  for (const v of b.vanMoi) them(v, true)
  return ds.slice(0, TOI_DA_MOI)
}

/** Âm/vần bé đã học ở các bài trước (gần nhất trước), để làm lựa chọn so sánh. */
export function mucDaHoc(dsBai: BaiHoc[], bai: number): MucHoc[] {
  const ds: MucHoc[] = []
  for (const b of dsBai.filter((x) => x.bai < bai).reverse()) {
    for (const m of mucMoiCuaBai(b)) {
      if (!ds.some((x) => x.chu === m.chu)) ds.push(m)
    }
  }
  return ds
}

type Rng = () => number

/** Lượt hỏi giai đoạn 2: mỗi âm SO_LAN_HOI lần, xáo trộn, không hỏi một âm hai lần liền. */
export function luotHoi(moi: MucHoc[], rng: Rng = Math.random): MucHoc[] {
  if (moi.length === 0) return []
  if (moi.length === 1) return Array(SO_LAN_HOI).fill(moi[0])
  const kq: MucHoc[] = []
  const con = new Map(moi.map((m) => [m.chu, SO_LAN_HOI]))
  while (kq.length < moi.length * SO_LAN_HOI) {
    const truoc = kq[kq.length - 1]?.chu
    let ung = moi.filter((m) => (con.get(m.chu) ?? 0) > 0 && m.chu !== truoc)
    if (!ung.length) ung = moi.filter((m) => (con.get(m.chu) ?? 0) > 0)
    // Ưu tiên âm còn nhiều lượt để khỏi dồn một âm về cuối.
    const max = Math.max(...ung.map((m) => con.get(m.chu) ?? 0))
    const tot = ung.filter((m) => con.get(m.chu) === max)
    const m = tot[Math.floor(rng() * tot.length)]
    kq.push(m)
    con.set(m.chu, (con.get(m.chu) ?? 0) - 1)
  }
  return kq
}

/**
 * Các lựa chọn giai đoạn 2: mọi âm mới + vài âm đã học, tổng `soO` ô (không cho thì 2–3 ô).
 * Bài chỉ có một âm mới mà chưa học gì trước đó (bài 1) → không có giai đoạn 2.
 */
export function luaChonGiaiDoan2(moi: MucHoc[], daHoc: MucHoc[], rng: Rng = Math.random, soO?: number): MucHoc[] {
  const tong = soO ?? Math.max(2, Math.min(3, moi.length + 1))
  const them = daHoc.slice(0, 6).filter((m) => !moi.some((x) => x.chu === m.chu))
  const xao = [...them]
  for (let i = xao.length - 1; i > 0; i--) { const j = Math.floor(rng() * (i + 1)); [xao[i], xao[j]] = [xao[j], xao[i]] }
  const ds = [...moi, ...xao.slice(0, Math.max(0, tong - moi.length))]
  if (ds.length < 2) return []
  for (let i = ds.length - 1; i > 0; i--) { const j = Math.floor(rng() * (i + 1)); [ds[i], ds[j]] = [ds[j], ds[i]] }
  return ds
}
