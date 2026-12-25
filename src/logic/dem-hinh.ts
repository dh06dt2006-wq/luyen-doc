/**
 * Logic phần nâng cao của Số đếm (thuần, có test):
 * - Đếm hình: số nào có bấy nhiêu đồ vật, bé chạm đếm từ 1 rồi chọn số.
 * - Cộng trừ có hình: từng bước "có → thêm/bớt → đếm → kết quả".
 */
import { docSo } from './doc-so.ts'
import { tron, type Rng } from './tro-choi.ts'

/** Đồ vật để đếm: tên đã kèm từ chỉ loại ("bông hoa", "con cá") để đọc "Có ba bông hoa". */
export interface DoVat { ten: string; emoji: string }

export const DO_VAT: DoVat[] = [
  { ten: 'bông hoa', emoji: '🌸' },
  { ten: 'quả táo', emoji: '🍎' },
  { ten: 'con cá', emoji: '🐟' },
  { ten: 'chú gà con', emoji: '🐥' },
  { ten: 'chiếc ô tô', emoji: '🚗' },
  { ten: 'quả bóng', emoji: '⚽' },
  { ten: 'ngôi sao', emoji: '⭐' },
  { ten: 'con bướm', emoji: '🦋' },
  { ten: 'cái kẹo', emoji: '🍬' },
  { ten: 'quả cam', emoji: '🍊' },
  { ten: 'con mèo', emoji: '🐱' },
  { ten: 'cái bánh', emoji: '🧁' },
]

export type PhamVi = 5 | 10

/** Chọn đồ vật cho lượt mới, khác đồ vật lượt trước. */
export function doVatTiep(truoc?: DoVat, rng: Rng = Math.random): DoVat {
  const ds = DO_VAT.filter((d) => d !== truoc)
  return ds[Math.floor(rng() * ds.length)]
}

/**
 * Dãy số cho các lượt đếm: trộn 1..max, hết thì trộn lại; hai lượt liền nhau không trùng số.
 */
export function daySoDem(soLuot: number, max: number, rng: Rng = Math.random): number[] {
  const kq: number[] = []
  while (kq.length < soLuot) {
    let dot = tron(Array.from({ length: max }, (_, i) => i + 1), rng)
    if (max > 1 && dot[0] === kq[kq.length - 1]) dot = [...dot.slice(1), dot[0]]
    kq.push(...dot)
  }
  return kq.slice(0, soLuot)
}

/**
 * Ba số cho bé chọn: số đúng và hai số ngẫu nhiên trong [min, max], thứ tự trộn lẫn.
 * Không theo quy luật nào (không xếp tăng dần, không luôn là số liền kề) để bé không đoán được.
 */
export function cacLuaChon(dung: number, max: number, rng: Rng = Math.random, min = 1, soNut = 3): number[] {
  const khac = Array.from({ length: max - min + 1 }, (_, i) => i + min).filter((n) => n !== dung)
  return tron([dung, ...tron(khac, rng).slice(0, soNut - 1)], rng)
}

// ---------- Thứ tự đếm: trái qua phải, trên xuống dưới ----------

/**
 * Số cột xếp n đồ vật: mỗi lượt một kiểu, nhiều nhất 5 cột và 2 hàng, để bé gặp cả
 * hàng ngang lẫn nhiều hàng (tập đếm từ trên xuống dưới ngay trong phạm vi 5).
 */
export function soCotDem(n: number, rng: Rng = Math.random): number {
  const it = Math.ceil(n / 2)
  return it + Math.floor(rng() * (Math.min(n, 5) - it + 1))
}

export const LOI_TRAI_PHAI = 'Con đếm từ trái qua phải nhé'
export const LOI_TREN_DUOI = 'Con đếm từ trên xuống dưới nhé'
export const LOI_HAI_CHIEU = ['Con đếm từ trái qua phải', 'từ trên xuống dưới nhé']
export const LOI_HANG_TREN = 'Con đếm hết hàng trên trước nhé'
export const LOI_PHAN_NAY = 'Con đếm xong phần này trước nhé'
export const LOI_PHAN_KE = 'Con đếm tiếp phần kế tiếp nhé'

/** Lời dặn thứ tự đếm cho cách xếp n đồ vật thành các hàng `cot` cái. */
export function loiThuTu(n: number, cot: number): string[] {
  if (n <= cot) return [LOI_TRAI_PHAI]
  return cot === 1 ? [LOI_TREN_DUOI] : LOI_HAI_CHIEU
}

/** Bé chạm cái thứ `cham` trong khi phải đếm cái thứ `ke` (đều tính từ 0): nhắc theo hàng. */
export function loiChamSai(cham: number, ke: number, cot: number): string {
  if (cot === 1) return LOI_TREN_DUOI
  return Math.floor(cham / cot) > Math.floor(ke / cot) ? LOI_HANG_TREN : LOI_TRAI_PHAI
}

/** Lời đếm "một, hai, …" đến n. */
export function nhipDem(n: number): string[] {
  return Array.from({ length: n }, (_, i) => docSo(i + 1))
}

/** "Có ba bông hoa". */
export function loiCo(n: number, vat: DoVat): string {
  return `Có ${docSo(n)} ${vat.ten}`
}

// ---------- Cộng trừ ----------

export type Dau = '+' | '-'
export interface PhepTinh { a: number; b: number; dau: Dau; kq: number }

/**
 * Phép tính trong phạm vi max, không có số 0 (bé mới học, số 0 để sau):
 * cộng: a, b ≥ 1 và a + b ≤ max; trừ: a ≤ max, 1 ≤ b < a.
 */
export function taoPhepTinh(dau: Dau, max: number, rng: Rng = Math.random, truoc?: PhepTinh): PhepTinh {
  const ngauNhien = (tu: number, den: number) => tu + Math.floor(rng() * (den - tu + 1))
  for (let lan = 0; ; lan++) {
    let p: PhepTinh
    if (dau === '+') {
      const a = ngauNhien(1, max - 1)
      const b = ngauNhien(1, max - a)
      p = { a, b, dau, kq: a + b }
    } else {
      const a = ngauNhien(2, max)
      const b = ngauNhien(1, a - 1)
      p = { a, b, dau, kq: a - b }
    }
    if (lan > 20 || !truoc || p.a !== truoc.a || p.b !== truoc.b || p.dau !== truoc.dau) return p
  }
}

/** "Ba cộng hai bằng năm". */
export function loiPhepTinh(p: PhepTinh): string {
  const s = `${docSo(p.a)} ${p.dau === '+' ? 'cộng' : 'trừ'} ${docSo(p.b)} bằng ${docSo(p.kq)}`
  return s[0].toUpperCase() + s.slice(1)
}

/** "ba cộng hai" (chưa hỏi) và "ba cộng hai bằng mấy?". */
export const loiPhepNgan = (p: PhepTinh): string => `${docSo(p.a)} ${p.dau === '+' ? 'cộng' : 'trừ'} ${docSo(p.b)}`
export const loiBangMay = (p: PhepTinh): string => `${loiPhepNgan(p)} bằng mấy?`

/** Bé chạm vào đồ vật đã gạch đi trong phép trừ. */
export const loiDaBot = (vat: DoVat): string => `${vat.ten[0].toUpperCase()}${vat.ten.slice(1)} này bớt đi rồi`

/** Lời bước 2: thêm hay bớt. */
export function loiThemBot(p: PhepTinh, vat: DoVat): string {
  return `${p.dau === '+' ? 'Thêm' : 'Bớt đi'} ${docSo(p.b)} ${vat.ten}`
}

/** Lời bước 3: hỏi bé đếm. */
export function loiHoiDem(p: PhepTinh, vat: DoVat): string[] {
  return p.dau === '+'
    ? [`Gộp lại, có tất cả mấy ${vat.ten}?`, 'Con đếm xong từng phần nhé']
    : [`Còn lại mấy ${vat.ten}?`, 'Con chạm để đếm nhé']
}

/** Một phần bé phải đếm trọn: các đồ vật từ `tu` đến trước `den`. */
export interface Phan { tu: number; den: number }

/**
 * Các phần phải đếm ở mỗi bước, theo đúng thứ tự. Đồ vật 0..a-1 là nhóm đầu, cộng thì
 * a..kq-1 là nhóm thêm vào; trừ thì kq..a-1 là nhóm bớt đi.
 * Bước 0: nhóm đầu. Bước 1: nhóm thêm/bớt. Bước 2 trở đi: cộng thì nhóm đầu rồi nhóm thêm, trừ thì phần còn lại.
 */
export function cacPhanDem(p: PhepTinh, buoc: number): Phan[] {
  const dau = { tu: 0, den: p.a }
  if (buoc === 0) return [dau]
  const sau = p.dau === '+' ? { tu: p.a, den: p.kq } : { tu: p.kq, den: p.a }
  if (buoc === 1) return [sau]
  return p.dau === '+' ? [dau, sau] : [{ tu: 0, den: p.kq }]
}

// ---------- Ghi nhớ lựa chọn của ba mẹ/bé ----------

const KHOA_PHAM_VI = 'luyen-doc:so-dem-pham-vi'

export function phamViDaLuu(): PhamVi {
  try { return localStorage.getItem(KHOA_PHAM_VI) === '10' ? 10 : 5 } catch { return 5 }
}

export function luuPhamVi(p: PhamVi): void {
  try { localStorage.setItem(KHOA_PHAM_VI, String(p)) } catch { /* bỏ qua */ }
}
