import type { ReactNode } from 'react'
import { RONG, type Canh, type VungDat } from '../logic/ban-do.ts'

/** Cảnh nền của từng vùng đất trên bản đồ Hành trình, vẽ bằng SVG (đơn vị u, xem logic/ban-do.ts). */

/** Vật trang trí: gốc toạ độ ở chân vật, cao khoảng 60–80 u. */
const VAT = {
  cay: <><rect x="-5" y="-26" width="10" height="28" rx="4" fill="#a5673f" /><circle cx="-14" cy="-38" r="17" fill="#3fa45b" /><circle cx="14" cy="-38" r="17" fill="#3fa45b" /><circle cy="-54" r="21" fill="#55bf6d" /><circle cx="-7" cy="-60" r="7" fill="#8adf94" /></>,
  thong: <><rect x="-4" y="-14" width="8" height="16" rx="3" fill="#8a5634" /><path d="M0-50 27-10H-27Z" fill="#22804f" /><path d="M0-68 22-32H-22Z" fill="#2f9a60" /><path d="M0-84 16-54H-16Z" fill="#48b877" /></>,
  thongTuyet: <><rect x="-4" y="-14" width="8" height="16" rx="3" fill="#8a5634" /><path d="M0-50 27-10H-27Z" fill="#4a94a8" /><path d="M0-68 22-32H-22Z" fill="#62aebf" /><path d="M0-84 16-54Q8-60 0-54T-16-54Z" fill="#fff" /></>,
  hoa: <><path d="M0 0V-24" stroke="#3a9a4f" strokeWidth="4" strokeLinecap="round" /><path d="M0-6Q12-16 16-6 8 0 0-6" fill="#3a9a4f" />{[0, 72, 144, 216, 288].map((g) => <circle key={g} cy="-9" r="7" fill="#ff7fb0" transform={`translate(0 -32) rotate(${g})`} />)}<circle cy="-32" r="6" fill="#ffe066" /></>,
  nam: <><path d="M-8 0Q-10-20-6-26H6Q10-20 8 0Z" fill="#fff2dc" /><path d="M-26-22Q-22-52 0-52T26-22Q0-14-26-22Z" fill="#ef5b5b" /><circle cx="-10" cy="-34" r="5" fill="#fff" /><circle cx="8" cy="-42" r="4" fill="#fff" /><circle cx="14" cy="-28" r="4" fill="#fff" /></>,
  nha: <><rect x="-24" y="-34" width="48" height="36" rx="4" fill="#fff3d6" /><path d="M-32-32 0-62 32-32Z" fill="#f2784b" /><rect x="-7" y="-20" width="14" height="22" rx="5" fill="#b9713f" /><circle cx="15" cy="-20" r="5" fill="#7fd0f0" /></>,
  dua: <><path d="M0 0Q-8-30 6-58" stroke="#b9824f" strokeWidth="9" fill="none" strokeLinecap="round" />{[[-34, -52], [-22, -78], [36, -78], [44, -50], [10, -88]].map(([x, y]) => <path key={x} d={`M6-58Q${(x + 6) / 2} ${y - 16} ${x} ${y}Q${(x + 6) / 2} ${y + 6} 6-58`} fill="#39ad68" />)}<circle cx="2" cy="-54" r="5" fill="#8a5634" /><circle cx="12" cy="-52" r="5" fill="#8a5634" /></>,
  du: <><path d="M0 0V-48" stroke="#fff" strokeWidth="5" strokeLinecap="round" /><path d="M-34-40Q-28-68 0-68T34-40Z" fill="#ff6f61" /><path d="M-13-40Q-10-68 0-68T13-40Z" fill="#fff" /></>,
  saoBien: <path d="M0-32 7-19 22-17 11-7 14 8 0 1-14 8-11-7-22-17-7-19Z" fill="#ff9a5c" stroke="#ff9a5c" strokeWidth="6" strokeLinejoin="round" />,
  sanHo: <path d="M0 0V-30M0-12Q-20-14-20-36M0-20Q20-22 18-46M0-30Q-6-44-2-56" stroke="#ff7d9c" strokeWidth="9" strokeLinecap="round" fill="none" />,
  rong: <path d="M-10 0Q-20-18-10-34T-12-64M8 0Q18-14 8-28T10-50" stroke="#2bb59b" strokeWidth="8" strokeLinecap="round" fill="none" />,
  ca: <g transform="translate(0 -24)"><path d="M16 0 36-14V14Z" fill="#ff9f43" /><ellipse rx="24" ry="16" fill="#ffbe55" /><path d="M-4-15Q4 0-4 15" stroke="#fff" strokeWidth="5" fill="none" /><circle cx="-13" cy="-4" r="4" fill="#33445c" /></g>,
  keoMut: <><path d="M0 0V-46" stroke="#fff" strokeWidth="6" strokeLinecap="round" /><circle cy="-60" r="23" fill="#ff6fae" /><path d="M0-60Q8-70 14-60T0-46-16-60 2-78" stroke="#fff" strokeWidth="5" fill="none" strokeLinecap="round" /></>,
  gayKeo: <><path d="M0 0V-46Q0-64 15-64T30-48" stroke="#fff" strokeWidth="12" fill="none" strokeLinecap="round" /><path d="M0 0V-46Q0-64 15-64T30-48" stroke="#f0506e" strokeWidth="12" fill="none" strokeDasharray="9 9" /></>,
  banhKem: <><path d="M-18-24H18L12 2H-12Z" fill="#f3a35c" /><path d="M-24-24Q-26-40-10-42-6-60 8-54 24-52 20-38 28-28 22-22Q0-16-24-24Z" fill="#fff0f6" /><circle cx="4" cy="-60" r="7" fill="#e8405e" /></>,
  nguoiTuyet: <><circle cy="-16" r="20" fill="#fff" /><circle cy="-46" r="14" fill="#fff" /><circle cx="-5" cy="-49" r="2.4" fill="#33445c" /><circle cx="5" cy="-49" r="2.4" fill="#33445c" /><path d="M0-45 14-42 0-41Z" fill="#ff9f43" /><path d="M-13-36Q0-28 13-36" stroke="#f0506e" strokeWidth="6" fill="none" strokeLinecap="round" /></>,
  nui: <><path d="M-54 2-8-74Q0-84 8-74L54 2Z" fill="#8fb4d8" /><path d="M-24-47-8-74Q0-84 8-74L24-47 12-54 2-42-10-54Z" fill="#fff" /></>,
  may: <g fill="#fff"><circle cx="-20" cy="-14" r="15" /><circle cx="2" cy="-22" r="21" /><circle cx="24" cy="-13" r="14" /><rect x="-34" y="-16" width="72" height="17" rx="8.5" /></g>,
  cauVong: <g fill="none" strokeWidth="7"><path d="M-40 0A40 40 0 0 1 40 0" stroke="#ff7a7a" /><path d="M-33 0A33 33 0 0 1 33 0" stroke="#ffd35c" /><path d="M-26 0A26 26 0 0 1 26 0" stroke="#74d68a" /><path d="M-19 0A19 19 0 0 1 19 0" stroke="#6db9f7" /></g>,
  khinhKhi: <><path d="M-11-24-7-8M11-24 7-8" stroke="#8a5634" strokeWidth="2" /><circle cy="-46" r="25" fill="#ff8a5c" /><path d="M-9-23Q-16-46 0-71 16-46 9-23Z" fill="#ffe066" /><rect x="-8" y="-9" width="16" height="11" rx="3" fill="#b9713f" /></>,
  sao: <path d="M0-34 6-20 20-17 10-7 12 7 0 0-12 7-10-7-20-17-6-20Z" fill="#ffe066" stroke="#ffe066" strokeWidth="4" strokeLinejoin="round" />,
  hanhTinh: <g transform="translate(0 -26)"><circle r="22" fill="#ff9d76" /><path d="M-19-10Q0-2 20-8M-21 6Q0 14 20 8" stroke="#ffc3a5" strokeWidth="5" fill="none" /><ellipse rx="36" ry="8" fill="none" stroke="#ffe3a8" strokeWidth="5" transform="rotate(-16)" /></g>,
  tenLua: <g transform="rotate(18)"><path d="M-8-8 0 14 8-8Z" fill="#ffb02e" /><path d="M-14-22-24-4-10-8ZM14-22 24-4 10-8Z" fill="#f0506e" /><path d="M0-74Q18-52 12-8H-12Q-18-52 0-74Z" fill="#f4f6ff" /><circle cy="-42" r="8" fill="#5cb8f5" /></g>,
} satisfies Record<string, ReactNode>
type Vat = keyof typeof VAT

const CANH: Record<Canh, { nen: string; dam: string; nhat: string; vat: Vat[] }> = {
  'dong-co': { nen: '#a5e07a', dam: '#8bd067', nhat: '#bdeb93', vat: ['cay', 'hoa', 'nha', 'hoa', 'cay'] },
  rung: { nen: '#6cc48a', dam: '#54b176', nhat: '#85d49d', vat: ['thong', 'nam', 'thong', 'cay', 'nam'] },
  bien: { nen: '#ffe3a1', dam: '#fbd384', nhat: '#fff0c4', vat: ['dua', 'saoBien', 'du', 'dua', 'saoBien'] },
  'dai-duong': { nen: '#63c5ee', dam: '#48b2e2', nhat: '#86d6f6', vat: ['sanHo', 'ca', 'rong', 'ca', 'saoBien'] },
  keo: { nen: '#ffc4de', dam: '#ffabcf', nhat: '#ffd9ea', vat: ['keoMut', 'banhKem', 'gayKeo', 'keoMut', 'banhKem'] },
  'nui-tuyet': { nen: '#d8eefb', dam: '#c0e1f5', nhat: '#eef8ff', vat: ['nui', 'thongTuyet', 'nguoiTuyet', 'thongTuyet', 'nui'] },
  may: { nen: '#a9dcff', dam: '#90cdf8', nhat: '#c6e8ff', vat: ['may', 'khinhKhi', 'may', 'cauVong', 'may'] },
  'vu-tru': { nen: '#6a63c4', dam: '#5850b0', nhat: '#7f78d6', vat: ['sao', 'hanhTinh', 'sao', 'tenLua', 'sao'] },
}

/** Vẽ rộng hơn bản đồ mỗi bên để phủ kín iPad ngang và màn hình máy tính. */
const RIA = 620
const TRAI = -RIA
const PHAI = RONG + RIA

function MepSong({ y, mau }: { y: number; mau: string }) {
  let s = `M${TRAI} ${y + 40}V${y}`
  for (let x = TRAI; x < PHAI; x += 160) s += `q40-26 80 0t80 0`
  return <path d={`${s}V${y + 40}Z`} fill={mau} />
}

/** Nền một vùng: màu đất, vài gò, mép trên lượn sóng đè lên vùng kế, và vật trang trí né đường đi. */
export function CanhVung({ vung: v }: { vung: VungDat }) {
  const c = CANH[v.canh]
  const day = v.tren + v.cao
  const vat = (i: number) => VAT[c.vat[i % c.vat.length]]
  return (
    <g>
      <rect x={TRAI} y={v.tren} width={PHAI - TRAI} height={v.cao + 2} fill={c.nen} />
      <MepSong y={v.tren} mau={c.nen} />
      {v.cacBai.map((p, i) => {
        const trai = i % 2 === 0
        return (
          <g key={p.bai.bai}>
            <ellipse cx={trai ? 10 : RONG - 10} cy={p.y + 20} rx="150" ry="46" fill={i % 2 ? c.dam : c.nhat} />
            <ellipse cx={trai ? RONG + 260 : -260} cy={p.y - 20} rx="200" ry="52" fill={i % 2 ? c.nhat : c.dam} />
          </g>
        )
      })}
      {[...v.cacBai, v.nhan].map((p, i) => {
        // Vật gần nằm phía đối diện màn; vật xa lấp hai bên khi màn hình rộng.
        const phai = p.x < RONG / 2
        return (
          <g key={i}>
            <g transform={`translate(${phai ? RONG - 42 : 42} ${p.y + 24})`}>{vat(i)}</g>
            {[95, 215, 335, 455].map((xa, j) => (
              <g key={xa}>
                <g transform={`translate(${-xa + ((i * 37) % 50)} ${p.y + ((i + j) % 3) * 26})`}>{vat(i + j + 1)}</g>
                <g transform={`translate(${RONG + xa - ((i * 29) % 50)} ${p.y + ((i + j + 1) % 3) * 26})`}>{vat(i + j + 3)}</g>
              </g>
            ))}
          </g>
        )
      })}
      {v.chang.stt === 1 && <rect x={TRAI} y={day} width={PHAI - TRAI} height="400" fill={c.nen} />}
    </g>
  )
}

/** Trời và lâu đài về đích ở trên cùng. */
export function CanhDich({ cao, x, y }: { cao: number; x: number; y: number }) {
  return (
    <g>
      <rect x={TRAI} y="-400" width={PHAI - TRAI} height={cao + 402} fill="#ffd98f" />
      <circle cx={x} cy={y - 30} r="120" fill="#ffe9b8" />
      {[-300, -90, 60, 300, 470, 640].map((mx, i) => <g key={mx} transform={`translate(${mx} ${60 + (i % 3) * 38})`}>{VAT.may}</g>)}
      <g transform={`translate(${x} ${y + 22})`}>
        <rect x="-62" y="-62" width="124" height="64" rx="6" fill="#ff9fc4" />
        {[-62, 62].map((tx) => <g key={tx} transform={`translate(${tx} 0)`}><rect x="-17" y="-88" width="34" height="90" rx="5" fill="#ffb9d5" /><path d="M-23-86 0-122 23-86Z" fill="#8f6be0" /><circle cy="-62" r="7" fill="#fff3c4" /></g>)}
        <rect x="-22" y="-104" width="44" height="60" rx="5" fill="#ffcfe2" /><path d="M-30-102 0-146 30-102Z" fill="#7a55d1" />
        <path d="M0-146V-164L20-157 0-150" fill="#ffd23f" stroke="#ffd23f" strokeWidth="3" strokeLinejoin="round" />
        <path d="M-17 2V-24A17 17 0 0 1 17-24V2Z" fill="#9a5b34" />
      </g>
    </g>
  )
}
