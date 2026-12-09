import { danhVanTieng } from '../engine/danh-van.ts'
import { ghep, type GoiY, type LyDo } from '../engine/ghep.ts'
import type { ThanhId } from '../engine/thanh.ts'
import type { DuLieuApp } from '../du-lieu.ts'

export type KetQuaMay =
  | { hopLe: true; tieng: string; nhip: string[]; nhipVan: string[] }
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
  return { hopLe: true, tieng: kq.tieng, nhip: dv.tieng, nhipVan: dv.van }
}
