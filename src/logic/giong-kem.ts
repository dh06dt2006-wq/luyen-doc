/**
 * Giọng đi kèm app: máy mới nhập mã gia đình một lần là app tự tải cả bộ giọng, những lần mở sau
 * tự tải phần mới. Bộ giọng chia thành nhiều phần đã khoá (giong/<tên>.bin, danh sách ở
 * giong/goi.json, tạo bằng scripts/goi-giong-kem.ts); đứt mạng thì lần sau tải tiếp phần còn thiếu.
 */
import { useSyncExternalStore } from 'react'
import { chuanMa, lapKhoa, moKhoa, tuHex } from '../lib/khoa-goi.ts'
import { layBanThu, luuNhieu, napThuAm, soBanThu, type BanThu } from './kho-thu-am.ts'
import { docGoi } from './sao-luu-thu-am.ts'

const KHOA = 'luyen-doc:giong-kem'
const GOC = `${import.meta.env.BASE_URL}giong/`

/** `thu`: một mẩu đã khoá, mở được nghĩa là đúng mã. */
export interface GoiGiong { muoi: string; thu: string; phan: { ten: string; so: number; byte: number }[] }

interface DaLuu { ma?: string; co?: string[]; deSau?: boolean }
export interface TrangThaiGiong {
  /** Đã hỏi xong máy chủ và nạp xong kho trên máy. */
  sanSang: boolean
  goi?: GoiGiong
  dang: boolean
  loi?: string
  luu: DaLuu
}

function docLuu(): DaLuu {
  try { return JSON.parse(localStorage.getItem(KHOA) ?? '{}') as DaLuu } catch { return {} }
}

let trangThai: TrangThaiGiong | undefined
const nghe = new Set<() => void>()
const lay = (): TrangThaiGiong => (trangThai ??= { sanSang: false, dang: false, luu: docLuu() })
function dat(t: Partial<TrangThaiGiong>): void {
  trangThai = { ...lay(), ...t }
  if (t.luu) localStorage.setItem(KHOA, JSON.stringify(t.luu))
  nghe.forEach((f) => f())
}
export function useGiongKem(): TrangThaiGiong {
  return useSyncExternalStore((f) => { nghe.add(f); return () => { nghe.delete(f) } }, lay)
}

/** Các phần máy này chưa có. */
export const phanThieu = (goi: GoiGiong, co: readonly string[] = []) => goi.phan.filter((p) => !co.includes(p.ten))

async function hoiGoi(): Promise<GoiGiong | undefined> {
  const r = await fetch(`${GOC}goi.json`, { cache: 'no-store' })
  if (r.status === 404) return undefined
  if (!r.ok) throw new Error(`Máy chủ báo lỗi ${r.status}`)
  // Chưa đăng bộ giọng nào thì có máy chủ trả về trang chủ thay vì báo 404.
  if (!r.headers.get('content-type')?.includes('json')) return undefined
  return r.json() as Promise<GoiGiong>
}

/** Giữ nguyên bản người nhà thu và bản ba mẹ tự tạo trên máy này. */
async function luuPhan(du: Uint8Array): Promise<void> {
  const ban = docGoi(du)
  const cu = await Promise.all(ban.map(([chu]) => layBanThu(chu)))
  const duocDe = (b?: BanThu) => !b || (b.wav.type === 'audio/mpeg' && !b.tuTao)
  await luuNhieu(ban.filter((_, i) => duocDe(cu[i])))
}

async function taiPhanThieu(goi: GoiGiong, ma: string): Promise<void> {
  // Kho trên máy trống mà sổ ghi đã có: dữ liệu đã bị xoá, tải lại từ đầu.
  if (!soBanThu() && lay().luu.co?.length) dat({ luu: { ...lay().luu, co: [] } })
  if (!phanThieu(goi, lay().luu.co).length) return
  dat({ dang: true, loi: undefined })
  const khoa = await lapKhoa(ma, goi.muoi)
  // Xin trình duyệt đừng tự dọn bộ giọng khi máy gần hết chỗ.
  await navigator.storage?.persist?.().catch(() => false)
  for (const p of phanThieu(goi, lay().luu.co)) {
    if (lay().luu.ma !== ma) return // ba mẹ vừa bỏ mã
    const r = await fetch(`${GOC}${p.ten}.bin`)
    if (!r.ok) throw new Error(`Máy chủ báo lỗi ${r.status}`)
    await luuPhan(await moKhoa(khoa, new Uint8Array(await r.arrayBuffer())))
    const { luu } = lay()
    dat({ luu: { ...luu, co: [...(luu.co ?? []), p.ten] } })
  }
  // Bỏ tên các phần cũ không còn dùng.
  const { luu } = lay()
  dat({ luu: { ...luu, co: luu.co?.filter((t) => goi.phan.some((p) => p.ten === t)) } })
}

function loiDeHieu(e: unknown): string {
  if (e instanceof DOMException && e.name === 'QuotaExceededError') return 'Máy hết chỗ trống. Ba mẹ dọn bớt rồi thử lại.'
  if (e instanceof DOMException && e.name === 'OperationError') return 'Mã không còn đúng với bộ giọng mới. Ba mẹ nhập lại mã.'
  if (e instanceof TypeError) return 'Mất mạng giữa chừng. Có mạng lại app sẽ tải tiếp.'
  return `Chưa tải xong giọng đọc: ${(e as Error).message}`
}

let dangChay: Promise<void> | undefined
async function chay(): Promise<void> {
  try {
    await napThuAm().catch(() => {})
    const goi = await hoiGoi()
    dat({ goi, sanSang: true })
    const { ma } = lay().luu
    if (goi && ma) await taiPhanThieu(goi, ma)
    dat({ loi: undefined })
  } catch (e) {
    // Chưa nhập mã thì không có gì đang tải, mất mạng cũng không cần báo.
    dat({ sanSang: true, loi: lay().luu.ma ? loiDeHieu(e) : undefined })
  } finally {
    dat({ dang: false })
  }
}

/** Hỏi bộ giọng mới và tải phần còn thiếu (đang chạy thì chờ lần đó). */
export function capNhatGiong(): Promise<void> {
  dangChay ??= chay().finally(() => { dangChay = undefined })
  return dangChay
}

/** Mở app, quay lại app hoặc có mạng lại: tải phần còn thiếu. Trả về hàm huỷ. */
export function theoDoiGiongKem(): () => void {
  void capNhatGiong()
  const hien = () => {
    const { luu, goi } = lay()
    if (document.visibilityState === 'visible' && luu.ma && (!goi || phanThieu(goi, luu.co).length)) void capNhatGiong()
  }
  addEventListener('online', hien)
  document.addEventListener('visibilitychange', hien)
  return () => { removeEventListener('online', hien); document.removeEventListener('visibilitychange', hien) }
}

/** Nhập mã gia đình; đúng thì nhớ mã và bắt đầu tải ở nền. Trả về lời báo lỗi nếu có. */
export async function nhapMa(go: string): Promise<string | undefined> {
  const ma = chuanMa(go)
  if (!ma) return 'Ba mẹ nhập mã giọng đọc.'
  const { goi } = lay()
  if (!goi) return 'Chưa hỏi được bộ giọng. Kiểm tra mạng rồi thử lại.'
  try { await moKhoa(await lapKhoa(ma, goi.muoi), tuHex(goi.thu)) } catch { return 'Mã chưa đúng. Ba mẹ xem lại từng chữ.' }
  dat({ luu: { ...lay().luu, ma }, loi: undefined })
  void capNhatGiong()
  return undefined
}

/** Bỏ mã trên máy này. Giọng đã tải vẫn dùng được. */
export function boMa(): void {
  dat({ luu: { ...lay().luu, ma: undefined, deSau: true } })
}
export function deSau(): void {
  dat({ luu: { ...lay().luu, deSau: true } })
}
