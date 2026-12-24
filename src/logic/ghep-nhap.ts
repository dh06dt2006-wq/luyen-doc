/**
 * Ghép ba bên cho bảng CSV và lớp nội dung ba mẹ: bản gốc lúc bắt đầu nháp + bản nháp của ba mẹ + bản mới
 * nhất trên GitHub. Nhờ vậy xuất bản chỉ mang đi những chỗ ba mẹ thật sự sửa, không ghi
 * đè lên nội dung được thêm sau khi bắt đầu nháp.
 */
import { docCsv, tachDong, tachNhieu, vietCsv } from '../engine/csv.ts'
import { docLop, tenFile, vietLop } from './kho-noi-dung.ts'
import type { LopDe } from './lop-de.ts'

type Dong = Record<string, string>

/** Cột nhận ra "cùng một dòng", và các cột nhiều giá trị nối bằng "|" (ghép từng giá trị). */
interface KieuBang { khoa: string; nhieu: string[]; danhSo?: string }

function kieuBang(file: string): KieuBang {
  if (file === 'tu-ngu.csv') return { khoa: 'nhom', nhieu: ['tu'] }
  if (file === 'tu-khoa.csv') return { khoa: 'tu', nhieu: [] }
  if (file.startsWith('lo-trinh/')) return { khoa: 'ten', nhieu: ['chu_moi', 'am_dau_moi', 'van_moi', 'thanh_moi', 'tu_khoa', 'cau_doc'], danhSo: 'bai' }
  return { khoa: 'cau', nhieu: [] }
}

const chuan = (t: string) => t.replace(/^\uFEFF/, '').replace(/\r\n/g, '\n').normalize('NFC').trim()
const tenCot = (t: string) => tachDong(chuan(t).split('\n')[0]).map((c) => c.trim())

/** Dòng theo khoá, giữ thứ tự. Khoá trùng (hai "Bài mới") thì thêm số thứ tự để không mất dòng nào. */
function theoKhoa(ds: Dong[], khoa: string): Map<string, Dong> {
  const kq = new Map<string, Dong>()
  for (const d of ds) {
    let k = d[khoa] ?? ''
    for (let i = 2; kq.has(k); i++) k = `${d[khoa] ?? ''}\n${i}`
    kq.set(k, d)
  }
  return kq
}

export interface KetQuaGhep {
  noiDung: string
  /** Những chỗ cả hai bên cùng sửa khác nhau, app giữ bản của ba mẹ: ba mẹ nên xem lại. */
  luuY: string[]
}

/** Lớp nội dung ba mẹ (content/ba-me/*.json): ghép từng mục, một mục hai bên cùng sửa thì giữ bản ba mẹ. */
function ghepLop(file: string, goc: string, nhap: string, moi: string): KetQuaGhep {
  const [g, n, m] = [goc, nhap, moi].map((t) => docLop(file, t))
  const ma = (l: LopDe, id: string) => (id in l ? JSON.stringify(l[id]) : undefined)
  const kq: LopDe = {}
  const luuY: string[] = []
  for (const id of new Set([...Object.keys(m), ...Object.keys(n)])) {
    const [a, b, x] = [ma(g, id), ma(n, id), ma(m, id)]
    const lay = b === a ? m : n
    if (b !== a && x !== a && b !== x) luuY.push(`${tenFile(file)}: một mục được sửa ở cả hai nơi, app giữ bản của ba mẹ (${id})`)
    if (id in lay) kq[id] = lay[id]
  }
  return { noiDung: vietLop(kq), luuY }
}

export function ghepNhap(file: string, goc: string, nhap: string, moi: string): KetQuaGhep {
  // Một bên không đổi gì thì lấy nguyên bên kia.
  if (chuan(goc) === chuan(moi) || chuan(nhap) === chuan(moi)) return { noiDung: nhap, luuY: [] }
  if (chuan(goc) === chuan(nhap)) return { noiDung: moi, luuY: [] }

  if (file.endsWith('.json')) return ghepLop(file, goc, nhap, moi)

  const kieu = kieuBang(file)
  const cot = [...new Set([...tenCot(moi), ...tenCot(nhap)])]
  const [g, n, m] = [goc, nhap, moi].map((t) => theoKhoa(docCsv(t), kieu.khoa))
  const luuY: string[] = []
  const o = (d: Dong | undefined, c: string) => d?.[c] ?? ''
  const cotSo = cot.filter((c) => c !== kieu.danhSo)
  const giong = (a: Dong | undefined, b: Dong | undefined) => cotSo.every((c) => o(a, c) === o(b, c))
  const ten = (k: string) => `"${k.split('\n')[0]}"`

  const ghepO = (k: string, c: string): string => {
    const [a, b, x] = [o(g.get(k), c), o(n.get(k), c), o(m.get(k), c)]
    if (b === a || b === x) return x
    if (x === a) return b
    if (kieu.nhieu.includes(c)) {
      const [ga, nb, mx] = [a, b, x].map(tachNhieu)
      const con = mx.filter((v) => nb.includes(v) || !ga.includes(v))
      return [...con, ...nb.filter((v) => !ga.includes(v) && !con.includes(v))].join('|')
    }
    luuY.push(`${file}: ${ten(k)}, cột ${c}: ba mẹ ghi "${b}", trên GitHub là "${x}"`)
    return b
  }

  const kq = new Map<string, Dong>()
  for (const k of new Set([...n.keys(), ...m.keys()])) {
    const [a, b, x] = [g.get(k), n.get(k), m.get(k)]
    if (b && x) kq.set(k, Object.fromEntries(cot.map((c) => [c, ghepO(k, c)])))
    else if (!a) kq.set(k, (b ?? x)!)
    else if (b && !giong(a, b)) { kq.set(k, b); luuY.push(`${file}: ${ten(k)} đã bị xoá trên GitHub nhưng ba mẹ có sửa, app giữ lại`) }
    else if (x && !giong(a, x)) { kq.set(k, x); luuY.push(`${file}: ba mẹ đã xoá hoặc đổi tên ${ten(k)} nhưng trên GitHub vừa sửa, app giữ lại`) }
  }

  // Thứ tự: ba mẹ có đổi chỗ thì theo bản nháp, không thì theo GitHub. Dòng chỉ có ở bên kia
  // đứng ngay sau dòng đứng trước nó ở bên đó.
  const chung = (x: Map<string, Dong>) => [...x.keys()].filter((k) => g.has(k) && n.has(k) && m.has(k)).join('\0\0')
  const [chinh, phu] = chung(n) === chung(g) ? [m, n] : [n, m]
  const thuTu = [...chinh.keys()].filter((k) => kq.has(k))
  let truoc: string | undefined
  for (const k of phu.keys()) {
    if (!kq.has(k)) continue
    if (!thuTu.includes(k)) thuTu.splice(truoc === undefined ? 0 : thuTu.indexOf(truoc) + 1, 0, k)
    truoc = k
  }
  const dong = thuTu.map((k, i) => (kieu.danhSo ? { ...kq.get(k)!, [kieu.danhSo]: String(i + 1) } : kq.get(k)!))
  return { noiDung: vietCsv(cot, dong), luuY }
}
