import { useEffect, useRef, useState, type ReactNode } from 'react'
import { doc, dungDoc } from '../am-thanh.ts'
import type { ManHinh } from '../App.tsx'
import { taiAnh } from '../logic/anh-nguoi-dung.ts'
import { daThanhThao, type MucNhac, type The } from '../logic/leitner.ts'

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

/** Nút quay về danh sách trò ghép vần. */
export function NutVeGhepVan(props: { di: Di }) {
  return <button type="button" className="nut-tron" aria-label="Các trò ghép vần" onClick={() => { dungDoc(); props.di('ghep-van') }}>🧩</button>
}

/** Màn xong lượt: sao và nút chơi lại. */
export function HoanThanh(props: { di: Di; tieuDe: string; sao: number; choiLai: () => void; ben?: ReactNode }) {
  return (
    <KhungMan di={props.di} tieuDe={props.tieuDe} ben={props.ben}>
      <section className="hoan-thanh">
        <p className="sao-lon">{props.sao > 0 ? '⭐'.repeat(Math.min(props.sao, 10)) : '📖'}</p>
        <button type="button" className="nut-chinh" aria-label="Chơi lại" onClick={props.choiLai}>🔁</button>
      </section>
    </KhungMan>
  )
}
/** GĐ3.3: dãy icon bước — bé chưa đọc chữ vẫn biết còn mấy bước. */
export function ThanhBuoc(props: { buoc: { id: string; icon: string }[]; iBuoc: number }) {
  return (
    <p className="nut-buoc" aria-label={`Bước ${props.iBuoc + 1} trên ${props.buoc.length}`}>
      {props.buoc.map((b, i) => (
        <span key={`${b.id}-${i}`} className={i < props.iBuoc ? 'xong' : i === props.iBuoc ? 'dang' : ''}>{b.icon}</span>
      ))}
    </p>
  )
}

/**
 * GĐ1.3 — cơ chế "học không sai": sau lần chạm nhầm đầu, đợi `choGiay` giây cho bé
 * tự sửa; chưa sửa thì app đọc mẫu + tô sáng đáp án đúng 2 giây.
 * Mức nhắc suy ra từ trạng thái: đang tô sáng → theo-mau; đã từng gợi ý → co-nhac;
 * chưa gợi ý gì → doc-lap.
 */
export function useGoiY(choGiay: number) {
  const [goiY, setGoiY] = useState<string>()
  const [daGoiY, setDaGoiY] = useState(false)
  const cacH = useRef<number[]>([])
  const donDep = () => { cacH.current.forEach((h) => clearTimeout(h)); cacH.current = [] }
  useEffect(() => donDep, [])

  const goi = (dapAn: string, mau: string[]) => {
    setDaGoiY(true)
    cacH.current.push(window.setTimeout(() => {
      setGoiY(dapAn)
      doc(mau)
      cacH.current.push(window.setTimeout(() => setGoiY(undefined), 2000))
    }, choGiay * 1000))
  }
  /** Lần 2 vẫn sai: giữ tô sáng chờ bé chạm theo. */
  const giu = (dapAn: string) => { donDep(); setGoiY(dapAn) }
  const reset = () => { donDep(); setGoiY(undefined); setDaGoiY(false) }
  return { goiY, daGoiY, goi, giu, reset }
}

/** Mức nhắc tương ứng trạng thái gợi ý. */
export function mucNhac(goiY: string | undefined, daGoiY: boolean): MucNhac {
  return goiY !== undefined ? 'theo-mau' : daGoiY ? 'co-nhac' : 'doc-lap'
}

/** GĐ6.2: class tổng quát hoá chữ — chỉ áp cho thẻ bé đã thành thạo. */
export function lopTongQuat(the: The | undefined, cap: 0 | 1 | 2 | 3): string {
  if (!cap || !the || !daThanhThao(the)) return ''
  return cap === 1 ? ' chu-dai' : cap === 2 ? ' chu-hoa' : ' chu-nghieng'
}

/** GĐ4.3: ảnh thật của bé nếu đã upload, không thì hiện emoji/để trống. */
export function AnhTu(props: { tu: string; emoji?: string }) {
  const [url, setUrl] = useState<string>()
  useEffect(() => {
    let song = true
    taiAnh(props.tu).then((u) => { if (song && u) setUrl(u) })
    return () => { song = false }
  }, [props.tu])
  if (url) return <img src={url} alt={props.tu} className="anh-nguoi-dung" />
  return <span aria-hidden>{props.emoji}</span>
}
