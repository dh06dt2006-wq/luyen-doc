import { danhVanTieng } from '../engine/danh-van.ts'
import { ghep, type GoiY, type LyDo } from '../engine/ghep.ts'
import type { ThanhId } from '../engine/thanh.ts'
import type { DuLieuApp } from '../du-lieu.ts'
import type { MucTieng, Tieng } from '../engine/noi-dung.ts'
import { docDuoc, type DaMo } from './mo-khoa.ts'

export type KetQuaMay =
  | { hopLe: true; tieng: string; nhip: string[]; nhipVan: string[]; muc: MucTieng; viDu?: string; hinh?: string }
  | { hopLe: false; lyDo: LyDo; goiY: GoiY; loiNhac: string }

/** Lời nhắc nói cho bé khi ghép chưa ra tiếng (không có chữ "sai"). */
export const LOI_NHAC_BE: Record<LyDo, string> = {
  c_truoc_i_e_ee: 'Trước i, e, ê mình dùng chữ khác cơ. Con thử đổi âm đầu xem!',
  k_chi_truoc_i_e_ee: 'Chữ này chỉ đứng trước i, e, ê thôi. Con thử đổi âm đầu nhé!',
  c_truoc_am_dem: 'Vần này đi với qu. Con thử đổi âm đầu xem!',
  qu_van_khong_hop: 'Tiếng này không có trong tiếng Việt mình đâu. Con thử đổi vần nhé!',
  gi_ia: 'Con thử đổi vần khác xem!',
  thanh_van_tac: 'Vần này chỉ đi với dấu sắc hoặc dấu nặng thôi. Con đổi dấu nhé!',
  y_sau_phu_am: 'Ở đây mình viết i ngắn. Con đổi vần nhé!',
}

export function chayMayGhep(dl: DuLieuApp, amDau: string, van: string, thanh: ThanhId): KetQuaMay | undefined {
  const v = dl.van.find((x) => x.van === van)
  const a = dl.amDau.find((x) => x.am === amDau)
  if (!v || !a) return undefined
  const kq = ghep(amDau, v, thanh, { kieuDatDau: dl.kieuDatDau })
  if (!kq.hopLe) return { ...kq, loiNhac: LOI_NHAC_BE[kq.lyDo] }
  const dv = danhVanTieng({ tenAmDau: a.tenDoc, van: v, thanh, vietKhongDau: kq.viet, tieng: kq.tieng })
  const t = traCuuCua(dl).get(kq.tieng)
  return { hopLe: true, tieng: kq.tieng, nhip: dv.tieng, nhipVan: dv.van, muc: t?.muc ?? 'khong', viDu: t?.viDu, hinh: t?.hinh }
}

const boTraCuu = new WeakMap<DuLieuApp, Map<string, Tieng>>()
function traCuuCua(dl: DuLieuApp): Map<string, Tieng> {
  let m = boTraCuu.get(dl)
  if (!m) { m = new Map(dl.tieng.map((t) => [t.tieng, t])); boTraCuu.set(dl, m) }
  return m
}

/** Lời nói khi ghép ra một tiếng viết đúng: khen tiếng thông dụng, nhắc nhẹ tiếng không dùng. */
export function loiKetQua(kq: Extract<KetQuaMay, { hopLe: true }>, khen: string): string[] {
  if (kq.muc === 'thong_dung') return [...kq.nhipVan, ...kq.nhip, kq.viDu ?? '', khen].filter(Boolean)
  if (kq.muc === 'it_gap') return [...kq.nhipVan, ...kq.nhip, 'Tiếng này có thật, nhưng ít gặp']
  return ['Tiếng này mình không dùng', 'Con thử đổi dấu hoặc đổi vần xem!']
}

/**
 * Gợi ý tiếng thông dụng gần với lựa chọn của bé (bé đã đọc được):
 * trước hết đổi dấu (ga → gà), rồi đổi âm đầu (ga → ba), rồi đổi vần.
 */
export function goiYGan(dl: DuLieuApp, amDau: string, van: string, mo: DaMo, toiDa = 4): Tieng[] {
  const ds = dl.tieng.filter((t) => t.muc === 'thong_dung' && docDuoc(t, mo))
  const ra: Tieng[] = []
  const them = (dk: (t: Tieng) => boolean) => {
    for (const t of ds) if (ra.length < toiDa && dk(t) && !ra.includes(t)) ra.push(t)
  }
  them((t) => t.amDau === amDau && t.van === van)
  them((t) => t.van === van)
  them((t) => t.amDau === amDau)
  return ra
}
