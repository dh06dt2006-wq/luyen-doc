/**
 * Hình cắt ngang nhìn nghiêng: môi, răng, lưỡi, vòm miệng, khoang mũi và đường hơi.
 * Đường môi lấy từ đường giữa của khuôn mặt 3D (mieng.json) nên khớp với ảnh nhìn nghiêng.
 * Toạ độ gốc [z, y] của khuôn mặt (z ra trước, y lên trên), đổi ra ô 0–100 của ảnh. Hàm thuần.
 */
import MO_TA from '../mieng.json'
import type { Hoi, KhauHinh, Luoi } from './phat-am.ts'

type P = [number, number]
export interface HinhCat { thit: string; khoang: string; mui: string; vom: string; mem: string; rangTren: string; rangDuoi: string; luoi: string; hoi: string }

const { tam, rong } = MO_TA.nhin.side
const o = ([z, y]: P): P => [((z - tam[0]) / rong + 0.5) * 100, (0.5 - (y - tam[1]) / rong) * 100]
const so = (n: number) => n.toFixed(2)
const lan = (a: number, b: number, t: number) => a + (b - a) * t
const lanDs = (a: P[], b: P[], t: number): P[] => a.map((p, i) => [lan(p[0], b[i][0], t), lan(p[1], b[i][1], t)])

/** Đường cong mềm đi qua mọi điểm (Catmull-Rom). */
function cong(ds: P[], kin: boolean): string {
  const p = ds.map(o)
  const n = p.length
  const lay = (i: number) => (kin ? p[(i + n) % n] : p[Math.max(0, Math.min(n - 1, i))])
  let s = `M${so(p[0][0])} ${so(p[0][1])}`
  for (let i = 0; i < (kin ? n : n - 1); i++) {
    const [a, b, c, e] = [lay(i - 1), lay(i), lay(i + 1), lay(i + 2)]
    s += `C${so(b[0] + (c[0] - a[0]) / 6)} ${so(b[1] + (c[1] - a[1]) / 6)} ${so(c[0] - (e[0] - b[0]) / 6)} ${so(c[1] - (e[1] - b[1]) / 6)} ${so(c[0])} ${so(c[1])}`
  }
  return kin ? `${s}Z` : s
}
const thang = (ds: P[]) => `M${ds.map(o).map((p) => p.map(so).join(' ')).join('L')}Z`

/** Xoay theo khớp hàm. */
function ham([z, y]: P, g: number): P {
  const [y0, z0] = [5.62, 0.3]
  return [z0 + (y - y0) * Math.sin(g) + (z - z0) * Math.cos(g), y0 + (y - y0) * Math.cos(g) - (z - z0) * Math.sin(g)]
}

/** Vòm miệng từ sau răng cửa trên vào trong; điểm cuối là chỗ bắt đầu vòm mềm. */
export const VOM: P[] = [[1.175, 5.33], [1.12, 5.385], [1.02, 5.43], [0.88, 5.45], [0.74, 5.438]]
const MEM_NANG: P[] = [[0.74, 5.438], [0.64, 5.44], [0.55, 5.43], [0.485, 5.36]]
const MEM_HA: P[] = [[0.74, 5.438], [0.66, 5.41], [0.59, 5.34], [0.555, 5.25]]
const THANH_SAU: P[] = [[0.46, 5.5], [0.44, 5.35], [0.41, 5.15], [0.36, 4.9], [0.33, 4.72]]

/** Lưỡi lúc nghỉ: cuống, lưng (sau → trước), đầu, mặt dưới. */
const LUOI_NGHI: P[] = [[0.47, 4.8], [0.52, 5.08], [0.6, 5.26], [0.74, 5.33], [0.92, 5.315], [1.06, 5.265], [1.14, 5.215], [1.08, 5.13], [0.92, 5.02], [0.68, 4.86]]
const [SAU, GIUA, TRUOC, MAT, DAU, DUOI] = [2, 3, 4, 5, 6, 7]

/** Chỗ lưỡi đặt tới (toạ độ tuyệt đối); điểm không nêu thì đi theo hàm dưới. */
export const DAT_LUOI: Record<Luoi, Partial<Record<number, P>>> = {
  nghi: {}, thap: { [SAU]: [0.58, 5.17] },
  e: { [GIUA]: [0.8, 5.3], [TRUOC]: [0.94, 5.29] }, e2: { [GIUA]: [0.8, 5.35], [TRUOC]: [0.95, 5.345] },
  i: { [SAU]: [0.64, 5.3], [GIUA]: [0.8, 5.395], [TRUOC]: [0.96, 5.395], [MAT]: [1.07, 5.31] },
  o3: { [GIUA]: [0.76, 5.32] }, u2: { [SAU]: [0.61, 5.34], [GIUA]: [0.74, 5.385], [TRUOC]: [0.9, 5.33] },
  u: { [SAU]: [0.6, 5.35], [GIUA]: [0.7, 5.385], [TRUOC]: [0.85, 5.29], [DAU]: [1.06, 5.16] },
  o2: { [SAU]: [0.59, 5.31], [GIUA]: [0.7, 5.33], [TRUOC]: [0.85, 5.24], [DAU]: [1.05, 5.12] },
  o: { [SAU]: [0.56, 5.24], [GIUA]: [0.69, 5.24], [DAU]: [1.04, 5.07] },
  loi: { [TRUOC]: [0.94, 5.29], [MAT]: [1.05, 5.345], [DAU]: [1.145, 5.355], [DUOI]: [1.08, 5.24] },
  rang: { [TRUOC]: [0.94, 5.28], [MAT]: [1.06, 5.315], [DAU]: [1.175, 5.29], [DUOI]: [1.08, 5.2] },
  l: { [TRUOC]: [0.93, 5.22], [MAT]: [1.04, 5.3], [DAU]: [1.135, 5.37], [DUOI]: [1.08, 5.21] },
  x: { [TRUOC]: [0.94, 5.32], [MAT]: [1.07, 5.335], [DAU]: [1.145, 5.265] },
  s: { [TRUOC]: [0.9, 5.3], [MAT]: [0.98, 5.35], [DAU]: [1.06, 5.375], [DUOI]: [1.03, 5.25] },
  r: { [TRUOC]: [0.88, 5.28], [MAT]: [0.96, 5.34], [DAU]: [1.03, 5.39], [DUOI]: [1.02, 5.25] },
  tr: { [TRUOC]: [0.88, 5.29], [MAT]: [0.96, 5.36], [DAU]: [1.04, 5.42], [DUOI]: [1.02, 5.26] },
  d: { [GIUA]: [0.79, 5.4], [TRUOC]: [0.95, 5.4], [MAT]: [1.07, 5.32] },
  ch: { [GIUA]: [0.8, 5.42], [TRUOC]: [0.95, 5.44], [MAT]: [1.06, 5.4], [DAU]: [1.15, 5.27] },
  c: { [SAU]: [0.62, 5.41], [GIUA]: [0.74, 5.43], [TRUOC]: [0.9, 5.33] },
  kh: { [SAU]: [0.61, 5.37], [GIUA]: [0.74, 5.39], [TRUOC]: [0.9, 5.3] },
}

export interface TheCat { hinh: KhauHinh; luoi: Luoi; hoi: Hoi }

function bo(d: TheCat) {
  const g = MO_TA.giua[d.hinh]
  const dat = DAT_LUOI[d.luoi]
  return {
    tren: g.tren as P[], duoi: g.duoi as P[], trong: g.trong as P[], ham: g.ham,
    luoi: LUOI_NGHI.map((p, i): P => dat[i] ?? (i === 0 ? p : ham(p, g.ham * (i === 1 || i === 9 ? 0.5 : 1)))),
    mem: d.hoi === 'mui' || d.hoi === 'hit' ? MEM_HA : MEM_NANG,
  }
}
export type BoCat = ReturnType<typeof bo>

/** Vị trí mọi bộ phận ở giữa hai thế miệng. */
export function lanCat(tu: TheCat, toi: TheCat, t: number): BoCat {
  const a = bo(tu)
  const b = bo(toi)
  return {
    tren: lanDs(a.tren, b.tren, t), duoi: lanDs(a.duoi, b.duoi, t), trong: lanDs(a.trong, b.trong, t),
    ham: lan(a.ham, b.ham, t), luoi: lanDs(a.luoi, b.luoi, t), mem: lanDs(a.mem, b.mem, t),
  }
}

export function hinhCat(tu: TheCat, toi: TheCat, t: number): HinhCat {
  const c = lanCat(tu, toi, t)
  const moiTren = c.tren.slice(20) // mép trong môi trên → ngách trên
  const trong = [...c.trong].reverse() // ngách dưới → mép trong môi dưới
  const r = (p: P) => ham(p, c.ham)
  // Răng cửa dưới, sàn miệng đi theo hàm.
  const chanDuoi = [r([1.09, 5.06]), r([1.105, 5.15]), r([1.185, 5.15])]
  const thit = [...c.tren.slice(0, 20), ...moiTren, ...trong, ...c.duoi, r([1.1, 4.9]), r([0.85, 4.86]), [0.6, 4.8], [0.55, 4.6], [0.2, 4.6], [0.2, 5.75], [1.25, 5.75]] as P[]
  const khoang = [...moiTren, [1.246, 5.32], [1.17, 5.315], ...VOM.slice(1), ...c.mem.slice(1), [c.mem[3][0] - 0.03, c.mem[3][1] + 0.04], [0.46, 5.45], ...THANH_SAU, [0.5, 4.72], r([0.75, 4.95]), ...chanDuoi, ...trong] as P[]
  const mui: P[] = [[1.335, 5.452], [1.27, 5.5], [1.1, 5.5], [0.85, 5.505], [0.66, 5.5], ...(c.mem.slice(2, 3).map(([z, y]) => [z, y + 0.035] as P)), [0.45, 5.47], [0.46, 5.58], [0.7, 5.64], [1.05, 5.64], [1.28, 5.58], [1.39, 5.462]]
  return {
    thit: thang(thit), khoang: thang(khoang), mui: cong(mui, true),
    vom: cong(VOM, false), mem: cong(c.mem, false),
    rangTren: thang([[1.243, 5.325], [1.242, 5.26], [1.228, 5.205], [1.212, 5.2], [1.2, 5.215], [1.183, 5.27], [1.176, 5.32]]),
    rangDuoi: thang(([[1.108, 5.145], [1.128, 5.2], [1.15, 5.252], [1.163, 5.265], [1.176, 5.256], [1.184, 5.2], [1.182, 5.145]] as P[]).map(r)),
    luoi: cong(c.luoi, true),
    hoi: duongHoi(toi.hoi, c),
  }
}

/** Đường hơi đi: từ họng ra miệng, ra mũi, hoặc từ mũi vào khi hít. */
function duongHoi(hoi: Hoi, c: BoCat): string {
  if (hoi === 'khong') return ''
  const hong: P[] = [[0.42, 4.74], [0.45, 4.95], [0.475, 5.15]]
  if (hoi === 'mui' || hoi === 'hit') {
    const len: P[] = [...hong, [0.49, 5.33], [0.53, 5.49], [0.72, 5.57], [1.05, 5.57], [1.27, 5.53], [1.38, 5.42], [1.44, 5.3]]
    return cong(hoi === 'hit' ? len.reverse() : len, false)
  }
  // Giữa mặt lưỡi và vòm, rồi qua khe môi.
  const giua = [3, 4, 5].map((i): P => { const [z, y] = c.luoi[i]; return [z, (y + vomO(z)) / 2] })
  const [mt, md] = [c.tren[19], c.duoi[0]]
  const khe: P = [(mt[0] + md[0]) / 2, (mt[1] + md[1]) / 2]
  return cong([...hong, [0.53, 5.31], ...giua, [1.2, khe[1] + 0.01], khe, [khe[0] + 0.12, khe[1] - 0.01], [1.56, khe[1] - 0.02]], false)
}

/** Độ cao vòm miệng tại z. */
export function vomO(z: number): number {
  const ds = [...VOM].reverse()
  const i = Math.max(0, ds.findIndex((_, k) => k === ds.length - 1 || z <= ds[k + 1][0]))
  if (i >= ds.length - 1) return ds[ds.length - 1][1]
  return lan(ds[i][1], ds[i + 1][1], Math.min(1, Math.max(0, (z - ds[i][0]) / (ds[i + 1][0] - ds[i][0]))))
}
