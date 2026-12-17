/**
 * Hình học nét viết trên ô li.
 *
 * Đơn vị là "li" (dòng kẻ nhỏ trong vở ô li). y = 0 là dòng chân chữ, hướng lên là dương;
 * x = 0 là mép trái ô chữ. Chữ thường cỡ vừa a, o… cao 2 li; b, h, l… cao 5 li.
 *
 * Mỗi nét mẫu là đường giữa nét, viết theo đúng chiều tay viết, lưu dạng path SVG
 * thu gọn: chỉ M, L, Q, C, toạ độ tuyệt đối.
 */

export interface Diem { x: number; y: number }

/** Một nét mẫu: path + tên loại nét (để đọc cho bé: "nét cong kín"). */
export interface NetMau { loai: string; d: string }

/** Đọc path thu gọn (M/L/Q/C tuyệt đối) thành các đoạn; lỗi cú pháp thì ném lỗi. */
type Doan = { kieu: 'L'; p: Diem[] } | { kieu: 'Q'; p: Diem[] } | { kieu: 'C'; p: Diem[] }

export function docPath(d: string): { dau: Diem; doan: Doan[] } {
  const tok = d.trim().match(/[MLQC]|-?\d*\.?\d+(?:e-?\d+)?/gi) ?? []
  let i = 0
  const so = () => {
    const t = tok[i++]
    const n = Number(t)
    if (t === undefined || Number.isNaN(n)) throw new Error(`Path hỏng: "${d}"`)
    return n
  }
  const diem = (): Diem => ({ x: so(), y: so() })
  if (tok[i++]?.toUpperCase() !== 'M') throw new Error(`Path phải bắt đầu bằng M: "${d}"`)
  const dau = diem()
  const doan: Doan[] = []
  let lenh = 'L'
  while (i < tok.length) {
    if (/^[MLQC]$/i.test(tok[i])) lenh = tok[i++].toUpperCase()
    if (lenh === 'L') doan.push({ kieu: 'L', p: [diem()] })
    else if (lenh === 'Q') doan.push({ kieu: 'Q', p: [diem(), diem()] })
    else if (lenh === 'C') doan.push({ kieu: 'C', p: [diem(), diem(), diem()] })
    else throw new Error(`Path chỉ được có một M ở đầu: "${d}"`)
  }
  return { dau, doan }
}

/** Đổi path thành đường gấp khúc dày (mỗi đoạn cong 24 điểm). */
export function pathThanhDiem(d: string): Diem[] {
  const { dau, doan } = docPath(d)
  const ra: Diem[] = [dau]
  let cu = dau
  for (const s of doan) {
    if (s.kieu === 'L') ra.push(s.p[0])
    else {
      const N = 24
      for (let k = 1; k <= N; k++) {
        const t = k / N
        const u = 1 - t
        if (s.kieu === 'Q') {
          const [a, b] = s.p
          ra.push({ x: u * u * cu.x + 2 * u * t * a.x + t * t * b.x, y: u * u * cu.y + 2 * u * t * a.y + t * t * b.y })
        } else {
          const [a, b, c] = s.p
          ra.push({
            x: u * u * u * cu.x + 3 * u * u * t * a.x + 3 * u * t * t * b.x + t * t * t * c.x,
            y: u * u * u * cu.y + 3 * u * u * t * a.y + 3 * u * t * t * b.y + t * t * t * c.y,
          })
        }
      }
    }
    cu = s.p[s.p.length - 1]
  }
  return ra
}

export const khoangCach = (a: Diem, b: Diem) => Math.hypot(a.x - b.x, a.y - b.y)

export function doDai(ds: Diem[]): number {
  let s = 0
  for (let i = 1; i < ds.length; i++) s += khoangCach(ds[i - 1], ds[i])
  return s
}

/** Lấy n điểm cách đều nhau theo chiều dài đường. */
export function layDeu(ds: Diem[], n: number): Diem[] {
  if (ds.length === 0) return []
  const L = doDai(ds)
  if (ds.length === 1 || L === 0) return Array.from({ length: n }, () => ({ ...ds[0] }))
  const buoc = L / (n - 1)
  const ra: Diem[] = [{ ...ds[0] }]
  let can = buoc
  let daDi = 0
  for (let i = 1; i < ds.length && ra.length < n - 1; i++) {
    const a = ds[i - 1]
    const b = ds[i]
    const dd = khoangCach(a, b)
    while (dd > 0 && daDi + dd >= can && ra.length < n - 1) {
      const t = (can - daDi) / dd
      ra.push({ x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t })
      can += buoc
    }
    daDi += dd
  }
  ra.push({ ...ds[ds.length - 1] })
  return ra
}

/** Khung bao. */
export function khungBao(ds: Diem[]): { x0: number; x1: number; y0: number; y1: number } {
  let x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity
  for (const p of ds) {
    x0 = Math.min(x0, p.x); x1 = Math.max(x1, p.x); y0 = Math.min(y0, p.y); y1 = Math.max(y1, p.y)
  }
  return { x0, x1, y0, y1 }
}

/** Hướng đi ở đầu nét (vector đơn vị), để vẽ mũi tên chiều viết. */
export function huongDau(ds: Diem[], quang = 0.6): Diem {
  const a = ds[0]
  let b = ds[ds.length - 1]
  let s = 0
  for (let i = 1; i < ds.length; i++) {
    s += khoangCach(ds[i - 1], ds[i])
    if (s >= quang) { b = ds[i]; break }
  }
  const l = khoangCach(a, b) || 1
  return { x: (b.x - a.x) / l, y: (b.y - a.y) / l }
}

const so = (v: number) => String(Math.round(v * 100) / 100)

/** Viết lại path từ dạng đã đọc (ngược với docPath), làm tròn 2 số lẻ. */
export function vietPath(p: ReturnType<typeof docPath>): string {
  const d = (q: Diem) => `${so(q.x)} ${so(q.y)}`
  return [`M${d(p.dau)}`, ...p.doan.map((s) => `${s.kieu}${s.p.map(d).join(' ')}`)].join(' ')
}

/**
 * Nét người lớn vẽ tay → path mượt: lấy điểm đều rồi nối bằng đường cong Catmull-Rom
 * (đổi sang Bézier bậc ba). Nét gần như chấm thì thành một chấm.
 */
export function netTayThanhPath(ds: Diem[]): string {
  const L = doDai(ds)
  if (ds.length < 2 || L < 0.3) {
    const p = ds[0] ?? { x: 0, y: 0 }
    return `M${so(p.x)} ${so(p.y)} L${so(p.x)} ${so(p.y)}`
  }
  const P = layDeu(ds, Math.max(4, Math.min(12, Math.round(L * 1.5))))
  const doan: Doan[] = []
  for (let i = 0; i < P.length - 1; i++) {
    const p0 = P[Math.max(0, i - 1)]
    const p1 = P[i]
    const p2 = P[i + 1]
    const p3 = P[Math.min(P.length - 1, i + 2)]
    doan.push({
      kieu: 'C',
      p: [
        { x: p1.x + (p2.x - p0.x) / 6, y: p1.y + (p2.y - p0.y) / 6 },
        { x: p2.x - (p3.x - p1.x) / 6, y: p2.y - (p3.y - p1.y) / 6 },
        p2,
      ],
    })
  }
  return vietPath({ dau: P[0], doan })
}

/** Điểm rải đều dọc nét kèm hướng đi tại đó (vector đơn vị), để vẽ chấm và mũi tên chiều viết. */
export function raiDoc(ds: Diem[], buoc: number, dauCach = 0, cuoiCach = 0): (Diem & { h: Diem })[] {
  const L = doDai(ds)
  const conLai = L - dauCach - cuoiCach
  if (ds.length < 2 || L < 0.3 || conLai < 0) return []
  const n = Math.round(conLai / buoc)
  const deu = layDeu(ds, Math.max(2, Math.ceil(L / 0.05) + 1))
  const buocDeu = L / (deu.length - 1)
  const ra: (Diem & { h: Diem })[] = []
  // Đoạn còn lại ngắn hơn một bước: lấy một điểm ở giữa.
  const viTri = n === 0 ? [dauCach + conLai / 2] : Array.from({ length: n + 1 }, (_, k) => dauCach + (conLai * k) / n)
  for (const s of viTri) {
    const i = Math.min(deu.length - 1, Math.round(s / buocDeu))
    const a = deu[Math.max(0, i - 2)]
    const b = deu[Math.min(deu.length - 1, i + 2)]
    const l = khoangCach(a, b) || 1
    ra.push({ ...deu[i], h: { x: (b.x - a.x) / l, y: (b.y - a.y) / l } })
  }
  return ra
}
