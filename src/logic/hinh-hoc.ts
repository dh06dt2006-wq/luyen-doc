/**
 * Trò hình học: nhận biết hình tròn, hình vuông, hình tam giác, hình chữ nhật
 * (bốn hình của Toán 1). Hình tự sinh bằng SVG, đổi cỡ, màu và góc xoay để bé
 * nhận ra hình theo dạng, không theo màu hay tư thế.
 */
import { tron, type Rng } from './tro-choi.ts'

export type LoaiHinh = 'tron' | 'vuong' | 'tam-giac' | 'chu-nhat'

export const CAC_LOAI: LoaiHinh[] = ['tron', 'vuong', 'tam-giac', 'chu-nhat']

export const TEN_HINH: Record<LoaiHinh, string> = {
  tron: 'hình tròn', vuong: 'hình vuông', 'tam-giac': 'hình tam giác', 'chu-nhat': 'hình chữ nhật',
}

/** Lời giới thiệu ở phần Làm quen. Số nhịp đếm cạnh = số cạnh. */
export const GIOI_THIEU: Record<LoaiHinh, { dem: string[]; cuoi: string }> = {
  tron: { dem: [], cuoi: 'Tròn xoe, không có góc nào' },
  vuong: { dem: ['một', 'hai', 'ba', 'bốn'], cuoi: 'Bốn cạnh dài bằng nhau' },
  'tam-giac': { dem: ['một', 'hai', 'ba'], cuoi: 'Có ba cạnh' },
  'chu-nhat': { dem: ['một', 'hai', 'ba', 'bốn'], cuoi: 'Hai cạnh dài, hai cạnh ngắn' },
}

/** Màu tô hình (không mang nghĩa, chỉ cho đẹp). */
export const MAU_HINH = ['#ef5350', '#ffa726', '#ffd54f', '#66bb6a', '#42a5f5', '#ab47bc', '#f48fb1', '#26c6da']

export type Diem = [number, number]

export interface HinhVe {
  id: number
  loai: LoaiHinh
  /** Tâm và bán kính nếu là hình tròn, các đỉnh nếu là đa giác (khung 100×100). */
  tam?: Diem
  r?: number
  dinh?: Diem[]
  mau: string
}

const lam = (n: number) => Math.round(n * 10) / 10

function xoay(diem: Diem[], goc: number, tam: Diem = [50, 50]): Diem[] {
  const g = (goc * Math.PI) / 180
  const c = Math.cos(g), s = Math.sin(g)
  return diem.map(([x, y]) => {
    const dx = x - tam[0], dy = y - tam[1]
    return [lam(tam[0] + dx * c - dy * s), lam(tam[1] + dx * s + dy * c)]
  })
}

const chon = <T>(ds: readonly T[], rng: Rng): T => ds[Math.floor(rng() * ds.length)]
const giua = (a: number, b: number, rng: Rng) => a + (b - a) * rng()

/** Đặt đa giác vào giữa khung 100×100, thu nhỏ nếu rộng quá `toiDa`. */
function canGiua(diem: Diem[], toiDa = 84): Diem[] {
  const xs = diem.map((d) => d[0]), ys = diem.map((d) => d[1])
  const cx = (Math.min(...xs) + Math.max(...xs)) / 2
  const cy = (Math.min(...ys) + Math.max(...ys)) / 2
  const k = Math.min(1, toiDa / Math.max(Math.max(...xs) - Math.min(...xs), Math.max(...ys) - Math.min(...ys)))
  return diem.map(([x, y]) => [lam(50 + (x - cx) * k), lam(50 + (y - cy) * k)])
}

/** Sinh một hình ngẫu nhiên trong khung 100×100 (lề ≥ 8). */
export function taoHinh(loai: LoaiHinh, id: number, rng: Rng = Math.random): HinhVe {
  const mau = chon(MAU_HINH, rng)
  if (loai === 'tron') return { id, loai, tam: [50, 50], r: lam(giua(24, 40, rng)), mau }
  if (loai === 'vuong') {
    const a = giua(46, 62, rng) / 2
    const goc = chon([0, 0, 15, 30], rng)
    return { id, loai, mau, dinh: xoay([[50 - a, 50 - a], [50 + a, 50 - a], [50 + a, 50 + a], [50 - a, 50 + a]], goc) }
  }
  if (loai === 'chu-nhat') {
    const dai = giua(70, 82, rng) / 2
    const ngan = (dai * 2) / giua(1.7, 2.4, rng) / 2
    const goc = chon([0, 0, 90, 15, -15], rng)
    return { id, loai, mau, dinh: xoay([[50 - dai, 50 - ngan], [50 + dai, 50 - ngan], [50 + dai, 50 + ngan], [50 - dai, 50 + ngan]], goc) }
  }
  const kieu = chon(['deu', 'vuong-goc', 'can', 'lech'] as const, rng)
  const s = giua(66, 80, rng)
  const goc: Diem[] =
    kieu === 'deu' ? [[50 - s / 2, 50 + s * 0.29], [50 + s / 2, 50 + s * 0.29], [50, 50 - s * 0.58]]
      : kieu === 'vuong-goc' ? [[50 - s / 2, 50 + s / 2], [50 + s / 2, 50 + s / 2], [50 - s / 2, 50 - s / 2]]
        : kieu === 'can' ? [[50 - s * 0.32, 50 + s / 2], [50 + s * 0.32, 50 + s / 2], [50, 50 - s / 2]]
          : [[50 - s / 2, 50 + s * 0.3], [50 + s / 2, 50 + s * 0.3], [50 + s * 0.2, 50 - s * 0.4]]
  const daXoay = xoay(goc, chon([0, 0, 0, 90, 180, 25, -25], rng))
  return { id, loai, mau, dinh: canGiua(daXoay) }
}

export function duongHinh(h: Pick<HinhVe, 'tam' | 'r' | 'dinh'>): string {
  if (h.tam && h.r) {
    const [x, y] = h.tam
    return `M${lam(x - h.r)} ${y} A${h.r} ${h.r} 0 1 0 ${lam(x + h.r)} ${y} A${h.r} ${h.r} 0 1 0 ${lam(x - h.r)} ${y} Z`
  }
  return `M${h.dinh!.map(([x, y]) => `${x} ${y}`).join(' L')} Z`
}

/** Một lượt "Tìm hình": 6 hình, 2 hình đúng loại, 4 hình loại khác. */
export function taoLuot(dich: LoaiHinh, rng: Rng = Math.random, soHinh = 6, soDung = 2): HinhVe[] {
  const khac = tron(CAC_LOAI.filter((l) => l !== dich), rng)
  const loai: LoaiHinh[] = [...Array(soDung).fill(dich), ...Array.from({ length: soHinh - soDung }, (_, i) => khac[i % khac.length])]
  return tron(loai, rng).map((l, i) => taoHinh(l, i, rng))
}

/** Chọn hình cần tìm tiếp theo, không lặp lại hình vừa tìm. */
export function dichTiep(truoc: LoaiHinh | undefined, rng: Rng = Math.random, coThe: readonly LoaiHinh[] = CAC_LOAI): LoaiHinh {
  const ds = coThe.filter((l) => l !== truoc)
  return chon(ds.length ? ds : coThe, rng)
}

// ——— Tranh ghép từ hình (khung 200×160) ———

export interface ManhTranh { loai: LoaiHinh; tam?: Diem; r?: number; dinh?: Diem[]; mau: string }
export interface TranhHinh { id: string; ten: string; manh: ManhTranh[] }

const cn = (x: number, y: number, w: number, h: number): Diem[] => [[x, y], [x + w, y], [x + w, y + h], [x, y + h]]

export const TRANH_HINH: TranhHinh[] = [
  {
    id: 'ngoi-nha', ten: 'Ngôi nhà',
    manh: [
      { loai: 'tron', tam: [170, 30], r: 16, mau: '#ffd54f' },
      { loai: 'vuong', dinh: cn(50, 72, 76, 76), mau: '#ffe0b2' },
      { loai: 'tam-giac', dinh: [[38, 74], [88, 26], [138, 74]], mau: '#ef5350' },
      { loai: 'chu-nhat', dinh: cn(96, 104, 20, 44), mau: '#8d6e63' },
      { loai: 'tron', tam: [72, 100], r: 11, mau: '#90caf9' },
    ],
  },
  {
    id: 'o-to', ten: 'Ô tô',
    manh: [
      { loai: 'tam-giac', dinh: [[150, 20], [150, 44], [178, 32]], mau: '#ab47bc' },
      { loai: 'chu-nhat', dinh: cn(146, 20, 4, 70), mau: '#8d6e63' },
      { loai: 'vuong', dinh: cn(62, 56, 44, 44), mau: '#90caf9' },
      { loai: 'chu-nhat', dinh: cn(20, 96, 150, 40), mau: '#42a5f5' },
      { loai: 'tron', tam: [56, 138], r: 17, mau: '#455a64' },
      { loai: 'tron', tam: [136, 138], r: 17, mau: '#455a64' },
    ],
  },
  {
    id: 'thuyen', ten: 'Thuyền buồm',
    manh: [
      { loai: 'tron', tam: [36, 32], r: 16, mau: '#ffa726' },
      { loai: 'chu-nhat', dinh: cn(97, 18, 6, 100), mau: '#8d6e63' },
      { loai: 'tam-giac', dinh: [[94, 22], [94, 110], [44, 110]], mau: '#fff59d' },
      { loai: 'tam-giac', dinh: [[106, 30], [106, 110], [150, 110]], mau: '#f48fb1' },
      { loai: 'chu-nhat', dinh: cn(40, 114, 120, 30), mau: '#ef5350' },
      { loai: 'vuong', dinh: cn(91, 120, 18, 18), mau: '#90caf9' },
    ],
  },
]

/** Các loại hình có trong tranh. */
export const loaiTrongTranh = (t: TranhHinh): LoaiHinh[] => CAC_LOAI.filter((l) => t.manh.some((m) => m.loai === l))

const KHOA_DA_XEM = 'luyen-doc:hinh-hoc:da-xem'

/** Các hình bé đã chạm xem ở phần Làm quen (học theo lộ trình: xem đủ 4 hình mới chơi Tìm hình). */
export function hinhDaXem(): LoaiHinh[] {
  try {
    const s = localStorage.getItem(KHOA_DA_XEM)
    return s ? (JSON.parse(s) as string[]).filter((x): x is LoaiHinh => (CAC_LOAI as string[]).includes(x)) : []
  } catch {
    return []
  }
}

export function ghiDaXem(l: LoaiHinh): LoaiHinh[] {
  const ds = hinhDaXem()
  if (ds.includes(l)) return ds
  const moi = [...ds, l]
  try { localStorage.setItem(KHOA_DA_XEM, JSON.stringify(moi)) } catch { /* bỏ qua */ }
  return moi
}

export const xemDuHinh = (ds: readonly LoaiHinh[]) => CAC_LOAI.every((l) => ds.includes(l))
