/**
 * Bản đồ hành trình: gom các bài của lộ trình thành chặng theo "Chủ đề N",
 * xong cả chặng thì bé được một nhãn con vật vào album và ba mẹ in được giấy khen.
 * Hàm thuần, test được.
 */
import type { BaiHoc } from '../engine/noi-dung.ts'

export interface Chang {
  /** Số thứ tự chặng trên bản đồ (1, 2, 3…), không phải số chủ đề trong sách. */
  stt: number
  /** Tên chặng, vd "Chủ đề 3". */
  ten: string
  cacBai: BaiHoc[]
  /** Chữ/vần mới của cả chặng, để hiện và in lên giấy khen. */
  chuMoi: string[]
  nhan: string
  trangThai: 'xong' | 'dang-hoc' | 'chua-mo'
  /** Số bài đã xong trong chặng. */
  soXong: number
}

/** Nhãn album, theo thứ tự chặng. Lộ trình dài hơn thì quay vòng. */
export const NHAN_ALBUM = ['🐱', '🐶', '🐰', '🐻', '🐼', '🐨', '🐯', '🦁', '🐮', '🐷', '🐸', '🐵', '🐔', '🐧', '🐦', '🦆', '🦉', '🐴', '🦄', '🐝', '🐢', '🐙', '🐳', '🦒']

/** "Chủ đề 3: C c · dấu huyền" → "Chủ đề 3". Tên không có dấu ":" thì cả tên là một chặng. */
export function tenChang(ten: string): string {
  const i = ten.indexOf(':')
  return (i < 0 ? ten : ten.slice(0, i)).trim()
}

export function chiaChang(bai: BaiHoc[], baiDaXong: number): Chang[] {
  const nhom: { ten: string; cacBai: BaiHoc[] }[] = []
  for (const b of bai) {
    const ten = tenChang(b.ten)
    const cuoi = nhom[nhom.length - 1]
    if (cuoi && cuoi.ten === ten) cuoi.cacBai.push(b)
    else nhom.push({ ten, cacBai: [b] })
  }
  return nhom.map((n, i) => {
    const soXong = n.cacBai.filter((b) => b.bai <= baiDaXong).length
    const trangThai = soXong === n.cacBai.length ? 'xong' : n.cacBai.some((b) => b.bai === baiDaXong + 1) ? 'dang-hoc' : 'chua-mo'
    const chuMoi = [...new Set(n.cacBai.flatMap((b) => [...b.chuMoi, ...b.amDauMoi.filter((a) => a.length > 1), ...b.vanMoi.filter((v) => v.length > 1)]))]
    return { stt: i + 1, ten: n.ten, cacBai: n.cacBai, chuMoi, nhan: NHAN_ALBUM[i % NHAN_ALBUM.length], trangThai, soXong }
  })
}

/** Chữ, vần mới của một bài, để hiện dưới màn trên bản đồ và ở danh sách bài. */
export function chuCuaBai(b: BaiHoc): string {
  return [...new Set([...b.chuMoi, ...b.amDauMoi.filter((a) => a.length > 1), ...b.vanMoi.filter((v) => v.length > 1)])].join(' ') || b.vanMoi.join(' ')
}

/** Ngày in trên giấy khen: "16 tháng 12 năm 2026". */
export function ngayGiayKhen(d = new Date()): string {
  return `${d.getDate()} tháng ${d.getMonth() + 1} năm ${d.getFullYear()}`
}
