/**
 * Khung bài học theo chặng: mỗi bài đi qua các chặng cố định, mỗi chặng gồm vài bước.
 *
 *   🔁 Ôn bài cũ → 🌱 Học chữ mới → 📖 Đọc → ✏️ Viết → 🎮 Trò chơi → 📚 Kể chuyện → ⭐ Tổng kết
 *
 * Bước nào không đủ dữ liệu (vd bài 1 chưa có gì để ôn, không có truyện hợp với bài)
 * thì tự bỏ, chặng không còn bước nào thì không hiện. Logic thuần, có test.
 */
import type { BaiHoc, Tieng, TuCoHinh } from '../engine/noi-dung.ts'
import { tachTieng } from '../engine/noi-dung.ts'
import { mucDaHoc, type MucHoc } from './ba-giai-doan.ts'
import type { The } from './leitner.ts'
import { chuaDonVi, daMoToiBai, docDuoc } from './mo-khoa.ts'
import { baiCanHoc, tachCau, cacTruyen, type Truyen } from './truyen.ts'

export type BuocBai =
  | 'on-bai-cu'
  | 'lam-quen' | 'nhan-ra' | 'goi-ten'
  | 'tim-hinh' | 'noi' | 'doc-cau' | 'ghi-am' | 'nghe-chi'
  | 'tap-to'
  | 'tro-choi'
  | 'ke-chuyen'
  | 'xong'

export type ChangBai = 'on-tap' | 'hoc-moi' | 'doc' | 'viet' | 'tro-choi' | 'ke-chuyen' | 'tong-ket'

export const CHANG_BAI: { id: ChangBai; icon: string; ten: string; loi: string; buoc: BuocBai[] }[] = [
  { id: 'on-tap', icon: '🔁', ten: 'Ôn bài cũ', loi: 'Mình ôn lại chữ đã học nhé', buoc: ['on-bai-cu'] },
  { id: 'hoc-moi', icon: '🌱', ten: 'Học chữ mới', loi: 'Mình làm quen với chữ mới nhé', buoc: ['lam-quen', 'nhan-ra', 'goi-ten'] },
  { id: 'doc', icon: '📖', ten: 'Đọc', loi: 'Mình tập đọc tiếng, từ và câu nhé', buoc: ['tim-hinh', 'noi', 'doc-cau', 'ghi-am', 'nghe-chi'] },
  { id: 'viet', icon: '✏️', ten: 'Viết', loi: 'Mình tập tô chữ mới nhé', buoc: ['tap-to'] },
  { id: 'tro-choi', icon: '🎮', ten: 'Trò chơi', loi: 'Mình chơi lật thẻ với chữ mới nhé', buoc: ['tro-choi'] },
  { id: 'ke-chuyen', icon: '📚', ten: 'Kể chuyện', loi: 'Mình nghe kể chuyện có chữ mới nhé', buoc: ['ke-chuyen'] },
  { id: 'tong-ket', icon: '⭐', ten: 'Tổng kết', loi: 'Con học xong bài rồi', buoc: ['xong'] },
]

export function changCua(b: BuocBai): ChangBai {
  return CHANG_BAI.find((c) => c.buoc.includes(b))!.id
}

/** Xếp các bước có mặt theo thứ tự chặng (thứ tự trong chặng giữ như khai báo). */
export function xepBuoc(co: Set<BuocBai>): BuocBai[] {
  return CHANG_BAI.flatMap((c) => c.buoc.filter((b) => co.has(b)))
}

/** Các chặng có mặt, kèm bước của mỗi chặng (theo đúng thứ tự trong `cacBuoc`). */
export function nhomTheoChang(cacBuoc: BuocBai[]): { chang: (typeof CHANG_BAI)[number]; buoc: number[] }[] {
  return CHANG_BAI
    .map((chang) => ({ chang, buoc: cacBuoc.map((b, i) => (chang.buoc.includes(b) ? i : -1)).filter((i) => i >= 0) }))
    .filter((x) => x.buoc.length > 0)
}

// ---------- Ôn bài cũ ----------

/**
 * Âm/vần ôn đầu bài: tối đa `soMuc`, thẻ đến hạn ôn (đang quên) trước, rồi tới bài gần nhất.
 * Phần còn lại của những gì đã học làm lựa chọn nhiễu.
 */
export function chonOnBaiCu(
  dsBai: BaiHoc[], bai: number, the: Record<string, The>, bayGio: number, soMuc = 2,
): { on: MucHoc[]; nhieu: MucHoc[] } {
  const daHoc = mucDaHoc(dsBai, bai)
  const denHan = daHoc.filter((m) => { const t = the[m.khoa]; return !!t && t.han <= bayGio })
    .sort((a, b) => (the[a.khoa]!.hop - the[b.khoa]!.hop))
  const on: MucHoc[] = []
  for (const m of [...denHan, ...daHoc]) {
    if (on.length >= soMuc) break
    if (!on.some((x) => x.chu === m.chu)) on.push(m)
  }
  const nhieu = daHoc.filter((m) => !on.some((x) => x.chu === m.chu))
  // Cần ít nhất 2 ô để chọn: 1 mục ôn + 1 nhiễu, hoặc 2 mục ôn.
  if (on.length + nhieu.length < 2 || on.length === 0) return { on: [], nhieu: [] }
  return { on, nhieu }
}

// ---------- Trò chơi trong bài ----------

export interface TuTroChoi extends TuCoHinh { docDuoc: boolean }

/**
 * Từ cho trò lật thẻ trong bài: ưu tiên từ có âm/vần mới của bài, thiếu thì thêm từ bé đọc được.
 * Không lấy hai từ cùng một hình (bé sẽ lẫn cặp). Ít hơn 2 từ thì không chơi.
 */
export function tuChoTroChoi(
  tuCoHinh: TuCoHinh[], coDonVi: (tu: string) => boolean, docDuocTu: (tu: string) => boolean,
  soCap = 3, rng: () => number = Math.random,
): TuTroChoi[] {
  const xao = <T,>(a: T[]) => { const b = [...a]; for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(rng() * (i + 1)); [b[i], b[j]] = [b[j], b[i]] } return b }
  const coMoi = xao(tuCoHinh.filter((t) => coDonVi(t.tu)))
  // Ưu tiên từ có âm mới mà bé đọc được, rồi tới từ có âm mới (hiện hình–hình), rồi từ đọc được.
  const thu = [
    ...coMoi.filter((t) => docDuocTu(t.tu)),
    ...coMoi.filter((t) => !docDuocTu(t.tu)),
    ...xao(tuCoHinh.filter((t) => !coDonVi(t.tu) && docDuocTu(t.tu))),
  ]
  const ra: TuTroChoi[] = []
  for (const t of thu) {
    if (ra.length >= soCap) break
    if (ra.some((x) => x.tu === t.tu || x.hinh === t.hinh)) continue
    ra.push({ ...t, docDuoc: docDuocTu(t.tu) })
  }
  return ra.length >= 2 ? ra : []
}

// ---------- Kể chuyện liên quan tới bài ----------

export interface TruyenCuaBai {
  truyen: Truyen
  /** Các tiếng trong truyện có âm/vần mới của bài (để tô và để bé tìm). */
  tiengMoi: string[]
  /** Bé đã tự đọc được hết phần chữ của truyện chưa (tính tới hết bài này). */
  tuDocDuoc: boolean
}

/** Mọi tiếng trong truyện, cả chữ trong tranh. */
function moiTieng(t: Truyen): string[] {
  const ra = new Set<string>()
  for (const tr of t.trang) for (const c of tr.cau) {
    for (const m of tachCau(c)) {
      if (m.loai === 'chu') ra.add(m.chu.toLowerCase())
      else if (m.loai === 'hinh') tachTieng(m.tu).forEach((x) => ra.add(x))
    }
  }
  return [...ra]
}

/** Trong bài học chỉ kể truyện ngắn, để cả buổi không quá dài. */
const TRANG_TOI_DA = 6

/**
 * Chọn truyện hợp với bài: truyện có nhiều tiếng chứa âm/vần mới của bài nhất.
 * Rồi tới truyện bé tự đọc được, truyện chưa đọc, truyện nhiều tiếng có âm mới, truyện dễ hơn.
 * Không truyện nào có âm mới → undefined (bỏ chặng Kể chuyện).
 */
export function chonTruyenChoBai(
  b: BaiHoc, loTrinh: BaiHoc[], traCuu: Map<string, Tieng>, daDoc: Set<string> = new Set(),
): TruyenCuaBai | undefined {
  const donVi = { amDau: b.amDauMoi, van: b.vanMoi, chu: b.chuMoi }
  const ung = cacTruyen().filter((t) => t.trang.length <= TRANG_TOI_DA).map((truyen) => {
    const tiengMoi = moiTieng(truyen).filter((x) => { const t = traCuu.get(x); return !!t && chuaDonVi(t, x, donVi) })
    const can = baiCanHoc(truyen, loTrinh, traCuu) ?? Infinity
    return { truyen, tiengMoi, tuDocDuoc: can <= b.bai, can }
  }).filter((x) => x.tiengMoi.length > 0)
  if (!ung.length) return undefined
  // Truyện có từ 3 tiếng chứa âm mới trở lên coi là hợp như nhau; trong đó ưu tiên truyện bé tự đọc được.
  const diem = (x: { tiengMoi: string[] }) => Math.min(3, x.tiengMoi.length)
  ung.sort((x, y) =>
    diem(y) - diem(x)
    || Number(y.tuDocDuoc) - Number(x.tuDocDuoc)
    || Number(daDoc.has(x.truyen.id)) - Number(daDoc.has(y.truyen.id))
    || y.tiengMoi.length - x.tiengMoi.length
    || x.can - y.can)
  const { truyen, tiengMoi, tuDocDuoc } = ung[0]
  return { truyen, tiengMoi, tuDocDuoc }
}

/** Tiếng có thuộc bài không (để tô trong truyện): kiểm theo bảng tiếng. */
export function laTiengMoi(tieng: string, tiengMoi: string[]): boolean {
  return tiengMoi.includes(tieng.toLowerCase())
}

/** Đọc được tới hết bài `bai` không (dùng cho từ trong trò chơi). */
export function docDuocToiBai(dsBai: BaiHoc[], bai: number, traCuu: Map<string, Tieng>): (tu: string) => boolean {
  const mo = daMoToiBai(dsBai, bai)
  return (tu) => tachTieng(tu).every((x) => docDuoc(traCuu.get(x), mo))
}
