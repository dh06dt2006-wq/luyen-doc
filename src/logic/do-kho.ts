/**
 * App tự chỉnh độ khó khi bé nghe rồi chọn chữ (Nghe và tìm, Phân biệt chữ, bước Nhận ra):
 *  - số ô bắt đầu từ 2; bé tự làm đúng từ 80% trong 10 lượt thì lên 4 rồi 6 ô, dưới 60% thì lùi.
 *    Ở giữa thì giữ nguyên để số ô không nhảy lên xuống liên tục;
 *  - nhớ bé nhầm chữ nào với chữ nào, rồi hay hỏi lại đúng cặp đó, đặt cạnh chữ bé đã vững.
 * Ngưỡng 80% và cách tập "chữ chưa vững cạnh chữ đã biết" theo GraphoGame (Ahmed và cộng sự 2020).
 * Hàm thuần, test được.
 */
import { taoCauHoi, type CauHoi, type MucChu } from './nghe-tim.ts'
import { tron, type Rng } from './tro-choi.ts'

export type SoO = 2 | 4 | 6
export interface DoKho {
  so: SoO
  /** Các lượt gần nhất ở mức này, cũ trước: true là bé tự làm đúng ngay lần đầu. */
  luot: boolean[]
}
export const DO_KHO_DAU: DoKho = { so: 2, luot: [] }

const CUA_SO = 10
const LEN = 0.8
const LUI = 0.6
/** Sai 4 lượt trong 5 lượt gần nhất thì lùi luôn, không bắt bé làm khó đủ 10 lượt. */
const LUI_SOM = 4
const CAC_MUC: readonly SoO[] = [2, 4, 6]

export function chuanHoaDoKho(x: unknown): DoKho {
  const d = (x ?? {}) as Partial<DoKho>
  return {
    so: CAC_MUC.includes(d.so as SoO) ? (d.so as SoO) : DO_KHO_DAU.so,
    luot: Array.isArray(d.luot) ? d.luot.filter((l) => typeof l === 'boolean').slice(-CUA_SO) : [],
  }
}

/** Thêm một lượt; đổi mức thì đếm lại từ đầu. */
export function themLuot(d: DoKho, tuLam: boolean): DoKho {
  const luot = [...d.luot, tuLam].slice(-CUA_SO)
  const i = CAC_MUC.indexOf(d.so)
  const dung = luot.filter(Boolean).length / luot.length
  if (luot.length === CUA_SO && dung >= LEN && i < CAC_MUC.length - 1) return { so: CAC_MUC[i + 1], luot: [] }
  const nam = luot.slice(-5)
  const saiNhieu = nam.length === 5 && nam.filter((l) => !l).length >= LUI_SOM
  if (i > 0 && (saiNhieu || (luot.length === CUA_SO && dung < LUI))) return { so: CAC_MUC[i - 1], luot: [] }
  return { so: d.so, luot }
}

// ---------- Cặp chữ hay nhầm ----------

/** "chữ cần tìm>chữ bé chọn nhầm" → điểm nhầm. Nhầm thì cộng, sau đó phân biệt đúng thì trừ. */
export type SoNham = Record<string, number>
const NHAM_TOI_DA = 6
const khoaNham = (dich: string, chon: string) => `${dich}>${chon}`

export function themNham(so: SoNham, dich: string, chon: string): SoNham {
  const k = khoaNham(dich, chon)
  // Vừa nhầm là đáng tập ngay: +2, nên cần hai lần phân biệt đúng mới hết.
  return { ...so, [k]: Math.min(NHAM_TOI_DA, (so[k] ?? 0) + 2) }
}

/** Bé tự chọn đúng `dich` khi các chữ kia nằm cạnh: bớt điểm nhầm, hết thì xoá. */
export function botNham(so: SoNham, dich: string, canh: string[]): SoNham {
  const ra = { ...so }
  for (const c of canh) {
    const k = khoaNham(dich, c)
    if (!ra[k]) continue
    if (ra[k] <= 1) delete ra[k]
    else ra[k]--
  }
  return ra
}

export interface CapNham { a: string; b: string; diem: number }

/** Các cặp hay nhầm, gộp hai chiều (b nhầm d và d nhầm b), nhiều trước. */
export function capHayNham(so: SoNham, toiDa = 3): CapNham[] {
  const ra = new Map<string, CapNham>()
  for (const [k, diem] of Object.entries(so)) {
    const [a, b] = k.split('>')
    if (!a || !b) continue
    const khoa = [a, b].sort().join('>')
    const cu = ra.get(khoa)
    if (cu) cu.diem += diem
    else ra.set(khoa, { a, b, diem })
  }
  return [...ra.values()].sort((x, y) => y.diem - x.diem).slice(0, toiDa)
}

/**
 * Câu tập riêng một cặp hay nhầm: hai chữ của cặp, các ô còn lại là chữ bé đã vững.
 * Không có cặp nào (hoặc cặp không có trong kho) → undefined.
 */
export function taoCauCapNham(kho: MucChu[], soO: number, so: SoNham, vung: Set<string>, rng: Rng = Math.random, tranh?: string): CauHoi | undefined {
  const tim = (c: string) => kho.find((m) => m.chu === c)
  const cap = capHayNham(so, 5).flatMap(({ a, b }) => { const x = tim(a), y = tim(b); return x && y && x.tenAm !== y.tenAm ? [[x, y]] : [] })
  if (!cap.length) return undefined
  const hai = cap[Math.floor(rng() * cap.length)]
  const hoiDuoc = hai.filter((m) => m.chu !== tranh)
  const dich = hoiDuoc[Math.floor(rng() * hoiDuoc.length)]
  const luaChon = [...hai]
  const them = (m: MucChu) => { if (luaChon.length < soO && !luaChon.some((x) => x.tenAm === m.tenAm)) luaChon.push(m) }
  tron(kho.filter((m) => vung.has(m.chu)), rng).forEach(them)
  tron(kho, rng).forEach(them)
  return { dich, luaChon: tron(luaChon, rng) }
}

/** Câu kế của trò trộn: khoảng một nửa số câu dành cho cặp hay nhầm (nếu có). */
export function taoCauTuChinh(
  kho: MucChu[], soO: number, phanBiet: boolean, tc: { nham: SoNham; vung: Set<string>; tranh?: string; denHan: string[] }, rng: Rng = Math.random,
): CauHoi {
  const cap = rng() < 0.5 ? taoCauCapNham(kho, soO, tc.nham, tc.vung, rng, tc.tranh) : undefined
  return cap ?? taoCauHoi(kho, soO, phanBiet, rng, tc.tranh, tc.denHan)
}

/** Bớt ô của một bước cho vừa mức của bé: giữ đáp án và những chữ bé hay nhầm với nó. */
export function botO<T extends { chu?: string }>(luaChon: T[], dung: (x: T) => boolean, soO: number, so: SoNham): T[] {
  const dich = luaChon.find(dung)
  if (!dich || luaChon.length <= soO) return luaChon
  const diem = (x: T) => so[khoaNham(dich.chu ?? '', x.chu ?? '')] ?? 0
  const giu = new Set([dich, ...luaChon.filter((x) => !dung(x)).sort((a, b) => diem(b) - diem(a)).slice(0, soO - 1)])
  return luaChon.filter((x) => giu.has(x))
}
