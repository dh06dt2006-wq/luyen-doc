import type { CSSProperties, ReactNode } from 'react'

/**
 * Các mảnh ghép dùng chung cho hình Kỹ năng sống: tay, người, khuôn mặt, đồ vật.
 * Khung vẽ 200 × 200, nền trống, nét to.
 */
export const DA = '#f6c49b'
export const NET = '#8a4f2b'
export const NUOC = '#5bb4ea'
export const AO = '#f4a836'
export const AO_ME = '#7a9be0'
export const TOC = '#4a3426'
export const KIM = '#aab4bf'
export const KIM_DAM = '#6d7884'
export const GO = '#e0a868'

export type Vt = { x: number; y: number; goc?: number; co?: number; lat?: boolean }
export const dat = ({ x, y, goc = 0, co = 1, lat }: Vt) => `translate(${x} ${y}) rotate(${goc}) scale(${lat ? -co : co} ${co})`

/**
 * Chuyển động làm mẫu. Chỉ chạy khi hình ở chế độ `song` (ky-nang.css); lúc đứng yên, hình vẽ là
 * tư thế CUỐI của động tác, nên hình tĩnh vẫn đúng nghĩa. x, y, goc là độ lệch; cx, cy là tâm xoay.
 */
type Lech = { x?: number; y?: number; goc?: number; cx?: number; cy?: number; giay?: number; tre?: number; children: ReactNode }
const kieu = ({ x = 0, y = 0, goc = 0, cx = 100, cy = 100, giay, tre }: Lech): CSSProperties => ({
  '--x': `${x}px`, '--y': `${y}px`, '--g': `${goc}deg`, transformOrigin: `${cx}px ${cy}px`,
  ...(giay && { animationDuration: `${giay}s` }), ...(tre && { animationDelay: `${tre}s` }),
}) as CSSProperties
/** Đi từ chỗ lệch tới đúng chỗ rồi dừng lại cho bé nhìn. */
export const Di = (p: Lech) => <g className="kn-dong kn-di" style={kieu(p)}>{p.children}</g>
/** Đưa qua đưa lại (chải, xoa, lau, vẫy). */
export const Lac = (p: Lech) => <g className="kn-dong kn-lac" style={kieu(p)}>{p.children}</g>
/** Đang ở chỗ vẽ thì rơi, trôi đi (bỏ vào thùng, nhổ ra). */
export const Roi = (p: Lech) => <g className="kn-dong kn-roi" style={kieu(p)}>{p.children}</g>
/** Chân bước trong lúc người đang đi tới (cùng nhịp với Di), tới nơi thì đứng yên. */
export const Buoc = (p: Lech) => <g className="kn-dong kn-buoc-di" style={kieu(p)}>{p.children}</g>
/** Hiện ra sau `tre` giây. */
export const Hien = (p: { tre?: number; children: ReactNode }) => <g className="kn-dong kn-hien" style={kieu(p)}>{p.children}</g>
/** Quay tròn đều (kim đồng hồ). */
export const Quay = (p: Lech) => <g className="kn-dong kn-quay" style={kieu(p)}>{p.children}</g>

/** Các nét tròn đầu vẽ hai lần (viền rồi màu) để liền thành một khối có viền. */
export function Khoi(props: { net: [string, number][]; mau: string; vien?: string }) {
  const ve = (them: number, mau: string) => props.net.map(([d, w], i) => (
    <path key={i} d={d} stroke={mau} strokeWidth={w + them} fill="none" strokeLinecap="round" strokeLinejoin="round" />
  ))
  return <>{ve(5, props.vien ?? NET)}{ve(0, props.mau)}</>
}

/** Bàn tay xoè, ngón chỉ lên; cổ tay ở dưới, có thể kèm tay áo. */
export function Tay(props: Vt & { ao?: string; aoTu?: number }) {
  const tu = props.aoTu ?? 48
  return (
    <g transform={dat(props)}>
      <Khoi mau={DA} net={[
        ['M0 8V72', 24], ['M-5 -2H5V8H-5Z', 34],
        ['M-15 -10L-20 -38', 11], ['M-5 -14L-7 -48', 11], ['M6 -14L7 -47', 11], ['M16 -10L20 -36', 11], ['M-16 8L-36 -8', 12],
      ]} />
      {props.ao && <rect x="-20" y={tu} width="40" height={90 - tu} rx="7" fill={props.ao} stroke={NET} strokeWidth="2.5" />}
    </g>
  )
}

/** Bàn tay khum nhìn ngang, ngón chỉ sang phải (hứng nước, cầm, đẩy). */
export function TayNgang(props: Vt & { ao?: string }) {
  return (
    <g transform={dat(props)}>
      <Khoi mau={DA} net={[['M-62 6L-20 2', 22], ['M-16 0L14 0', 28], ['M12 -4L42 -2', 12], ['M12 6L38 8', 12], ['M-6 -8L10 -24', 12]]} />
      {props.ao && <rect x="-84" y="-13" width="40" height="38" rx="7" fill={props.ao} stroke={NET} strokeWidth="2.5" />}
    </g>
  )
}

/** Bàn tay xoè nhỏ ở đầu cánh tay của người. */
export const BanTay = (p: Vt) => (
  <g transform={dat({ ...p, goc: 20, co: 0.5 })}>
    <Khoi mau={DA} net={[['M-5 -2H5V8H-5Z', 34], ['M-15 -10L-20 -38', 11], ['M-5 -14L-7 -48', 11], ['M6 -14L7 -47', 11], ['M16 -10L20 -36', 11], ['M-16 8L-36 -8', 12]]} />
  </g>
)

export function Voi(props: { chay?: boolean }) {
  return (
    <g strokeLinejoin="round">
      {props.chay && <path d="M116 66C112 92 120 116 116 150" stroke={NUOC} strokeWidth="16" fill="none" strokeLinecap="round" />}
      {props.chay && <path className="kn-dong kn-chay" d="M116 66C112 92 120 116 116 150" stroke="#fff" strokeWidth="5" fill="none" strokeLinecap="round" />}
      <path d="M44 74V52Q44 34 62 34H98Q124 34 124 62H108Q108 50 96 50H66Q62 50 62 56V74Z" fill={KIM} stroke={KIM_DAM} strokeWidth="3" />
      <path d="M70 34V20M52 16H92" stroke={KIM_DAM} strokeWidth="9" strokeLinecap="round" />
    </g>
  )
}

export const Giot = (p: { x: number; y: number; co?: number }) => (
  <path transform={dat(p)} d="M0 -10C5 -2 8 2 8 6A8 8 0 0 1 -8 6C-8 2 -5 -2 0 -10Z" fill={NUOC} />
)
export const Bot = (p: { x: number; y: number; r: number }) => (
  <g><circle cx={p.x} cy={p.y} r={p.r} fill="#fff" stroke={NUOC} strokeWidth="2.5" /><circle cx={p.x - p.r * 0.3} cy={p.y - p.r * 0.3} r={p.r * 0.2} fill={NUOC} /></g>
)

export function MuiTen(props: { d: string }) {
  return (
    <g fill="none" stroke="#e2571c" strokeWidth="8" strokeLinecap="round" strokeLinejoin="round">
      <path d={props.d} markerEnd="url(#kn-mui-ten)" />
    </g>
  )
}
export const DinhNghia = () => (
  <defs>
    <marker id="kn-mui-ten" viewBox="0 0 12 12" refX="5" refY="6" markerWidth="3" markerHeight="3" orient="auto"><path d="M1 0L11 6L1 12Z" fill="#e2571c" /></marker>
  </defs>
)

/** Người đứng, cao khoảng 100 (đầu ở trên, chân ở y = 0). `tay`: đường của hai cánh tay; `vung`: góc vung của từng tay; `di`: chân bước. */
export function Nguoi(props: Vt & { ao: string; tay: string[]; lon?: boolean; mieng?: 'vui' | 'thuong'; nhin?: number; vung?: [number, number]; di?: boolean }) {
  const n = props.nhin ?? 0
  return (
    <g transform={dat(props)}>
      {props.di
        ? [-8, 8].map((x) => <Buoc key={x} goc={x * 2.5} cx={x} cy={-34}><Khoi mau="#5b6f8f" vien={TOC} net={[[`M${x} -34V-4`, 11]]} /></Buoc>)
        : <Khoi mau="#5b6f8f" vien={TOC} net={[['M-8 -34V-4', 11], ['M8 -34V-4', 11]]} />}
      <path d="M-17 -68Q0 -76 17 -68L20 -30H-20Z" fill={props.ao} stroke={NET} strokeWidth="2.5" strokeLinejoin="round" />
      {props.vung
        ? props.tay.map((d, i) => <Lac key={i} goc={props.vung![i]} cx={i ? 16 : -16} cy={-62}><Khoi mau={DA} net={[[d, 8]]} /></Lac>)
        : <Khoi mau={DA} net={props.tay.map((d): [string, number] => [d, 8])} />}
      {props.lon && <path d="M-21 -98V-70M21 -98V-70" stroke={TOC} strokeWidth="13" strokeLinecap="round" />}
      <circle cx="0" cy="-94" r="23" fill={DA} stroke={NET} strokeWidth="2.5" />
      <path d="M-24 -96Q-24 -121 0 -121T24 -96Q14 -108 0 -108T-24 -96Z" fill={TOC} />
      <circle cx={-8 + n} cy="-93" r="2.8" fill={TOC} /><circle cx={8 + n} cy="-93" r="2.8" fill={TOC} />
      <path d={props.mieng === 'thuong' ? `M${-5 + n} -82H${5 + n}` : `M${-7 + n} -85Q${n} -77 ${7 + n} -85`} fill="none" stroke={TOC} strokeWidth="2.5" strokeLinecap="round" />
    </g>
  )
}

export const Khoi3 = (p: Vt & { mau: string }) => <rect transform={dat(p)} x="-13" y="-13" width="26" height="26" rx="5" fill={p.mau} stroke={NET} strokeWidth="2.5" />
export const Bong = (p: Vt) => (
  <g transform={dat(p)}><circle r="16" fill="#f2665e" stroke={NET} strokeWidth="2.5" /><path d="M-15 -4Q0 6 15 -4" fill="none" stroke="#fff" strokeWidth="5" /></g>
)
export const Gau = (p: Vt) => (
  <g transform={dat(p)} fill={GO} stroke={NET} strokeWidth="2.5">
    <circle cx="-11" cy="-32" r="6" /><circle cx="11" cy="-32" r="6" /><ellipse cx="0" cy="4" rx="15" ry="17" />
    <circle cx="0" cy="-21" r="15" /><g fill={TOC} stroke="none"><circle cx="-5" cy="-23" r="2" /><circle cx="5" cy="-23" r="2" /><circle cx="0" cy="-17" r="2.6" /></g>
  </g>
)
/** Thùng đồ chơi, tâm ở miệng thùng. */
export const Thung = (p: Vt & { trong?: ReactNode }) => (
  <g transform={dat(p)}>
    <path d="M-44 0H44V-8H-44Z" fill="#3f7fb0" />
    {p.trong}
    <path d="M-48 0H48L40 58H-40Z" fill={NUOC} stroke="#2c5f86" strokeWidth="3" strokeLinejoin="round" />
    <rect x="-14" y="16" width="28" height="9" rx="4.5" fill="#2c5f86" />
  </g>
)
export const Dat = () => <path d="M14 184H186" stroke="#d9c39c" strokeWidth="5" strokeLinecap="round" />


export type KieuMat = 'vui' | 'buon' | 'gian' | 'so' | 'dau' | 'met' | 'mo' | 'ngam' | 'thoi' | 'nham'

/** Khuôn mặt lớn của bé (tâm ở giữa mặt, bán kính 50), dùng cho việc quanh miệng, mũi và cảm xúc. */
export function Mat(props: Partial<Vt> & { kieu: KieuMat; vai?: boolean; ao?: string }) {
  const k = props.kieu
  const net = { fill: 'none', stroke: TOC, strokeWidth: 5, strokeLinecap: 'round', strokeLinejoin: 'round' } as const
  const mat = k === 'so'
    ? <><circle cx="-18" cy="-4" r="11" fill="#fff" stroke={TOC} strokeWidth="4" /><circle cx="18" cy="-4" r="11" fill="#fff" stroke={TOC} strokeWidth="4" /><circle cx="-18" cy="-4" r="4" fill={TOC} /><circle cx="18" cy="-4" r="4" fill={TOC} /></>
    : k === 'dau' ? <path d="M-26 -12L-14 -4L-26 4M26 -12L14 -4L26 4" {...net} />
      : k === 'met' || k === 'nham' || k === 'thoi' ? <path d="M-27 -4Q-18 4 -9 -4M9 -4Q18 4 27 -4" {...net} />
        : <><circle cx="-18" cy="-4" r="5.5" fill={TOC} /><circle cx="18" cy="-4" r="5.5" fill={TOC} /></>
  const mieng: Record<KieuMat, ReactNode> = {
    vui: <path d="M-20 14Q0 42 20 14Z" fill="#a33b3b" stroke={TOC} strokeWidth="4" strokeLinejoin="round" />,
    buon: <path d="M-16 30Q0 14 16 30" {...net} />,
    gian: <path d="M-16 28Q0 16 16 28" {...net} />,
    so: <ellipse cx="0" cy="26" rx="9" ry="8" fill="#a33b3b" stroke={TOC} strokeWidth="4" />,
    dau: <path d="M-18 28L-9 20L0 28L9 20L18 28" {...net} />,
    met: <path d="M-10 26H10" {...net} />,
    mo: <ellipse cx="0" cy="24" rx="14" ry="12" fill="#a33b3b" stroke={TOC} strokeWidth="4" />,
    ngam: <path d="M-9 24H9" {...net} />,
    thoi: <circle cx="0" cy="24" r="6" fill="#a33b3b" stroke={TOC} strokeWidth="4" />,
    nham: <path d="M-12 20Q0 32 12 20" {...net} />,
  }
  return (
    <g transform={dat({ x: 100, y: 90, ...props })}>
      {props.vai !== false && <path d="M-62 108Q-60 62 -24 56H24Q60 62 62 108Z" fill={props.ao ?? AO} stroke={NET} strokeWidth="3" strokeLinejoin="round" />}
      <circle cx="-50" cy="2" r="9" fill={DA} stroke={NET} strokeWidth="3" /><circle cx="50" cy="2" r="9" fill={DA} stroke={NET} strokeWidth="3" />
      <circle r="50" fill={DA} stroke={NET} strokeWidth="3" />
      <path d="M-52 -4Q-54 -58 0 -58T52 -4Q34 -30 0 -30T-52 -4Z" fill={TOC} />
      {k === 'gian' && <path d="M-30 -20L-10 -12M30 -20L10 -12" {...net} strokeWidth={6} />}
      {k === 'buon' && <path d="M-28 -14L-12 -20M28 -14L12 -20" {...net} strokeWidth={4} />}
      {mat}{mieng[k]}
    </g>
  )
}

/** Bong bóng lời nói, đuôi chỉ xuống trái hoặc phải. */
export const Loi = (p: Vt & { children?: ReactNode }) => (
  <g transform={dat({ ...p, lat: false })}>
    <path transform={p.lat ? 'scale(-1 1)' : undefined} d="M-40 -8Q-40 -22 -26 -22H26Q40 -22 40 -8V8Q40 22 26 22H-6L-18 34L-20 22H-26Q-40 22 -40 8Z" fill="#fff" stroke={NET} strokeWidth="3" strokeLinejoin="round" />
    {p.children}
  </g>
)
