/**
 * Phần "client" của xuất/nhập (GĐ5.3): tải file về máy, đọc file nhập vào.
 * Phần thuần (sangCSV/sangJSON/tuJSON) nằm ở src/lib/xuat-nhap.ts.
 */
import { danhSachHoSo } from './ho-so.ts'
import { sangCSV, sangJSON, tuJSON, type DongThongKe } from '../lib/xuat-nhap.ts'
import type { DongBaoCao } from './bao-cao.ts'
import { gopTienDo } from './gop-tien-do.ts'

function taiFile(noiDung: string, ten: string, kieu: string): void {
  const url = URL.createObjectURL(new Blob([noiDung], { type: kieu }))
  const a = document.createElement('a')
  a.href = url
  a.download = ten
  a.click()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}

export function taiCSV(bang: DongBaoCao[]): void {
  const dong: DongThongKe[] = bang.map(({ khoa, the }) => ({
    idTu: khoa,
    tu: khoa.split(':')[1] ?? khoa,
    soLan: the.dung + the.sai,
    docLap: the.ganNhat.filter((k) => k === 'doc-lap').length,
    coNhac: the.ganNhat.filter((k) => k === 'co-nhac' || k === 'theo-mau').length,
    theoMau: the.ganNhat.filter((k) => k === 'theo-mau').length,
    sai: the.ganNhat.filter((k) => k === 'sai').length,
    hop: the.hop,
  }))
  taiFile(sangCSV(dong), `bao-cao-luyen-doc-${new Date().toISOString().slice(0, 10)}.csv`, 'text/csv')
}

export function xuatDuLieu(): string {
  const tienDo: Record<string, unknown> = {}
  for (let i = 0; i < localStorage.length; i++) {
    const k = localStorage.key(i)
    if (k && k.startsWith('luyen-doc:tien-do:')) tienDo[k] = JSON.parse(localStorage.getItem(k) ?? 'null')
  }
  return sangJSON(danhSachHoSo(), tienDo)
}

export function taiJSON(noiDung: string): void {
  taiFile(noiDung, `ban-luu-luyen-doc-${new Date().toISOString().slice(0, 10)}.json`, 'application/json')
}

/** Nhập bản lưu: ghi đè tiến độ + hồ sơ vào máy (người dùng phải chủ động bấm). */
export async function nhapDuLieu(file: File): Promise<void> {
  const kq = tuJSON(await file.text())
  if (!kq) throw new Error('File không đúng định dạng bản lưu của app')
  for (const [k, v] of Object.entries(kq.tienDo)) {
    if (typeof k === 'string' && k.startsWith('luyen-doc:')) localStorage.setItem(k, JSON.stringify(v))
  }
  for (const hs of kq.hoSo) {
    const h = hs as { id?: string }
    if (typeof h.id === 'string' && h.id) localStorage.setItem('luyen-doc:ho-so:' + h.id, JSON.stringify(hs))
  }
  location.reload()
}

/**
 * Gửi tiến độ sang máy khác: mở bảng chia sẻ (AirDrop, Zalo, Lưu vào Tệp…) với file bản lưu.
 * Máy không chia sẻ được file thì tải file về.
 */
export async function guiTienDo(): Promise<void> {
  const ten = `tien-do-luyen-doc-${new Date().toISOString().slice(0, 10)}.json`
  const file = new File([xuatDuLieu()], ten, { type: 'application/json' })
  if (navigator.canShare?.({ files: [file] })) {
    try { await navigator.share({ files: [file], title: 'Tiến độ Luyện Đọc' }); return } catch (e) {
      if ((e as Error).name === 'AbortError') return
    }
  }
  taiJSON(await file.text())
}

/**
 * Nhận tiến độ từ máy khác và GỘP vào máy này (không ghi đè): từng bé theo id hồ sơ.
 * Trả về tóm tắt để báo cho ba mẹ; gọi xong cần tải lại trang để nạp tiến độ mới.
 */
export async function gopTuFile(file: File): Promise<{ soBe: number; theMoi: number }> {
  const kq = tuJSON(await file.text())
  if (!kq) throw new Error('File không đúng định dạng bản lưu của app')
  let soBe = 0
  let theMoi = 0
  for (const [k, v] of Object.entries(kq.tienDo)) {
    if (!k.startsWith('luyen-doc:tien-do:')) continue
    let cu: unknown
    try { cu = JSON.parse(localStorage.getItem(k) ?? 'null') } catch { cu = undefined }
    const gop = gopTienDo(cu, v)
    localStorage.setItem(k, JSON.stringify(gop.tienDo))
    soBe++
    theMoi += gop.theMoi
  }
  for (const hs of kq.hoSo) {
    const h = hs as { id?: string }
    const k = 'luyen-doc:ho-so:' + h.id
    // Hồ sơ máy này đã có (tên, chưa nói…) thì giữ nguyên; chỉ thêm bé mới.
    if (typeof h.id === 'string' && h.id.startsWith('hs-') && !localStorage.getItem(k)) localStorage.setItem(k, JSON.stringify(hs))
  }
  return { soBe, theMoi }
}
