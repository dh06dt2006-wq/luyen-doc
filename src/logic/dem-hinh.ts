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
 * Ba số cho bé chọn: số đúng và hai số gần nó (để bé phải đếm thật), xếp từ bé đến lớn.
 * Số nằm trong [min, max].
 */
export function cacLuaChon(dung: number, max: number, rng: Rng = Math.random, min = 1, soNut = 3): number[] {
  const gan = tron([-2, -1, 1, 2], rng)
    .sort((x, y) => Math.abs(x) - Math.abs(y))
    .map((d) => dung + d)
    .filter((n) => n >= min && n <= max)
  const xa = tron(Array.from({ length: max - min + 1 }, (_, i) => i + min), rng)
  const chon = new Set([dung])
  for (const n of [...gan, ...xa]) {
    if (chon.size >= soNut) break
    chon.add(n)
  }
  return [...chon].sort((x, y) => x - y)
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

/** Lời bước 2: thêm hay bớt. */
export function loiThemBot(p: PhepTinh, vat: DoVat): string {
  return `${p.dau === '+' ? 'Thêm' : 'Bớt đi'} ${docSo(p.b)} ${vat.ten}`
}

/** Lời bước 3: hỏi bé đếm. */
export function loiHoiDem(p: PhepTinh, vat: DoVat): string[] {
  return p.dau === '+'
    ? [`Gộp lại, có tất cả mấy ${vat.ten}?`, 'Con chạm để đếm nhé']
    : [`Còn lại mấy ${vat.ten}?`, 'Con chạm để đếm nhé']
}

// ---------- Ghi nhớ lựa chọn của ba mẹ/bé ----------

const KHOA_PHAM_VI = 'luyen-doc:so-dem-pham-vi'

export function phamViDaLuu(): PhamVi {
  try { return localStorage.getItem(KHOA_PHAM_VI) === '10' ? 10 : 5 } catch { return 5 }
}

export function luuPhamVi(p: PhamVi): void {
  try { localStorage.setItem(KHOA_PHAM_VI, String(p)) } catch { /* bỏ qua */ }
}
