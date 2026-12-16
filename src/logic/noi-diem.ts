/**
 * Trò nối điểm: bé nối các chấm theo thứ tự 1, 2, 3… để hiện ra hình, tập đếm.
 * Hình tự vẽ (khung 200×200), không dùng hình có bản quyền.
 */

export type Diem = [number, number]

export interface TranhNoi {
  id: string
  ten: string
  /** Các chấm theo thứ tự số 1, 2, 3…; nối xong thì khép về chấm 1. */
  diem: Diem[]
  mau: string
  /** Nét trang trí hiện ra khi nối xong (mắt, râu…). */
  net?: string[]
  /** Hình trang trí tô sẵn màu hiện ra khi nối xong. */
  them?: { d: string; ma: string }[]
  /** Hình hiện ra có đường cong mềm (trái tim, bông hoa) thay vì các đoạn thẳng. */
  cong?: boolean
}

const lam = (n: number) => Math.round(n * 10) / 10

function ngoiSao(cx: number, cy: number, R: number, r: number): Diem[] {
  return Array.from({ length: 10 }, (_, i) => {
    const g = ((-90 + i * 36) * Math.PI) / 180
    const k = i % 2 ? r : R
    return [lam(cx + Math.cos(g) * k), lam(cy + Math.sin(g) * k)] as Diem
  })
}

function traiTim(cx: number, cy: number, k: number, so: number): Diem[] {
  return Array.from({ length: so }, (_, i) => {
    const t = (i / so) * Math.PI * 2
    const x = 16 * Math.sin(t) ** 3
    const y = 13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t)
    return [lam(cx + x * k), lam(cy - y * k)] as Diem
  })
}

function bongHoa(cx: number, cy: number, so: number): Diem[] {
  return Array.from({ length: so }, (_, i) => {
    const g = ((-90 + 9 + (i * 360) / so) * Math.PI) / 180
    const r = 60 + 26 * Math.cos(5 * (g + Math.PI / 2))
    return [lam(cx + Math.cos(g) * r), lam(cy + Math.sin(g) * r)] as Diem
  })
}

const tron = (cx: number, cy: number, r: number) =>
  `M${cx - r} ${cy} A${r} ${r} 0 1 0 ${cx + r} ${cy} A${r} ${r} 0 1 0 ${cx - r} ${cy} Z`

export const TRANH_NOI: TranhNoi[] = [
  {
    id: 'con-dieu', ten: 'con diều', mau: '#ffb74d',
    diem: [[100, 20], [152, 82], [100, 160], [48, 82]],
    net: ['M100 20 V160 M48 82 H152', 'M100 160 Q90 172 102 180 Q114 188 100 196'],
  },
  {
    id: 'ngoi-nha', ten: 'ngôi nhà', mau: '#ffcc80',
    diem: [[50, 172], [50, 92], [100, 36], [150, 92], [150, 172]],
    net: ['M50 92 H150'],
    them: [{ d: 'M88 172 V128 H112 V172 Z', ma: '#8d6e63' }, { d: 'M60 104 H82 V126 H60 Z', ma: '#90caf9' }, { d: 'M118 104 H140 V126 H118 Z', ma: '#90caf9' }],
  },
  {
    id: 'ngoi-sao', ten: 'ngôi sao', mau: '#ffd54f',
    diem: ngoiSao(100, 106, 84, 36),
  },
  {
    id: 'con-meo', ten: 'con mèo', mau: '#bcaaa4',
    diem: [[50, 80], [60, 28], [92, 58], [108, 58], [140, 28], [150, 80], [158, 118], [140, 152], [100, 166], [60, 152], [42, 118]],
    them: [{ d: tron(80, 100, 7), ma: '#263238' }, { d: tron(120, 100, 7), ma: '#263238' }, { d: 'M94 118 H106 L100 126 Z', ma: '#f48fb1' }],
    net: ['M100 126 Q92 136 84 132 M100 126 Q108 136 116 132', 'M70 122 L36 116 M70 128 L36 134 M130 122 L164 116 M130 128 L164 134'],
  },
  {
    id: 'con-ca', ten: 'con cá', mau: '#4fc3f7',
    diem: [[28, 100], [55, 70], [95, 58], [135, 72], [152, 92], [182, 62], [176, 100], [182, 138], [152, 108], [135, 128], [95, 142], [55, 130]],
    them: [{ d: tron(58, 94, 6), ma: '#263238' }],
    net: ['M38 110 Q46 116 54 112', 'M100 72 Q114 100 100 128'],
  },
  {
    id: 'trai-tim', ten: 'trái tim', mau: '#ef5350',
    diem: traiTim(100, 96, 5.2, 12), cong: true,
  },
  {
    id: 'cay-thong', ten: 'cây thông', mau: '#66bb6a',
    diem: [[100, 18], [138, 62], [120, 62], [152, 104], [132, 104], [166, 146], [112, 146], [112, 182], [88, 182], [88, 146], [34, 146], [68, 104], [48, 104], [80, 62], [62, 62]],
    them: [{ d: 'M88 146 H112 V182 H88 Z', ma: '#8d6e63' }, { d: tron(100, 70, 5), ma: '#ef5350' }, { d: tron(84, 118, 5), ma: '#ffd54f' }, { d: tron(122, 126, 5), ma: '#42a5f5' }],
  },
  {
    id: 'bong-hoa', ten: 'bông hoa', mau: '#f48fb1',
    diem: bongHoa(100, 100, 20), cong: true,
    them: [{ d: tron(100, 100, 18), ma: '#ffd54f' }],
  },
]

export const duongKhep = (diem: Diem[]) => `M${diem.map(([x, y]) => `${x} ${y}`).join(' L')} Z`

/** Đường cong khép kín mềm qua các chấm (Catmull-Rom đổi sang Bézier bậc ba). */
export function duongCong(diem: Diem[]): string {
  const n = diem.length
  const p = (i: number) => diem[(i + n) % n]
  let d = `M${p(0)[0]} ${p(0)[1]}`
  for (let i = 0; i < n; i++) {
    const [p0, p1, p2, p3] = [p(i - 1), p(i), p(i + 1), p(i + 2)]
    const c1 = [lam(p1[0] + (p2[0] - p0[0]) / 6), lam(p1[1] + (p2[1] - p0[1]) / 6)]
    const c2 = [lam(p2[0] - (p3[0] - p1[0]) / 6), lam(p2[1] - (p3[1] - p1[1]) / 6)]
    d += ` C${c1[0]} ${c1[1]} ${c2[0]} ${c2[1]} ${p2[0]} ${p2[1]}`
  }
  return `${d} Z`
}

export const duongHinh = (t: TranhNoi) => (t.cong ? duongCong(t.diem) : duongKhep(t.diem))

/** Vị trí số cạnh mỗi chấm: đẩy ra xa tâm hình một đoạn `xa`. */
export function viTriSo(diem: Diem[], xa = 12): Diem[] {
  const cx = diem.reduce((s, d) => s + d[0], 0) / diem.length
  const cy = diem.reduce((s, d) => s + d[1], 0) / diem.length
  return diem.map(([x, y]) => {
    const dx = x - cx, dy = y - cy
    const l = Math.hypot(dx, dy) || 1
    return [lam(x + (dx / l) * xa), lam(y + (dy / l) * xa)]
  })
}

/** Chấm gần điểm chạm nhất trong bán kính `r`, không có thì -1. */
export function chamTrung(diem: Diem[], p: Diem, r: number): number {
  let tot = -1, gan = r
  diem.forEach(([x, y], i) => {
    const d = Math.hypot(x - p[0], y - p[1])
    if (d <= gan) { gan = d; tot = i }
  })
  return tot
}

/** Khoảng cách nhỏ nhất giữa hai chấm bất kỳ (để kiểm chấm không dính nhau). */
export function khoangCachNhoNhat(diem: Diem[]): number {
  let min = Infinity
  for (let i = 0; i < diem.length; i++) {
    for (let j = i + 1; j < diem.length; j++) min = Math.min(min, Math.hypot(diem[i][0] - diem[j][0], diem[i][1] - diem[j][1]))
  }
  return min
}

const KHOA = 'luyen-doc:noi-diem'

export function tranhDaNoi(): string[] {
  try {
    const s = localStorage.getItem(KHOA)
    return s ? (JSON.parse(s) as string[]).filter((x) => typeof x === 'string') : []
  } catch {
    return []
  }
}

export function ghiDaNoi(id: string): void {
  try {
    const ds = tranhDaNoi()
    if (!ds.includes(id)) localStorage.setItem(KHOA, JSON.stringify([...ds, id]))
  } catch { /* bỏ qua */ }
}
