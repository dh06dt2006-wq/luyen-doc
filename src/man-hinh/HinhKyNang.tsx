import type { ReactNode } from 'react'
import { HINH_THEM } from './HinhKyNangThem.tsx'
import { Di, Hien, Lac, Quay, Roi, NET, NUOC, AO, AO_ME, KIM_DAM, GO, Tay, TayNgang, BanTay, Voi, Giot, Bot, MuiTen, DinhNghia, Nguoi, Khoi3, Bong, Gau, Thung, Dat } from './NetVeKyNang.tsx'

/**
 * Hình vẽ từng bước của Kỹ năng sống (id trong logic/ky-nang.ts). Mỗi hình chỉ có một việc,
 * nền trống, nét to để nhìn là hiểu ngay. Khung vẽ 200 × 200. Ba kỹ năng đầu ở đây, còn lại ở HinhKyNangThem.
 */
const HINH: Record<string, () => ReactNode> = {
  'xan-tay': () => <><Tay x={84} y={66} co={1.15} ao={AO} aoTu={48} /><Di y={-34}><rect x="54" y="112" width="60" height="18" rx="8" fill="#ffc766" stroke={NET} strokeWidth="3" /></Di><MuiTen d="M148 84V146" /></>,
  'uot-tay': () => <><Voi chay /><Lac x={8} y={-5}><TayNgang x={104} y={140} co={1.1} ao={AO} /></Lac><Hien tre={0.3}><Giot x={60} y={112} /></Hien><Hien tre={0.7}><Giot x={166} y={118} /></Hien><Roi y={18}><Giot x={150} y={174} /></Roi></>,
  'xa-phong': () => (
    <>
      <Lac y={9}><path d="M118 70V48H70M118 48V36" fill="none" stroke={KIM_DAM} strokeWidth="10" strokeLinecap="round" strokeLinejoin="round" /></Lac>
      <rect x="92" y="70" width="60" height="100" rx="14" fill="#8fd6a4" stroke="#3d8a57" strokeWidth="3" />
      <circle cx="122" cy="120" r="17" fill="#fff" /><Bot x={118} y={122} r={7} /><Bot x={129} y={115} r={4.5} />
      <TayNgang x={40} y={120} co={0.95} ao={AO} />
      <Hien tre={0.2}><Bot x={58} y={96} r={11} /></Hien><Hien tre={0.6}><Bot x={74} y={100} r={8} /></Hien><Hien tre={1}><Bot x={68} y={80} r={7} /></Hien>
    </>
  ),
  'xoa-tay': () => (
    <>
      <Lac y={16}><Tay x={78} y={104} goc={28} ao={AO} /></Lac><Lac y={-16}><Tay x={122} y={104} goc={-28} lat ao={AO} /></Lac>
      <Bot x={100} y={48} r={13} /><Hien tre={0.3}><Bot x={76} y={60} r={9} /></Hien><Hien tre={0.6}><Bot x={128} y={62} r={10} /></Hien><Bot x={100} y={92} r={12} /><Hien tre={0.9}><Bot x={152} y={40} r={7} /></Hien><Hien tre={1.2}><Bot x={48} y={38} r={8} /></Hien>
    </>
  ),
  'xa-sach': () => (
    <>
      <Voi chay /><Lac x={10} goc={5}><TayNgang x={98} y={118} co={1.05} ao={AO} /></Lac>
      <path d="M24 158H180Q176 190 146 190H58Q28 190 24 158Z" fill="#eef3f7" stroke={KIM_DAM} strokeWidth="3" />
      <path d="M116 134V156" stroke={NUOC} strokeWidth="14" strokeLinecap="round" />
      <Roi y={14}><Bot x={86} y={150} r={8} /></Roi><Roi y={16} tre={0.5}><Bot x={146} y={148} r={9} /></Roi><Roi y={22} tre={0.9}><Bot x={160} y={136} r={6} /></Roi>
    </>
  ),
  'tat-nuoc': () => <><g transform="translate(-6 62) scale(1.15)"><Voi /></g><Lac goc={-16} cx={96} cy={78}><TayNgang x={136} y={70} goc={168} co={1} lat={false} /></Lac><Roi y={34}><Giot x={127} y={152} /></Roi></>,
  'lau-tay': () => (
    <>
      <Tay x={64} y={84} goc={24} ao={AO} aoTu={62} /><Tay x={136} y={84} goc={-24} lat ao={AO} aoTu={62} />
      <Lac x={14} y={-10}><path d="M42 66Q100 84 158 66L166 134Q100 154 34 134Z" fill="#f7a8c0" stroke="#b5557a" strokeWidth="3" strokeLinejoin="round" />
        <path d="M38 116Q100 136 162 116" fill="none" stroke="#fff" strokeWidth="7" /></Lac>
    </>
  ),
  'dung-lai': () => <><Dat /><Nguoi x={74} y={184} co={1.25} ao={AO} mieng="thuong" vung={[0, 16]} tay={['M-16 -62L-26 -38', 'M16 -62L38 -70']} /><Lac goc={16} cx={94} cy={106.5}><BanTay x={128} y={86} /></Lac><g transform="translate(160 160)"><rect x="-18" y="-24" width="36" height="46" rx="8" fill="#cfeaf7" stroke={NET} strokeWidth="3" /><rect x="-21" y="-36" width="42" height="13" rx="4" fill="#f2665e" stroke={NET} strokeWidth="3" /><circle cx="-5" cy="8" r="8" fill={GO} /><circle cx="7" cy="3" r="7" fill={GO} /></g></>,
  'den-gan': () => <><Dat /><Di x={-44}><Nguoi x={48} y={184} ao={AO} nhin={4} di tay={['M-16 -62L-24 -40', 'M16 -62L30 -46']} /></Di><Nguoi x={150} y={184} co={1.38} lon ao={AO_ME} nhin={-4} tay={['M-16 -62L-22 -38', 'M16 -62L22 -38']} /><MuiTen d="M76 40H104" /></>,
  'giup-con': () => (
    <>
      <Dat /><Nguoi x={48} y={184} ao={AO} nhin={4} tay={['M-14 -60L20 -52', 'M16 -62L36 -56']} />
      <Nguoi x={156} y={184} co={1.38} lon ao={AO_ME} nhin={-4} tay={['M-16 -62L-34 -46', 'M16 -62L22 -38']} />
      <Di x={-14} y={12}><g transform="translate(95 118)"><rect x="-17" y="-17" width="34" height="34" rx="6" fill="#fff" stroke="#e2571c" strokeWidth="4" /><Tay x={0} y={3} co={0.3} /></g></Di>
      <path d="M14 22Q14 10 26 10H88Q100 10 100 22V38Q100 50 88 50H62L52 62L48 50H26Q14 50 14 38Z" fill="#fff" stroke={NET} strokeWidth="3" strokeLinejoin="round" />
      <circle cx="38" cy="30" r="5" fill="#e2571c" /><Hien tre={0.3}><circle cx="57" cy="30" r="5" fill="#e2571c" /></Hien><Hien tre={0.6}><circle cx="76" cy="30" r="5" fill="#e2571c" /></Hien>
    </>
  ),
  'cho-giup': () => (
    <>
      <Dat /><Nguoi x={66} y={184} co={1.2} ao={AO} nhin={3} tay={['M-16 -62L-10 -42L4 -40', 'M16 -62L10 -42L-4 -40']} />
      <circle cx="148" cy="74" r="36" fill="#fff" stroke={NET} strokeWidth="5" /><path d="M148 74V38A36 36 0 0 1 184 74Z" fill="#ffcf70" /><path d="M148 74H166" stroke={NET} strokeWidth="6" strokeLinecap="round" /><Quay cx={148} cy={74}><path d="M148 74V50" stroke={NET} strokeWidth="6" strokeLinecap="round" /></Quay>
    </>
  ),
  'dung-choi': () => <><Dat /><Nguoi x={66} y={184} co={1.2} ao={AO} nhin={4} vung={[0, 16]} tay={['M-16 -62L-30 -40', 'M16 -62L38 -70']} /><Lac goc={16} cx={85} cy={109.6}><BanTay x={118} y={90} /></Lac><Khoi3 x={118} y={168} mau="#ffd166" /><Bong x={146} y={165} /><Gau x={174} y={162} co={0.9} /></>,
  'mang-thung': () => <><Dat /><Di x={-44}><Nguoi x={62} y={184} co={1.2} ao={AO} nhin={4} di tay={['M-14 -60L22 -46', 'M16 -62L34 -50']} /><Thung x={128} y={110} co={0.85} /></Di><MuiTen d="M104 62H146" /></>,
  'bo-vao': () => <><Roi y={78}><Gau x={118} y={60} /></Roi><Thung x={104} y={118} co={1.15} trong={<><Bong x={-20} y={-6} /><Khoi3 x={18} y={-4} goc={14} mau="#ffd166" /></>} /><g transform="translate(0 -2)"><TayNgang x={62} y={38} co={0.9} goc={14} ao={AO} /></g><MuiTen d="M160 48V84" /></>,
  ...HINH_THEM,
  'day-thung': () => (
    <>
      <path d="M124 184V34H192V184" fill="#fdeed3" stroke={GO} strokeWidth="6" strokeLinejoin="round" /><path d="M124 92H192" stroke={GO} strokeWidth="6" />
      <rect x="136" y="56" width="12" height="33" fill="#7a9be0" /><rect x="150" y="50" width="12" height="39" fill="#f2665e" /><rect x="164" y="60" width="12" height="29" fill="#8fd6a4" />
      <Dat /><Di x={-30}><Nguoi x={34} y={184} co={1.05} ao={AO} nhin={4} di tay={['M-12 -58L28 -44', 'M16 -60L32 -34']} />
      <Thung x={112} y={134} co={0.82} trong={<><Bong x={-18} y={-6} /><Gau x={16} y={0} co={0.8} /></>} /></Di><MuiTen d="M66 100H98" />
    </>
  ),
}

/** Tên các hình vẽ sẵn (test kiểm đủ; ba mẹ chọn trong Quản trị). Tên khác thì coi là emoji. */
export const CO_HINH: ReadonlySet<string> = new Set(Object.keys(HINH))

/** `song`: hình cử động làm mẫu. */
export function HinhKyNang(props: { id: string; ten: string; song?: boolean }) {
  const Ve = HINH[props.id]
  return <svg className={`kn-hinh${props.song ? ' kn-song' : ''}`} viewBox="0 0 200 200" role="img" aria-label={props.ten}><DinhNghia />{Ve ? Ve() : <text x="100" y="112" fontSize="130" textAnchor="middle" dominantBaseline="middle">{props.id}</text>}</svg>
}
