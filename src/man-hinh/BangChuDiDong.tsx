import '../bang-chu.css'
import { useEffect, useMemo, useState } from 'react'
import { doc, dungDoc, loiKhen, rung } from '../am-thanh.ts'
import type { DuLieuApp } from '../du-lieu.ts'
import type { ThanhId } from '../engine/thanh.ts'
import { chuDaHoc, docTu, dungTu, tachAmTiet, tuDeGhep, type AmTiet } from '../logic/bang-chu.ts'
import { useTienDo } from '../logic/tien-do.ts'
import { AnhTu, DauThanh, KhungMan, NutVeGhepVan, type Di } from './chung.tsx'
import { BieuTuong } from './BieuTuong.tsx'

const THANH: ThanhId[] = ['ngang', 'huyen', 'sac', 'hoi', 'nga', 'nang']
const MOI = (): AmTiet[] => [{ chu: [], thanh: 'ngang' }]

/**
 * Bảng chữ di động (Montessori PR 5). Hai chế độ:
 *  - Tự ghép: bé xếp chữ tuỳ ý (tên mình, ba, mẹ…), chạm 🔊 để app đánh vần và đọc.
 *    Ghép chưa thành tiếng thì app đọc từng âm, không chê.
 *  - Nghe rồi ghép: app đọc một từ có hình, bé ghép, chạm ✅ để xem.
 * Chữ màu như học cụ Montessori: nguyên âm xanh, phụ âm hồng. Chữ chưa học vẫn dùng được, hiện nhạt hơn.
 */
export function BangChuDiDong(props: { dl: DuLieuApp; di: Di }) {
  const { dl } = props
  const td = useTienDo()
  const dsBai = dl.loTrinh[td.loTrinh] ?? Object.values(dl.loTrinh)[0] ?? []
  const daHoc = useMemo(() => chuDaHoc(dsBai, td.baiDaXong), [dsBai, td.baiDaXong])
  const kho = useMemo(() => tuDeGhep(dl, daHoc), [dl, daHoc])
  const nguyenAm = dl.chuCai.filter((c) => c.loai === 'nguyen_am')
  const phuAm = dl.chuCai.filter((c) => c.loai === 'phu_am')

  const [che, setChe] = useState<'tu-do' | 'nghe'>('tu-do')
  const [ds, setDs] = useState<AmTiet[]>(MOI)
  const [de, setDe] = useState<{ tu: string; hinh: string }>()
  const [soLanThu, setSoLanThu] = useState(0)
  const [dungRoi, setDungRoi] = useState(false)
  const kq = useMemo(() => docTu(dl, ds), [dl, ds])
  const dapAn = de ? tachAmTiet(dl, de.tu) : undefined

  const deMoi = () => {
    const d = kho[Math.floor(Math.random() * kho.length)]
    setDe(d); setDs(MOI()); setSoLanThu(0); setDungRoi(false)
    if (d) doc(['Con ghép chữ', d.tu])
  }
  useEffect(() => {
    if (che === 'nghe') deMoi()
    else { setDe(undefined); setDs(MOI()); doc('Con xếp chữ thành tiếng nhé') }
  }, [che])

  const cuoi = ds[ds.length - 1]
  const capNhatCuoi = (am: AmTiet) => setDs([...ds.slice(0, -1), am])
  const themChu = (chu: string, tenAm: string) => {
    if (dungRoi || cuoi.chu.length >= 7) return
    rung(10)
    doc(tenAm)
    capNhatCuoi({ ...cuoi, chu: [...cuoi.chu, chu] })
  }
  const datThanh = (t: ThanhId) => {
    if (dungRoi || !cuoi.chu.length) return
    rung(10)
    doc(t === 'ngang' ? 'không dấu' : `dấu ${dl.thanh.find((x) => x.id === t)?.ten ?? ''}`)
    capNhatCuoi({ ...cuoi, thanh: t })
  }
  const tiengMoi = () => { if (cuoi.chu.length && ds.length < 4 && !dungRoi) setDs([...ds, { chu: [], thanh: 'ngang' }]) }
  const xoaCuoi = () => {
    if (dungRoi) return
    if (cuoi.chu.length) capNhatCuoi({ ...cuoi, chu: cuoi.chu.slice(0, -1) })
    else if (ds.length > 1) setDs(ds.slice(0, -1))
  }
  const bamChu = (i: number, k: number) => {
    if (dungRoi) return
    // Chạm một chữ trên thảm: bỏ chữ đó ra.
    setDs(ds.map((a, j) => (j === i ? { ...a, chu: a.chu.filter((_, x) => x !== k) } : a)))
  }
  const doc1 = () => { if (kq.nhip.length) doc(kq.nhip) }

  const kiemTra = () => {
    if (!dapAn || !de || dungRoi) return
    if (dungTu(ds, dapAn)) {
      setDungRoi(true)
      rung([20, 40, 20])
      doc([...kq.nhip, loiKhen()])
      return
    }
    setSoLanThu(soLanThu + 1)
    doc([...(kq.nhip.length ? ['Con ghép được', ...kq.nhip] : []), 'Mình nghe lại nhé', de.tu])
  }

  const chonChe = (
    <div className="bc-che" role="group" aria-label="Chế độ">
      <button type="button" className={che === 'tu-do' ? 'dang-chon' : ''} aria-pressed={che === 'tu-do'} onClick={() => { dungDoc(); setChe('tu-do') }}>✋ Tự ghép</button>
      <button type="button" className={che === 'nghe' ? 'dang-chon' : ''} aria-pressed={che === 'nghe'} onClick={() => { dungDoc(); setChe('nghe') }}>👂 Nghe rồi ghép</button>
    </div>
  )

  return (
    <KhungMan di={props.di} tieuDe="Bảng chữ di động" ben={<NutVeGhepVan di={props.di} />} lop="bang-chu">
      {chonChe}
      {che === 'nghe' && de && (
        <div className="bc-de">
          <button type="button" className="o-hinh bc-hinh-de" aria-label={`Nghe lại ${de.tu}`} onClick={() => doc(de.tu)}>
            <AnhTu tu={de.tu} emoji={de.hinh} />
          </button>
          {soLanThu >= 2 && !dungRoi && dapAn && <p className="bc-goi-y" aria-label="Gợi ý">{de.tu}</p>}
        </div>
      )}

      <div className={`bc-tham ${dungRoi ? 'dung' : ''}`} aria-label="Thảm ghép chữ">
        {ds.map((a, i) => (
          <span key={i} className={`bc-am-tiet ${i === ds.length - 1 ? 'dang' : ''}`}>
            {a.thanh !== 'ngang' && <span className="bc-dau"><DauThanh thanh={a.thanh} /></span>}
            {a.chu.map((c, k) => (
              <button key={k} type="button" className={`bc-chu ${nguyenAm.some((x) => x.chu === c) ? 'nguyen-am' : 'phu-am'}`}
                aria-label={`Bỏ chữ ${c}`} onClick={() => bamChu(i, k)}>{c}</button>
            ))}
            {!a.chu.length && <span className="bc-trong" aria-hidden>_</span>}
          </span>
        ))}
      </div>

      <div className="bc-ket-qua" aria-live="polite">
        {kq.hinh && <span className="bc-hinh"><AnhTu tu={kq.viet} emoji={kq.hinh} /></span>}
        {kq.hopLe && <span className="bc-viet">{kq.viet}</span>}
      </div>

      <div className="bc-nut">
        <button type="button" className="nut-tron" aria-label="Đọc" onClick={doc1}><BieuTuong ten="loa" /></button>
        <button type="button" className="nut-tron" aria-label="Tiếng mới" onClick={tiengMoi}>␣</button>
        <button type="button" className="nut-tron" aria-label="Xoá chữ cuối" onClick={xoaCuoi}>⌫</button>
        <button type="button" className="nut-tron" aria-label="Xoá hết" onClick={() => { setDs(MOI()); setDungRoi(false) }}>🧽</button>
        {che === 'nghe' && (dungRoi
          ? <button type="button" className="nut-chinh" aria-label="Từ khác" onClick={deMoi}><BieuTuong ten="tiep" /></button>
          : <button type="button" className="nut-chinh" aria-label="Xem đúng chưa" onClick={kiemTra}>✅</button>)}
      </div>

      <div className="bc-khay" aria-label="Hộp chữ">
        <div className="bc-hang">
          {nguyenAm.map((c) => (
            <button key={c.chu} type="button" className={`bc-chu nguyen-am ${daHoc.has(c.chu) ? '' : 'chua-hoc'}`}
              aria-label={c.chu} onClick={() => themChu(c.chu, c.tenAm)}>{c.chu}</button>
          ))}
        </div>
        <div className="bc-hang">
          {phuAm.map((c) => (
            <button key={c.chu} type="button" className={`bc-chu phu-am ${daHoc.has(c.chu) ? '' : 'chua-hoc'}`}
              aria-label={c.chu} onClick={() => themChu(c.chu, c.tenAm)}>{c.chu}</button>
          ))}
        </div>
        <div className="bc-hang">
          {THANH.map((t) => (
            <button key={t} type="button" className={`bc-chu thanh ${cuoi.thanh === t ? 'dang-chon' : ''}`}
              aria-label={t === 'ngang' ? 'Không dấu' : `Dấu ${dl.thanh.find((x) => x.id === t)?.ten ?? t}`} onClick={() => datThanh(t)}>
              <DauThanh thanh={t} />
            </button>
          ))}
        </div>
      </div>
    </KhungMan>
  )
}
