import { useEffect, useMemo, useRef, useState } from 'react'
import { doc, loiKhen, rung } from '../am-thanh.ts'
import type { DuLieuApp } from '../du-lieu.ts'
import type { ThanhId } from '../engine/thanh.ts'
import { chayMayGhep } from '../logic/may-ghep.ts'
import { KhungMan, KY_HIEU_THANH, NutLoa, type Di } from './chung.tsx'

type Lan = 'amDau' | 'van' | 'thanh'

/**
 * Module 2, chế độ Tự do: ba làn âm đầu + vần + thanh → tiếng.
 * Giai đoạn 1 mở tất cả âm đầu và vần học kỳ 1; Giai đoạn 2 mở theo bài học.
 */
export function GhepVan(props: { dl: DuLieuApp; di: Di }) {
  const { dl } = props
  const dsVan = useMemo(() => dl.van.filter((v) => v.hocKy === 1), [dl])
  const [amDau, setAmDau] = useState<string>()
  const [van, setVan] = useState<string>()
  const [thanh, setThanh] = useState<ThanhId>()
  const [nhayLan, setNhayLan] = useState<Lan>()
  const lanCuoi = useRef<string>('')

  const ketQua = amDau !== undefined && van && thanh ? chayMayGhep(dl, amDau, van, thanh) : undefined

  useEffect(() => {
    if (!ketQua) return
    const khoa = `${amDau}|${van}|${thanh}`
    if (khoa === lanCuoi.current) return // chạm lại cùng lựa chọn: không đọc lặp
    lanCuoi.current = khoa
    if (ketQua.hopLe) {
      setNhayLan(undefined)
      doc([...ketQua.nhipVan, ...ketQua.nhip, loiKhen()])
    } else {
      setNhayLan(ketQua.goiY.lan)
      rung([20, 40, 20])
      doc(ketQua.loiNhac)
    }
  }, [ketQua, amDau, van, thanh])

  const tenAm = (a: string) => dl.amDau.find((x) => x.am === a)?.tenDoc ?? ''

  return (
    <KhungMan di={props.di} tieuDe="Ghép vần">
      <section className="ba-lan">
        <LanChon ten="Âm đầu" nhay={nhayLan === 'amDau'}
          luaChon={dl.amDau.map((a) => ({ id: a.am, nhan: a.am || '◌' }))}
          chon={amDau} doi={(a) => { setAmDau(a); rung(); if (a) doc(tenAm(a)) }} />
        <div className="dau-cong" aria-hidden>+</div>
        <LanChon ten="Vần" nhay={nhayLan === 'van'}
          luaChon={dsVan.map((v) => ({ id: v.van, nhan: v.van }))}
          chon={van} doi={(v) => { setVan(v); rung(); doc(v) }} />
        <div className="dau-cong" aria-hidden>+</div>
        <LanChon ten="Thanh" nhay={nhayLan === 'thanh'} hep
          luaChon={dl.thanh.map((t) => ({ id: t.id, nhan: KY_HIEU_THANH[t.id] }))}
          chon={thanh} doi={(t) => { setThanh(t as ThanhId); rung(); doc(dl.thanh.find((x) => x.id === t)!.ten) }} />
      </section>

      <section className={`ket-qua-be ${ketQua ? (ketQua.hopLe ? 'dung' : 'chua') : ''}`} aria-live="polite">
        {!ketQua && <span className="goi-y-be" aria-hidden>{amDau !== undefined ? amDau || '◌' : '?'} + {van ?? '?'} + {thanh ? KY_HIEU_THANH[thanh] : '?'}</span>}
        {ketQua?.hopLe && (
          <>
            <span className="tieng-lon pop" key={ketQua.tieng}>{ketQua.tieng}</span>
            <NutLoa noiDung={[...ketQua.nhipVan, ...ketQua.nhip]} />
          </>
        )}
        {ketQua && !ketQua.hopLe && <span className="bieu-tuong-lon" aria-label={ketQua.loiNhac}>🤔</span>}
      </section>
    </KhungMan>
  )
}

function LanChon(props: {
  ten: string
  luaChon: { id: string; nhan: string }[]
  chon?: string
  doi: (id: string) => void
  nhay?: boolean
  hep?: boolean
}) {
  return (
    <fieldset className={`lan-be ${props.nhay ? 'nhay' : ''} ${props.hep ? 'hep' : ''}`}>
      <legend className="an">{props.ten}</legend>
      <div className="cuon">
        {props.luaChon.map((o) => (
          <button key={o.id} type="button" aria-pressed={o.id === props.chon} aria-label={o.id === '' ? 'Không có âm đầu' : undefined}
            className={`chip ${o.id === props.chon ? 'dang-chon' : ''} ${props.chon !== undefined && o.id !== props.chon ? 'mo' : ''}`}
            onClick={() => props.doi(o.id)}>
            {o.nhan}
          </button>
        ))}
      </div>
    </fieldset>
  )
}
