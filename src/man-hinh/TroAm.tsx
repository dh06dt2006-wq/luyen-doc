import '../tro-am.css'
import { useEffect, useMemo, useState } from 'react'
import { doc, loiKhen, rung } from '../am-thanh.ts'
import type { DuLieuApp } from '../du-lieu.ts'
import { useCaiDat } from '../logic/cai-dat.ts'
import { useTienDo } from '../logic/tien-do.ts'
import { amDeChoi, khoHinhAm, loiHoi, taoCauAm, THU_TU_LOAI, type CauAm, type HinhAm } from '../logic/tro-am.ts'
import { AnhTu, KhungMan, NutLoa, useGoiY, type Di } from './chung.tsx'

const SO_CAU = THU_TU_LOAI.length

/**
 * Trò chơi âm (Montessori PR 2): chỉ có tranh và tiếng, không có chữ.
 * Chạm tranh: đúng thì khen, sai thì app nói tên tranh và âm của nó (không phạt),
 * lần hai vẫn sai thì tô sáng đáp án như các trò khác (học không sai).
 */
export function TroAm(props: { dl: DuLieuApp; di: Di }) {
  const cd = useCaiDat()
  const td = useTienDo()
  const kho = useMemo(() => khoHinhAm(props.dl), [props.dl])
  const dsBai = props.dl.loTrinh[td.loTrinh] ?? Object.values(props.dl.loTrinh)[0] ?? []
  const cacAm = useMemo(() => amDeChoi(kho, dsBai, td.baiDaXong), [kho, td.baiDaXong])
  const tenDoc = (am: string) => props.dl.amDau.find((a) => a.am === am)?.tenDoc ?? am
  const tao = (i: number): CauAm | undefined => {
    for (let lan = 0; lan < 20; lan++) {
      const c = taoCauAm(kho, cacAm, THU_TU_LOAI[(i + lan) % SO_CAU], cd.soLuaChon)
      if (c) return c
    }
    return undefined
  }

  const [cau, setCau] = useState(0)
  const [sao, setSao] = useState(0)
  const [q, setQ] = useState<CauAm | undefined>(() => tao(0))
  const [lac, setLac] = useState<string>()
  const [dung, setDung] = useState<string>()
  const { goiY, daGoiY, goi, giu, reset } = useGoiY(cd.choGiay)
  const hoi = q ? loiHoi(q, tenDoc) : []

  useEffect(() => { if (q) doc(hoi) }, [q])

  const giaiThich = (h: HinhAm) => {
    if (!q) return []
    if (q.loai === 'cung-van') return [h.tu]
    return [h.tu, `âm ${tenDoc(h.am)}`]
  }

  const chon = (h: HinhAm) => {
    if (!q || dung) return
    if (h.tu === q.dapAn) {
      reset()
      setDung(h.tu)
      setSao((s) => s + 1)
      doc([loiKhen(), ...giaiThich(h)]).then(() => {
        setDung(undefined)
        setCau((c) => c + 1)
        setQ(tao(cau + 1))
      })
      return
    }
    setLac(h.tu)
    rung([30, 40, 30])
    setTimeout(() => setLac(undefined), 500)
    if (!daGoiY) goi(q.dapAn, [...giaiThich(h), 'Mình nghe lại nhé', ...hoi])
    else { giu(q.dapAn); doc(giaiThich(h)) }
  }

  if (!q) {
    return (
      <KhungMan di={props.di} tieuDe="Trò chơi âm">
        <p className="ghi-chu-nho">Chưa đủ tranh để chơi.</p>
      </KhungMan>
    )
  }

  if (cau >= SO_CAU) {
    return (
      <KhungMan di={props.di} tieuDe="Xong rồi!">
        <section className="hoan-thanh">
          <p className="sao-lon">{'⭐'.repeat(Math.min(sao, 10))}</p>
          <button type="button" className="nut-chinh" aria-label="Chơi lại" onClick={() => { setCau(0); setSao(0); setQ(tao(0)) }}>🔁</button>
        </section>
      </KhungMan>
    )
  }

  return (
    <KhungMan di={props.di} tieuDe="Trò chơi âm" ben={<NutLoa noiDung={hoi} />}>
      <p className="tien-do" aria-label={`Câu ${cau + 1} trên ${SO_CAU}`}>{'⭐'.repeat(sao)}<span className="mo">{'☆'.repeat(SO_CAU - sao)}</span></p>
      {q.loai === 'cung-van' && q.mau && (
        <div className="ta-mau">
          <button type="button" className="o-hinh mau" aria-label={`Tranh mẫu ${q.mau.tu}`} onClick={() => doc(q.mau!.tu)}>
            <AnhTu tu={q.mau.tu} emoji={q.mau.hinh} />
          </button>
          <span className="ta-goi" aria-hidden>🎵</span>
        </div>
      )}
      {q.loai === 'am-dau' && <p className="ta-goi lon" aria-hidden>👂</p>}
      {q.loai === 'khac-am' && <p className="ta-goi lon" aria-hidden>🧐</p>}
      <section className={`luoi-lua-chon so-${q.luaChon.length}`}>
        {q.luaChon.map((h) => (
          <button key={h.tu} type="button" aria-label={h.tu} onClick={() => chon(h)}
            className={`o-hinh ${lac === h.tu ? 'lac' : ''} ${dung === h.tu ? 'dung' : ''} ${goiY === h.tu ? 'goi-y' : ''}`}>
            <AnhTu tu={h.tu} emoji={h.hinh} />
          </button>
        ))}
      </section>
    </KhungMan>
  )
}
