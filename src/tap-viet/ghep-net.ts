/**
 * Ghép chữ thành vần/tiếng để tập viết: "an", "bà", "nghé".
 *
 * - Các chữ đặt sát nhau (nét móc cuối chữ trước chạm đầu chữ sau, như viết liền ở vở).
 * - Thứ tự đặt bút: thân các chữ từ trái sang phải → dấu phụ (mũ, râu, dấu á, chấm i)
 *   → dấu thanh, như cô dạy ở lớp.
 * - Dấu thanh đặt trên/dưới đúng chữ mang dấu trong chuỗi (chuỗi NFC đã có sẵn vị trí dấu).
 */
import chuJson from '../../content/tap-viet/chu.json' with { type: 'json' }
import { khungBao, pathThanhDiem, type Diem } from '../engine/net-viet.ts'
import type { BaiViet, NetCoDiem } from './mau.ts'
import { docBanSua } from './sua-net.ts'

const DAU_THANH_RIENG: Record<string, string> = Object.fromEntries(
  chuJson.dau.map((d) => [d.id, d.net[d.net.length - 1]]),
)
const DAU_TEN: Record<string, string> = Object.fromEntries(chuJson.dau.map((d) => [d.id, d.ten]))
const CHU = new Map(chuJson.chu.map((c) => [c.chu, c]))

/** Nét của một chữ: ưu tiên bản người lớn sửa ở Xưởng nét (giữ số nét dấu phụ như bản gốc). */
function netChu(goc: string): { net: string[]; phu: number } {
  const du = CHU.get(goc)!
  const sua = docBanSua()[`chu:${goc}`]
  return sua && sua.length > du.phu ? { net: sua, phu: du.phu } : du
}

/** Dấu kết hợp (NFD) → id thanh. */
const MA_THANH: Record<string, string> = { '̀': 'huyen', '́': 'sac', '̉': 'hoi', '̃': 'nga', '̣': 'nang' }

/** Tách một ký tự thành chữ gốc (giữ mũ, râu, trăng) và thanh. */
export function tachThanh(kyTu: string): { goc: string; thanh?: string } {
  const nfd = kyTu.normalize('NFD')
  let thanh: string | undefined
  const goc = [...nfd].filter((c) => { if (MA_THANH[c]) { thanh = MA_THANH[c]; return false } return true }).join('').normalize('NFC')
  return { goc, thanh }
}

/** Dời path (chỉ M/L/Q/C tuyệt đối). */
export function doiPath(d: string, dx: number, dy = 0): string {
  let laX = true
  return d.replace(/[MLQC]|-?\d*\.?\d+/g, (t) => {
    if (/[MLQC]/.test(t)) { laX = true; return t }
    const v = Number(t) + (laX ? dx : dy)
    laX = !laX
    return String(Math.round(v * 1000) / 1000)
  })
}

/** Khoảng hở giữa mép phải thân chữ trước và mép trái thân chữ sau (li). */
const KHE = 0.15

/** Viết được chuỗi này không (mọi chữ đều có dữ liệu nét, không dấu cách). */
export function vietDuoc(chuoi: string): boolean {
  return [...chuoi.normalize('NFC').toLowerCase()].every((c) => CHU.has(tachThanh(c).goc))
}

/** Ghép chuỗi (một vần hoặc một tiếng) thành bài viết. Không viết được thì undefined. */
export function ghepChu(chuoi: string, id = `ghep:${chuoi}`): BaiViet | undefined {
  const kyTu = [...chuoi.normalize('NFC').toLowerCase()]
  if (!kyTu.length || !vietDuoc(chuoi)) return undefined
  const than: NetCoDiem[] = []
  const phu: NetCoDiem[] = []
  const thanh: NetCoDiem[] = []
  let truoc: { phai: number } | undefined
  for (const c of kyTu) {
    const { goc, thanh: t } = tachThanh(c)
    const du = netChu(goc)
    const soThan = du.net.length - du.phu
    const kThan = khungBao(du.net.slice(0, soThan).flatMap((d) => pathThanhDiem(d)))
    const dx = truoc ? truoc.phai + KHE - kThan.x0 : 0
    du.net.forEach((d, i) => {
      const net = { ten: chuoi, d: doiPath(d, dx), diem: [] as Diem[] }
      ;(i < soThan ? than : phu).push(net)
    })
    if (t) {
      // Dấu thanh mẫu vẽ trên chữ a (thân a giữa x ≈ 1). Chữ có mũ/râu thì dấu sắc,
      // huyền, hỏi, ngã nhích lên cho khỏi đè mũ.
      const giua = (kThan.x0 + Math.min(kThan.x1, kThan.x0 + 1.9)) / 2
      const coMu = du.phu > 0 && goc !== 'i' && goc !== 'ư' && goc !== 'ơ'
      const len = t !== 'nang' && coMu ? 0.6 : 0
      thanh.push({ ten: DAU_TEN[t], d: doiPath(DAU_THANH_RIENG[t], dx + giua - 1, len), diem: [] })
    }
    truoc = { phai: kThan.x1 + dx }
  }
  const net = [...than, ...phu, ...thanh].map((n) => ({ ...n, diem: pathThanhDiem(n.d) }))
  // Dời cả tiếng cho mép trái về x ≈ 0.1 như một chữ.
  const k = khungBao(net.flatMap((n) => n.diem))
  const can = 0.1 - k.x0
  return {
    id,
    ten: chuoi,
    nhan: chuoi,
    net: net.map((n) => { const d = doiPath(n.d, can); return { ...n, d, diem: pathThanhDiem(d) } }),
  }
}
