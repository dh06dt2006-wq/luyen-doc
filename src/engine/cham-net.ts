/**
 * Chấm một nét bé viết so với nét mẫu. Chạy hoàn toàn trên máy, không cần mạng.
 * Mọi khoảng cách tính bằng li nên iPad hay iPhone đều như nhau.
 *
 * Bốn phép kiểm (xem plan tập viết):
 *  1. đúng chỗ bắt đầu (điểm đặt bút gần đầu nét mẫu),
 *  2. đúng chiều (viết xuôi, không viết ngược),
 *  3. sát hình (khoảng cách Fréchet giữa 32 điểm cách đều của hai nét),
 *  4. đủ nét (phần trăm nét mẫu có nét bé đi qua gần).
 */
import { doDai, khoangCach, layDeu, type Diem } from './net-viet.ts'

/** Mức 2–3 là tô (sát hơn), mức 4 là tự viết (rộng hơn). */
export type CheDoCham = 'to' | 'viet'
/** Ba mẹ chọn trong khu người lớn. */
export type DoKho = 'de' | 'vua' | 'chuan'

export type LyDoSai = 'ngan' | 'diem-dau' | 'chieu' | 'hinh' | 'thieu'

export interface KetQuaNet {
  dat: boolean
  lyDo?: LyDoSai
  /** 0..1, dùng để tính sao. */
  diem: number
}

/**
 * dau: điểm đặt bút cách đầu nét tối đa · hinh: Fréchet tối đa (chỗ lệch xa nhất)
 * · tb: độ lệch trung bình tối đa · phu: bán kính tính "đi qua" · tiLePhu: phần nét mẫu phải đi qua.
 * Chữ thường cao 2 li nên lệch 0,5 li đã là lệch một phần tư chữ.
 */
interface Nguong { dau: number; hinh: number; tb: number; phu: number; tiLePhu: number }

const NGUONG: Record<CheDoCham, Nguong> = {
  to: { dau: 0.55, hinh: 0.5, tb: 0.22, phu: 0.4, tiLePhu: 0.92 },
  viet: { dau: 0.9, hinh: 0.75, tb: 0.35, phu: 0.55, tiLePhu: 0.85 },
}
const HE_SO: Record<DoKho, number> = { de: 1.2, vua: 1, chuan: 0.85 }

export function layNguong(cheDo: CheDoCham, doKho: DoKho): Nguong {
  const g = NGUONG[cheDo]
  const k = HE_SO[doKho]
  return { dau: g.dau * k, hinh: g.hinh * k, tb: g.tb * k, phu: g.phu * k, tiLePhu: Math.min(0.97, g.tiLePhu / Math.sqrt(k)) }
}

/** Độ lệch trung bình: mỗi điểm nét bé tới nét mẫu, và mỗi điểm nét mẫu tới nét bé. */
export function lechTrungBinh(be: Diem[], mau: Diem[]): number {
  const A = layDeu(be, 48)
  const B = layDeu(mau, 48)
  const di = A.reduce((s, p) => s + denDuong(p, B), 0) / A.length
  const ve = B.reduce((s, p) => s + denDuong(p, A), 0) / B.length
  return (di + ve) / 2
}

/** Trung bình trượt 5 điểm: bỏ rung tay, giữ hình nét. */
export function lamMuot(ds: Diem[], r = 2): Diem[] {
  return ds.map((_, i) => {
    const a = Math.max(0, i - r)
    const b = Math.min(ds.length - 1, i + r)
    let x = 0, y = 0
    for (let j = a; j <= b; j++) { x += ds[j].x; y += ds[j].y }
    return { x: x / (b - a + 1), y: y / (b - a + 1) }
  })
}

/** Khoảng cách Fréchet rời rạc giữa hai dãy điểm. */
export function frechet(a: Diem[], b: Diem[]): number {
  const n = a.length
  const m = b.length
  if (!n || !m) return Infinity
  let truoc = new Array<number>(m)
  let nay = new Array<number>(m)
  for (let i = 0; i < n; i++) {
    for (let j = 0; j < m; j++) {
      const d = khoangCach(a[i], b[j])
      if (i === 0 && j === 0) nay[j] = d
      else if (i === 0) nay[j] = Math.max(nay[j - 1], d)
      else if (j === 0) nay[j] = Math.max(truoc[0], d)
      else nay[j] = Math.max(Math.min(truoc[j], truoc[j - 1], nay[j - 1]), d)
    }
    ;[truoc, nay] = [nay, truoc]
  }
  return truoc[m - 1]
}

/** Khoảng cách từ điểm tới đường gấp khúc. */
export function denDuong(p: Diem, ds: Diem[]): number {
  if (ds.length === 1) return khoangCach(p, ds[0])
  let min = Infinity
  for (let i = 1; i < ds.length; i++) {
    const a = ds[i - 1]
    const b = ds[i]
    const dx = b.x - a.x
    const dy = b.y - a.y
    const l2 = dx * dx + dy * dy
    const t = l2 ? Math.max(0, Math.min(1, ((p.x - a.x) * dx + (p.y - a.y) * dy) / l2)) : 0
    min = Math.min(min, Math.hypot(p.x - a.x - t * dx, p.y - a.y - t * dy))
  }
  return min
}

/** Tỉ lệ điểm của nét mẫu có nét bé đi qua trong vòng `r` li. */
export function doPhu(be: Diem[], mau: Diem[], r: number): number {
  const B = layDeu(mau, 48)
  return B.filter((p) => denDuong(p, be) <= r).length / B.length
}

/** Dời cả nét. */
export function doiCho(ds: Diem[], dx: number, dy: number): Diem[] {
  return ds.map((p) => ({ x: p.x + dx, y: p.y + dy }))
}

const trungTam = (ds: Diem[]): Diem => {
  const A = layDeu(ds, 32)
  return { x: A.reduce((s, p) => s + p.x, 0) / A.length, y: A.reduce((s, p) => s + p.y, 0) / A.length }
}

/**
 * Mức tự viết: bé viết lệch vị trí là bình thường. Tính độ dời theo nét đầu tiên,
 * ngang tối đa ±2 li, dọc tối đa ±0,5 li (chiều cao chữ vẫn phải đúng số li).
 */
export function tinhDoDoi(netBeDau: Diem[], netMauDau: Diem[]): Diem {
  const a = trungTam(netBeDau)
  const b = trungTam(netMauDau)
  const kep = (v: number, m: number) => Math.max(-m, Math.min(m, v))
  return { x: kep(b.x - a.x, 2), y: kep(b.y - a.y, 0.5) }
}

/** Chấm một nét. `be` và `mau` cùng hệ toạ độ li (đã dời nếu là mức tự viết). */
export function chamNet(be: Diem[], mau: Diem[], cheDo: CheDoCham, doKho: DoKho = 'vua'): KetQuaNet {
  const g = layNguong(cheDo, doKho)
  const dMau = doDai(mau)
  const dBe = doDai(be)

  // Nét là một chấm (dấu nặng, chấm chữ i): chỉ cần chấm đúng chỗ.
  if (dMau < 0.3) {
    if (!be.length) return { dat: false, lyDo: 'ngan', diem: 0 }
    const k = khoangCach(trungTam(be.length > 1 ? be : [be[0], be[0]]), mau[0])
    if (k > g.dau || dBe > 1.2) return { dat: false, lyDo: 'hinh', diem: 0 }
    return { dat: true, diem: Math.max(0, 1 - k / (2 * g.dau)) }
  }

  if (be.length < 2 || dBe < Math.min(0.5, dMau * 0.4)) return { dat: false, lyDo: 'ngan', diem: 0 }

  const A = layDeu(be, 32)
  const B = layDeu(mau, 32)
  const xuoi = frechet(A, B)
  const nguoc = frechet(A, [...B].reverse())
  const tb = lechTrungBinh(be, mau)
  // Điểm theo cả chỗ lệch xa nhất và độ lệch trung bình: run tay nhẹ vẫn cao, lệch hẳn thì thấp.
  const diem = Math.max(0, Math.min(1, 1 - 0.5 * (xuoi / (1.6 * g.hinh)) - 0.5 * (tb / (1.6 * g.tb))))

  // Viết ngược chiều: khớp hình khi đảo nét mẫu, không khớp khi đi xuôi.
  if (nguoc < xuoi && nguoc <= g.hinh * 1.2 && xuoi > g.hinh) return { dat: false, lyDo: 'chieu', diem: 0 }
  if (khoangCach(be[0], mau[0]) > g.dau) {
    const laNguoc = khoangCach(be[0], mau[mau.length - 1]) <= g.dau && khoangCach(be[be.length - 1], mau[0]) <= g.dau * 1.5
    return { dat: false, lyDo: laNguoc ? 'chieu' : 'diem-dau', diem: 0 }
  }
  if (xuoi > g.hinh) {
    // Bé viết ngắn quá nhưng đúng đoạn đầu → báo thiếu nét thay vì sai hình.
    return { dat: false, lyDo: dBe < dMau * 0.7 ? 'thieu' : 'hinh', diem }
  }
  if (tb > g.tb) return { dat: false, lyDo: 'hinh', diem }
  if (doPhu(be, mau, g.phu) < g.tiLePhu) return { dat: false, lyDo: 'thieu', diem }
  // Nét dài quá nhiều so với mẫu (vẽ đi vẽ lại, ngoáy) thì không nhận. Đo trên nét đã làm mượt
  // để tay run nhẹ không bị tính là dài.
  if (doDai(lamMuot(layDeu(be, 48))) > dMau * 1.8 + 0.6) return { dat: false, lyDo: 'hinh', diem }
  return { dat: true, diem }
}

/** Sao cho cả chữ từ điểm các nét: 1–3 sao. */
export function tinhSao(cacDiem: number[], soLanSai = 0): 1 | 2 | 3 {
  if (!cacDiem.length) return 1
  const tb = cacDiem.reduce((s, x) => s + x, 0) / cacDiem.length - soLanSai * 0.08
  return tb >= 0.7 ? 3 : tb >= 0.5 ? 2 : 1
}

/** Câu nhắc ngắn khi nét chưa đạt. */
export const LOI_NHAC: Record<LyDoSai, string> = {
  'ngan': 'Con viết hết nét nhé',
  'diem-dau': 'Mình bắt đầu từ chấm xanh nhé',
  'chieu': 'Viết xuôi theo mũi tên nhé',
  'hinh': 'Con viết theo đường mờ nhé',
  'thieu': 'Con viết cho hết nét nhé',
}
