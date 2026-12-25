import { useEffect, useMemo, useRef, useState } from 'react'
import '../doc-truyen.css'
import '../sach-nho.css'
import { doc, dungDoc, loiKhen, rung } from '../am-thanh.ts'
import type { DuLieuApp } from '../du-lieu.ts'
import { taoTraCuu } from '../engine/noi-dung.ts'
import { useCaiDat } from '../logic/cai-dat.ts'
import { loiChuaMo } from '../logic/lo-trinh.ts'
import { keSach, type SachNho } from '../logic/sach-nho.ts'
import { ghiSachDaDoc, useTienDo } from '../logic/tien-do.ts'
import { gomCum, tachCau } from '../logic/truyen.ts'
import { BieuTuong } from './BieuTuong.tsx'
import { CanhTruyen } from './CanhTruyen.tsx'
import { KhungMan, type Di } from './chung.tsx'

/** Sách của con: kệ sách nhỏ chỉ dùng chữ đã học, bé tự đọc (logic/sach-nho.ts). */
export function SachCuaCon(props: { dl: DuLieuApp; di: Di }) {
  const td = useTienDo()
  const cd = useCaiDat()
  const loTrinh = props.dl.loTrinh[td.loTrinh] ?? Object.values(props.dl.loTrinh)[0] ?? []
  const traCuu = useMemo(() => taoTraCuu(props.dl.tieng), [props.dl.tieng])
  const ke = useMemo(() => keSach(loTrinh, traCuu, td.baiDaXong, cd.hocTheoLoTrinh), [loTrinh, traCuu, td.baiDaXong, cd.hocTheoLoTrinh])
  const [dangDoc, setDangDoc] = useState<SachNho>()
  useEffect(() => () => dungDoc(), [])

  if (dangDoc) return <DocSach key={dangDoc.id} sach={dangDoc} di={props.di} ve={() => { dungDoc(); setDangDoc(undefined) }} />

  return (
    <KhungMan di={props.di} tieuDe="Sách của con">
      <nav className="dt-luoi" aria-label="Sách của con">
        {ke.map(({ sach, bai, mo }) => mo ? (
          <button key={sach.id} type="button" className={`dt-bia ${td.sachDaDoc[sach.id] ? 'xong' : ''}`}
            aria-label={`${sach.ten}${td.sachDaDoc[sach.id] ? ', đã đọc' : ''}`}
            onClick={() => { rung(); doc(['Con tự đọc nhé', 'Chữ nào khó thì con chạm vào']); setDangDoc(sach) }}>
            <span className="dt-bia-hinh" aria-hidden>{sach.bia}</span>
            <span className="dt-bia-ten">{sach.ten}</span>
            {td.sachDaDoc[sach.id] ? <span className="dt-dau" aria-hidden>⭐</span> : null}
          </button>
        ) : (
          <button key={sach.id} type="button" className="dt-bia sn-khoa" aria-label={`${sach.ten}, mở sau bài ${bai}`} onClick={() => doc(loiChuaMo(bai))}>
            <span className="dt-bia-hinh" aria-hidden>{sach.bia}</span>
            <span className="dt-bia-ten">🔒 Bài {bai}</span>
          </button>
        ))}
      </nav>
    </KhungMan>
  )
}

/** Đọc một cuốn: bé đọc trước, chạm chữ nào nghe chữ đó. App không tự đọc câu. */
function DocSach(props: { sach: SachNho; di: Di; ve: () => void }) {
  const { sach } = props
  const cd = useCaiDat()
  const [so, setSo] = useState(0)
  const [sang, setSang] = useState<number>()
  const [xong, setXong] = useState<{ lanDau: boolean }>()
  const lan = useRef(0)
  const trang = sach.trang[so]
  const tocDo = Math.min(cd.tocDoDoc, 0.65)

  const docChu = (i: number, chu: string) => {
    const cuaToi = ++lan.current
    setSang(i)
    doc(chu.toLowerCase(), { tocDo }).then(() => { if (cuaToi === lan.current) setSang(undefined) })
  }
  const toi = (s: number) => {
    lan.current++
    setSang(undefined)
    dungDoc()
    rung()
    if (s < 0) return
    if (s < sach.trang.length) { setSo(s); return }
    setXong({ lanDau: ghiSachDaDoc(sach.id) })
    doc([loiKhen(), 'Con tự đọc hết cuốn sách rồi'])
  }
  const khung = {
    di: props.di, tieuDe: sach.ten, lui: { nhan: 'Sách của con', ve: props.ve },
    huongDan: { hinh: '📗', loi: ['Con tự đọc nhé', 'Chữ nào khó thì con chạm vào'] },
  }

  if (xong) {
    return (
      <KhungMan {...khung}>
        <section className="hoan-thanh">
          <p className="sn-bia-to" aria-hidden>{sach.bia}</p>
          <p className="dt-het">⭐ Con tự đọc hết cuốn sách rồi!</p>
          {xong.lanDau && <p className="ghi-chu-nho">Con được thêm 1 sao</p>}
          <div className="dt-dieu-huong">
            <button type="button" className="nut-chinh" aria-label="Đọc lại" onClick={() => { dungDoc(); setXong(undefined); setSo(0) }}><BieuTuong ten="choi-lai" /></button>
            <button type="button" className="nut-chinh" aria-label="Sách khác" onClick={props.ve}>📗</button>
          </div>
        </section>
      </KhungMan>
    )
  }

  const cuoi = so === sach.trang.length - 1
  return (
    <KhungMan {...khung} lop="man-doc-truyen">
      <section key={so} className="dt-trang sn-trang">
        <CanhTruyen truyen={sach} trang={trang} khiCham={() => { lan.current++; setSang(undefined) }} />
        <p className="sn-cau">
          {trang.cau.flatMap((c) => gomCum(tachCau(c))).map(({ truoc, m, sau }, i) => {
            const chu = m.loai === 'chu' ? m.chu : m.tu
            return (
              <span key={i} className="dt-cum">
                {truoc && <span className="dt-dau-cau">{truoc}</span>}
                <button type="button" className={`dt-tu ${sang === i ? 'sang' : ''}`} onClick={() => docChu(i, chu)}>{chu}</button>
                {sau && <span className="dt-dau-cau">{sau}</span>}
              </span>
            )
          })}
        </p>
      </section>
      <span className="dt-so-trang" aria-label={`Trang ${so + 1} trên ${sach.trang.length}`}>
        {sach.trang.map((_, i) => <i key={i} className={i === so ? 'dang' : ''} />)}
      </span>
      <nav className="dt-dieu-huong dt-thanh-duoi">
        <button type="button" className="nut-tron" aria-label="Trang trước" disabled={so === 0} onClick={() => toi(so - 1)}><BieuTuong ten="lui" /></button>
        <button type="button" className="nut-chinh" aria-label={cuoi ? 'Con đọc xong' : 'Trang sau'} onClick={() => toi(so + 1)}><BieuTuong ten={cuoi ? 'xong' : 'tiep'} /></button>
      </nav>
    </KhungMan>
  )
}
