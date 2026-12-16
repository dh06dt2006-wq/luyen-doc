/**
 * Bảng chữ di động (Montessori PR 5): bé tự xếp chữ cái rời thành tiếng, thành từ,
 * app đánh vần và đọc lên bất cứ gì bé ghép. Montessori cho bé "viết" (ghép) trước
 * khi đọc; luyện âm cùng với chữ có hiệu quả (NRP 2000).
 *
 * Mỗi tiếng bé ghép gồm các chữ cái không dấu thanh + một dấu thanh. App tra bảng
 * tiếng (tính sẵn lúc build) để biết cách viết đúng (dấu đặt ở đâu) và đánh vần.
 */
import type { DuLieuApp } from '../du-lieu.ts'
import { TIENG_CAM, type BaiHoc, type Tieng } from '../engine/noi-dung.ts'
import type { ThanhId } from '../engine/thanh.ts'
import { chayMayGhep } from './may-ghep.ts'

export interface AmTiet {
  chu: string[]
  thanh: ThanhId
}

const DAU_THANH = /[̣̀́̃̉]/g

/** Bỏ dấu thanh, giữ dấu mũ/móc/trăng: "mẹ" → "me", "người" → "ngươi". */
export function boDauThanh(s: string): string {
  return s.normalize('NFD').replace(DAU_THANH, '').normalize('NFC')
}

const boTra = new WeakMap<object, Map<string, Tieng>>()
function bangTra(dl: Pick<DuLieuApp, 'tieng'>): Map<string, Tieng> {
  let m = boTra.get(dl.tieng)
  if (!m) {
    m = new Map(dl.tieng.map((t) => [`${boDauThanh(t.tieng)}|${t.thanh}`, t]))
    boTra.set(dl.tieng, m)
  }
  return m
}

/** Tiếng đúng chính tả ứng với các chữ + dấu thanh bé xếp; không có hoặc tiếng cấm → undefined. */
export function traTieng(dl: Pick<DuLieuApp, 'tieng'>, am: AmTiet): Tieng | undefined {
  if (!am.chu.length) return undefined
  const t = bangTra(dl).get(`${am.chu.join('')}|${am.thanh}`)
  return t && !TIENG_CAM.has(t.tieng) ? t : undefined
}

export interface KetQuaDoc {
  /** Chữ hiện ra: tiếng viết đúng, hoặc các chữ bé xếp nếu chưa thành tiếng. */
  viet: string
  hopLe: boolean
  /** Lời app đọc: đánh vần rồi đọc tiếng; chưa thành tiếng thì đọc từng âm. */
  nhip: string[]
  tieng?: Tieng
}

export function docAmTiet(dl: DuLieuApp, am: AmTiet): KetQuaDoc {
  const t = traTieng(dl, am)
  if (t) {
    const kq = chayMayGhep(dl, t.amDau, t.van, t.thanh)
    return { viet: t.tieng, hopLe: true, nhip: kq?.hopLe ? [...kq.nhipVan, ...kq.nhip] : [t.tieng], tieng: t }
  }
  const tenAm = (c: string) => dl.chuCai.find((x) => x.chu === c)?.tenAm || c
  return { viet: am.chu.join(''), hopLe: false, nhip: am.chu.map(tenAm) }
}

/** Đọc cả từ bé ghép: từng tiếng, rồi đọc lại cả từ nếu mọi tiếng đều hợp lệ. */
export function docTu(dl: DuLieuApp, ds: AmTiet[]): { viet: string; hopLe: boolean; nhip: string[]; hinh?: string } {
  const cac = ds.filter((a) => a.chu.length).map((a) => docAmTiet(dl, a))
  const viet = cac.map((c) => c.viet).join(' ')
  const hopLe = cac.length > 0 && cac.every((c) => c.hopLe)
  const nhip = cac.flatMap((c) => c.nhip)
  if (hopLe && cac.length > 1) nhip.push(viet)
  let hinh: string | undefined
  if (hopLe) {
    hinh = dl.tuCoHinh.find((h) => h.tu === viet)?.hinh
    if (!hinh && cac.length === 1 && cac[0].tieng?.muc === 'thong_dung') hinh = cac[0].tieng.hinh
  }
  return { viet, hopLe, nhip, hinh }
}

/** Tách một tiếng viết đúng thành chữ cái + dấu thanh (để làm đáp án, gợi ý). */
export function tachAmTiet(dl: Pick<DuLieuApp, 'tieng'>, tieng: string): AmTiet | undefined {
  const t = dl.tieng.find((x) => x.tieng === tieng)
  if (!t) return undefined
  return { chu: [...boDauThanh(t.tieng)], thanh: t.thanh }
}

/** Chữ cái bé đã học tới bài đang học. */
export function chuDaHoc(dsBai: BaiHoc[], baiDaXong: number): Set<string> {
  return new Set(dsBai.filter((b) => b.bai <= baiDaXong + 1).flatMap((b) => [...b.chuMoi, ...b.amDauMoi, ...b.vanMoi].join('').split('')))
}

/**
 * Từ để đố "nghe rồi ghép": từ một tiếng, có hình, thông dụng, chỉ dùng chữ bé đã học.
 * Quá ít (mới học vài bài) thì lấy mọi từ một tiếng có hình.
 */
export function tuDeGhep(dl: DuLieuApp, daHoc: Set<string>): { tu: string; hinh: string }[] {
  const tra = new Map(dl.tieng.map((t) => [t.tieng, t]))
  const don = dl.tuCoHinh.filter((h) => !h.tu.includes(' ') && tra.get(h.tu)?.muc === 'thong_dung' && !TIENG_CAM.has(h.tu))
  const vua = don.filter((h) => [...boDauThanh(h.tu)].every((c) => daHoc.has(c)))
  return vua.length >= 5 ? vua : don
}

/** Bé ghép có đúng từ đố không (so cả chữ lẫn dấu thanh). */
export function dungTu(ds: AmTiet[], dapAn: AmTiet): boolean {
  const co = ds.filter((a) => a.chu.length)
  return co.length === 1 && co[0].chu.join('') === dapAn.chu.join('') && co[0].thanh === dapAn.thanh
}
