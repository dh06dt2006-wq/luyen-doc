import { useEffect, useMemo, useRef, useState } from 'react'
import { doc, dungDoc, loiKhen, rung } from '../am-thanh.ts'
import type { DuLieuApp } from '../du-lieu.ts'
import { taoTraCuu, type TuCoHinh } from '../engine/noi-dung.ts'
import { layHoSoHienTai } from '../logic/ho-so.ts'
import { cacBuocOn, loiMau, type BuocOn, type CauOn, type KhoOn } from '../logic/on-tap.ts'
import { ghiOnHinh } from '../logic/tien-do.ts'
import { AnhTu, ThanhBuoc } from './chung.tsx'
import { BieuTuong } from './BieuTuong.tsx'
import { MiengNoi } from './MiengNoi.tsx'
import '../on-tap.css'

/** Bé ngồi yên ở bước chỉ hình bấy lâu thì app hỏi lại một lần. */
const CHO_HOI_LAI = 8000

const BUOC: Record<BuocOn, { icon: string; ten: string; loi: string }> = {
  nghe: { icon: '👂', ten: 'Nghe', loi: 'Con nghe lại nhé' },
  chi: { icon: '👉', ten: 'Chỉ', loi: 'Con nghe rồi chỉ vào tranh đúng nhé' },
  noi: { icon: '🗣️', ten: 'Nói', loi: 'Con nói theo nhé' },
}

/** Kho hình và tên âm lấy từ dữ liệu app. */
export function khoOnTu(dl: DuLieuApp): KhoOn {
  const tenAm = new Map<string, string>()
  for (const c of dl.chuCai) tenAm.set(c.chu, c.tenAm)
  for (const a of dl.amDau) if (a.am) tenAm.set(a.am, a.tenDoc)
  return { tenAm, tuCoHinh: dl.tuCoHinh, traCuu: taoTraCuu(dl.tieng) }
}

/** Hình của câu ôn; mục không có hình thì hiện chữ. */
function HinhOn(props: { c: CauOn }) {
  return props.c.tu ? <AnhTu tu={props.c.tu.tu} emoji={props.c.tu.hinh} /> : <span className="on-chu-thay-hinh">{props.c.dich.hien}</span>
}

/**
 * Ôn bằng hình: đi lần lượt từng câu, mỗi câu 👂 Nghe → 👉 Chỉ → 🗣️ Nói theo.
 * `trongBai`: nằm trong bài học, đã có thanh chặng ở trên nên thu gọn hơn trên điện thoại.
 * Mỗi màn chỉ có một việc và nút rất to. Hàng ô trên cùng: xong câu nào hiện hình câu đó.
 */
export function OnHinh(props: { cau: CauOn[]; trongBai?: boolean; xong: () => void }) {
  const { cau } = props
  const chuaNoi = layHoSoHienTai().chuaNoi
  const [i, setI] = useState(0)
  const [iBuoc, setIBuoc] = useState(0)
  const tuLam = useRef(true)
  const daXong = useRef(false)
  const c = cau[i]
  const cacBuoc = useMemo(() => (c ? cacBuocOn(c, chuaNoi) : []), [c, chuaNoi])
  const buoc = cacBuoc[iBuoc]

  useEffect(() => { if (!cau.length) props.xong() }, [])
  useEffect(() => () => dungDoc(), [])

  if (!c) return null

  const tiep = () => {
    if (daXong.current) return
    rung()
    if (iBuoc + 1 < cacBuoc.length) { setIBuoc(iBuoc + 1); return }
    ghiOnHinh(c.dich.khoa, tuLam.current && cacBuoc.includes('chi'))
    tuLam.current = true
    if (i + 1 < cau.length) { setI(i + 1); setIBuoc(0) }
    else { daXong.current = true; props.xong() }
  }

  return (
    <section className={`on-hinh${props.trongBai ? ' trong-bai' : ''}`}>
      <div className="on-hang-xong" role="img" aria-label={`Hình ${i + 1} trên ${cau.length}`}>
        {cau.map((x, j) => (
          <span key={x.dich.khoa} className={j < i ? 'xong' : j === i ? 'dang' : ''}>{j < i && <HinhOn c={x} />}</span>
        ))}
      </div>
      <ThanhBuoc iBuoc={iBuoc} buoc={cacBuoc.map((b) => ({ id: b, ...BUOC[b] }))} />
      {buoc === 'chi'
        ? <ChiHinh key={i} c={c} xong={(dungNgay) => { tuLam.current = dungNgay; tiep() }} />
        : <NgheNoi key={`${i}-${buoc}`} c={c} noi={buoc === 'noi'} tiep={tiep} />}
    </section>
  )
}

/** 👂 Nghe và 🗣️ Nói theo: một hình to, khuôn mặt nói mẫu, nút đi tiếp. Chạm hình để nghe lại. */
function NgheNoi(props: { c: CauOn; noi: boolean; tiep: () => void }) {
  const { c, noi } = props
  const [docXong, setDocXong] = useState(false)
  const docMau = () => {
    let song = true
    doc(noi ? ['Con nói theo nhé', ...loiMau(c)] : loiMau(c)).then(() => { if (song) setDocXong(true) })
    return () => { song = false }
  }
  useEffect(docMau, [])
  const { tu, dich } = c
  return (
    <>
      <div className="on-giua">
        <button type="button" className="on-the" aria-label={`Nghe lại ${loiMau(c).join(', ')}`} onClick={() => { rung(); doc(loiMau(c)) }}>
          <span className="on-hinh-to"><HinhOn c={c} /></span>
          {tu && <span className="on-chu">{dich.loai !== 'tieng' && <b>{dich.hien}</b>}{tu.tu}</span>}
          <span className="on-loa" aria-hidden><BieuTuong ten="loa" /></span>
        </button>
        <MiengNoi lop="to" />
      </div>
      <button type="button" className={`nut-chinh on-tiep ${docXong ? 'moi-bam' : ''}`} aria-label="Tiếp" onClick={props.tiep}><BieuTuong ten="tiep" /></button>
    </>
  )
}

/** 👉 Chỉ: hai hình to. Chạm nhầm thì hình đó mờ đi, app nói lại và hình đúng sáng lên. */
function ChiHinh(props: { c: CauOn; xong: (dungNgay: boolean) => void }) {
  const { c } = props
  const dich = c.tu!.tu
  const hoi = ['Con tìm', dich]
  const [nham, setNham] = useState<string>()
  const [dung, setDung] = useState(false)
  const song = useRef(true)
  useEffect(() => { song.current = true; doc(hoi); return () => { song.current = false } }, [])
  useEffect(() => {
    if (dung || nham) return
    const h = setTimeout(() => doc(hoi), CHO_HOI_LAI)
    return () => clearTimeout(h)
  }, [dung, nham])

  const cham = (t: TuCoHinh) => {
    if (dung || t.tu === nham) return
    if (t.tu !== dich) { setNham(t.tu); doc(['Đây là', t.tu, ...hoi]); return }
    setDung(true)
    rung([20, 40, 20])
    doc([loiKhen(), dich]).then(() => { if (song.current) props.xong(!nham) })
  }
  return (
    <>
      <div className="on-hai-hinh">
        {c.luaChon.map((t) => (
          <button key={t.tu} type="button" aria-label={t.tu} disabled={t.tu === nham} onClick={() => cham(t)}
            className={`o-hinh ${t.tu === nham || (dung && t.tu !== dich) ? 'mo-di' : ''} ${dung && t.tu === dich ? 'dung' : ''} ${nham && !dung && t.tu === dich ? 'goi-y' : ''}`}>
            <AnhTu tu={t.tu} emoji={t.hinh} />
          </button>
        ))}
      </div>
      <button type="button" className="nut-chinh on-tiep on-nghe-lai" aria-label="Nghe lại" onClick={() => doc(hoi)}><BieuTuong ten="loa" /></button>
    </>
  )
}
