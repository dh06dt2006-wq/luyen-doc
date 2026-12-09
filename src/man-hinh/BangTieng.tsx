import { useMemo, useState } from 'react'
import { doc } from '../am-thanh.ts'
import type { DuLieuApp } from '../du-lieu.ts'
import { CAC_THANH } from '../engine/thanh.ts'
import { KhungMan, KY_HIEU_THANH, type Di } from './chung.tsx'

/** Module 2: bảng lưới tiếng như trong sách (ba bà bá bả bã bạ), chạm ô nào đọc ô đó. */
export function BangTieng(props: { dl: DuLieuApp; di: Di }) {
  const { dl } = props
  const dsVan = useMemo(() => dl.van.filter((v) => v.hocKy === 1), [dl])
  const [van, setVan] = useState('a')
  const [daNghe, setDaNghe] = useState<Set<string>>(new Set())

  const hang = useMemo(() => {
    const theoAm = new Map<string, Map<string, string>>()
    for (const t of dl.tieng) {
      if (t.van !== van) continue
      if (!theoAm.has(t.amDau)) theoAm.set(t.amDau, new Map())
      theoAm.get(t.amDau)!.set(t.thanh, t.tieng)
    }
    return dl.amDau.filter((a) => theoAm.has(a.am)).map((a) => ({ am: a.am, o: theoAm.get(a.am)! }))
  }, [dl, van])

  const nghe = (tieng: string) => {
    doc(tieng)
    setDaNghe((s) => new Set(s).add(tieng))
  }

  return (
    <KhungMan di={props.di} tieuDe="Bảng tiếng">
      <nav className="hang-van" aria-label="Chọn vần">
        {dsVan.map((v) => (
          <button key={v.van} type="button" className={`chip ${v.van === van ? 'dang-chon' : ''}`}
            onClick={() => { setVan(v.van); doc(v.van) }}>{v.van}</button>
        ))}
      </nav>
      <div className="khung-bang">
        <table className="bang-tieng">
          <thead>
            <tr>
              <th />
              {CAC_THANH.map((t) => <th key={t} scope="col">{KY_HIEU_THANH[t]}</th>)}
              <th />
            </tr>
          </thead>
          <tbody>
            {hang.map((h) => {
              const caDong = CAC_THANH.map((t) => h.o.get(t)).filter((x): x is string => !!x)
              return (
                <tr key={h.am}>
                  <th scope="row">{h.am || '◌'}</th>
                  {CAC_THANH.map((t) => {
                    const tieng = h.o.get(t)
                    return (
                      <td key={t}>
                        {tieng
                          ? <button type="button" className={`o-tieng ${daNghe.has(tieng) ? 'da-nghe' : ''}`} onClick={() => nghe(tieng)}>{tieng}</button>
                          : <span className="o-trong" aria-hidden />}
                      </td>
                    )
                  })}
                  <td>
                    <button type="button" className="nut-tron nho" aria-label="Nghe cả dòng"
                      onClick={() => { doc(caDong); setDaNghe((s) => new Set([...s, ...caDong])) }}>🔊</button>
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
    </KhungMan>
  )
}
