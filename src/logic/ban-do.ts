/**
 * Hình học của bản đồ Hành trình: mỗi bài là một màn (level) trên đường uốn lượn đi từ dưới lên,
 * mỗi chặng là một vùng đất có cảnh riêng, cuối chặng có một nhãn con vật.
 * Đơn vị "u": bản đồ rộng RONG u, CSS đổi u ra px theo bề ngang màn hình. Gốc toạ độ ở góc trên trái.
 * Hàm thuần, test được.
 */
import type { BaiHoc } from '../engine/noi-dung.ts'
import type { Chang } from './hanh-trinh.ts'

export const RONG = 360
/** Khoảng cách dọc giữa hai màn liền nhau. */
export const BUOC = 114
/** Phần trên cùng của bản đồ dành cho lâu đài về đích. */
export const CAO_DICH = 230
const LE_DUOI = 92
const LE_TREN = 58
/** Chừa thêm dưới bài đầu để các nút nổi ở đáy màn hình không che biển tên chặng. */
const CHAN = 70

export const CAC_CANH = ['dong-co', 'rung', 'bien', 'dai-duong', 'keo', 'nui-tuyet', 'may', 'vu-tru'] as const
export type Canh = (typeof CAC_CANH)[number]

export interface Diem { x: number; y: number }
export interface DiemBai extends Diem { bai: BaiHoc }
export interface VungDat {
  chang: Chang
  canh: Canh
  /** Mép trên và chiều cao của vùng. */
  tren: number
  cao: number
  cacBai: DiemBai[]
  /** Chỗ đặt nhãn con vật ở cuối chặng. */
  nhan: Diem
  /** Biển tên chặng, nằm bên không có đường đi. */
  bien: Diem
}
export interface BanDo {
  /** Gồm cả khoảng chừa trống dưới vùng đầu tiên. */
  cao: number
  vung: VungDat[]
  dich: Diem
  /** Mọi điểm trên đường, từ bài đầu tới đích (gồm cả nhãn cuối chặng). */
  duong: Diem[]
}

const lon = (k: number) => Math.round(RONG / 2 + 88 * Math.sin(k * 0.9))

export function veBanDo(chang: Chang[]): BanDo {
  const caoVung = (c: Chang) => LE_DUOI + c.cacBai.length * BUOC + LE_TREN
  const cao = CHAN + CAO_DICH + chang.reduce((t, c) => t + caoVung(c), 0)
  const duong: Diem[] = []
  const vung: VungDat[] = []
  let day = cao - CHAN
  let k = 0
  chang.forEach((c, i) => {
    const xTruoc = duong.at(-1)?.x ?? lon(k)
    const cacBai = c.cacBai.map((bai, j) => ({ bai, x: lon(k++), y: day - LE_DUOI - j * BUOC }))
    const nhan = { x: lon(k++), y: day - LE_DUOI - c.cacBai.length * BUOC }
    const benPhai = (xTruoc + cacBai[0].x) / 2 < RONG / 2
    vung.push({
      chang: c, canh: CAC_CANH[i % CAC_CANH.length], tren: day - caoVung(c), cao: caoVung(c), cacBai, nhan,
      bien: { x: benPhai ? RONG - 68 : 68, y: day - 44 },
    })
    duong.push(...cacBai.map(({ x, y }) => ({ x, y })), nhan)
    day -= caoVung(c)
  })
  const dich = { x: RONG / 2, y: CAO_DICH - 60 }
  duong.push(dich)
  return { cao, vung, dich, duong }
}

/** Đường cong mượt đi qua mọi điểm (Catmull-Rom đổi sang Bézier). */
export function duongCong(d: Diem[]): string {
  if (!d.length) return ''
  const so = (n: number) => Math.round(n * 10) / 10
  let s = `M${d[0].x} ${d[0].y}`
  for (let i = 0; i < d.length - 1; i++) {
    const [a, b, c, e] = [d[i - 1] ?? d[i], d[i], d[i + 1], d[i + 2] ?? d[i + 1]]
    s += `C${so(b.x + (c.x - a.x) / 6)} ${so(b.y + (c.y - a.y) / 6)} ${so(c.x - (e.x - b.x) / 6)} ${so(c.y - (e.y - b.y) / 6)} ${c.x} ${c.y}`
  }
  return s
}
