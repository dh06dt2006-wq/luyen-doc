import type { ReactNode } from 'react'

/**
 * Hình vẽ từng bước của Kỹ năng sống (id trong logic/ky-nang.ts). Mỗi hình chỉ có một việc,
 * nền trống, nét to để nhìn là hiểu ngay. Khung vẽ 200 × 200.
 */
const DA = '#f6c49b'
const NET = '#8a4f2b'
const NUOC = '#5bb4ea'
const AO = '#f4a836'
const AO_ME = '#7a9be0'
const TOC = '#4a3426'
const KIM = '#aab4bf'
const KIM_DAM = '#6d7884'
const GO = '#e0a868'

type Vt = { x: number; y: number; goc?: number; co?: number; lat?: boolean }
const dat = ({ x, y, goc = 0, co = 1, lat }: Vt) => `translate(${x} ${y}) rotate(${goc}) scale(${lat ? -co : co} ${co})`

/** Các nét tròn đầu vẽ hai lần (viền rồi màu) để liền thành một khối có viền. */
function Khoi(props: { net: [string, number][]; mau: string; vien?: string }) {
  const ve = (them: number, mau: string) => props.net.map(([d, w], i) => (
    <path key={i} d={d} stroke={mau} strokeWidth={w + them} fill="none" strokeLinecap="round" strokeLinejoin="round" />
  ))
  return <>{ve(5, props.vien ?? NET)}{ve(0, props.mau)}</>
}

/** Bàn tay xoè, ngón chỉ lên; cổ tay ở dưới, có thể kèm tay áo. */
function Tay(props: Vt & { ao?: string; aoTu?: number }) {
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
function TayNgang(props: Vt & { ao?: string }) {
  return (
    <g transform={dat(props)}>
      <Khoi mau={DA} net={[['M-62 6L-20 2', 22], ['M-16 0L14 0', 28], ['M12 -4L42 -2', 12], ['M12 6L38 8', 12], ['M-6 -8L10 -24', 12]]} />
      {props.ao && <rect x="-84" y="-13" width="40" height="38" rx="7" fill={props.ao} stroke={NET} strokeWidth="2.5" />}
    </g>
  )
}

/** Bàn tay xoè nhỏ ở đầu cánh tay của người. */
const BanTay = (p: Vt) => (
  <g transform={dat({ ...p, goc: 20, co: 0.5 })}>
    <Khoi mau={DA} net={[['M-5 -2H5V8H-5Z', 34], ['M-15 -10L-20 -38', 11], ['M-5 -14L-7 -48', 11], ['M6 -14L7 -47', 11], ['M16 -10L20 -36', 11], ['M-16 8L-36 -8', 12]]} />
  </g>
)

function Voi(props: { chay?: boolean }) {
  return (
    <g strokeLinejoin="round">
      {props.chay && <path d="M116 66C112 92 120 116 116 150" stroke={NUOC} strokeWidth="16" fill="none" strokeLinecap="round" />}
      <path d="M44 74V52Q44 34 62 34H98Q124 34 124 62H108Q108 50 96 50H66Q62 50 62 56V74Z" fill={KIM} stroke={KIM_DAM} strokeWidth="3" />
      <path d="M70 34V20M52 16H92" stroke={KIM_DAM} strokeWidth="9" strokeLinecap="round" />
    </g>
  )
}

const Giot = (p: { x: number; y: number; co?: number }) => (
  <path transform={dat(p)} d="M0 -10C5 -2 8 2 8 6A8 8 0 0 1 -8 6C-8 2 -5 -2 0 -10Z" fill={NUOC} />
)
const Bot = (p: { x: number; y: number; r: number }) => (
  <g><circle cx={p.x} cy={p.y} r={p.r} fill="#fff" stroke={NUOC} strokeWidth="2.5" /><circle cx={p.x - p.r * 0.3} cy={p.y - p.r * 0.3} r={p.r * 0.2} fill={NUOC} /></g>
)

function MuiTen(props: { d: string }) {
  return (
    <g fill="none" stroke="#e2571c" strokeWidth="8" strokeLinecap="round" strokeLinejoin="round">
      <path d={props.d} markerEnd="url(#kn-mui-ten)" />
    </g>
  )
}
const DinhNghia = () => (
  <defs>
    <marker id="kn-mui-ten" viewBox="0 0 12 12" refX="5" refY="6" markerWidth="3" markerHeight="3" orient="auto"><path d="M1 0L11 6L1 12Z" fill="#e2571c" /></marker>
  </defs>
)

/** Người đứng, cao khoảng 100 (đầu ở trên, chân ở y = 0). `tay`: đường của hai cánh tay. */
function Nguoi(props: Vt & { ao: string; tay: string[]; lon?: boolean; mieng?: 'vui' | 'thuong'; nhin?: number }) {
  const n = props.nhin ?? 0
  return (
    <g transform={dat(props)}>
      <Khoi mau="#5b6f8f" vien={TOC} net={[['M-8 -34V-4', 11], ['M8 -34V-4', 11]]} />
      <path d="M-17 -68Q0 -76 17 -68L20 -30H-20Z" fill={props.ao} stroke={NET} strokeWidth="2.5" strokeLinejoin="round" />
      <Khoi mau={DA} net={props.tay.map((d): [string, number] => [d, 8])} />
      {props.lon && <path d="M-21 -98V-70M21 -98V-70" stroke={TOC} strokeWidth="13" strokeLinecap="round" />}
      <circle cx="0" cy="-94" r="23" fill={DA} stroke={NET} strokeWidth="2.5" />
      <path d="M-24 -96Q-24 -121 0 -121T24 -96Q14 -108 0 -108T-24 -96Z" fill={TOC} />
      <circle cx={-8 + n} cy="-93" r="2.8" fill={TOC} /><circle cx={8 + n} cy="-93" r="2.8" fill={TOC} />
      <path d={props.mieng === 'thuong' ? `M${-5 + n} -82H${5 + n}` : `M${-7 + n} -85Q${n} -77 ${7 + n} -85`} fill="none" stroke={TOC} strokeWidth="2.5" strokeLinecap="round" />
    </g>
  )
}

const Khoi3 = (p: Vt & { mau: string }) => <rect transform={dat(p)} x="-13" y="-13" width="26" height="26" rx="5" fill={p.mau} stroke={NET} strokeWidth="2.5" />
const Bong = (p: Vt) => (
  <g transform={dat(p)}><circle r="16" fill="#f2665e" stroke={NET} strokeWidth="2.5" /><path d="M-15 -4Q0 6 15 -4" fill="none" stroke="#fff" strokeWidth="5" /></g>
)
const Gau = (p: Vt) => (
  <g transform={dat(p)} fill={GO} stroke={NET} strokeWidth="2.5">
    <circle cx="-11" cy="-32" r="6" /><circle cx="11" cy="-32" r="6" /><ellipse cx="0" cy="4" rx="15" ry="17" />
    <circle cx="0" cy="-21" r="15" /><g fill={TOC} stroke="none"><circle cx="-5" cy="-23" r="2" /><circle cx="5" cy="-23" r="2" /><circle cx="0" cy="-17" r="2.6" /></g>
  </g>
)
/** Thùng đồ chơi, tâm ở miệng thùng. */
const Thung = (p: Vt & { trong?: ReactNode }) => (
  <g transform={dat(p)}>
    <path d="M-44 0H44V-8H-44Z" fill="#3f7fb0" />
    {p.trong}
    <path d="M-48 0H48L40 58H-40Z" fill={NUOC} stroke="#2c5f86" strokeWidth="3" strokeLinejoin="round" />
    <rect x="-14" y="16" width="28" height="9" rx="4.5" fill="#2c5f86" />
  </g>
)
const Dat = () => <path d="M14 184H186" stroke="#d9c39c" strokeWidth="5" strokeLinecap="round" />

const HINH: Record<string, () => ReactNode> = {
  'xan-tay': () => <><Tay x={84} y={66} co={1.15} ao={AO} aoTu={48} /><rect x="54" y="112" width="60" height="18" rx="8" fill="#ffc766" stroke={NET} strokeWidth="3" /><MuiTen d="M148 84V146" /></>,
  'uot-tay': () => <><Voi chay /><TayNgang x={104} y={140} co={1.1} ao={AO} /><Giot x={60} y={112} /><Giot x={166} y={118} /><Giot x={150} y={174} /></>,
  'xa-phong': () => (
    <>
      <path d="M118 70V48H70M118 48V36" fill="none" stroke={KIM_DAM} strokeWidth="10" strokeLinecap="round" strokeLinejoin="round" />
      <rect x="92" y="70" width="60" height="100" rx="14" fill="#8fd6a4" stroke="#3d8a57" strokeWidth="3" />
      <circle cx="122" cy="120" r="17" fill="#fff" /><Bot x={118} y={122} r={7} /><Bot x={129} y={115} r={4.5} />
      <TayNgang x={40} y={120} co={0.95} ao={AO} />
      <Bot x={58} y={96} r={11} /><Bot x={74} y={100} r={8} /><Bot x={68} y={80} r={7} />
    </>
  ),
  'xoa-tay': () => (
    <>
      <Tay x={78} y={104} goc={28} ao={AO} /><Tay x={122} y={104} goc={-28} lat ao={AO} />
      <Bot x={100} y={48} r={13} /><Bot x={76} y={60} r={9} /><Bot x={128} y={62} r={10} /><Bot x={100} y={92} r={12} /><Bot x={152} y={40} r={7} /><Bot x={48} y={38} r={8} />
    </>
  ),
  'xa-sach': () => (
    <>
      <Voi chay /><TayNgang x={98} y={118} co={1.05} ao={AO} />
      <path d="M24 158H180Q176 190 146 190H58Q28 190 24 158Z" fill="#eef3f7" stroke={KIM_DAM} strokeWidth="3" />
      <path d="M116 134V156" stroke={NUOC} strokeWidth="14" strokeLinecap="round" />
      <Bot x={86} y={150} r={8} /><Bot x={146} y={148} r={9} /><Bot x={160} y={136} r={6} />
    </>
  ),
  'tat-nuoc': () => <><g transform="translate(-6 62) scale(1.15)"><Voi /></g><TayNgang x={136} y={70} goc={168} co={1} lat={false} /><Giot x={127} y={152} /></>,
  'lau-tay': () => (
    <>
      <Tay x={64} y={84} goc={24} ao={AO} aoTu={62} /><Tay x={136} y={84} goc={-24} lat ao={AO} aoTu={62} />
      <path d="M42 66Q100 84 158 66L166 134Q100 154 34 134Z" fill="#f7a8c0" stroke="#b5557a" strokeWidth="3" strokeLinejoin="round" />
      <path d="M38 116Q100 136 162 116" fill="none" stroke="#fff" strokeWidth="7" />
    </>
  ),
  'dung-lai': () => <><Dat /><Nguoi x={74} y={184} co={1.25} ao={AO} mieng="thuong" tay={['M-16 -62L-26 -38', 'M16 -62L38 -70']} /><BanTay x={128} y={86} /><g transform="translate(160 160)"><rect x="-18" y="-24" width="36" height="46" rx="8" fill="#cfeaf7" stroke={NET} strokeWidth="3" /><rect x="-21" y="-36" width="42" height="13" rx="4" fill="#f2665e" stroke={NET} strokeWidth="3" /><circle cx="-5" cy="8" r="8" fill={GO} /><circle cx="7" cy="3" r="7" fill={GO} /></g></>,
  'den-gan': () => <><Dat /><Nguoi x={48} y={184} ao={AO} nhin={4} tay={['M-16 -62L-24 -40', 'M16 -62L30 -46']} /><Nguoi x={150} y={184} co={1.38} lon ao={AO_ME} nhin={-4} tay={['M-16 -62L-22 -38', 'M16 -62L22 -38']} /><MuiTen d="M76 40H104" /></>,
  'giup-con': () => (
    <>
      <Dat /><Nguoi x={48} y={184} ao={AO} nhin={4} tay={['M-14 -60L20 -52', 'M16 -62L36 -56']} />
      <Nguoi x={156} y={184} co={1.38} lon ao={AO_ME} nhin={-4} tay={['M-16 -62L-34 -46', 'M16 -62L22 -38']} />
      <g transform="translate(95 118)"><rect x="-17" y="-17" width="34" height="34" rx="6" fill="#fff" stroke="#e2571c" strokeWidth="4" /><Tay x={0} y={3} co={0.3} /></g>
      <path d="M14 22Q14 10 26 10H88Q100 10 100 22V38Q100 50 88 50H62L52 62L48 50H26Q14 50 14 38Z" fill="#fff" stroke={NET} strokeWidth="3" strokeLinejoin="round" />
      <circle cx="38" cy="30" r="5" fill="#e2571c" /><circle cx="57" cy="30" r="5" fill="#e2571c" /><circle cx="76" cy="30" r="5" fill="#e2571c" />
    </>
  ),
  'cho-giup': () => (
    <>
      <Dat /><Nguoi x={66} y={184} co={1.2} ao={AO} nhin={3} tay={['M-16 -62L-10 -42L4 -40', 'M16 -62L10 -42L-4 -40']} />
      <circle cx="148" cy="74" r="36" fill="#fff" stroke={NET} strokeWidth="5" /><path d="M148 74V38A36 36 0 0 1 184 74Z" fill="#ffcf70" /><path d="M148 74V50M148 74H166" stroke={NET} strokeWidth="6" strokeLinecap="round" />
    </>
  ),
  'dung-choi': () => <><Dat /><Nguoi x={66} y={184} co={1.2} ao={AO} nhin={4} tay={['M-16 -62L-30 -40', 'M16 -62L38 -70']} /><BanTay x={118} y={90} /><Khoi3 x={118} y={168} mau="#ffd166" /><Bong x={146} y={165} /><Gau x={174} y={162} co={0.9} /></>,
  'mang-thung': () => <><Dat /><Nguoi x={62} y={184} co={1.2} ao={AO} nhin={4} tay={['M-14 -60L22 -46', 'M16 -62L34 -50']} /><Thung x={128} y={110} co={0.85} /><MuiTen d="M104 62H146" /></>,
  'bo-vao': () => <><Thung x={104} y={118} co={1.15} trong={<><Bong x={-20} y={-6} /><Khoi3 x={18} y={-4} goc={14} mau="#ffd166" /></>} /><g transform="translate(0 -2)"><Gau x={118} y={62} /><TayNgang x={62} y={38} co={0.9} goc={14} ao={AO} /></g><MuiTen d="M160 48V84" /></>,
  'day-thung': () => (
    <>
      <path d="M124 184V34H192V184" fill="#fdeed3" stroke={GO} strokeWidth="6" strokeLinejoin="round" /><path d="M124 92H192" stroke={GO} strokeWidth="6" />
      <rect x="136" y="56" width="12" height="33" fill="#7a9be0" /><rect x="150" y="50" width="12" height="39" fill="#f2665e" /><rect x="164" y="60" width="12" height="29" fill="#8fd6a4" />
      <Dat /><Nguoi x={34} y={184} co={1.05} ao={AO} nhin={4} tay={['M-12 -58L28 -44', 'M16 -60L32 -34']} />
      <Thung x={112} y={134} co={0.82} trong={<><Bong x={-18} y={-6} /><Gau x={16} y={0} co={0.8} /></>} /><MuiTen d="M66 100H98" />
    </>
  ),
}

/** Có hình cho bước này chưa (test kiểm đủ). */
export const CO_HINH: ReadonlySet<string> = new Set(Object.keys(HINH))

export function HinhKyNang(props: { id: string; ten: string }) {
  const Ve = HINH[props.id]
  return <svg className="kn-hinh" viewBox="0 0 200 200" role="img" aria-label={props.ten}><DinhNghia />{Ve?.()}</svg>
}
