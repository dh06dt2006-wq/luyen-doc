/**
 * "Ôn tập hôm nay": một buổi ôn ngắn chỉ gồm các chữ/tiếng/vần đã tới hạn ôn
 * (lịch Leitner trong leitner.ts). Mỗi câu: app đọc, bé chạm đúng chữ trong vài lựa chọn.
 * Hàm thuần, test được; màn hình ở man-hinh/OnTap.tsx.
 */
import { theDenHan, type The } from './leitner.ts'
import { NHOM_DE_LAN } from './nghe-tim.ts'
import { tron, type Rng } from './tro-choi.ts'

/** Một buổi ôn tối đa bấy nhiêu câu (khoảng 3–5 phút với bé 5–6 tuổi). */
export const TOI_DA_ON = 8

export type LoaiThe = 'chu' | 'tieng' | 'van'

export interface MucOn {
  /** Khoá thẻ Leitner, vd "chu:b", "tieng:bà". */
  khoa: string
  loai: LoaiThe
  /** Chữ hiện trên nút. */
  hien: string
  /** Lời đọc (với chữ là tên âm "bờ"; với tiếng/vần là chính nó). */
  doc: string
}

export interface CauOn {
  dich: MucOn
  luaChon: MucOn[]
}

/** Kho để lấy lựa chọn gây nhiễu khi bé chưa có đủ thẻ cùng loại. */
export interface KhoOn {
  /** chữ → tên âm, vd "b" → "bờ", "ng" → "ngờ". */
  tenAm: Map<string, string>
  tieng: string[]
  van: string[]
}

function loaiCua(khoa: string): LoaiThe | undefined {
  const l = khoa.slice(0, khoa.indexOf(':'))
  return l === 'chu' || l === 'tieng' || l === 'van' ? l : undefined
}

export function mucCua(khoa: string, kho: KhoOn): MucOn | undefined {
  const loai = loaiCua(khoa)
  const hien = khoa.slice(khoa.indexOf(':') + 1)
  if (!loai || !hien) return undefined
  return { khoa, loai, hien, doc: loai === 'chu' ? kho.tenAm.get(hien) ?? hien : hien }
}

/** Số thẻ đang chờ ôn (để hiện trên trang chủ và cho phụ huynh). */
export function soCanOn(bo: Record<string, The>, bayGio: number): number {
  return theDenHan(bo, bayGio).filter((k) => loaiCua(k)).length
}

/** Lời app đọc để hỏi bé. */
export function loiHoi(m: MucOn): string[] {
  return [m.loai === 'chu' ? 'Con tìm chữ' : m.loai === 'van' ? 'Con tìm vần' : 'Con tìm tiếng', m.doc]
}

/**
 * Tạo buổi ôn: thẻ đến hạn (hộp thấp trước) tối đa `toiDa` câu.
 * Lựa chọn nhiễu cùng loại; với chữ ưu tiên nhóm dễ lẫn (b/d/đ/p…);
 * không bao giờ có hai lựa chọn đọc giống nhau (c và k cùng là "cờ").
 */
export function taoBuoiOn(
  bo: Record<string, The>, bayGio: number, kho: KhoOn, soLuaChon = 3, rng: Rng = Math.random, toiDa = TOI_DA_ON,
): CauOn[] {
  const dich = theDenHan(bo, bayGio)
    .map((k) => mucCua(k, kho))
    .filter((m): m is MucOn => !!m)
    .slice(0, toiDa)

  return dich.map((d) => {
    const cungLoaiDaHoc = Object.keys(bo).filter((k) => k !== d.khoa && loaiCua(k) === d.loai)
    const khoThem = d.loai === 'chu' ? [...kho.tenAm.keys()] : d.loai === 'van' ? kho.van : kho.tieng
    const uuTien: string[] = []
    if (d.loai === 'chu') {
      const gan = new Set(NHOM_DE_LAN.filter((n) => n.includes(d.hien)).flat())
      uuTien.push(...tron([...gan], rng).map((c) => `chu:${c}`))
    } else {
      // Tiếng/vần dài gần bằng nhau trông giống nhau hơn → nhiễu có ích hơn.
      const gan = khoThem.filter((t) => Math.abs(t.length - d.hien.length) <= 1)
      uuTien.push(...tron(gan, rng).slice(0, 6).map((t) => `${d.loai}:${t}`))
    }
    const ungVien = [
      ...uuTien,
      ...tron(cungLoaiDaHoc, rng),
      ...tron(khoThem, rng).map((t) => `${d.loai}:${t}`),
    ]
    const daDoc = new Set([d.doc])
    const chon: MucOn[] = []
    for (const k of ungVien) {
      if (chon.length >= soLuaChon - 1) break
      const m = mucCua(k, kho)
      if (!m || m.khoa === d.khoa || daDoc.has(m.doc) || m.hien.includes(' ') !== d.hien.includes(' ')) continue
      chon.push(m)
      daDoc.add(m.doc)
    }
    return { dich: d, luaChon: tron([d, ...chon], rng) }
  })
}
