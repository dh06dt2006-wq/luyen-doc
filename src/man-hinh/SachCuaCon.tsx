import { useEffect, useMemo, useState } from 'react'
import '../doc-truyen.css'
import '../sach-nho.css'
import { doc, dungDoc, loiKhen, rung } from '../am-thanh.ts'
import type { DuLieuApp } from '../du-lieu.ts'
import { taoTraCuu } from '../engine/noi-dung.ts'
import { useCaiDat } from '../logic/cai-dat.ts'
import { loiChuaMo } from '../logic/lo-trinh.ts'
import { keSach, type SachNho } from '../logic/sach-nho.ts'
import { ghiSachDaDoc, useTienDo } from '../logic/tien-do.ts'
import { cacSachNoi, type SachNoi } from '../logic/sach-noi.ts'
import { BieuTuong } from './BieuTuong.tsx'
import { KhungMan, type Di } from './chung.tsx'
import { NgheSach, ThuSach } from './SachNoi.tsx'
import { TrangSach } from './TrangSach.tsx'

/** Sách của con: kệ sách nhỏ chỉ dùng chữ đã học, bé tự đọc (logic/sach-nho.ts). */
export function SachCuaCon(props: { dl: DuLieuApp; di: Di }) {
  const td = useTienDo()
  const cd = useCaiDat()
  const loTrinh = props.dl.loTrinh[td.loTrinh] ?? Object.values(props.dl.loTrinh)[0] ?? []
  const traCuu = useMemo(() => taoTraCuu(props.dl.tieng), [props.dl.tieng])
  const ke = useMemo(() => keSach(loTrinh, traCuu, td.baiDaXong, cd.hocTheoLoTrinh), [loTrinh, traCuu, td.baiDaXong, cd.hocTheoLoTrinh])
  const [dangDoc, setDangDoc] = useState<SachNho>()
  const [dangThu, setDangThu] = useState<SachNho>()
  const [dangNghe, setDangNghe] = useState<{ noi: SachNoi; choTruoc?: boolean }>()
  const [sachNoi, setSachNoi] = useState<SachNoi[]>([])
  useEffect(() => () => dungDoc(), [])
  const oKe = !dangDoc && !dangThu && !dangNghe
  useEffect(() => { if (oKe) cacSachNoi().then(setSachNoi) }, [oKe])
  const veKe = () => { dungDoc(); setDangDoc(undefined); setDangThu(undefined); setDangNghe(undefined) }

  if (dangNghe) {
    const { noi, choTruoc } = dangNghe
    return <NgheSach noi={noi} choTruoc={choTruoc} di={props.di} ve={veKe} thuLai={() => { setDangNghe(undefined); setDangThu(noi.sach) }} />
  }
  if (dangThu) return <ThuSach key={dangThu.id} sach={dangThu} di={props.di} ve={veKe} nghe={(noi) => { setDangThu(undefined); setDangNghe({ noi, choTruoc: true }) }} />
  if (dangDoc) return <DocSach key={dangDoc.id} sach={dangDoc} di={props.di} ve={veKe} thu={() => { setDangThu(dangDoc); setDangDoc(undefined) }} />

  return (
    <KhungMan di={props.di} tieuDe="Sách của con">
      {sachNoi.length > 0 && (
        <>
          <h2 className="sn-ke">🎧 Sách nói của con</h2>
          <nav className="dt-luoi" aria-label="Sách nói của con">
            {sachNoi.map((noi) => (
              <button key={noi.sach.id} type="button" className="dt-bia sn-noi" aria-label={`Nghe con đọc ${noi.sach.ten}`} onClick={() => { rung(); setDangNghe({ noi }) }}>
                <span className="dt-bia-hinh" aria-hidden>{noi.sach.bia}</span>
                <span className="dt-bia-ten">{noi.sach.ten}</span>
              </button>
            ))}
          </nav>
          <h2 className="sn-ke">📗 Sách để đọc</h2>
        </>
      )}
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
function DocSach(props: { sach: SachNho; di: Di; ve: () => void; thu: () => void }) {
  const { sach } = props
  const [so, setSo] = useState(0)
  const [xong, setXong] = useState<{ lanDau: boolean }>()
  const toi = (s: number) => {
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
          <button type="button" className="sn-moi" onClick={() => { rung(); doc('Con bấm micro rồi đọc to nhé'); props.thu() }}>
            <span aria-hidden>🎙️</span>
            <span>Thu thành sách nói<small>Con đọc to, app giữ lại giọng con</small></span>
          </button>
        </section>
      </KhungMan>
    )
  }

  const cuoi = so === sach.trang.length - 1
  return (
    <KhungMan {...khung} lop="man-doc-truyen">
      <TrangSach key={so} sach={sach} so={so} />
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
