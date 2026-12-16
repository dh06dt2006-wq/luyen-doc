import { useState } from 'react'
import type { DuLieuApp } from '../du-lieu.ts'
import type { BaiHoc } from '../engine/noi-dung.ts'
import { theChoiCung } from '../logic/choi-cung.ts'

/** Ba thẻ "Chơi cùng ba mẹ" cho một bài (Montessori PR 8). Chữ cho ba mẹ đọc, app không đọc to. */
export function CacTheChoi(props: { dl: DuLieuApp; b: BaiHoc }) {
  const tenAm = (x: string) => props.dl.amDau.find((a) => a.am === x)?.tenDoc || props.dl.chuCai.find((c) => c.chu === x)?.tenAm || x
  return (
    <div className="the-choi-ds">
      {theChoiCung(props.b, tenAm).map((t) => (
        <article key={t.id} className={`the-choi ${t.id}`}>
          <h4><span aria-hidden>{t.bieuTuong}</span> {t.ten}</h4>
          <ul>{t.cach.map((c) => <li key={c}>{c}</li>)}</ul>
        </article>
      ))}
    </div>
  )
}

/** Nút ở cuối bài học: mở các thẻ để bé đưa cho ba mẹ. */
export function NutChoiCung(props: { dl: DuLieuApp; b: BaiHoc }) {
  const [mo, setMo] = useState(false)
  return (
    <>
      <button type="button" className="nut-choi-cung" onClick={() => setMo(true)}>👪 Chơi cùng ba mẹ</button>
      {mo && (
        <div className="modal-nen" onClick={() => setMo(false)}>
          <div className="modal-hop the-choi-modal" role="dialog" aria-label="Chơi cùng ba mẹ" onClick={(e) => e.stopPropagation()}>
            <h3>Ba mẹ chơi với bé ngoài màn hình (5 phút mỗi trò)</h3>
            <CacTheChoi dl={props.dl} b={props.b} />
            <button type="button" className="nut-chinh" aria-label="Đóng" onClick={() => setMo(false)}>✔️</button>
          </div>
        </div>
      )}
    </>
  )
}
