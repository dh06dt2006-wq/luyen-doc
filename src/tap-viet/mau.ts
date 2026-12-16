/**
 * Dữ liệu mẫu cho Tập viết: đọc từ content/tap-viet/*.json (đóng gói sẵn vào app,
 * học offline được). Mỗi "bài viết" là một nét cơ bản hoặc một chữ, gồm các nét theo thứ tự.
 */
import netCoBan from '../../content/tap-viet/net-co-ban.json'
import { khungBao, pathThanhDiem, type Diem } from '../engine/net-viet.ts'

export interface NetCoDiem { ten: string; d: string; diem: Diem[] }

export interface BaiViet {
  id: string
  ten: string
  nhom: string
  net: NetCoDiem[]
}

export interface NhomViet { id: string; ten: string; bai: BaiViet[] }

/** 17 nét cơ bản, chia theo nhóm. */
export const NHOM_NET: NhomViet[] = netCoBan.nhom.map((n) => ({
  id: n.id,
  ten: n.ten,
  bai: netCoBan.net
    .filter((x) => x.nhom === n.id)
    .map((x) => ({ id: `net:${x.id}`, ten: x.ten, nhom: x.nhom, net: [{ ten: x.ten, d: x.d, diem: pathThanhDiem(x.d) }] })),
}))

export const TAT_CA_BAI: BaiViet[] = NHOM_NET.flatMap((n) => n.bai)

export function timBai(id: string): BaiViet | undefined {
  return TAT_CA_BAI.find((b) => b.id === id)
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
