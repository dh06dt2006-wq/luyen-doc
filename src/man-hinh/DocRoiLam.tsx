import { useEffect, useMemo, useState } from 'react'
import '../doc-truyen.css'
import '../sach-nho.css'
import { doc, dungDoc, loiKhen, rung } from '../am-thanh.ts'
import type { DuLieuApp } from '../du-lieu.ts'
import { taoTraCuu } from '../engine/noi-dung.ts'
import { useCaiDat } from '../logic/cai-dat.ts'
import { baiMoDocRoiLam, chonCauLam, SO_CAU_LAM } from '../logic/doc-roi-lam.ts'
import { loiChuaMo } from '../logic/lo-trinh.ts'
import { ghiDaLam, layTienDo, themSao, useTienDo } from '../logic/tien-do.ts'
import { BieuTuong } from './BieuTuong.tsx'
import { KhungMan, type Di } from './chung.tsx'
import { CauDoc } from './TrangSach.tsx'

/** Bé tự đọc một câu lệnh rồi làm theo; ba mẹ chạm 👍 khi bé làm xong. Không có nút "sai". */
export function DocRoiLam(props: { dl: DuLieuApp; di: Di }) {
  const cd = useCaiDat()
  const td = useTienDo()
  const loTrinh = props.dl.loTrinh[td.loTrinh] ?? Object.values(props.dl.loTrinh)[0] ?? []
  const traCuu = useMemo(() => taoTraCuu(props.dl.tieng), [props.dl.tieng])
  const chon = () => { const t = layTienDo(); return chonCauLam(loTrinh, traCuu, t.baiDaXong, !cd.hocTheoLoTrinh, t.daLam) }
  const [ds, setDs] = useState(chon)
  const [so, setSo] = useState(0)
  const [lamXong, setLamXong] = useState(false)
  useEffect(() => () => dungDoc(), [])

  if (ds.length < SO_CAU_LAM) {
    const bai = baiMoDocRoiLam(loTrinh, traCuu)
    return (
      <KhungMan di={props.di} tieuDe="Đọc rồi làm">
        <section className="hoan-thanh">
          <p className="sn-bia-to" aria-hidden>🔒</p>
          <button type="button" className="nut-chinh" onClick={() => doc(loiChuaMo(bai))}><BieuTuong ten="loa" /> {bai ? `Mở sau bài ${bai}` : 'Chưa mở'}</button>
        </section>
      </KhungMan>
    )
  }

  if (so >= ds.length) {
    return (
      <KhungMan di={props.di} tieuDe="Đọc rồi làm">
        <section className="hoan-thanh">
          <p className="dt-het">⭐ Con đọc và làm được hết rồi!</p>
          <ul className="drl-da-lam">{ds.map((c) => <li key={c.id}><span aria-hidden>{c.hinh}</span> {c.cau}</li>)}</ul>
          <div className="dt-dieu-huong">
            <button type="button" className="nut-chinh" aria-label="Làm thêm" onClick={() => { dungDoc(); setDs(chon()); setSo(0) }}><BieuTuong ten="choi-lai" /></button>
          </div>
        </section>
      </KhungMan>
    )
  }

  const c = ds[so]
  const duoc = () => {
    rung([20, 40, 20])
    ghiDaLam(c.id)
    setLamXong(true)
    doc([loiKhen(), c.cau])
  }
  const tiep = () => {
    rung()
    dungDoc()
    setLamXong(false)
    setSo(so + 1)
    if (so + 1 >= ds.length) { themSao(1); doc([loiKhen(), 'Con đọc và làm được hết rồi']) }
  }
  return (
    <KhungMan di={props.di} tieuDe="Đọc rồi làm">
      <section key={c.id} className="dt-trang sn-trang">
        <p className={`sn-bia-to ${lamXong ? 'drl-hien' : ''}`} aria-hidden>{lamXong ? c.hinh : '🤸'}</p>
        <CauDoc cau={[c.cau]} />
      </section>
      <span className="dt-so-trang" aria-label={`Câu ${so + 1} trên ${ds.length}`}>
        {ds.map((x, i) => <i key={x.id} className={i === so ? 'dang' : i < so ? 'xong' : ''} />)}
      </span>
      <nav className="dt-dieu-huong dt-thanh-duoi">
        {lamXong
          ? <button type="button" className="nut-chinh" aria-label="Tiếp" onClick={tiep}><BieuTuong ten="tiep" /></button>
          : <button type="button" className="nut-chinh dt-nut-doc" onClick={duoc}>👍 Bé làm được rồi</button>}
      </nav>
      <p className="ghi-chu-nho">{lamXong ? '\u00a0' : 'Bé tự đọc rồi làm theo. Chữ nào khó thì chạm vào để nghe.'}</p>
    </KhungMan>
  )
}
