/**
 * Dựng cả bài hát thành một mảng tiếng: giọng hát, đàn giai điệu, đệm hợp âm, trống nhỏ.
 * Dựng sẵn rồi phát như một file âm thanh thường: iPhone gạt nút im lặng vẫn nghe được (WebAudio thì
 * không), tua và biết chính xác đang ở giây nào để chữ chạy khớp.
 */
import type { DongThoiGian } from '../logic/bai-hat.ts'
import { hatTieng, TAN_SO_MAU as SR, type TiengDaTach } from './giong-hat.ts'

/** Đàn mộc: vài hoạ âm tắt dần. `sang` là độ sáng. */
function gay(ra: Float32Array, luc: number, dai: number, hz: number, to: number, sang: number, tat: number): void {
  const n = Math.floor(Math.min(dai + 0.25, tat * 5) * SR)
  const d0 = Math.floor(luc * SR)
  const nha = Math.floor(dai * SR)
  const hoa = [1, sang, sang * 0.55, sang * 0.25].filter((_, k) => hz * (k + 1) < SR / 2.5)
  for (let k = 0; k < hoa.length; k++) {
    // Dao động truy hồi: nhanh hơn gọi sin từng mẫu nhiều lần.
    const w = (2 * Math.PI * hz * (k + 1)) / SR
    const c = 2 * Math.cos(w)
    let a = 0, b = Math.sin(w)
    const giam = Math.exp(-(1 + k * 0.7) / (tat * SR))
    let bao = to * hoa[k]
    for (let i = 0; i < n && d0 + i < ra.length; i++) {
      const vao = i < 120 ? i / 120 : 1
      const thoat = i > nha ? Math.max(0, 1 - (i - nha) / (0.25 * SR)) : 1
      ra[d0 + i] += a * bao * vao * thoat
      const m = c * b - a
      a = b; b = m
      bao *= giam
    }
  }
}

/** Tiếng gõ nhẹ giữ nhịp. */
function go(ra: Float32Array, luc: number, hz: number, to: number): void {
  gay(ra, luc, 0.05, hz, to, 0.2, 0.03)
}

/** Nhường luồng chính giữa các câu để màn hình không đứng lúc đang dựng. */
const nghiTay = () => new Promise<void>((r) => setTimeout(r))

export interface TuyChonPhoi {
  /** Tiếng đã tách để hát; thiếu tiếng nào thì đàn chơi to nốt đó thay. */
  giong?: ReadonlyMap<string, TiengDaTach>
  /** Còn cần nữa không (bé đã sang bài khác thì dừng). */
  con?: () => boolean
}

export async function phoiBai(t: DongThoiGian, tc: TuyChonPhoi = {}): Promise<Float32Array> {
  const ra = new Float32Array(Math.ceil(t.giay * SR))
  const hat = new Float32Array(ra.length)
  for (const d of t.dem) go(ra, d, 1200, 0.16)
  for (const h of t.hop) {
    // Trầm ở phách đầu, hợp âm rải nhẹ ở sau.
    const goc = t.doHz * 2 ** (h.goc / 12) / (h.goc >= 5 ? 4 : 2)
    gay(ra, h.luc, h.dai * 0.9, goc, 0.17, 0.5, 0.5)
    const ba = h.goc === 5 ? [5, 9, 12] : h.goc === 7 ? [7, 11, 14] : [4, 7, 12]
    ba.forEach((b, i) => {
      const hz = (t.doHz * 2 ** (b / 12)) / (t.doHz > 300 ? 2 : 1)
      gay(ra, h.luc + (h.dai * (i + 1)) / 4, h.dai * 0.6, hz, 0.045, 0.35, 0.35)
    })
    go(ra, h.luc, 900, 0.03)
  }
  for (const c of t.cau) {
    if (tc.con && !tc.con()) return ra
    for (const n of c.not) {
      const g = c.mau ? tc.giong?.get(n.tieng) : undefined
      // Có giọng thì đàn chỉ đỡ nhẹ; karaoke đàn vừa phải để bé bám theo; không có giọng thì đàn dẫn.
      gay(ra, n.luc, n.dai * 0.92, n.hz, g ? 0.05 : c.mau ? 0.24 : 0.12, 0.45, 0.45)
      if (!g) continue
      const { am, som } = hatTieng(g, n.tieng, n.hz, n.dai)
      const he = 0.13 / hieuDung(am)
      const d0 = Math.floor(n.luc * SR) - som
      for (let i = Math.max(0, -d0); i < am.length && d0 + i < hat.length; i++) hat[d0 + i] += am[i] * he
    }
    await nghiTay()
  }
  // Vang ngắn cho giọng đỡ khô.
  const t1 = Math.floor(0.031 * SR), t2 = Math.floor(0.047 * SR)
  for (let i = 0; i < ra.length; i++) ra[i] += hat[i] + 0.16 * (hat[i - t1] ?? 0) + 0.1 * (hat[i - t2] ?? 0)
  let dinh = 0
  for (let i = 0; i < ra.length; i++) dinh = Math.max(dinh, Math.abs(ra[i]))
  const he = dinh > 0 ? 0.9 / dinh : 1
  for (let i = 0; i < ra.length; i++) ra[i] *= he
  return ra
}

/** Độ to phần có tiếng. */
function hieuDung(x: Float32Array): number {
  let s = 0, n = 1
  let dinh = 0
  for (let i = 0; i < x.length; i++) dinh = Math.max(dinh, Math.abs(x[i]))
  for (let i = 0; i < x.length; i++) if (Math.abs(x[i]) > dinh * 0.03) { s += x[i] * x[i]; n++ }
  return Math.sqrt(s / n) || 1
}
