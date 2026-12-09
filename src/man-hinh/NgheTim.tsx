import { useCallback, useEffect, useMemo, useState } from 'react'
import { doc, loiKhen, rung } from '../am-thanh.ts'
import type { DuLieuApp } from '../du-lieu.ts'
import { taoCauHoi, type CauHoi, type MucChu } from '../logic/nghe-tim.ts'
import { KhungMan, NutLoa, type Di } from './chung.tsx'

const SO_CAU = 10

/** Module 1: nghe âm, chạm đúng chữ. Chế độ "phân biệt" dùng các chữ dễ lẫn. */
export function NgheTim(props: { dl: DuLieuApp; di: Di; phanBiet: boolean }) {
  const kho: MucChu[] = useMemo(() => {
    const ds = new Map<string, MucChu>()
    for (const c of props.dl.chuCai) if (c.chu !== 'q') ds.set(c.chu, { chu: c.chu, tenAm: c.tenAm })
    for (const a of props.dl.amDau) if (a.loai === 'ghep') ds.set(a.am, { chu: a.am, tenAm: a.tenDoc })
    return [...ds.values()]
  }, [props.dl])

  const soLuaChon = props.phanBiet ? 3 : 4
  const [cau, setCau] = useState(0)
  const [sao, setSao] = useState(0)
  const [q, setQ] = useState<CauHoi>(() => taoCauHoi(kho, soLuaChon, props.phanBiet))
  const [lac, setLac] = useState<string>()
  const [dung, setDung] = useState<string>()

  const hoi = useCallback((c: CauHoi) => doc(['Con tìm chữ', c.dich.tenAm]), [])
  useEffect(() => { hoi(q) }, [q, hoi])

  const chon = (m: MucChu) => {
    if (dung) return
    if (m.chu === q.dich.chu) {
      setDung(m.chu)
      setSao((s) => s + 1)
      doc([loiKhen(), m.tenAm]).then(() => {
        setDung(undefined)
        setCau((c) => c + 1)
        setQ((cu) => taoCauHoi(kho, soLuaChon, props.phanBiet, Math.random, cu.dich.chu))
      })
    } else {
      setLac(m.chu)
      rung([30, 40, 30])
      doc(['Chữ này là', m.tenAm, 'Con tìm chữ', q.dich.tenAm])
      setTimeout(() => setLac(undefined), 500)
    }
  }

  if (cau >= SO_CAU) {
    return (
      <KhungMan di={props.di} tieuDe="Xong rồi!">
        <section className="hoan-thanh">
          <p className="sao-lon">{'⭐'.repeat(Math.min(sao, 10))}</p>
          <button type="button" className="nut-chinh" onClick={() => { setCau(0); setSao(0); setQ(taoCauHoi(kho, soLuaChon, props.phanBiet)) }}>🔁</button>
        </section>
      </KhungMan>
    )
  }

  return (
    <KhungMan di={props.di} tieuDe={props.phanBiet ? 'Phân biệt chữ' : 'Nghe và tìm'} ben={<NutLoa noiDung={['Con tìm chữ', q.dich.tenAm]} />}>
      <p className="tien-do" aria-label={`Câu ${cau + 1} trên ${SO_CAU}`}>{'⭐'.repeat(sao)}<span className="mo">{'☆'.repeat(SO_CAU - sao)}</span></p>
      <section className={`luoi-lua-chon so-${q.luaChon.length}`}>
        {q.luaChon.map((m) => (
          <button key={m.chu} type="button" onClick={() => chon(m)}
            className={`o-chu to ${lac === m.chu ? 'lac' : ''} ${dung === m.chu ? 'dung' : ''}`}>
            {m.chu}
          </button>
        ))}
      </section>
    </KhungMan>
  )
}
