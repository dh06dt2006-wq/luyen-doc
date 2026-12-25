/**
 * Khoá màn hình học: ba mẹ giữ nút 🔓 vài giây để khoá bé trong một chức năng
 * (Hành trình, Ghép vần, Trò chơi…). Khi khoá: ẩn nút về nhà, chặn nút Back, chặn
 * mọi đường sang chức năng khác. Chỉ mở bằng câu hỏi phụ huynh.
 * Lưu localStorage để tải lại trang / mở lại app vẫn còn khoá.
 */
import { useSyncExternalStore } from 'react'
import type { ManHinh } from '../App.tsx'

/** Các màn cùng một chức năng: khoá ở đâu thì bé vẫn đi lại được trong nhóm đó. */
const NHOM: Partial<Record<ManHinh, string>> = {
  'hanh-trinh': 'hanh-trinh', 'bai-hoc': 'hanh-trinh', 'sach-nho': 'hanh-trinh',
  'ghep-van': 'ghep-van', 'may-ghep': 'ghep-van', 'nghe-ghep': 'ghep-van', 'tranh-ghep': 'ghep-van',
  'bang-chu': 'ghep-van', 'tach-tieng': 'ghep-van', 'thang-chu': 'ghep-van', 'tim-van': 'ghep-van', 'doc-tu': 'ghep-van',
  'tro-choi': 'tro-choi', 'lat-the': 'tro-choi', 'nho-chuoi': 'tro-choi', 'xep-cau': 'tro-choi', 'sao-bang': 'tro-choi',
  'to-mau': 'tro-choi',
  'hinh-hoc': 'tro-choi',
  'noi-diem': 'tro-choi',
  'bong-bong': 'tro-choi',
  'nhin-hinh': 'tro-choi',
}

/** Màn không cho khoá: trang chủ và khu người lớn. */
const KHONG_KHOA: ManHinh[] = ['trang-chu', 'cong', 'nguoi-lon', 'xep-lop']

export function nhomCua(m: ManHinh): string {
  return NHOM[m] ?? m
}

export function khoaDuoc(m: ManHinh): boolean {
  return !KHONG_KHOA.includes(m)
}

/** Khi đang khoá ở `khoa`, có được sang màn `m` không. Cổng phụ huynh luôn được (có câu hỏi chặn). */
export function choPhep(khoa: ManHinh | undefined, m: ManHinh): boolean {
  if (!khoa) return true
  if (m === 'cong' || m === 'nguoi-lon') return true
  return nhomCua(m) === nhomCua(khoa)
}

const KHOA = 'luyen-doc:khoa-man'
let hienTai: ManHinh | undefined = docTuMay()
const nguoiNghe = new Set<() => void>()

function docTuMay(): ManHinh | undefined {
  try {
    const s = typeof localStorage !== 'undefined' ? localStorage.getItem(KHOA) : null
    return s && khoaDuoc(s as ManHinh) ? (s as ManHinh) : undefined
  } catch {
    return undefined
  }
}

export function layKhoa(): ManHinh | undefined {
  return hienTai
}

export function useKhoa(): ManHinh | undefined {
  return useSyncExternalStore((f) => { nguoiNghe.add(f); return () => nguoiNghe.delete(f) }, layKhoa)
}

export function datKhoa(m: ManHinh | undefined): void {
  hienTai = m && khoaDuoc(m) ? m : undefined
  try {
    if (hienTai) localStorage.setItem(KHOA, hienTai)
    else localStorage.removeItem(KHOA)
  } catch { /* bỏ qua */ }
  nguoiNghe.forEach((f) => f())
}
