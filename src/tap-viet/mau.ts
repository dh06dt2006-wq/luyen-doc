/**
 * Dữ liệu mẫu cho Tập viết: đọc từ content/tap-viet/*.json (đóng gói sẵn vào app,
 * học offline được). Mỗi "bài viết" là một nét cơ bản, một chữ, một chữ số hoặc một dấu
 * thanh trên chữ a, gồm các lần đặt bút theo thứ tự.
 */
import chuJson from '../../content/tap-viet/chu.json' with { type: 'json' }
import netCoBan from '../../content/tap-viet/net-co-ban.json' with { type: 'json' }
import type { BaiHoc } from '../engine/noi-dung.ts'
import { khungBao, pathThanhDiem, type Diem } from '../engine/net-viet.ts'
import { ghepChu } from './ghep-net.ts'
import { docBanSua } from './sua-net.ts'

export interface NetCoDiem { ten: string; d: string; diem: Diem[] }

export interface BaiViet {
  /** net:<id> · chu:<chữ> · so:<số> · dau:<thanh> (trên chữ a) · dau-rieng:<thanh> */
  id: string
  ten: string
  /** Chữ hiện trên nút chọn (chữ cái, chữ số); nét cơ bản thì không có. */
  nhan?: string
  /** Các nét cơ bản tạo nên chữ, để đọc "chữ a gồm nét cong kín và nét móc ngược". */
  gom?: string[]
  net: NetCoDiem[]
}

export interface NhomViet { id: string; ten: string; bai: BaiViet[] }

const TEN_NET = new Map(netCoBan.net.map((n) => [n.id, n.ten]))

const BAN_SUA = docBanSua()

/** Dựng nét từ path; người lớn đã sửa ở Xưởng nét thì lấy bản sửa (path hỏng thì bỏ qua bản sửa). */
const taoNet = (ten: string, ds: string[], id?: string): NetCoDiem[] => {
  const sua = id ? BAN_SUA[id] : undefined
  if (sua) {
    try { return sua.map((d) => ({ ten, d, diem: pathThanhDiem(d) })) } catch { /* dùng bản gốc */ }
  }
  return ds.map((d) => ({ ten, d, diem: pathThanhDiem(d) }))
}

/** Thay nét của một bài ngay trong app (sau khi lưu ở Xưởng nét). */
export function capNhatNet(id: string, ds: string[]): void {
  const b = TAT_CA_BAI.find((x) => x.id === id)
  if (b) b.net = ds.map((d) => ({ ten: b.ten, d, diem: pathThanhDiem(d) }))
}

/** Path gốc trong content/ (để "Về bản gốc"). */
export function netGoc(id: string): string[] | undefined {
  const [loai, ma] = [id.slice(0, id.indexOf(':')), id.slice(id.indexOf(':') + 1)]
  if (loai === 'net') { const n = netCoBan.net.find((x) => x.id === ma); return n && [n.d] }
  if (loai === 'chu') return chuJson.chu.find((x) => x.chu === ma)?.net
  if (loai === 'so') return chuJson.so.find((x) => x.so === ma)?.net
  if (loai === 'dau') return chuJson.dau.find((x) => x.id === ma)?.net
  return undefined
}

/** 17 nét cơ bản, chia theo nhóm. */
export const NHOM_NET: NhomViet[] = netCoBan.nhom.map((n) => ({
  id: n.id,
  ten: n.ten,
  bai: netCoBan.net
    .filter((x) => x.nhom === n.id)
    .map((x) => ({ id: `net:${x.id}`, ten: x.ten, net: taoNet(x.ten, [x.d], `net:${x.id}`) })),
}))

/** 29 chữ cái viết thường theo thứ tự bảng chữ cái. */
export const CHU_CAI: BaiViet[] = chuJson.chu.map((c) => ({
  id: `chu:${c.chu}`, ten: `Chữ ${c.chu}`, nhan: c.chu, gom: c.gom, net: taoNet(`Chữ ${c.chu}`, c.net, `chu:${c.chu}`),
}))

export const CHU_SO: BaiViet[] = chuJson.so.map((s) => ({
  id: `so:${s.so}`, ten: `Số ${s.so}`, nhan: s.so, net: taoNet(`Số ${s.so}`, s.net, `so:${s.so}`),
}))

/** Dấu thanh tập trên chữ a: tô chữ a trước, dấu sau, như ở lớp. */
export const DAU_THANH: BaiViet[] = chuJson.dau.map((d) => ({
  id: `dau:${d.id}`, ten: d.ten, nhan: d.vi_du, net: taoNet(d.ten, d.net, `dau:${d.id}`),
}))

/** Dấu thanh đứng riêng, phóng to cho vừa ô li: tập nét của dấu trước khi đặt lên chữ (màn Dấu thanh). */
const NET_DAU_RIENG: Record<string, string> = {
  huyen: 'M0.4 2 L1.6 0',
  sac: 'M1.6 2 L0.4 0',
  hoi: 'M0.34 1.21 C0.56 2.09 1.99 2.09 1.77 1.21 C1.66 0.77 1 0.66 1 0',
  nga: 'M0.1 0.79 C0.44 1.55 0.86 1.55 1.2 1.13 C1.54 0.7 1.97 0.7 2.31 1.47',
  nang: 'M1 1 L1 1',
}
export const DAU_RIENG: BaiViet[] = chuJson.dau.map((d) => ({
  id: `dau-rieng:${d.id}`, ten: d.ten, net: taoNet(d.ten, [NET_DAU_RIENG[d.id]]),
}))

export const TAT_CA_BAI: BaiViet[] = [...NHOM_NET.flatMap((n) => n.bai), ...CHU_CAI, ...CHU_SO, ...DAU_THANH]

/** Vần (an, ăn, oanh…) viết liền các chữ. */
export function baiVan(van: string): BaiViet | undefined {
  const b = ghepChu(van, `van:${van}`)
  return b && { ...b, ten: `Vần ${van}` }
}

/** Tiếng có dấu thanh (bà, cá, nghé). */
export function baiTieng(tieng: string): BaiViet | undefined {
  return ghepChu(tieng, `tieng:${tieng}`)
}

export function timBai(id: string): BaiViet | undefined {
  if (id.startsWith('van:')) return baiVan(id.slice(4))
  if (id.startsWith('tieng:')) return baiTieng(id.slice(6))
  return TAT_CA_BAI.find((b) => b.id === id) ?? DAU_RIENG.find((b) => b.id === id)
}

/** Vần mới theo thứ tự bài, kèm số bài dạy vần đó. */
export function vanTheoBai(loTrinh: BaiHoc[]): { bai: number; viet: BaiViet }[] {
  const da = new Set<string>()
  const ra: { bai: number; viet: BaiViet }[] = []
  for (const b of loTrinh) for (const v of b.vanMoi) {
    if (da.has(v) || v.length < 2) continue
    da.add(v)
    const viet = baiVan(v)
    if (viet) ra.push({ bai: b.bai, viet })
  }
  return ra
}

/** Tối đa 2 tiếng khoá (một âm tiết) mỗi bài, kèm số bài. */
export function tiengTheoBai(loTrinh: BaiHoc[]): { bai: number; viet: BaiViet }[] {
  const da = new Set<string>()
  const ra: { bai: number; viet: BaiViet }[] = []
  for (const b of loTrinh) {
    let n = 0
    for (const t of b.tuKhoa) {
      if (n >= 2 || t.includes(' ') || da.has(t)) continue
      const viet = baiTieng(t)
      if (!viet) continue
      da.add(t)
      ra.push({ bai: b.bai, viet })
      n++
    }
  }
  return ra
}

/** Câu đọc khi mở một chữ: "Chữ a. Gồm nét cong kín và nét móc ngược". */
export function loiGioiThieu(bai: BaiViet): string[] {
  if (!bai.gom?.length) return [bai.ten]
  return [bai.ten, `Gồm ${bai.gom.map((g) => (TEN_NET.get(g) ?? g).toLowerCase()).join(' và ')}`]
}

/** Bài học đầu tiên dạy chữ đó (theo lộ trình đang dùng); không có thì undefined. */
export function baiDayChu(loTrinh: BaiHoc[], chu: string): number | undefined {
  return loTrinh.find((b) => b.chuMoi.includes(chu))?.bai
}

/** Bài viết tập trong một bài học: chữ mới (có dữ liệu), dấu thanh mới, rồi vần mới. */
export function baiVietCuaBai(b: BaiHoc): BaiViet[] {
  const chu = b.chuMoi.map((c) => timBai(`chu:${c}`)).filter((x): x is BaiViet => !!x)
  const dau = b.thanhMoi.filter((t) => t !== 'ngang').map((t) => timBai(`dau:${t}`)).filter((x): x is BaiViet => !!x)
  const van = b.vanMoi.filter((v) => v.length > 1 && !b.chuMoi.includes(v)).map(baiVan).filter((x): x is BaiViet => !!x)
  return [...chu, ...dau, ...van]
}

/**
 * Khung ô li bao quanh bài: chẵn theo ô 2 li, chừa ít nhất 1 li mỗi phía,
 * luôn có cả dòng chân chữ (y = 0) và dòng trên chữ thường (y = 2).
 */
export function khungOLi(bai: BaiViet): { x0: number; x1: number; y0: number; y1: number } {
  const k = khungBao(bai.net.flatMap((n) => n.diem))
  const xuong = (v: number) => Math.floor(v / 2) * 2
  const len = (v: number) => Math.ceil(v / 2) * 2
  const x0 = xuong(Math.min(0, k.x0 - 1))
  let x1 = len(k.x1 + 1)
  if (x1 - x0 < 4) x1 = x0 + 4
  return { x0, x1, y0: xuong(Math.min(-2, k.y0 - 1)), y1: len(Math.max(4, k.y1 + 1)) }
}
