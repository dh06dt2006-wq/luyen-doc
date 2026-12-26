/**
 * Biến một tiếng ĐỌC thành tiếng HÁT: giữ nguyên phụ âm và khẩu hình, đổi cao độ theo nốt và ngân
 * dài theo trường độ (ghép chồng từng chu kỳ giọng, TD-PSOLA). Nhờ vậy bộ giọng đọc sẵn có trên máy
 * hát được mọi bài mà không cần thu thêm.
 * Hàm thuần trên mảng mẫu âm, chạy được trong Node để test.
 */
export const TAN_SO_MAU = 24_000

/** Tiếng đã phân tích: đoạn có thanh [dau, cuoi) và các mốc chu kỳ trong đoạn đó. */
export interface TiengDaTach { x: Float32Array; dau: number; cuoi: number; moc: number[]; chuKy: number[] }

const HOP = 120 // 5 ms

/** Cao độ một khung quanh `giua` (chu kỳ tính bằng mẫu), kèm độ chắc 0..1. */
function doChuKy(x: Float32Array, giua: number): { ky: number; chac: number } {
  const nho = Math.floor(TAN_SO_MAU / 480), lon = Math.floor(TAN_SO_MAU / 90)
  const n = 480 // 20 ms
  const dau = Math.max(0, Math.min(x.length - n - lon - 1, giua - ((n + lon) >> 1)))
  if (dau + n + lon >= x.length) return { ky: 0, chac: 0 }
  const he = new Float32Array(lon + 2)
  let e0 = 1e-9
  for (let i = 0; i < n; i += 2) e0 += x[dau + i] ** 2
  let tot = 0
  for (let k = nho; k <= lon; k++) {
    let s = 0, e = 1e-9
    for (let i = 0; i < n; i += 2) { const b = x[dau + i + k]; s += x[dau + i] * b; e += b * b }
    he[k] = s / Math.sqrt(e0 * e)
    if (he[k] > tot) tot = he[k]
  }
  // Lấy đỉnh đầu tiên gần cao nhất: tránh nhầm sang hai chu kỳ (thấp đi một quãng tám).
  for (let k = nho + 1; k < lon; k++) if (he[k] > tot * 0.88 && he[k] >= he[k - 1] && he[k] >= he[k + 1]) return { ky: k, chac: tot }
  return { ky: 0, chac: 0 }
}

const trungVi = (ds: number[]) => [...ds].sort((a, b) => a - b)[ds.length >> 1] ?? 0

/** Tìm đoạn có thanh dài nhất và mốc từng chu kỳ. Trả về undefined khi tiếng không có đoạn nào đủ rõ. */
export function tachTieng(x: Float32Array): TiengDaTach | undefined {
  const khung = Math.floor(x.length / HOP)
  const to = new Float32Array(khung)
  let toNhat = 0
  for (let k = 0; k < khung; k++) {
    let s = 0
    for (let i = 0; i < HOP; i++) s += x[k * HOP + i] ** 2
    to[k] = Math.sqrt(s / HOP)
    toNhat = Math.max(toNhat, to[k])
  }
  if (toNhat < 1e-4) return undefined
  const ky = Array.from({ length: khung }, (_, k) => {
    if (to[k] < toNhat * 0.06) return 0
    const d = doChuKy(x, k * HOP + (HOP >> 1))
    return d.chac > 0.55 ? d.ky : 0
  })
  const giua = trungVi(ky.filter(Boolean))
  if (!giua) return undefined
  // Bỏ khung nhảy quãng tám, rồi lấy đoạn liền dài nhất (hở tối đa 4 khung).
  const tot = ky.map((k) => (k > giua * 0.5 && k < giua * 1.9 ? k : 0))
  let a = -1, b = -1
  for (let i = 0, dau = -1, cuoi = -1; i <= khung; i++) {
    if (i < khung && tot[i]) { if (dau < 0) dau = i; cuoi = i }
    else if (dau >= 0 && (i === khung || i - cuoi > 4)) { if (cuoi - dau > b - a) { a = dau; b = cuoi } dau = -1 }
  }
  if (b - a < 8) return undefined
  const kyTai = (i: number) => {
    const k = Math.max(a, Math.min(b, Math.floor(i / HOP)))
    for (let d = 0; d <= b - a; d++) { if (tot[k - d] && k - d >= a) return tot[k - d]; if (tot[k + d] && k + d <= b) return tot[k + d] }
    return giua
  }
  const dau = a * HOP, cuoi = Math.min(x.length, (b + 1) * HOP)
  // Mốc đầu ở đỉnh lớn nhất của chu kỳ đầu, các mốc sau dò chỗ giống chu kỳ trước nhất.
  const p0 = kyTai(dau)
  let m = dau
  for (let i = dau; i < Math.min(cuoi, dau + p0); i++) if (Math.abs(x[i]) > Math.abs(x[m])) m = i
  const moc = [m], chuKy = [p0]
  for (;;) {
    const p = kyTai(m)
    let hay = m + p, diem = -Infinity
    for (let d = -Math.floor(p * 0.15); d <= p * 0.15; d++) {
      let s = 0
      const c = m + p + d
      for (let i = -(p >> 1); i < p >> 1; i += 2) s += (x[m + i] ?? 0) * (x[c + i] ?? 0)
      if (s > diem) { diem = s; hay = c }
    }
    if (hay >= cuoi) break
    moc.push(hay); chuKy.push(hay - m)
    m = hay
  }
  return moc.length < 4 ? undefined : { x, dau, cuoi, moc, chuKy }
}

export type Dau = 'ngang' | 'huyen' | 'sac' | 'hoi' | 'nga' | 'nang'

export function dauCua(tieng: string): Dau {
  const r = tieng.normalize('NFD')
  return r.includes('\u0301') ? 'sac' : r.includes('\u0300') ? 'huyen' : r.includes('\u0309') ? 'hoi' : r.includes('\u0303') ? 'nga' : r.includes('\u0323') ? 'nang' : 'ngang'
}
/** Tiếng đóng bằng p, t, c, ch: không ngân tới hết nốt được. */
export const laTiengTac = (tieng: string): boolean => /(ch|[cpt])$/.test(tieng.normalize('NFC').toLowerCase())

/** Lệch cao độ (nửa cung) lúc bắt đầu tiếng, để hát vẫn nghe ra dấu thanh như người Việt luyến dấu. */
function luyen(d: Dau, giay: number, dai: number): number {
  const ve = (tu: number, trong: number) => (giay < trong ? tu * (1 - giay / trong) ** 1.5 : 0)
  if (d === 'sac') return ve(-2.6, Math.min(0.13, dai / 2))
  if (d === 'huyen') return ve(1.2, Math.min(0.12, dai / 2))
  if (d === 'nang') return ve(0.8, Math.min(0.08, dai / 2))
  if (d === 'hoi') return ve(-1.8, Math.min(0.2, dai / 2))
  if (d === 'nga') return ve(-2.2, Math.min(0.2, dai / 2))
  return ve(-0.5, 0.05)
}

/**
 * Hát một tiếng ở tần số `hz`, ngân `giay` giây. `som` là số mẫu phụ âm đầu nằm TRƯỚC phách:
 * nguyên âm phải rơi đúng phách thì nghe mới đúng nhịp.
 */
export function hatTieng(t: TiengDaTach, tieng: string, hz: number, giay: number): { am: Float32Array; som: number } {
  const { x, moc, chuKy } = t
  const dau = dauCua(tieng)
  const som = Math.min(t.dau, Math.floor(TAN_SO_MAU * 0.16))
  const dai = Math.floor(giay * (laTiengTac(tieng) ? 0.62 : dau === 'nang' ? 0.8 : 0.93) * TAN_SO_MAU)
  const duoi = Math.min(x.length - t.cuoi, Math.floor(TAN_SO_MAU * 0.05))
  const ra = new Float32Array(som + dai + 2400)
  const goc = t.cuoi - t.dau
  // Đầu và cuối tiếng giữ nhịp nói, chỉ kéo dài phần giữa.
  const vao = Math.min(goc * 0.25, TAN_SO_MAU * 0.07, dai * 0.3)
  const thoat = Math.min(goc * 0.3, TAN_SO_MAU * 0.09, dai * 0.3)
  const toi = (o: number) => o < vao ? o : o > dai - thoat ? goc - (dai - o) : vao + ((o - vao) * (goc - vao - thoat)) / Math.max(1, dai - vao - thoat)
  // Độ to từng mốc, để san đều: tiếng nói nhỏ dần còn tiếng hát giữ hơi.
  const to = moc.map((m, i) => {
    let s = 1e-9
    const p = chuKy[i]
    for (let k = -p; k < p; k++) s += (x[m + k] ?? 0) ** 2
    return Math.sqrt(s / (2 * p))
  })
  const chuan = Math.max(...to)
  const giuaKy = trungVi(chuKy)
  const dat = (m: number, p: number, tam: number, he: number) => {
    for (let k = -p; k < p; k++) {
      const o = tam + k
      if (o >= 0 && o < ra.length) ra[o] += (x[m + k] ?? 0) * he * (0.5 + 0.5 * Math.cos((Math.PI * k) / p))
    }
  }
  let j = 0
  for (let o = 0; o < dai;) {
    const s = o / TAN_SO_MAU
    const ngan = giay > 0.55 ? Math.min(1, Math.max(0, (s - 0.25) / 0.25)) : 0
    const cung = luyen(dau, s, dai / TAN_SO_MAU) + ngan * 0.22 * Math.sin(2 * Math.PI * 5.3 * s)
    const f = hz * 2 ** (cung / 12)
    const nguon = t.dau + toi(o)
    while (j < moc.length - 1 && moc[j + 1] <= nguon) j++
    const k = Math.min(j + 1, moc.length - 1)
    // Pha hai chu kỳ kề nhau để không nghe tiếng lặp.
    const pha = k === j ? 0 : Math.min(1, Math.max(0, (nguon - moc[j]) / (moc[k] - moc[j])))
    const bao = Math.min(1, o / 200) * Math.min(1, (dai - o) / (TAN_SO_MAU * 0.045))
    const he = bao / Math.sqrt((f * giuaKy) / TAN_SO_MAU)
    const san = (i: number) => Math.min(3, (chuan / to[i]) ** 0.75)
    const p = (i: number) => Math.min(chuKy[i], Math.round(giuaKy * 1.3))
    dat(moc[j], p(j), som + Math.round(o), he * (1 - pha) * san(j))
    if (pha > 0) dat(moc[k], p(k), som + Math.round(o), he * pha * san(k))
    o += TAN_SO_MAU / f
  }
  // Phụ âm đầu và tiếng bật cuối chép nguyên.
  for (let i = 0; i < som; i++) ra[i] += x[t.dau - som + i] * Math.min(1, i / 60) * 1.15
  const hoa = Math.min(som, 72)
  for (let i = 0; i < hoa; i++) ra[som + i] += x[t.dau + i] * (1 - i / hoa) * 0.6
  if (laTiengTac(tieng)) for (let i = 0; i < duoi; i++) ra[som + dai + i] += x[t.cuoi + i] * (1 - i / duoi)
  return { am: ra, som }
}
