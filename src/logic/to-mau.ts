/**
 * Trò tô màu: bé nghe tên màu, chọn màu rồi chạm vào vùng để tô.
 * Tranh tự vẽ bằng SVG (khung 200×200), mỗi vùng tô là một đường path.
 * Không dùng hình có bản quyền.
 */

export interface Mau { id: string; ten: string; ma: string }

/** Bảng màu cho bé. Tên đọc là "màu" + ten. Không có màu trắng vì giấy đã trắng. */
export const BANG_MAU: Mau[] = [
  { id: 'do', ten: 'đỏ', ma: '#e53935' },
  { id: 'cam', ten: 'cam', ma: '#fb8c00' },
  { id: 'vang', ten: 'vàng', ma: '#fdd835' },
  { id: 'xanh-la', ten: 'xanh lá cây', ma: '#43a047' },
  { id: 'xanh-duong', ten: 'xanh dương', ma: '#1e88e5' },
  { id: 'tim', ten: 'tím', ma: '#8e24aa' },
  { id: 'hong', ten: 'hồng', ma: '#f48fb1' },
  { id: 'nau', ten: 'nâu', ma: '#8d5524' },
  { id: 'den', ten: 'đen', ma: '#263238' },
]

export const mauTheoId = (id: string): Mau => {
  const m = BANG_MAU.find((x) => x.id === id)
  if (!m) throw new Error(`Không có màu ${id}`)
  return m
}

export const tenMau = (id: string) => `màu ${mauTheoId(id).ten}`

/** Một vùng tô. Các vùng cùng `nhom` là một bước ("các cánh hoa"). */
export interface VungTo { id: string; d: string; nhom: string; mau: string }

/** Một bước trong chế độ nghe và tô: tô cả nhóm vùng bằng một màu. */
export interface BuocTo { nhom: string; mau: string; vung: string[] }

export interface TranhTo {
  id: string
  ten: string
  vung: VungTo[]
  /** Nét trang trí vẽ đè lên trên, không tô được (gân lá, miệng cá…). */
  net?: string[]
  /** Hình trang trí đã tô sẵn màu, vẽ đè lên vùng tô, không tô được (mây trắng…). */
  nen?: { d: string; ma: string }[]
  /** Thứ tự các nhóm khi nghe và tô, nếu khác thứ tự vẽ. */
  thuTu?: string[]
}

// ——— Vẽ hình cơ bản thành path ———
const so = (n: number) => Math.round(n * 10) / 10

export function hinhTron(cx: number, cy: number, r: number): string {
  return `M${so(cx - r)} ${cy} A${r} ${r} 0 1 0 ${so(cx + r)} ${cy} A${r} ${r} 0 1 0 ${so(cx - r)} ${cy} Z`
}

export function elip(cx: number, cy: number, rx: number, ry: number): string {
  return `M${so(cx - rx)} ${cy} A${rx} ${ry} 0 1 0 ${so(cx + rx)} ${cy} A${rx} ${ry} 0 1 0 ${so(cx - rx)} ${cy} Z`
}

export function chuNhat(x: number, y: number, w: number, h: number, r = 0): string {
  if (!r) return `M${x} ${y} H${x + w} V${y + h} H${x} Z`
  return `M${x + r} ${y} H${x + w - r} Q${x + w} ${y} ${x + w} ${y + r} V${y + h - r} Q${x + w} ${y + h} ${x + w - r} ${y + h}`
    + ` H${x + r} Q${x} ${y + h} ${x} ${y + h - r} V${y + r} Q${x} ${y} ${x + r} ${y} Z`
}

export function daGiac(...diem: [number, number][]): string {
  return `M${diem.map(([x, y]) => `${so(x)} ${so(y)}`).join(' L')} Z`
}

/** Dải cung cầu vồng tâm (cx, cy), từ bán kính r đến R. */
function dayCung(cx: number, cy: number, R: number, r: number): string {
  return `M${cx - R} ${cy} A${R} ${R} 0 0 1 ${cx + R} ${cy} L${cx + r} ${cy} A${r} ${r} 0 0 0 ${cx - r} ${cy} Z`
}

/** Lá hình giọt nước từ gốc (x, y) theo góc `goc` (độ), dài `dai`. */
function la(x: number, y: number, goc: number, dai: number, rong = dai * 0.42): string {
  const g = (goc * Math.PI) / 180
  const ux = Math.cos(g), uy = Math.sin(g)
  const vx = -uy, vy = ux
  const nx = x + ux * dai, ny = y + uy * dai
  const c1x = x + ux * dai * 0.5 + vx * rong, c1y = y + uy * dai * 0.5 + vy * rong
  const c2x = x + ux * dai * 0.5 - vx * rong, c2y = y + uy * dai * 0.5 - vy * rong
  return `M${so(x)} ${so(y)} Q${so(c1x)} ${so(c1y)} ${so(nx)} ${so(ny)} Q${so(c2x)} ${so(c2y)} ${so(x)} ${so(y)} Z`
}

const may = (cx: number, cy: number) =>
  `M${cx - 24} ${cy + 10} A10 10 0 0 1 ${cx - 16} ${cy - 6} A13 13 0 0 1 ${cx + 6} ${cy - 12} A12 12 0 0 1 ${cx + 22} ${cy} A9 9 0 0 1 ${cx + 22} ${cy + 10} Z`

const canhHoa = Array.from({ length: 5 }, (_, i) => {
  const g = ((i * 72 - 90) * Math.PI) / 180
  return { id: `canh-${i + 1}`, d: hinhTron(100 + Math.cos(g) * 30, 76 + Math.sin(g) * 30, 21), nhom: 'các cánh hoa', mau: 'hong' }
})

const quaNho: [number, number][] = [[80, 82], [104, 82], [128, 82], [92, 104], [116, 104], [80, 126], [104, 126], [128, 126], [92, 148], [116, 148], [104, 170]]

export const TRANH_TO: TranhTo[] = [
  {
    id: 'qua-tao', ten: 'Quả táo',
    vung: [
      { id: 'qua', nhom: 'quả táo', mau: 'do', d: 'M100 66 C82 50 38 52 38 98 C38 142 72 178 100 166 C128 178 162 142 162 98 C162 52 118 50 100 66 Z' },
      { id: 'la', nhom: 'chiếc lá', mau: 'xanh-la', d: 'M106 46 C118 24 144 20 158 30 C146 48 124 54 106 46 Z' },
      { id: 'cuong', nhom: 'cái cuống', mau: 'nau', d: 'M95 66 C94 52 96 40 103 28 L110 31 C104 42 103 54 104 66 Z' },
    ],
    net: ['M110 45 C124 38 138 33 152 31', 'M62 90 C60 104 62 116 68 126'],
  },
  {
    id: 'bong-hoa', ten: 'Bông hoa',
    vung: [
      ...canhHoa,
      { id: 'nhuy', nhom: 'nhụy hoa', mau: 'vang', d: hinhTron(100, 76, 18) },
      { id: 'than', nhom: 'cành hoa', mau: 'xanh-la', d: chuNhat(96, 112, 8, 76, 3) },
      { id: 'la-trai', nhom: 'hai chiếc lá', mau: 'xanh-la', d: la(97, 160, 200, 44) },
      { id: 'la-phai', nhom: 'hai chiếc lá', mau: 'xanh-la', d: la(103, 146, -20, 44) },
    ],
  },
  {
    id: 'cau-vong', ten: 'Cầu vồng',
    vung: (['do', 'cam', 'vang', 'xanh-la', 'xanh-duong', 'tim'] as const).map((mau, i) => ({
      id: `dai-${i + 1}`, nhom: `dải thứ ${['nhất', 'hai', 'ba', 'tư', 'năm', 'sáu'][i]}`, mau, d: dayCung(100, 150, 88 - i * 11, 77 - i * 11),
    })),
    nen: [{ d: may(30, 146), ma: '#ffffff' }, { d: may(166, 146), ma: '#ffffff' }],
  },
  {
    id: 'ngoi-nha', ten: 'Ngôi nhà',
    vung: [
      { id: 'mai', nhom: 'mái nhà', mau: 'do', d: daGiac([36, 98], [100, 42], [164, 98]) },
      { id: 'tuong', nhom: 'bức tường', mau: 'vang', d: chuNhat(48, 98, 104, 74) },
      { id: 'cua', nhom: 'cửa ra vào', mau: 'nau', d: chuNhat(88, 124, 26, 48, 4) },
      { id: 'so-1', nhom: 'hai cửa sổ', mau: 'xanh-duong', d: chuNhat(58, 110, 22, 22, 3) },
      { id: 'so-2', nhom: 'hai cửa sổ', mau: 'xanh-duong', d: chuNhat(122, 110, 22, 22, 3) },
      { id: 'co', nhom: 'bãi cỏ', mau: 'xanh-la', d: 'M4 172 H196 V194 H4 Z' },
    ],
    net: ['M69 110 V132 M58 121 H80', 'M133 110 V132 M122 121 H144', 'M106 150 h3'],
  },
  {
    id: 'con-ca', ten: 'Con cá',
    vung: [
      { id: 'duoi', nhom: 'cái đuôi', mau: 'vang', d: daGiac([140, 100], [182, 66], [176, 100], [182, 134]) },
      { id: 'vay', nhom: 'cái vây', mau: 'do', d: 'M70 74 C80 50 112 48 124 72 Z' },
      { id: 'than', nhom: 'thân cá', mau: 'cam', d: elip(92, 100, 56, 34) },
      { id: 'mat', nhom: 'con mắt', mau: 'den', d: hinhTron(62, 92, 7) },
    ],
    net: ['M44 108 Q52 114 60 110', 'M96 76 Q110 100 96 124', 'M114 80 Q126 100 114 120'],
    nen: [{ d: hinhTron(30, 50, 6), ma: '#e3f2fd' }, { d: hinhTron(40, 32, 4), ma: '#e3f2fd' }],
    thuTu: ['thân cá', 'cái đuôi', 'cái vây', 'con mắt'],
  },
  {
    id: 'chum-nho', ten: 'Chùm nho',
    vung: [
      { id: 'cuong', nhom: 'cái cuống', mau: 'nau', d: 'M101 72 C100 58 104 44 114 34 L119 38 C111 48 108 60 108 72 Z' },
      { id: 'la', nhom: 'chiếc lá', mau: 'xanh-la', d: la(108, 52, -160, 50, 24) },
      ...quaNho.map(([x, y], i) => ({ id: `qua-${i + 1}`, nhom: 'các quả nho', mau: 'tim', d: hinhTron(x, y, 12) })),
    ],
  },
  {
    id: 'que-kem', ten: 'Cây kem',
    vung: [
      { id: 'oc-que', nhom: 'ốc quế', mau: 'nau', d: daGiac([64, 98], [136, 98], [100, 186]) },
      { id: 'kem', nhom: 'viên kem', mau: 'hong', d: 'M60 100 C52 72 74 46 100 46 C126 46 148 72 140 100 Z' },
      { id: 'anh-dao', nhom: 'quả anh đào', mau: 'do', d: hinhTron(100, 36, 11) },
    ],
    net: ['M78 108 L118 150 M92 104 L126 134 M122 108 L82 150 M108 104 L74 134', 'M100 26 Q104 14 112 10'],
  },
  {
    id: 'o-to', ten: 'Ô tô',
    vung: [
      { id: 'than', nhom: 'thân xe', mau: 'do', d: 'M20 140 V118 Q20 108 32 106 L56 104 L74 76 Q78 70 88 70 H134 Q142 70 148 78 L166 104 L176 106 Q184 108 184 118 V140 Z' },
      { id: 'kinh-1', nhom: 'hai cửa kính', mau: 'xanh-duong', d: daGiac([66, 104], [80, 80], [100, 80], [100, 104]) },
      { id: 'kinh-2', nhom: 'hai cửa kính', mau: 'xanh-duong', d: daGiac([108, 104], [108, 80], [132, 80], [148, 104]) },
      { id: 'den', nhom: 'cái đèn', mau: 'vang', d: chuNhat(170, 114, 12, 10, 3) },
      { id: 'banh-1', nhom: 'hai bánh xe', mau: 'den', d: hinhTron(58, 142, 18) },
      { id: 'banh-2', nhom: 'hai bánh xe', mau: 'den', d: hinhTron(148, 142, 18) },
    ],
    net: ['M104 108 V136', hinhTron(58, 142, 6), hinhTron(148, 142, 6)],
  },
]

/** Các bước nghe-và-tô của một tranh, theo thứ tự nhóm xuất hiện. */
export function cacBuoc(t: TranhTo): BuocTo[] {
  const ds: BuocTo[] = []
  for (const v of t.vung) {
    const b = ds.find((x) => x.nhom === v.nhom)
    if (b) b.vung.push(v.id)
    else ds.push({ nhom: v.nhom, mau: v.mau, vung: [v.id] })
  }
  if (t.thuTu) ds.sort((a, b) => t.thuTu!.indexOf(a.nhom) - t.thuTu!.indexOf(b.nhom))
  return ds
}

/** Lời nhắc một bước: "Con tô quả táo" · "màu đỏ". */
export const loiBuoc = (b: BuocTo): string[] => [`Con tô ${b.nhom}`, tenMau(b.mau)]

export type DaTo = Record<string, string>

/** Bước đầu tiên còn vùng chưa tô đúng màu; hết rồi thì trả về -1. */
export function buocDangLam(buoc: BuocTo[], daTo: DaTo): number {
  return buoc.findIndex((b) => b.vung.some((v) => daTo[v] !== b.mau))
}
