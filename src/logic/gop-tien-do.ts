/**
 * Gộp tiến độ của cùng một bé học trên hai máy (iPad ở nhà, iPhone của ba mẹ…).
 * Không cộng dồn để nhập lại cùng một file nhiều lần vẫn ra đúng:
 *  - thẻ ôn tập: giữ bản được trả lời gần nhất (lanCuoi lớn hơn);
 *  - bài đã xong, sao, sao tập viết: lấy số lớn hơn;
 *  - kỹ năng sống: giữ bản của máy tập gần nhất;
 *  - phút học mỗi ngày: lấy số lớn hơn của ngày đó;
 *  - cài đặt riêng của máy (giới hạn phiên, đang nghỉ, lộ trình): giữ của máy này.
 * Hàm thuần, test được.
 */
import { chuanHoaKyNang, type TienDoKyNang } from './ky-nang.ts'
import { chuanHoaThe, type The } from './leitner.ts'

export interface TienDoGop {
  baiDaXong: number
  sao: number
  the: Record<string, The>
  phutTheoNgay: Record<string, number>
  tapViet: Record<string, number>
  hinhDaBiet: Record<string, number>
  dauDaQuen: Record<string, number>
  saoMan: Record<string, number>
  amDaTap: Record<string, number>
  sachDaDoc: Record<string, number>
  daLam: Record<string, number>
  nham: Record<string, number>
  kyNang: Record<string, TienDoKyNang>
  [khac: string]: unknown
}

function laDoiTuong(x: unknown): x is Record<string, unknown> {
  return !!x && typeof x === 'object' && !Array.isArray(x)
}

function so(x: unknown): number {
  return typeof x === 'number' && Number.isFinite(x) ? x : 0
}

function bangSo(x: unknown): Record<string, number> {
  const kq: Record<string, number> = {}
  if (laDoiTuong(x)) for (const [k, v] of Object.entries(x)) if (typeof v === 'number' && Number.isFinite(v)) kq[k] = v
  return kq
}

function gopMax(a: Record<string, number>, b: Record<string, number>): Record<string, number> {
  const kq = { ...a }
  for (const [k, v] of Object.entries(b)) kq[k] = Math.max(kq[k] ?? 0, v)
  return kq
}

function gopKyNang(x: unknown, y: unknown): Record<string, TienDoKyNang> {
  const kq = chuanHoaKyNang(x)
  for (const [id, t] of Object.entries(chuanHoaKyNang(y))) {
    if (!kq[id] || (t.luot.at(-1)?.luc ?? 0) > (kq[id].luot.at(-1)?.luc ?? 0)) kq[id] = t
  }
  return kq
}

export interface KetQuaGop {
  tienDo: TienDoGop
  /** Số thẻ máy này chưa có hoặc có bản cũ hơn, được lấy từ máy kia. */
  theMoi: number
  baiTruoc: number
}

/** Gộp `ngoai` (từ máy kia) vào `nha` (máy này). `nha` có thể chưa có gì. */
export function gopTienDo(nha: unknown, ngoai: unknown): KetQuaGop {
  const a = laDoiTuong(nha) ? nha : {}
  const b = laDoiTuong(ngoai) ? ngoai : {}
  const theA = laDoiTuong(a.the) ? a.the : {}
  const theB = laDoiTuong(b.the) ? b.the : {}
  const the: Record<string, The> = {}
  for (const [k, t] of Object.entries(theA)) if (laDoiTuong(t)) the[k] = chuanHoaThe(t as Partial<The>)
  let theMoi = 0
  for (const [k, t] of Object.entries(theB)) {
    if (!laDoiTuong(t)) continue
    const tb = chuanHoaThe(t as Partial<The>)
    if (!the[k] || tb.lanCuoi > the[k].lanCuoi) { the[k] = tb; theMoi++ }
  }
  const tienDo: TienDoGop = {
    ...b,
    ...a,
    phienBan: 1,
    baiDaXong: Math.max(so(a.baiDaXong), so(b.baiDaXong)),
    sao: Math.max(so(a.sao), so(b.sao)),
    the,
    phutTheoNgay: gopMax(bangSo(a.phutTheoNgay), bangSo(b.phutTheoNgay)),
    tapViet: gopMax(bangSo(a.tapViet), bangSo(b.tapViet)),
    hinhDaBiet: gopMax(bangSo(a.hinhDaBiet), bangSo(b.hinhDaBiet)),
    dauDaQuen: gopMax(bangSo(a.dauDaQuen), bangSo(b.dauDaQuen)),
    saoMan: gopMax(bangSo(a.saoMan), bangSo(b.saoMan)),
    amDaTap: gopMax(bangSo(a.amDaTap), bangSo(b.amDaTap)),
    daLam: gopMax(bangSo(a.daLam), bangSo(b.daLam)),
    sachDaDoc: gopMax(bangSo(a.sachDaDoc), bangSo(b.sachDaDoc)),
    nham: gopMax(bangSo(a.nham), bangSo(b.nham)),
    kyNang: gopKyNang(a.kyNang, b.kyNang),
  }
  return { tienDo, theMoi, baiTruoc: so(a.baiDaXong) }
}
