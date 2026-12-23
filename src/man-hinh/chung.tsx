import { useEffect, useRef, useState, type ReactNode } from 'react'
import { doc, dungDoc, type Nhip } from '../am-thanh.ts'
import type { ManHinh } from '../App.tsx'
import { taiAnh } from '../logic/anh-nguoi-dung.ts'
import { daThanhThao, type MucNhac, type The } from '../logic/leitner.ts'
import { HUONG_DAN, loiTieuDe, type HuongDan } from '../logic/huong-dan.ts'
import { BieuTuong } from './BieuTuong.tsx'

export type Di = (m: ManHinh) => void

/**
 * Khung một màn hình cho bé: nút về nhà to ở góc, không có chữ phải đọc.
 * Hình + tiêu đề ở đầu màn là một nút: bé chạm thì app đọc tên màn và việc cần làm.
 * `lui`: thay nút nhà bằng nút lùi một cấp (khu người lớn).
 * `nguoiLon`: tiêu đề là chữ thường, không đọc to.
 * `huongDan` cho màn có tiêu đề thay đổi; không có thì tra HUONG_DAN theo tiêu đề.
 */
export function KhungMan(props: { di: Di; tieuDe: string; children: ReactNode; ben?: ReactNode; lop?: string; huongDan?: HuongDan; lui?: { nhan: string; ve: () => void }; nguoiLon?: boolean }) {
  const hd = props.huongDan ?? HUONG_DAN[props.tieuDe]
  return (
    <main className={props.lop ? `man ${props.lop}` : 'man'}>
      <header className="thanh-tren">
        {props.lui ? (
          <button type="button" className="nut-tron" aria-label={props.lui.nhan} onClick={props.lui.ve}><BieuTuong ten="lui" /></button>
        ) : (
          <button type="button" className="nut-tron nut-ve-nha" aria-label="Về nhà" onClick={() => { dungDoc(); props.di('trang-chu') }}><BieuTuong ten="nha" /></button>
        )}
        <h1 className="tieu-de">
          {props.nguoiLon ? props.tieuDe : <NutTieuDe tieuDe={props.tieuDe} hinh={hd?.hinh} loi={loiTieuDe(props.tieuDe, hd)} />}
        </h1>
        <div className="ben">{props.ben}</div>
      </header>
      {props.children}
    </main>
  )
}

/** Tiêu đề chạm được: hình + chữ + loa nhỏ. Gọi doc() ngay trong lần chạm (iOS). */
export function NutTieuDe(props: { tieuDe: string; hinh?: string; loi: string[] }) {
  return (
    <button type="button" className={`nut-tieu-de${props.tieuDe.length > 12 ? ' dai' : ''}`} aria-label={`${props.tieuDe}. Nghe hướng dẫn`} onClick={() => doc(props.loi)}>
      {props.hinh && <span className="hinh-tieu-de" aria-hidden>{props.hinh}</span>}
      <span className="chu-tieu-de">{props.tieuDe}</span>
      <span className="loa-tieu-de" aria-hidden><BieuTuong ten="loa" /></span>
    </button>
  )
}

/** Nút loa: đọc lại. */
export function NutLoa(props: { noiDung: string | Nhip[]; nhan?: string }) {
  return (
    <button type="button" className="nut-tron loa" aria-label={props.nhan ?? 'Nghe lại'} onClick={() => doc(props.noiDung)}>
      <BieuTuong ten="loa" />
    </button>
  )
}

/** Tên dấu đọc cho người lớn/trình đọc màn hình. */
const TEN_DAU: Record<string, string> = {
  ngang: 'không dấu', huyen: 'dấu huyền', sac: 'dấu sắc', hoi: 'dấu hỏi', nga: 'dấu ngã', nang: 'dấu nặng',
}

/**
 * Dấu thanh đứng riêng, không kèm chữ a (kèm chữ a dễ làm bé tưởng phải chọn "à", "á").
 * Vẽ bằng SVG nét đậm để dấu nặng, dấu hỏi to rõ như nhau trên điện thoại, không phụ thuộc phông.
 * Thanh ngang không có dấu: vòng tròn nét đứt ◌, cùng cách hiện "không có âm đầu".
 */
export function DauThanh(props: { thanh: string }) {
  const net = { fill: 'none', stroke: 'currentColor', strokeWidth: 3.4, strokeLinecap: 'round', strokeLinejoin: 'round' } as const
  const hinh: Record<string, ReactNode> = {
    ngang: <circle cx="12" cy="12" r="7" fill="none" stroke="currentColor" strokeWidth="2.2" strokeDasharray="3.2 2.6" opacity="0.55" />,
    huyen: <path d="M8.5 5 L15.5 19" {...net} />,
    sac: <path d="M15.5 5 L8.5 19" {...net} />,
    hoi: <path d="M8 8.2 A4.2 4.2 0 1 1 13.4 12.2 Q12 12.8 12 14.2 V18" {...net} />,
    nga: <path d="M3.5 14.5 C5.5 8.5 9 8.5 12 12 S18.5 15.5 20.5 9.5" {...net} />,
    nang: <circle cx="12" cy="12" r="3.6" fill="currentColor" />,
  }
  return (
    <svg className="dau-thanh" viewBox="0 0 24 24" role="img" aria-label={TEN_DAU[props.thanh]}>
      {hinh[props.thanh]}
    </svg>
  )
}

/** Prop `lui` của KhungMan khi trò mở từ trang chọn màn. */
export const nutLui = (ve: (() => void) | undefined) => ve && { nhan: 'Chọn màn', ve }

/** Nút quay về danh sách trò ghép vần. */
export function NutVeGhepVan(props: { di: Di }) {
  return <button type="button" className="nut-tron" aria-label="Các trò ghép vần" onClick={() => { dungDoc(); props.di('ghep-van') }}>🧩</button>
}

/** Màn xong lượt: sao và nút chơi lại. */
export function HoanThanh(props: { di: Di; tieuDe: string; sao: number; choiLai: () => void; ben?: ReactNode; lui?: { nhan: string; ve: () => void } }) {
  return (
    <KhungMan di={props.di} tieuDe={props.tieuDe} ben={props.ben} lui={props.lui}>
      <section className="hoan-thanh">
        <p className="sao-lon">{props.sao > 0 ? '⭐'.repeat(Math.min(props.sao, 10)) : '📖'}</p>
        <button type="button" className="nut-chinh" aria-label="Chơi lại" onClick={props.choiLai}><BieuTuong ten="choi-lai" /></button>
      </section>
    </KhungMan>
  )
}
/**
 * GĐ3.3: dãy icon bước — bé chưa đọc chữ vẫn biết còn mấy bước.
 * Bước có `loi` thì chạm được: app đọc tên bước và việc cần làm (không chuyển bước).
 */
export function ThanhBuoc(props: { buoc: { id: string; icon: string; ten?: string; loi?: string }[]; iBuoc: number }) {
  return (
    <p className="nut-buoc" aria-label={`Bước ${props.iBuoc + 1} trên ${props.buoc.length}`}>
      {props.buoc.map((b, i) => {
        const lop = i < props.iBuoc ? 'xong' : i === props.iBuoc ? 'dang' : ''
        return b.loi
          ? <button key={`${b.id}-${i}`} type="button" className={lop} aria-label={b.ten ?? b.loi}
              onClick={() => doc([...(b.ten ? [b.ten] : []), b.loi!])}>{b.icon}</button>
          : <span key={`${b.id}-${i}`} className={lop}>{b.icon}</span>
      })}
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
