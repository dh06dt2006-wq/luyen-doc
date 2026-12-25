import { useMemo, useState } from 'react'
import { doc } from '../am-thanh.ts'
import type { DuLieuApp } from '../du-lieu.ts'
import { docSo } from '../logic/doc-so.ts'
import { chuaDonVi } from '../logic/mo-khoa.ts'
import { datBaiDaXong, layTienDo } from '../logic/tien-do.ts'
import { tachTieng } from '../engine/noi-dung.ts'
import { KhungMan, type Di } from './chung.tsx'
import { BieuTuong } from './BieuTuong.tsx'

/**
 * GĐ5.4 — Kiểm tra xếp lớp: giáo viên lật từng bài, bấm Biết/Chưa biết cho
 * đơn vị mới của bài. Gặp bài có đơn vị "Chưa biết" → app gợi ý đặt bài trước đó
 * làm điểm bắt đầu (giáo viên vẫn chỉnh tay được trong khu người lớn).
 */
export function XepLop(props: { dl: DuLieuApp; di: Di }) {
  const td = layTienDo()
  const dsBai = props.dl.loTrinh[td.loTrinh] ?? []
  const [iBai, setIBai] = useState(0)
  const [chuaBiet, setChuaBiet] = useState<Set<number>>(new Set())
  const [daKetLuan, setDaKetLuan] = useState<number>()
  const bai = dsBai[iBai]

  const donVi = useMemo(() => {
    if (!bai) return [] as string[]
    const traCuu = new Map(props.dl.tieng.map((t) => [t.tieng, t]))
    const donViBai = { amDau: bai.amDauMoi, van: bai.vanMoi, chu: bai.chuMoi }
    const tuMau = props.dl.tuCoHinh.map((t) => t.tu).concat(bai.tuKhoa)
    const coDonVi = new Set<string>()
    for (const tu of tuMau) {
      for (const tieng of tachTieng(tu)) {
        const t = traCuu.get(tieng)
        if (t && chuaDonVi(t, tieng, donViBai)) coDonVi.add(tieng)
      }
    }
    return [...coDonVi].slice(0, 6)
  }, [bai, props.dl])

  const biet = () => {
    doc(['Bài', docSo(bai?.bai ?? iBai + 1), 'biết rồi'])
    if (iBai + 1 < dsBai.length) setIBai(iBai + 1)
    else ketLuan(dsBai.length)
  }
  const chua = () => {
    const moi = new Set(chuaBiet).add(iBai)
    setChuaBiet(moi)
    ketLuan(iBai)
  }
  const ketLuan = (viTriChuaBietDauTien: number) => {
    const deNghi = Math.max(0, dsBai[viTriChuaBietDauTien - 1]?.bai ?? 0)
    setDaKetLuan(deNghi)
    datBaiDaXong(deNghi)
    doc(['Bé bắt đầu từ bài', docSo(deNghi + 1)])
  }

  if (daKetLuan !== undefined) {
    return (
      <KhungMan di={props.di} tieuDe="Xếp lớp">
        <section className="the-xep-lop">
          <p>Bé nên bắt đầu từ <strong>bài {daKetLuan + 1}</strong> (đã đặt sẵn — chỉnh tay được trong khu người lớn).</p>
          <p className="ghi-chu-nmo">Kiểm tra được {chuaBiet.size === 0 ? 'tất cả các bài' : `${iBai + 1} bài đầu`} — có thể bấm <BieuTuong ten="choi-lai" /> làm lại.</p>
          <div className="hang-nut">
            <button type="button" className="nut-chinh" onClick={() => { setIBai(0); setChuaBiet(new Set()); setDaKetLuan(undefined) }}><BieuTuong ten="choi-lai" /></button>
            <button type="button" className="nut-phu" onClick={() => props.di('nguoi-lon')}>Về khu người lớn</button>
          </div>
        </section>
      </KhungMan>
    )
  }
  if (!bai) return <KhungMan di={props.di} tieuDe="Xếp lớp"><p>Lộ trình trống.</p></KhungMan>

  return (
    <KhungMan di={props.di} tieuDe={`Xếp lớp — bài ${bai.bai}`}>
      <section className="the-xep-lop">
        <p className="ghi-chu-nmo">Bé đọc được những tiếng dưới đây không?</p>
        <div className="luoi-lua-chon">
          {donVi.map((tv) => <span key={tv} className="o-chu to">{tv}</span>)}
          {donVi.length === 0 && <span className="ghi-chu-nmo">(bài này không có tiếng mẫu)</span>}
        </div>
        <div className="hang-nut" style={{ marginTop: 16 }}>
          <button type="button" className="nut-chinh" aria-label="Biết rồi" onClick={biet}>✓ Biết</button>
          <button type="button" className="nut-phu" aria-label="Chưa biết" onClick={chua}>✗ Chưa</button>
        </div>
        <p className="ghi-chu-nmo">{iBai + 1}/{dsBai.length} bài</p>
      </section>
    </KhungMan>
  )
}
