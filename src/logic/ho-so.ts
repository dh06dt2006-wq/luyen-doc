/**
 * Nhiều hồ sơ trên một máy (GĐ5.1): mỗi bé một khoá tiến độ + cài đặt riêng.
 * Chỉ lưu trên máy — đúng cam kết riêng tư trong README.
 * Migration: máy cũ không có hồ sơ → hồ sơ mặc định dùng lại khoá tiến độ cũ.
 */
import { setHoSoTienDo } from './tien-do.ts'
import { setHoSoCaiDat } from './cai-dat.ts'

export interface HoSo {
  id: string
  ten: string
  /** Bé chưa nói được / dùng AAC (GĐ6.1): thay bước ghi âm bằng nghe–chỉ. */
  chuaNoi: boolean
  taoLuc: number
}

export const ID_MAC_DINH = 'hs-mac-dinh'
const TIEN_TO_HO_SO = 'luyen-doc:ho-so:'
const KHOA_HIEN = 'luyen-doc:ho-so-hien-tai'

let hienTai: HoSo | undefined

export function hopHoSo(goc: unknown): HoSo | undefined {
  if (!goc || typeof goc !== 'object') return undefined
  const d = goc as Record<string, unknown>
  if (typeof d.id !== 'string' || !d.id.startsWith('hs-')) return undefined
  const ten = typeof d.ten === 'string' ? d.ten.trim().slice(0, 30) : ''
  if (!ten) return undefined
  return {
    id: d.id,
    ten,
    chuaNoi: d.chuaNoi === true,
    taoLuc: typeof d.taoLuc === 'number' ? d.taoLuc : 0,
  }
}

function docCacHoSo(): HoSo[] {
  const ds: HoSo[] = []
  try {
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i)
      if (!k?.startsWith(TIEN_TO_HO_SO)) continue
      const hs = hopHoSo(JSON.parse(localStorage.getItem(k) ?? 'null'))
      if (hs) ds.push(hs)
    }
  } catch { /* dữ liệu hỏng: bỏ qua */ }
  return ds.sort((a, b) => a.taoLuc - b.taoLuc)
}

export function danhSachHoSo(): HoSo[] {
  return docCacHoSo()
}

export function layHoSoHienTai(): HoSo {
  return hienTai ?? { id: ID_MAC_DINH, ten: 'Bé', chuaNoi: false, taoLuc: 0 }
}

export function luuHoSo(hs: HoSo): void {
  try { localStorage.setItem(TIEN_TO_HO_SO + hs.id, JSON.stringify(hs)) } catch { /* bỏ qua */ }
}

/** Gọi 1 lần khi mở app: bảo đảm có hồ sơ, nạp tiến độ + cài đặt của bé đang chọn. */
export function khoiDongHoSo(): string {
  const ds = docCacHoSo()
  let id = ''
  try { id = localStorage.getItem(KHOA_HIEN) ?? '' } catch { /* bỏ qua */ }
  if (!id || !ds.some((h) => h.id === id)) {
    if (ds.length) id = ds[0].id
    else { id = ID_MAC_DINH; luuHoSo({ id, ten: 'Bé', chuaNoi: false, taoLuc: Date.now() }) }
    try { localStorage.setItem(KHOA_HIEN, id) } catch { /* bỏ qua */ }
  }
  hienTai = docCacHoSo().find((h) => h.id === id) ?? layHoSoHienTai()
  setHoSoTienDo(id)
  setHoSoCaiDat(id)
  return id
}

export function chonHoSo(id: string): void {
  try { localStorage.setItem(KHOA_HIEN, id) } catch { /* bỏ qua */ }
  hienTai = docCacHoSo().find((h) => h.id === id) ?? layHoSoHienTai()
  setHoSoTienDo(id)
  setHoSoCaiDat(id)
}

export function taoHoSo(ten: string, chuaNoi = false): HoSo {
  const hs: HoSo = {
    id: 'hs-' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6),
    ten: ten.trim().slice(0, 30) || 'Bé',
    chuaNoi,
    taoLuc: Date.now(),
  }
  luuHoSo(hs)
  chonHoSo(hs.id)
  return hs
}

export function doiTenHoSo(id: string, ten: string, chuaNoi?: boolean): void {
  const hs = docCacHoSo().find((h) => h.id === id)
  if (!hs) return
  const moi: HoSo = { ...hs, ten: ten.trim().slice(0, 30) || hs.ten, chuaNoi: chuaNoi ?? hs.chuaNoi }
  luuHoSo(moi)
  if (hienTai?.id === id) { hienTai = moi; setHoSoTienDo(id) }
}

export function xoaHoSo(id: string): void {
  try {
    localStorage.removeItem(TIEN_TO_HO_SO + id)
    localStorage.removeItem('luyen-doc:tien-do:' + id)
    localStorage.removeItem('luyen-doc:cai-dat:' + id)
  } catch { /* bỏ qua */ }
  const con = docCacHoSo()
  if (!con.length) {
    luuHoSo({ id: ID_MAC_DINH, ten: 'Bé', chuaNoi: false, taoLuc: Date.now() })
  }
  chonHoSo(con[0]?.id ?? ID_MAC_DINH)
}
