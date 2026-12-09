import type { ReactNode } from 'react'
import { doc, dungDoc } from '../am-thanh.ts'
import type { ManHinh } from '../App.tsx'

export type Di = (m: ManHinh) => void

/** Khung một màn hình cho bé: nút về nhà to ở góc, không có chữ phải đọc. */
export function KhungMan(props: { di: Di; tieuDe: string; children: ReactNode; ben?: ReactNode }) {
  return (
    <main className="man">
      <header className="thanh-tren">
        <button type="button" className="nut-tron" aria-label="Về nhà" onClick={() => { dungDoc(); props.di('trang-chu') }}>
          🏠
        </button>
        <h1 className="tieu-de">{props.tieuDe}</h1>
        <div className="ben">{props.ben}</div>
      </header>
      {props.children}
    </main>
  )
}

/** Nút loa: đọc lại. */
export function NutLoa(props: { noiDung: string | string[]; nhan?: string }) {
  return (
    <button type="button" className="nut-tron loa" aria-label={props.nhan ?? 'Nghe lại'} onClick={() => doc(props.noiDung)}>
      🔊
    </button>
  )
}

/** Ký hiệu thanh cho bé: dấu đặt trên chữ a mẫu (dễ nhìn hơn dấu đứng một mình). */
export const KY_HIEU_THANH: Record<string, string> = {
  ngang: 'a', huyen: 'à', sac: 'á', hoi: 'ả', nga: 'ã', nang: 'ạ',
}
