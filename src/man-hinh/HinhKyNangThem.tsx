import type { ReactNode } from 'react'
import {
  AO, AO_ME, BanTay, Di, Hien, Lac, Roi, Bong, Bot, DA, dat, Dat, Gau, Giot, GO, Khoi, KIM, KIM_DAM, Loi, Mat, MuiTen, NET, Nguoi, NUOC, Tay, TayNgang, Voi, type Vt,
} from './NetVeKyNang.tsx'

/** Hình các kỹ năng thêm sau ba kỹ năng đầu. Cùng quy ước với HinhKyNang.tsx. */
const DO = '#f2665e'
const XANH_LA = '#8fd6a4'
const VIEN_XANH = '#2c5f86'
const TRANG = '#fff'

/** Tay người khi buông xuôi: nét của cánh tay trái, phải. */
const BUONG = ['M-16 -62L-24 -40', 'M16 -62L24 -40']
const Be = (p: Partial<Vt> & { tay?: string[]; nhin?: number; mieng?: 'vui' | 'thuong'; vung?: [number, number]; di?: boolean }) => <Nguoi x={66} y={184} co={1.2} ao={AO} tay={BUONG} {...p} />
const Me = (p: Partial<Vt> & { tay?: string[]; nhin?: number; vung?: [number, number]; di?: boolean }) => <Nguoi x={150} y={184} co={1.38} lon ao={AO_ME} tay={BUONG} nhin={-4} {...p} />

const BanChai = (p: Vt) => (
  <g transform={dat(p)}><path d="M-60 0H18" stroke={VIEN_XANH} strokeWidth="13" strokeLinecap="round" /><path d="M-60 0H18" stroke={NUOC} strokeWidth="8" strokeLinecap="round" />
    <path d="M4 -16V-6M11 -16V-6M18 -16V-6" stroke={KIM} strokeWidth="6" /></g>
)
const Ao = (p: Vt) => (
  <path transform={dat(p)} d="M-20 -44Q0 -30 20 -44L58 -24L46 4L34 -2V50H-34V-2L-46 4L-58 -24Z" fill={AO} stroke={NET} strokeWidth="4" strokeLinejoin="round" />
)
const Quan = (p: Vt) => (
  <g transform={dat(p)}><path d="M-34 -44H34L42 44H8L0 -6L-8 44H-42Z" fill="#7a9be0" stroke={NET} strokeWidth="4" strokeLinejoin="round" /><path d="M-34 -32H34" stroke={NET} strokeWidth="3" /></g>
)
/** Giày nhìn ngang, mũi sang phải, quai dán. */
const Giay = (p: Vt & { mo?: boolean }) => (
  <g transform={dat(p)} strokeLinejoin="round">
    <path d="M-40 22V-18H-6Q2 2 28 4Q42 6 42 22Z" fill={DO} stroke={NET} strokeWidth="4" /><path d="M-42 24H44" stroke={TRANG} strokeWidth="9" strokeLinecap="round" /><path d="M-44 30H46" stroke={NET} strokeWidth="4" strokeLinecap="round" />
    <path d={p.mo ? 'M-14 -10L-22 -34' : 'M-22 -8L6 6'} stroke={NET} strokeWidth="15" strokeLinecap="round" /><path d={p.mo ? 'M-14 -10L-22 -34' : 'M-22 -8L6 6'} stroke="#ffd166" strokeWidth="10" strokeLinecap="round" />
  </g>
)
const Khan = (p: Vt) => <path transform={dat(p)} d="M-26 -18L-8 -24L10 -18L28 -22L24 18L6 24L-10 18L-28 22Z" fill={TRANG} stroke={KIM_DAM} strokeWidth="3" strokeLinejoin="round" />
const GiayVo = (p: Vt) => <path transform={dat(p)} d="M-16 -4L-8 -16L6 -14L16 -4L12 10L0 16L-14 10Z M-8 -2L2 2L8 -6M-2 8L2 2" fill={TRANG} stroke={KIM_DAM} strokeWidth="3" strokeLinejoin="round" />
const ThungRac = (p: Vt) => (
  <g transform={dat(p)} strokeLinejoin="round"><path d="M-34 0H34L28 62H-28Z" fill={XANH_LA} stroke="#3d8a57" strokeWidth="4" /><path d="M-40 0H40" stroke="#3d8a57" strokeWidth="9" strokeLinecap="round" /><path d="M-12 16L-10 48M0 16V48M12 16L10 48" stroke="#3d8a57" strokeWidth="4" strokeLinecap="round" /></g>
)
const Muong = (p: Vt & { com?: boolean }) => (
  <g transform={dat(p)}>{p.com && <ellipse cx="44" cy="-9" rx="15" ry="10" fill={TRANG} stroke={NET} strokeWidth="2.5" />}
    <path d="M-50 0H24" stroke={KIM_DAM} strokeWidth="9" strokeLinecap="round" /><ellipse cx="44" cy="0" rx="22" ry="10" fill={KIM} stroke={KIM_DAM} strokeWidth="3" /></g>
)
const Chen = (p: Vt & { com?: boolean }) => (
  <g transform={dat(p)} strokeLinejoin="round">{p.com && <path d="M-40 0Q-30 -30 0 -30T40 0Z" fill={TRANG} stroke={KIM_DAM} strokeWidth="3" />}
    <path d="M-50 0H50Q46 42 16 46H-16Q-46 42 -50 0Z" fill={DO} stroke={NET} strokeWidth="4" /></g>
)
const Ly = (p: Vt) => (
  <g transform={dat(p)} strokeLinejoin="round"><path d="M-24 -30H24L18 32H-18Z" fill="#dff2fc" stroke={VIEN_XANH} strokeWidth="4" /><path d="M-20 -6H20L16.5 28H-16.5Z" fill={NUOC} /></g>
)
const Bon = (p: Vt) => <path transform={dat(p)} d="M-78 0H78Q74 32 44 32H-44Q-74 32 -78 0Z" fill="#eef3f7" stroke={KIM_DAM} strokeWidth="4" strokeLinejoin="round" />
const BonCau = (p: Vt) => (
  <g transform={dat(p)} fill={TRANG} stroke={KIM_DAM} strokeWidth="4" strokeLinejoin="round">
    <rect x="22" y="-64" width="34" height="62" rx="6" /><rect x="32" y="-74" width="14" height="9" rx="3" fill={KIM} />
    <path d="M-46 -4H54V8Q46 34 24 38V56H-16V38Q-42 28 -46 -4Z" /><path d="M-50 -6H34" stroke={VIEN_XANH} strokeWidth="9" strokeLinecap="round" />
  </g>
)
const Mu = (p: Vt & { quai?: boolean }) => (
  <g transform={dat(p)} strokeLinejoin="round" strokeLinecap="round">
    {p.quai && <path d="M-46 4Q-34 60 0 66Q34 60 46 4" fill="none" stroke={KIM_DAM} strokeWidth="6" />}
    <path d="M-58 6Q-60 -56 0 -56T58 6Q30 -8 0 -8T-58 6Z" fill={DO} stroke={NET} strokeWidth="4" /><path d="M-14 -54Q-20 -30 -16 -9M14 -54Q20 -30 16 -9" fill="none" stroke={TRANG} strokeWidth="6" />
  </g>
)
const Ghe = (p: Vt) => <path transform={dat(p)} d="M-30 0H30M-22 0V44M22 0V44" fill="none" stroke={GO} strokeWidth="10" strokeLinecap="round" />
const Xe = (p: Vt) => (
  <g transform={dat(p)} stroke={NET} strokeWidth="3" strokeLinejoin="round"><path d="M-34 8V-6L-20 -8L-10 -24H14L24 -8L36 -4V8Z" fill={DO} /><path d="M-8 -10L-2 -18H10L16 -10Z" fill="#dff2fc" /><circle cx="-18" cy="10" r="8" fill={KIM_DAM} /><circle cx="20" cy="10" r="8" fill={KIM_DAM} /></g>
)
const Duong = (p: { y: number; vach?: boolean }) => (
  <g><rect x="0" y={p.y} width="200" height={200 - p.y} fill="#8b929b" />{p.vach
    ? [14, 54, 94, 134, 174].map((x) => <rect key={x} x={x - 8} y={p.y + 6} width="20" height={188 - p.y} fill={TRANG} />)
    : <path d={`M10 ${(p.y + 200) / 2}H190`} stroke={TRANG} strokeWidth="5" strokeDasharray="22 16" />}</g>
)
const Cam = (p: Vt) => <g transform={dat(p)}><circle r="17" fill={TRANG} stroke={DO} strokeWidth="6" /><path d="M-11 -11L11 11" stroke={DO} strokeWidth="6" /></g>
const Noi = (p: Vt) => (
  <g transform={dat(p)} strokeLinecap="round" strokeLinejoin="round"><path d="M-14 -40Q-22 -50 -14 -60M8 -40Q0 -50 8 -60" fill="none" stroke={KIM_DAM} strokeWidth="5" />
    <path d="M-34 -20H34V10Q34 22 22 22H-22Q-34 22 -34 10Z" fill={KIM} stroke={KIM_DAM} strokeWidth="4" /><path d="M-44 -10H-34M34 -10H44M-36 -24H36" stroke={KIM_DAM} strokeWidth="7" />
    <path d="M-20 40Q-24 30 -14 26Q-12 34 -6 26Q2 34 6 26Q14 32 18 26Q26 34 18 40Z" fill="#ff9f1c" stroke={DO} strokeWidth="3" /></g>
)
const Song = (p: Vt) => (
  <g transform={dat(p)} fill="none" stroke="#e2571c" strokeWidth="6" strokeLinecap="round">
    <path d="M0 -10Q7 0 0 10" /><Hien tre={0.3}><path d="M12 -18Q24 0 12 18" /></Hien><Hien tre={0.6}><path d="M25 -26Q41 0 25 26" /></Hien>
  </g>
)
const Cham3 = () => <><circle cx="-18" r="5" fill="#e2571c" /><Hien tre={0.3}><circle r="5" fill="#e2571c" /></Hien><Hien tre={0.6}><circle cx="18" r="5" fill="#e2571c" /></Hien></>

export const HINH_THEM: Record<string, () => ReactNode> = {
  // Đánh răng
  'lay-kem': () => <><BanChai x={112} y={138} co={1.25} /><Lac x={4} y={5}><g transform="translate(66 66) rotate(38)"><path d="M-44 -20L30 -12V12L-44 20Z" fill={XANH_LA} stroke="#3d8a57" strokeWidth="4" strokeLinejoin="round" /><rect x="30" y="-9" width="14" height="18" rx="3" fill={DO} stroke={NET} strokeWidth="3" /></g></Lac><Hien tre={0.5}><path d="M112 104Q124 98 128 110" stroke={DO} strokeWidth="12" fill="none" strokeLinecap="round" /></Hien></>,
  'chai-rang': () => <><Mat kieu="mo" /><rect x="88" y="105" width="24" height="9" rx="2" fill={TRANG} /><Lac x={-22} giay={0.7}><BanChai x={114} y={130} lat co={0.95} /><BanTay x={166} y={134} co={0.6} lat /></Lac><Hien tre={0.4}><Bot x={86} y={128} r={7} /></Hien><Bot x={112} y={132} r={5} /></>,
  'nho-kem': () => <><Mat x={82} y={72} co={0.95} kieu="mo" vai={false} goc={12} /><Bon x={104} y={160} /><Roi y={18}><path d="M80 108Q92 126 96 150" stroke="#bfe6f7" strokeWidth="13" fill="none" strokeLinecap="round" /></Roi><Hien tre={0.8}><Bot x={112} y={146} r={8} /><Bot x={80} y={150} r={6} /></Hien></>,
  'suc-mieng': () => <><Lac goc={9} cx={100} cy={150} giay={0.8}><Mat kieu="ngam" /><path d="M58 104Q50 116 62 122M142 104Q150 116 138 122" fill="none" stroke={NUOC} strokeWidth="6" strokeLinecap="round" /></Lac><Ly x={164} y={150} co={0.9} /><Giot x={30} y={132} /></>,
  // Đi vệ sinh
  'bao-di': () => <><Dat /><Lac x={5} giay={0.6}><Be x={56} mieng="thuong" tay={['M-16 -62L-10 -42L2 -40', 'M16 -62L10 -40L-2 -38']} /></Lac><Hien tre={0.4}><Loi x={144} y={48} co={1.15}><BonCau x={-2} y={2} co={0.26} /></Loi></Hien></>,
  'tut-quan': () => <><Di y={-34}><Quan x={100} y={104} co={1.35} /></Di><MuiTen d="M24 70V130" /><MuiTen d="M176 70V130" /></>,
  'ngoi-bon-cau': () => <><Dat /><BonCau x={104} y={124} co={1.1} /><rect x="16" y="158" width="42" height="24" rx="5" fill={GO} stroke={NET} strokeWidth="3" /><Di y={-26}><Khoi mau="#5b6f8f" net={[['M98 108H52V154', 15]]} /><path d="M82 58Q100 50 118 58V114H82Z" fill={AO} stroke={NET} strokeWidth="3" strokeLinejoin="round" /><Khoi mau={DA} net={[['M98 70L86 94L70 100', 10]]} /><Mat x={100} y={30} co={0.52} kieu="vui" vai={false} /></Di></>,
  'lau-sach': () => <><g transform="translate(120 72)"><Lac y={-8}><path d="M-34 0V66H26V0" fill={TRANG} stroke={KIM_DAM} strokeWidth="4" /></Lac><rect x="-34" y="-32" width="72" height="56" rx="27" fill={TRANG} stroke={KIM_DAM} strokeWidth="4" /><ellipse cx="24" cy="-4" rx="12" ry="20" fill={GO} stroke={NET} strokeWidth="3" /></g><Lac y={-12}><TayNgang x={62} y={146} ao={AO} /></Lac></>,
  'keo-quan': () => <><Di y={34}><Quan x={100} y={100} co={1.35} /></Di><MuiTen d="M24 134V74" /><MuiTen d="M176 134V74" /></>,
  'giat-nuoc': () => <><BonCau x={92} y={136} /><Di y={-16} x={-10}><TayNgang x={82} y={36} goc={34} ao={AO} /></Di><Lac x={9} giay={0.7}><path d="M62 118Q74 130 88 118T112 118" fill="none" stroke={NUOC} strokeWidth="7" strokeLinecap="round" /></Lac></>,
  // Mặc áo
  'cam-ao': () => <><Di y={44}><Ao x={100} y={104} co={1.1} /><Tay x={26} y={128} co={0.7} goc={18} /><Tay x={174} y={128} co={0.7} goc={-18} lat /></Di></>,
  'chui-dau': () => <><Mat x={100} y={62} co={0.72} kieu="vui" vai={false} /><Di y={-62}><Ao x={100} y={138} co={1.15} /></Di><MuiTen d="M180 40V88" /></>,
  'xo-tay': () => <><Di x={34} y={34}><Khoi mau={DA} net={[['M46 108L18 78', 18]]} /><BanTay x={16} y={66} co={0.6} /></Di><Di x={-34} y={34} tre={0.4}><Khoi mau={DA} net={[['M154 108L182 78', 18]]} /><BanTay x={184} y={66} co={0.6} /></Di><Ao x={100} y={138} co={1.15} /><Mat x={100} y={62} co={0.72} kieu="vui" vai={false} /></>,
  'keo-ao': () => <><Dat /><Nguoi x={100} y={184} co={1.45} ao={AO} vung={[-12, 12]} tay={['M-16 -62L-28 -46L-18 -34', 'M16 -62L28 -46L18 -34']} /><Di y={-26}><MuiTen d="M34 84V134" /><MuiTen d="M166 84V134" /></Di></>,
  // Mặc quần
  'ngoi-ghe': () => <><Dat /><Ghe x={122} y={136} /><Di y={-26}><Khoi mau="#5b6f8f" net={[['M116 124H74V176', 15]]} /><path d="M102 74Q120 66 138 74V128H102Z" fill={AO} stroke={NET} strokeWidth="3" strokeLinejoin="round" /><Khoi mau={DA} net={[['M116 84L104 112L86 116', 10]]} /><Mat x={118} y={44} co={0.56} kieu="nham" vai={false} /></Di></>,
  'xo-chan': () => <><Di y={-44}><Khoi mau={DA} net={[['M70 128L64 168L46 176', 18], ['M130 128L136 168L154 176', 18]]} /></Di><Quan x={100} y={92} co={1.45} /></>,
  // Mang giày
  'dat-giay': () => <><Dat /><Di y={-56}><Giay x={54} y={156} co={0.88} mo /></Di><Di y={-56} tre={0.5}><Giay x={146} y={156} co={0.88} mo /></Di></>,
  'xo-giay': () => <><Dat /><Di y={-40}><Khoi mau={DA} net={[['M84 30V92Q88 112 118 118', 32]]} /></Di><MuiTen d="M142 38V84" /><Giay x={98} y={144} co={1.3} mo /></>,
  'dan-quai': () => <><Dat /><Khoi mau={DA} net={[['M70 40V110', 32]]} /><Giay x={88} y={142} co={1.35} /><Di x={22} y={-30} goc={-18} cx={124} cy={114}><TayNgang x={124} y={114} co={0.9} goc={150} /></Di></>,
  // Xì mũi
  'lay-giay': () => <><rect x="44" y="112" width="112" height="60" rx="10" fill="#7a9be0" stroke={NET} strokeWidth="4" /><ellipse cx="100" cy="114" rx="32" ry="8" fill={VIEN_XANH} /><Lac y={-22} giay={1.6}><path d="M78 114L70 72L96 82L122 66L122 114Z" fill={TRANG} stroke={KIM_DAM} strokeWidth="3" strokeLinejoin="round" /><TayNgang x={62} y={54} goc={16} ao={AO} /></Lac></>,
  'xi-mui': () => <><Mat kieu="nham" /><Lac y={5} giay={0.5}><Khan x={100} y={112} co={1.15} /><BanTay x={62} y={130} co={0.6} /><BanTay x={138} y={130} co={0.6} lat /></Lac></>,
  'lau-mui': () => <><Mat kieu="vui" /><Lac x={-44} y={6} giay={1.2}><Khan x={146} y={104} co={0.8} goc={20} /><BanTay x={160} y={124} co={0.6} lat /></Lac></>,
  'bo-giay': () => <><Roi y={74}><GiayVo x={118} y={72} /></Roi><ThungRac x={112} y={118} co={1.05} /><TayNgang x={66} y={36} goc={26} co={0.95} ao={AO} /><MuiTen d="M168 50V92" /></>,
  // Ăn uống
  'cam-muong': () => <><Muong x={118} y={88} co={1.25} /><Di x={-34}><TayNgang x={62} y={92} co={1.05} ao={AO} /></Di></>,
  'xuc-com': () => <><Chen x={112} y={126} com co={1.15} /><Lac x={-10} y={-24} goc={-24} cx={88} cy={74} giay={1.4}><Muong x={88} y={74} goc={42} co={0.95} com /></Lac></>,
  'dua-mieng': () => <><Mat x={122} kieu="mo" /><Di x={-36} y={34}><Muong x={52} y={118} co={0.95} com /></Di></>,
  'cam-ly': () => <><Ly x={100} y={96} co={1.7} /><Di x={-28}><TayNgang x={36} y={104} co={0.85} ao={AO} /></Di><Di x={28}><TayNgang x={164} y={104} co={0.85} lat ao={AO} /></Di></>,
  'uong-nuoc': () => <><Mat x={88} kieu="nham" /><Di x={26} y={34} goc={50} cx={124} cy={116}><Ly x={124} y={116} goc={-58} co={0.95} /><BanTay x={150} y={128} co={0.7} lat /></Di></>,
  'dat-ly': () => <><path d="M16 160H184" stroke={GO} strokeWidth="14" strokeLinecap="round" /><Di y={-52}><Ly x={88} y={106} co={1.4} /></Di><MuiTen d="M156 60V118" /></>,
  'cam-chen': () => <><Di y={40}><Chen x={100} y={82} co={1.05} /><TayNgang x={36} y={104} co={0.85} ao={AO} /><TayNgang x={164} y={104} co={0.85} lat ao={AO} /></Di></>,
  'mang-chen': () => <><Dat /><Di x={-46}><Be di x={56} nhin={4} tay={['M-14 -60L22 -44', 'M16 -62L30 -46']} /><Chen x={102} y={124} co={0.42} /></Di><path d="M140 110H196V182H140Z" fill={GO} stroke={NET} strokeWidth="3" /><path d="M146 110Q146 132 160 132H190" fill="none" stroke={KIM_DAM} strokeWidth="6" /><path d="M178 108V84H160V94" fill="none" stroke={KIM_DAM} strokeWidth="8" /><MuiTen d="M88 62H128" /></>,
  'dat-chen': () => <><g transform="translate(-4 -14) scale(1)"><Voi /></g><Di y={-54}><Chen x={100} y={112} co={0.85} /></Di><Bon x={100} y={150} co={1.1} /><MuiTen d="M176 82V126" /></>,
  // Bỏ rác
  'nhat-rac': () => <><Dat /><Lac y={-46} giay={1.8}><GiayVo x={116} y={164} co={1.1} /><TayNgang x={82} y={108} goc={50} co={1.05} ao={AO} /></Lac></>,
  'mang-rac': () => <><Dat /><Di x={-46}><Be di x={52} nhin={4} tay={BUONG.slice(0, 1).concat('M16 -62L38 -52')} /><GiayVo x={104} y={118} co={0.8} /></Di><ThungRac x={158} y={124} co={0.9} /><MuiTen d="M92 64H128" /></>,
  // Chào hỏi, chờ lượt, nói không
  'nhin-nguoi': () => <><Dat /><Be x={48} co={1} nhin={5} /><Me /><Hien tre={0.4}><path d="M78 88H112" stroke="#e2571c" strokeWidth="6" strokeDasharray="2 12" strokeLinecap="round" /></Hien></>,
  'vay-tay': () => <><Dat /><Be x={92} co={1.4} vung={[0, 24]} tay={[BUONG[0], 'M16 -62L36 -72']} /><Lac goc={24} cx={114.4} cy={97.2}><BanTay x={144} y={74} co={0.75} /></Lac><path d="M172 44Q182 56 178 72M184 34Q198 54 192 78" fill="none" stroke="#e2571c" strokeWidth="6" strokeLinecap="round" /></>,
  'con-chao': () => <><Dat /><Lac goc={14} cx={48} cy={150} giay={1.4}><Be x={48} co={1} nhin={4} tay={['M-16 -60L-8 -46L10 -48', 'M16 -60L8 -44L-10 -46']} /></Lac><Me /><Loi x={58} y={32}><Cham3 /></Loi></>,
  'ban-choi': () => <><Dat /><Be x={44} co={1.05} nhin={4} /><Nguoi x={144} y={184} co={1.05} ao={XANH_LA} nhin={-3} tay={['M-14 -60L-18 -46', 'M16 -60L4 -42']} /><Lac y={32} giay={0.8}><Bong x={128} y={134} co={1.2} /></Lac><MuiTen d="M144 24V48" /></>,
  'toi-luot': () => <><Dat /><Nguoi x={156} y={184} co={1.05} ao={XANH_LA} nhin={-3} tay={BUONG} /><Be x={56} co={1.05} nhin={3} tay={['M-14 -60L-2 -42', 'M16 -60L18 -46']} /><Lac y={32} giay={0.8}><Bong x={72} y={134} co={1.2} /></Lac><MuiTen d="M56 24V48" /></>,
  'dung-tay': () => <><Dat /><Be x={82} co={1.4} vung={[0, 16]} mieng="thuong" tay={[BUONG[0], 'M16 -62L38 -70']} /><Lac goc={16} cx={104.4} cy={97.2}><BanTay x={138} y={76} co={0.8} /></Lac></>,
  'noi-khong': () => <><Lac x={12} giay={0.7}><Mat x={76} y={112} co={0.95} kieu="gian" /></Lac><Loi x={148} y={40} co={1.15}><Cam x={0} y={0} co={0.75} /></Loi></>,
  'ke-me': () => <><Dat /><Be x={48} co={1} vung={[0, 14]} nhin={4} mieng="thuong" tay={[BUONG[0], 'M16 -62L32 -54']} /><Me tay={['M-16 -62L-36 -46', BUONG[1]]} /><Loi x={58} y={32}><Cham3 /></Loi></>,
  // Cảm xúc
  'mat-vui': () => <><Lac goc={6} cx={100} cy={180}><Mat kieu="vui" /></Lac></>,
  'mat-buon': () => <><Mat kieu="buon" /><Roi y={46}><Giot x={84} y={106} co={0.8} /></Roi></>,
  'mat-gian': () => <><Lac x={4} giay={0.35}><Mat kieu="gian" ao={DO} /></Lac><path d="M158 30L172 16M166 46L186 42M42 30L28 16M34 46L14 42" stroke={DO} strokeWidth="6" strokeLinecap="round" /></>,
  'mat-so': () => <><Lac x={3} giay={0.3}><Mat kieu="so" ao="#b9a5e6" /><BanTay x={48} y={130} co={0.65} /><BanTay x={152} y={130} co={0.65} lat /></Lac></>,
  'mat-dau': () => <><Lac goc={5} cx={100} cy={180}><Mat kieu="dau" ao={XANH_LA} /><g transform="translate(126 60) rotate(28)"><rect x="-19" y="-7" width="38" height="14" rx="6" fill="#ffe0b8" stroke={NET} strokeWidth="2.5" /><path d="M-4 0H4M0 -4V4" stroke={DO} strokeWidth="3" /></g></Lac></>,
  'mat-met': () => <><Lac goc={-8} cx={88} cy={190} giay={2.4}><Mat x={88} y={96} kieu="met" ao="#7a9be0" goc={-8} /></Lac><path d="M142 58H160L142 76H160" fill="none" stroke={VIEN_XANH} strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" /><Hien tre={0.6}><path d="M168 24H182L168 38H182" fill="none" stroke={VIEN_XANH} strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" /></Hien></>,
  'hit-vao': () => <><Lac y={-9} giay={3.2}><Mat kieu="nham" /></Lac><Di x={-20} y={14}><MuiTen d="M14 146Q40 150 72 116" /></Di><Di x={20} y={14}><MuiTen d="M186 146Q160 150 128 116" /></Di></>,
  'tho-ra': () => <><Mat x={72} kieu="thoi" /><Di x={-34}><path d="M92 110Q126 100 150 110T190 106M94 122Q130 124 150 130T184 130" fill="none" stroke={NUOC} strokeWidth="8" strokeLinecap="round" /></Di></>,
  'om-gau': () => <><Lac goc={5} cx={100} cy={190} giay={2.6}><Mat x={100} y={72} co={0.86} kieu="nham" /><Gau x={100} y={164} co={1.25} /><Khoi mau={DA} net={[['M54 150L84 176', 13], ['M146 150L116 176', 13]]} /></Lac></>,
  // Đi đường
  'mep-duong': () => <><Duong y={150} /><path d="M0 146H200" stroke="#f0d27a" strokeWidth="9" /><Di x={-50}><Be di x={72} y={144} co={1.05} mieng="thuong" tay={[BUONG[0], 'M16 -62L36 -70']} /><BanTay x={112} y={62} co={0.6} /></Di><Roi x={-200}><Xe x={158} y={174} /></Roi></>,
  'nam-tay': () => <><Dat /><Di x={-18}><Be x={56} co={1.1} nhin={3} tay={[BUONG[0], 'M16 -62L40 -48']} /></Di><Me x={146} tay={['M-16 -62L-34 -40', BUONG[1]]} /><Hien tre={1}><circle cx="101" cy="130" r="19" fill="none" stroke="#e2571c" strokeWidth="5" /></Hien></>,
  'nhin-xe': () => <><Duong y={146} /><g transform="translate(-14 0)"><Lac x={28} giay={2}><Mat x={100} y={66} co={0.8} kieu="ngam" /></Lac></g><MuiTen d="M50 40H22" /><MuiTen d="M150 40H178" /><Xe x={40} y={170} /><Xe x={160} y={170} lat /></>,
  'qua-duong': () => <><Duong y={128} vach /><Di x={-50}><Be di x={66} y={172} co={1} tay={[BUONG[0], 'M16 -62L40 -48']} /><Me di x={142} y={176} co={1.25} tay={['M-16 -62L-32 -42', BUONG[1]]} /></Di></>,
  // Mũ bảo hiểm
  'lay-mu': () => <><Di y={40}><Mu x={100} y={92} co={1.2} /><TayNgang x={36} y={128} co={0.85} goc={-16} ao={AO} /><TayNgang x={164} y={128} co={0.85} goc={16} lat ao={AO} /></Di></>,
  'doi-mu': () => <><Mat y={116} co={0.95} kieu="vui" /><Di y={-48}><Mu x={100} y={92} /></Di><MuiTen d="M178 36V84" /><MuiTen d="M22 36V84" /></>,
  'cai-quai': () => <><Mat kieu="vui" /><Mu x={100} y={76} quai /><Di y={30}><TayNgang x={40} y={158} co={0.75} goc={-14} ao={AO_ME} /><TayNgang x={160} y={158} co={0.75} goc={14} lat ao={AO_ME} /></Di></>,
  // Bị lạc
  'dung-yen': () => <><Hien tre={0.3}><ellipse cx="100" cy="182" rx="56" ry="13" fill="#ffe8c4" stroke="#e2571c" strokeWidth="5" /></Hien><Nguoi x={100} y={184} co={1.4} ao={AO} mieng="thuong" tay={BUONG} /></>,
  'goi-to': () => <><Mat x={82} kieu="mo" /><Song x={146} y={112} co={1.1} /><BanTay x={36} y={128} co={0.7} /></>,
  'dua-the': () => <><Dat /><Be x={48} co={1} nhin={4} tay={['M-14 -60L20 -52', 'M16 -62L36 -56']} /><Nguoi x={156} y={184} co={1.38} ao="#4f7fb5" nhin={-4} tay={['M-16 -62L-34 -46', BUONG[1]]} /><path d="M122 48Q124 14 156 14T190 48L198 52H114Z" fill={VIEN_XANH} stroke={NET} strokeWidth="3" strokeLinejoin="round" /><circle cx="156" cy="34" r="6" fill="#ffd166" /><Di x={-16} y={10}><g transform="translate(95 118)"><rect x="-20" y="-15" width="40" height="30" rx="5" fill={TRANG} stroke="#e2571c" strokeWidth="4" /><path d="M-8 -7Q-8 7 7 7" fill="none" stroke={NET} strokeWidth="6" strokeLinecap="round" /></g></Di></>,
  // Đồ nguy hiểm
  'do-nong': () => <><Noi x={56} y={84} co={0.95} /><Hien tre={0.5}><g transform="translate(148 60)"><rect x="-28" y="-34" width="56" height="68" rx="10" fill={TRANG} stroke={KIM_DAM} strokeWidth="4" /><circle cx="-10" cy="0" r="6" fill={KIM_DAM} /><circle cx="10" cy="0" r="6" fill={KIM_DAM} /></g></Hien><Hien tre={1}><g transform="translate(104 160)"><path d="M-6 -14H66Q58 12 -6 12Z" fill={KIM} stroke={KIM_DAM} strokeWidth="4" strokeLinejoin="round" /><rect x="-64" y="-14" width="58" height="22" rx="8" fill={GO} stroke={NET} strokeWidth="4" /></g></Hien></>,
  'lui-lai': () => <><Dat /><Noi x={154} y={140} co={0.95} /><Di x={38}><Be di x={62} co={1.15} nhin={4} mieng="thuong" tay={['M-16 -62L-28 -46', 'M16 -62L32 -68']} /><BanTay x={104} y={98} co={0.6} /></Di><MuiTen d="M126 40H88" /></>,
  'goi-ba-me': () => <><Dat /><Be x={46} co={1} vung={[0, 18]} nhin={4} tay={[BUONG[0], 'M16 -62L32 -72']} /><Song x={80} y={92} co={0.55} /><Me tay={['M-16 -62L-34 -50', BUONG[1]]} /></>,
}
