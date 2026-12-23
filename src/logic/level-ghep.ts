/**
 * Máy ghép vần theo màn: 12 màn từ dễ đến khó, chia 4 xưởng.
 * Khó dần theo hai hướng: tiếng khó hơn (một chữ → có dấu → âm hai chữ → vần dài → âm đệm)
 * và số khe bé phải tự lắp nhiều hơn (một khe → cả ba khe).
 * Hàm thuần, có test.
 */
import type { Tieng } from '../engine/noi-dung.ts'
import { CAC_THANH, laVanTac, type ThanhId } from '../engine/thanh.ts'
import { docSo } from './doc-so.ts'
import type { Phan } from './luyen-van.ts'
import { tron, type Rng } from './tro-choi.ts'

export const CAC_PHAN: Phan[] = ['amDau', 'van', 'thanh']
export const SO_CAU_MAN = 6

/** Các trò có chia màn. Ba trò đầu dùng chung 12 màn dưới đây. */
export type TroMan = 'may-ghep' | 'nghe-ghep' | 'tranh-ghep'
  | 'tach-tieng' | 'thang-chu' | 'tim-van' | 'doc-tu' | 'bang-chu' | 'tro-am' | 'nghe-tim' | 'phan-biet'
/** Khoá lưu sao trong TienDo.saoMan. */
export const khoaMan = (tro: TroMan, id: number) => `${tro}:${id}`

export interface ManGhep {
  id: number
  ten: string
  /** Chữ tiêu biểu hiện trên thẻ màn (ba màn đầu hiện khe trống thay cho chữ). */
  nhan?: { phan: Phan; chu: string[] }
  /** Tiếng dùng trong màn, tiếng nào cũng có hình trong content/tu-khoa.csv. */
  tieng: string[]
  /** Có khe dấu thanh không (ba màn đầu chưa có dấu). */
  coThanh: boolean
  /** Các dấu dùng làm lựa chọn. */
  thanh: ThanhId[]
  /** Các khe bé phải lắp ở câu 1–2, 3–4, 5–6. Khe còn lại máy lắp sẵn. */
  khe: [Phan[], Phan[], Phan[]]
  /** Số khối để chọn cho mỗi khe. */
  soKhoi: number
}

export interface Xuong { id: string; ten: string; hinh: string; mau: string; man: ManGhep[] }

const AM: Phan[] = ['amDau']
const VAN: Phan[] = ['van']
const THANH: Phan[] = ['thanh']
const AM_VAN: Phan[] = ['amDau', 'van']
const CA_BA: Phan[] = ['amDau', 'van', 'thanh']
const TIENG_DAU = ['ba', 'bê', 'bơ', 'xe', 'lê', 'dê', 'cô', 'xô']
const DU_DAU = [...CAC_THANH]

export const XUONG: Xuong[] = [
  {
    id: 'dau', ten: 'Xưởng chữ nhỏ', hinh: '🧸', mau: 'var(--o-la)', man: [
      { id: 1, ten: 'Lắp âm đầu', tieng: TIENG_DAU, coThanh: false, thanh: [], khe: [AM, AM, AM], soKhoi: 2 },
      { id: 2, ten: 'Lắp vần', tieng: TIENG_DAU, coThanh: false, thanh: [], khe: [VAN, VAN, VAN], soKhoi: 3 },
      { id: 3, ten: 'Lắp âm đầu và vần', tieng: TIENG_DAU, coThanh: false, thanh: [], khe: [VAN, AM_VAN, AM_VAN], soKhoi: 3 },
    ],
  },
  {
    id: 'thanh', ten: 'Xưởng dấu thanh', hinh: '🎵', mau: 'var(--o-tim)', man: [
      { id: 4, ten: 'Dấu huyền, dấu sắc', nhan: { phan: 'thanh', chu: ['huyen', 'sac'] }, tieng: ['bà', 'cá', 'lá', 'gà', 'bò', 'cờ', 'bé', 'dế', 'đá', 'bê'], coThanh: true, thanh: ['ngang', 'huyen', 'sac'], khe: [THANH, ['van', 'thanh'], CA_BA], soKhoi: 3 },
      { id: 5, ten: 'Đủ các dấu', nhan: { phan: 'thanh', chu: ['hoi', 'nga', 'nang'] }, tieng: ['mẹ', 'cỏ', 'hổ', 'mũ', 'tổ', 'vở', 'cú', 'bò', 'cá'], coThanh: true, thanh: DU_DAU, khe: [THANH, ['amDau', 'thanh'], CA_BA], soKhoi: 3 },
      { id: 6, ten: 'Âm đầu hai chữ', nhan: { phan: 'amDau', chu: ['nh', 'th'] }, tieng: ['nhà', 'chó', 'thỏ', 'ghế', 'khỉ', 'phở', 'trà', 'nho', 'quà', 'giỏ', 'ngô', 'thư'], coThanh: true, thanh: DU_DAU, khe: [AM, ['amDau', 'thanh'], CA_BA], soKhoi: 3 },
    ],
  },
  {
    id: 'van', ten: 'Xưởng vần dài', hinh: '🚂', mau: 'var(--o-troi)', man: [
      { id: 7, ten: 'Vần ao, eo, ai, oi', nhan: { phan: 'van', chu: ['ao', 'ai'] }, tieng: ['mèo', 'sao', 'táo', 'voi', 'tai', 'mũi', 'núi', 'tay', 'gấu', 'cây', 'kẹo', 'heo', 'túi', 'áo', 'trâu'], coThanh: true, thanh: DU_DAU, khe: [VAN, AM_VAN, CA_BA], soKhoi: 3 },
      { id: 8, ten: 'Vần có m, n', nhan: { phan: 'van', chu: ['am', 'on'] }, tieng: ['cam', 'tim', 'kem', 'tôm', 'chim', 'đàn', 'bạn', 'sen', 'đèn', 'rắn', 'nón', 'nến', 'chân', 'nấm', 'cơm'], coThanh: true, thanh: DU_DAU, khe: [VAN, AM_VAN, CA_BA], soKhoi: 3 },
      { id: 9, ten: 'Vần có ng, nh', nhan: { phan: 'van', chu: ['ong'] }, tieng: ['ong', 'bóng', 'công', 'chanh', 'răng', 'trống', 'trứng', 'kính', 'thang', 'sóng'], coThanh: true, thanh: DU_DAU, khe: [VAN, AM_VAN, CA_BA], soKhoi: 3 },
    ],
  },
  {
    id: 'kho', ten: 'Xưởng thợ giỏi', hinh: '🚀', mau: 'var(--o-cam)', man: [
      { id: 10, ten: 'Vần có p, t, c, ch', nhan: { phan: 'van', chu: ['it', 'oc'] }, tieng: ['vịt', 'sách', 'ếch', 'bút', 'mắt', 'ốc', 'tóc', 'sóc', 'mực', 'lịch', 'dép', 'vẹt', 'thịt', 'cúp'], coThanh: true, thanh: ['sac', 'nang'], khe: [VAN, AM_VAN, CA_BA], soKhoi: 4 },
      { id: 11, ten: 'Vần ua, ưa, iên, ươm', nhan: { phan: 'van', chu: ['ưa', 'iên'] }, tieng: ['cua', 'dưa', 'rùa', 'ngựa', 'mưa', 'chuối', 'bướm', 'kiến', 'diều', 'muỗi', 'biển', 'sữa', 'gương', 'chuột', 'chuông'], coThanh: true, thanh: DU_DAU, khe: [AM_VAN, CA_BA, CA_BA], soKhoi: 4 },
      { id: 12, ten: 'Vần oa, oai, uyên', nhan: { phan: 'van', chu: ['oa', 'oai'] }, tieng: ['hoa', 'loa', 'khoá', 'xoài', 'thuyền', 'tuyết'], coThanh: true, thanh: DU_DAU, khe: [AM_VAN, CA_BA, CA_BA], soKhoi: 4 },
    ],
  },
]

export const CAC_MAN_GHEP: ManGhep[] = XUONG.flatMap((x) => x.man)

/** Vần thêm làm khối nhiễu cho màn có ít vần. */
const VAN_THEM: Record<number, string[]> = { 1: ['a', 'e', 'i', 'o'], 2: ['i', 'o', 'u'], 3: ['i', 'o', 'u'], 12: ['oe', 'uy', 'oan', 'oang'] }
const AM_THEM = ['b', 'm', 'h', 'l', 't', 'c', 'đ', 'n']

// Các âm, vần, dấu nghe giống nhau (theo giọng Nam và giọng Bắc). Bé chọn bằng tai nên
// không bao giờ để hai thứ nghe giống nhau trong cùng một câu.
const AM_NGHE_GIONG = [['ch', 'tr'], ['s', 'x'], ['d', 'gi', 'v', 'r'], ['c', 'k', 'qu'], ['g', 'gh'], ['ng', 'ngh'], ['l', 'n']]

/** Khoá "nghe như nhau" của vần: ng = n, c = t, nh, ch cũng vậy; iê, uô, ươ gần i, u, ư. */
export function khoaNgheVan(van: string): string {
  return van
    .replace(/^anh$/, 'ăn').replace(/^ach$/, 'ăt')
    .replace(/(ng|nh)$/, 'n').replace(/(ch|c)$/, 't')
    .replace('iê', 'i').replace('yê', 'y').replace('uô', 'u').replace('ươ', 'ư')
    .replace(/^ay$/, 'ai').replace(/^(au|âu)$/, 'ao').replace(/^ây$/, 'ai').replace('ôi', 'oi').replace('ơi', 'oi')
}

export function ngheGiong(phan: Phan, a: string, b: string): boolean {
  if (a === b) return true
  if (phan === 'amDau') return AM_NGHE_GIONG.some((n) => n.includes(a) && n.includes(b))
  if (phan === 'van') return khoaNgheVan(a) === khoaNgheVan(b)
  return (a === 'hoi' && b === 'nga') || (a === 'nga' && b === 'hoi')
}

export interface CauGhep {
  dich: Tieng
  /** Các khe bé phải lắp. */
  khe: Phan[]
  /** Khối để chọn của từng khe cần lắp (đã trộn, luôn có khối đúng). */
  khoi: Partial<Record<Phan, string[]>>
}

/** Chọn `so` khối nhiễu, không khối nào nghe giống khối đúng hay giống nhau. */
function chonKhoi(phan: Phan, dung: string, kho: string[], so: number, rng: Rng): string[] {
  const ra = [dung]
  for (const x of tron([...new Set(kho)], rng)) {
    if (ra.length >= so) break
    if (!ra.some((r) => ngheGiong(phan, r, x))) ra.push(x)
  }
  return tron(ra, rng)
}

/** Sáu câu của một màn: tiếng không lặp, khe phải lắp tăng dần. */
export function taoManGhep(man: ManGhep, traCuu: Map<string, Tieng>, rng: Rng = Math.random): CauGhep[] {
  const ds = man.tieng.map((t) => traCuu.get(t)).filter((t): t is Tieng => !!t)
  const kho: Record<Phan, string[]> = {
    amDau: [...ds.map((t) => t.amDau).filter(Boolean), ...AM_THEM],
    van: [...ds.map((t) => t.van), ...(VAN_THEM[man.id] ?? [])],
    thanh: man.thanh,
  }
  return tron(ds, rng).slice(0, SO_CAU_MAN).map((dich, i) => {
    // Tiếng không có âm đầu (ong, áo) thì không bắt lắp âm đầu.
    const dinh = man.khe[Math.min(2, Math.floor(i / 2))]
    const loc = dinh.filter((p) => p !== 'amDau' || dich.amDau !== '')
    const khe: Phan[] = loc.length ? loc : ['van']
    const khoi: CauGhep['khoi'] = {}
    for (const p of khe) {
      // Vần tận cùng p, t, c, ch chỉ đi với sắc, nặng.
      const nguon = p === 'thanh' && laVanTac(dich.van) ? ['sac', 'nang'] : kho[p]
      khoi[p] = chonKhoi(p, dich[p], nguon, man.soKhoi, rng)
    }
    return { dich, khe, khoi }
  })
}

/** Sao của một màn theo số lần lắp nhầm. */
export function saoManGhep(lanSai: number): 1 | 2 | 3 {
  return lanSai <= 1 ? 3 : lanSai <= 4 ? 2 : 1
}

/** Lời đọc khi bé chạm tên màn. */
export const tenMan = (id: number) => `Màn ${docSo(id)}`

export const LOI_GAT_CAN = 'Con gạt cần cho máy chạy nhé'
export const LOI_LAP_KHOI = 'Con chọn khối đúng để lắp vào máy nhé'
export const LOI_NGHE_LAP = 'Con nghe kỹ rồi lắp tiếng đó nhé'
export const LOI_TRANH_LAP = 'Con nhìn tranh rồi lắp tiếng đó nhé'

/** Các câu cố định của máy ghép, cho Phòng thu và màn Tạo giọng đọc. */
export function loiMayGhep(): string[] {
  return [LOI_GAT_CAN, LOI_LAP_KHOI, LOI_NGHE_LAP, LOI_TRANH_LAP, 'Ghép tự do', 'Theo bài đang học', 'Màn mới mở rồi', ...XUONG.map((x) => x.ten), ...CAC_MAN_GHEP.flatMap((m) => [tenMan(m.id), m.ten])]
}
