/**
 * Bắn bong bóng chữ: app đọc một chữ, bong bóng mang chữ bay lên, bé chạm đúng quả có chữ đó
 * thì bóng nổ (+1 điểm), chạm sai bị trừ 1 điểm. Đủ điểm thắng thì thắng, xuống tới điểm thua thì thua.
 * Ba mẹ chỉnh luật ở khu người lớn (CauHinhBongBong nằm trong cài đặt của từng bé).
 * File thuần, không phụ thuộc giao diện, có test.
 */
import type { Rng } from './tro-choi.ts'

export type TocDo = 'cham' | 'vua' | 'nhanh'

/**
 * Cách đổi tốc độ giữa các lượt:
 * - be-chon: bé (hoặc ba mẹ) chạm 🐢 🐇 🚀 để chọn, đổi được bất cứ lượt nào.
 * - ngau-nhien: mỗi lượt app tự chọn một tốc độ.
 * - nhanh-dan: chậm lúc đầu, nhanh dần khi điểm gần tới đích.
 */
export type CheDoTocDo = 'be-chon' | 'ngau-nhien' | 'nhanh-dan'

export interface CauHinhBongBong {
  /** Đạt bao nhiêu điểm thì thắng. */
  diemThang: 5 | 10 | 15 | 20 | 30
  /** Xuống tới âm bao nhiêu điểm thì thua; 0 = không bao giờ thua. */
  diemThua: 0 | 3 | 5 | 10 | 15 | 20
  /** Chạm sai thì trừ 1 điểm (tắt = chạm sai chỉ nghe tên chữ, không trừ). */
  truDiem: boolean
  cheDoTocDo: CheDoTocDo
  /** Tốc độ lúc bắt đầu (chế độ bé chọn). */
  tocDoDau: TocDo
  /** Chữ trên bóng: chữ bé đã học, cả bảng chữ cái, hay danh sách ba mẹ tự nhập (để ôn). */
  nguonChu: 'da-hoc' | 'tat-ca' | 'tu-nhap'
  /** Danh sách ba mẹ nhập: chữ cái, tiếng hay từ đã học (dùng khi nguonChu = 'tu-nhap'). */
  danhSachNhap: string[]
  /** Đọc chữ theo âm ("bờ") hay theo tên chữ ("bê"). */
  docTheo: 'am' | 'ten'
  /** Số bóng tối đa cùng lúc trên màn. */
  soBong: 3 | 4 | 5 | 6
  /** Hiện chữ cần tìm ở trên (tắt = bé chỉ nghe, khó hơn). */
  hienChu: boolean
}

export const MAC_DINH_BONG_BONG: CauHinhBongBong = {
  diemThang: 10,
  diemThua: 10,
  truDiem: true,
  cheDoTocDo: 'be-chon',
  tocDoDau: 'cham',
  nguonChu: 'da-hoc',
  docTheo: 'am',
  soBong: 4,
  hienChu: false,
  danhSachNhap: [],
}

const SO: Record<'diemThang' | 'diemThua' | 'soBong', readonly number[]> = {
  diemThang: [5, 10, 15, 20, 30],
  diemThua: [0, 3, 5, 10, 15, 20],
  soBong: [3, 4, 5, 6],
}
const CHU: Record<'cheDoTocDo' | 'tocDoDau' | 'nguonChu' | 'docTheo', readonly string[]> = {
  cheDoTocDo: ['be-chon', 'ngau-nhien', 'nhanh-dan'],
  tocDoDau: ['cham', 'vua', 'nhanh'],
  nguonChu: ['da-hoc', 'tat-ca', 'tu-nhap'],
  docTheo: ['am', 'ten'],
}

/** Trộn dữ liệu đã lưu với mặc định, bỏ giá trị sai kiểu / ngoài vùng. */
export function hopNhatBongBong(goc: unknown): CauHinhBongBong {
  const d = (goc && typeof goc === 'object' ? goc : {}) as Record<string, unknown>
  const kq: Record<string, unknown> = { ...MAC_DINH_BONG_BONG }
  for (const k of Object.keys(SO) as (keyof typeof SO)[]) if (SO[k].includes(d[k] as number)) kq[k] = d[k]
  for (const k of Object.keys(CHU) as (keyof typeof CHU)[]) if (CHU[k].includes(d[k] as string)) kq[k] = d[k]
  for (const k of ['truDiem', 'hienChu'] as const) if (typeof d[k] === 'boolean') kq[k] = d[k]
  kq.danhSachNhap = Array.isArray(d.danhSachNhap)
    ? chuanHoaDanhSach(d.danhSachNhap.filter((x): x is string => typeof x === 'string'))
    : []
  return kq as unknown as CauHinhBongBong
}

export const CAC_TOC_DO: TocDo[] = ['cham', 'vua', 'nhanh']

/** bayMs: thời gian một quả bóng bay từ đáy lên đỉnh; cachMs: bao lâu thả một quả. */
export const TOC_DO: Record<TocDo, { ten: string; hinh: string; bayMs: number; cachMs: number }> = {
  cham: { ten: 'Chậm', hinh: '🐢', bayMs: 10000, cachMs: 1900 },
  vua: { ten: 'Vừa', hinh: '🐇', bayMs: 7000, cachMs: 1400 },
  nhanh: { ten: 'Nhanh', hinh: '🚀', bayMs: 4800, cachMs: 1000 },
}

/** Điểm sau một lần chạm. */
export function diemSau(diem: number, dung: boolean, ch: Pick<CauHinhBongBong, 'truDiem'>): number {
  if (dung) return diem + 1
  return ch.truDiem ? diem - 1 : diem
}

/** Đã kết thúc chưa: đủ điểm thắng → thắng; xuống tới -diemThua → thua (diemThua = 0 thì không thua). */
export function ketThuc(diem: number, ch: { diemThang: number; diemThua: number }): 'thang' | 'thua' | undefined {
  if (diem >= ch.diemThang) return 'thang'
  if (ch.diemThua > 0 && diem <= -ch.diemThua) return 'thua'
  return undefined
}

/** Tốc độ cho lượt mới, theo chế độ ba mẹ chọn. `hienTai` là tốc độ bé đang chọn. */
export function tocDoLuot(
  ch: { cheDoTocDo: CheDoTocDo; diemThang: number }, hienTai: TocDo, diem: number, rng: Rng = Math.random,
): TocDo {
  if (ch.cheDoTocDo === 'ngau-nhien') return CAC_TOC_DO[Math.floor(rng() * CAC_TOC_DO.length)]
  if (ch.cheDoTocDo === 'nhanh-dan') {
    const ti = Math.max(0, diem) / ch.diemThang
    return ti >= 2 / 3 ? 'nhanh' : ti >= 1 / 3 ? 'vua' : 'cham'
  }
  return hienTai
}

/**
 * Chữ của quả bóng thả ra tiếp theo. Khoảng 1/3 là chữ cần tìm; trên màn chưa có quả nào
 * mang chữ cần tìm mà đã có quả khác thì chắc chắn thả chữ cần tìm (bé không phải chờ lâu).
 */
export function chuBongTiep(dich: string, nhieu: string[], dangBay: string[], rng: Rng = Math.random): string {
  if (nhieu.length === 0) return dich
  const chuaCo = !dangBay.includes(dich)
  if ((chuaCo && dangBay.length >= 1) || rng() < 0.33) return dich
  return nhieu[Math.floor(rng() * nhieu.length)]
}

/**
 * Vị trí ngang (% chiều rộng, mép trái quả bóng) cách xa các quả đang bay ở thấp.
 * `rong`: bề ngang một quả bóng (% chiều rộng bầu trời), để bóng không lọt ra ngoài và ít chồng nhau.
 */
export function viTriNgang(dangBay: number[], rong = 20, rng: Rng = Math.random): number {
  const max = Math.max(2, 98 - rong)
  let tot = 2 + rng() * (max - 2)
  let xa = -1
  for (let lan = 0; lan < 12; lan++) {
    const x = 2 + rng() * (max - 2)
    const kc = dangBay.length ? Math.min(...dangBay.map((v) => Math.abs(v - x))) : 100
    if (kc > xa) { xa = kc; tot = x }
    if (kc >= rong) break
  }
  return tot
}

/** Chữ nhiễu cho một chữ cần tìm: ưu tiên chữ dễ lẫn (cùng nhóm), rồi tới chữ khác, tối đa `so`. */
export function chonNhieu(dich: string, tatCa: string[], nhomDeLan: string[][], so = 5, rng: Rng = Math.random): string[] {
  const gan = new Set(nhomDeLan.filter((n) => n.includes(dich)).flat())
  const khac = [...new Set(tatCa)].filter((c) => c !== dich)
  const xao = khac.map((c) => ({ c, k: rng() })).sort((a, b) => a.k - b.k).map((x) => x.c)
  return [...xao.filter((c) => gan.has(c)), ...xao.filter((c) => !gan.has(c))].slice(0, so)
}

/** Chữ cần tìm tiếp theo: khác chữ vừa rồi (nếu có thể). */
export function dichTiep<T extends { chu: string }>(ds: T[], truoc: string | undefined, rng: Rng = Math.random): T {
  const con = ds.length > 1 ? ds.filter((c) => c.chu !== truoc) : ds
  return con[Math.floor(rng() * con.length)]
}

export const MAU_BONG = ['#ff6b6b', '#ffa94d', '#ffd43b', '#69db7c', '#4dabf7', '#9775fa', '#f783ac']

// ---------- Danh sách ba mẹ tự nhập ----------

/** Tối đa số mục và độ dài một mục (đủ cho từ hai tiếng như "con mèo"). */
export const TOI_DA_MUC = 50
export const DAI_TOI_DA = 12

/** Chuẩn hoá: viết thường, gộp khoảng trắng, bỏ trùng, bỏ mục rỗng/quá dài. */
export function chuanHoaDanhSach(ds: string[]): string[] {
  const kq: string[] = []
  for (const x of ds) {
    const m = x.normalize('NFC').toLowerCase().replace(/\s+/g, ' ').trim()
    if (m && [...m].length <= DAI_TOI_DA && !kq.includes(m)) kq.push(m)
    if (kq.length >= TOI_DA_MUC) break
  }
  return kq
}

/** Tách chữ ba mẹ gõ: ngăn cách bằng dấu phẩy, chấm phẩy hoặc xuống dòng (giữ khoảng trắng trong từ). */
export function tachDanhSach(chu: string): string[] {
  return chuanHoaDanhSach(chu.split(/[,;\n、]+/))
}

/** Một mục trên bóng: chữ hiện và lời app đọc. */
export interface MucBong { chu: string; doc: string; laChuCai: boolean }

/**
 * Các mục để chơi. Chữ cái đọc theo âm/tên; tiếng, từ thì đọc nguyên.
 * Danh sách tự nhập có ít hơn 2 mục thì dùng chữ đã học (không chơi được với 1 mục).
 */
export function cacMucChoi(
  ch: Pick<CauHinhBongBong, 'nguonChu' | 'danhSachNhap' | 'docTheo'>,
  chuCai: { chu: string; tenAm: string; tenChu: string }[],
  chuDaHoc: { chu: string; tenAm: string; tenChu: string }[],
): MucBong[] {
  const tuChu = (c: { chu: string; tenAm: string; tenChu: string }): MucBong =>
    ({ chu: c.chu, doc: ch.docTheo === 'ten' ? c.tenChu : c.tenAm, laChuCai: true })
  if (ch.nguonChu === 'tu-nhap' && ch.danhSachNhap.length >= 2) {
    return ch.danhSachNhap.map((m) => {
      const c = chuCai.find((x) => x.chu === m)
      return c ? tuChu(c) : { chu: m, doc: m, laChuCai: false }
    })
  }
  return (ch.nguonChu === 'tat-ca' ? chuCai : chuDaHoc).map(tuChu)
}

/**
 * Hệ số cỡ chữ trên bóng: 1 chữ cái là cỡ đầy đủ, chữ dài hơn thì nhỏ lại cho vừa quả bóng.
 * Từ nhiều tiếng xuống dòng mỗi tiếng một dòng, nên tính theo tiếng dài nhất và số dòng.
 */
export function heSoCo(chu: string): number {
  const tieng = chu.normalize('NFC').split(' ').filter(Boolean)
  const dai = Math.max(1, ...tieng.map((t) => [...t].length))
  return Math.min(1, 1.5 / dai, 1.6 / Math.max(1, tieng.length))
}
