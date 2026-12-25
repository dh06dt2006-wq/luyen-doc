import { useCallback, useEffect, useMemo, useState } from 'react'
import { doc, loiKhen, rung } from '../am-thanh.ts'
import { useCaiDat } from '../logic/cai-dat.ts'
import type { DuLieuApp } from '../du-lieu.ts'
import { theDenHan } from '../logic/leitner.ts'
import { taoCauTuChinh } from '../logic/do-kho.ts'
import { taoCauHoi, type CauHoi, type MucChu } from '../logic/nghe-tim.ts'
import { ghiChonChu, ghiNham, ghiTraLoi, layTienDo } from '../logic/tien-do.ts'
import { KhungMan, mucNhac, NutLoa, nutLui, useGoiY, type Di } from './chung.tsx'
import { BieuTuong } from './BieuTuong.tsx'

const SO_CAU = 10

/**
 * Module 1: nghe âm, chạm đúng chữ. Chế độ "phân biệt" dùng các chữ dễ lẫn.
 * GĐ1.3: sai lần 1 → gợi ý (đọc tên + tô sáng sau choGiay giây), không phạt;
 * chạm theo tô sáng → theo-mau; đúng sau gợi ý → co-nhac; đúng ngay → doc-lap.
 */
export function NgheTim(props: { dl: DuLieuApp; di: Di; phanBiet: boolean; lui?: () => void }) {
  const cd = useCaiDat()
  const kho: MucChu[] = useMemo(() => {
    const ds = new Map<string, MucChu>()
    for (const c of props.dl.chuCai) if (c.chu !== 'q') ds.set(c.chu, { chu: c.chu, tenAm: c.tenAm })
    for (const a of props.dl.amDau) if (a.loai === 'ghep') ds.set(a.am, { chu: a.am, tenAm: a.tenDoc })
    return [...ds.values()]
  }, [props.dl])

  const denHan = () => theDenHan(layTienDo().the, Date.now(), 'chu').map((k) => k.slice(4))
  // Đọc tiến độ lúc tạo câu: số ô và cặp hay nhầm đổi thì áp dụng từ câu kế, không đổi giữa câu.
  const tao = (tranh?: string): CauHoi => {
    if (!cd.tuChinhDoKho) return taoCauHoi(kho, cd.soLuaChon, props.phanBiet, Math.random, tranh, denHan())
    const t = layTienDo()
    const vung = new Set(Object.entries(t.the).filter(([k, x]) => k.startsWith('chu:') && x.hop >= 3).map(([k]) => k.slice(4)))
    return taoCauTuChinh(kho, t.doKho.so, props.phanBiet, { nham: t.nham, vung, tranh, denHan: denHan() })
  }
  const [cau, setCau] = useState(0)
  const [sao, setSao] = useState(0)
  const [q, setQ] = useState<CauHoi>(() => tao())
  const [lac, setLac] = useState<string>()
  const [dung, setDung] = useState<string>()
  const { goiY, daGoiY, goi, giu, reset } = useGoiY(cd.choGiay)

  const hoi = useCallback((c: CauHoi) => doc(['Con tìm chữ', c.dich.tenAm]), [])
  useEffect(() => { hoi(q) }, [q, hoi])

  const chon = (m: MucChu) => {
    if (dung) return
    if (m.chu === q.dich.chu) {
      ghiTraLoi(`chu:${q.dich.chu}`, true, Date.now(), mucNhac(goiY, daGoiY))
      ghiChonChu(q.dich.chu, q.luaChon.filter((x) => x.chu !== q.dich.chu).map((x) => x.chu), !goiY && !daGoiY)
      reset()
      setDung(m.chu)
      setSao((s) => s + 1)
      doc([loiKhen(), m.tenAm]).then(() => {
        setDung(undefined)
        setCau((c) => c + 1)
        setQ((cu) => tao(cu.dich.chu))
      })
    } else {
      setLac(m.chu)
      ghiNham(q.dich.chu, m.chu)
      rung([30, 40, 30])
      if (!daGoiY) goi(q.dich.chu, ['Chữ này là', q.dich.tenAm, 'Con tìm chữ', q.dich.tenAm])
      else {
        ghiTraLoi(`chu:${q.dich.chu}`, false, Date.now())
        giu(q.dich.chu)
        doc(['Chữ này là', m.tenAm])
      }
      setTimeout(() => setLac(undefined), 500)
    }
  }

  if (cau >= SO_CAU) {
    return (
      <KhungMan di={props.di} lui={nutLui(props.lui)} tieuDe="Xong rồi!">
        <section className="hoan-thanh">
          <p className="sao-lon">{'⭐'.repeat(Math.min(sao, 10))}</p>
          <button type="button" className="nut-chinh" onClick={() => { setCau(0); setSao(0); setQ(tao()) }}><BieuTuong ten="choi-lai" /></button>
        </section>
      </KhungMan>
    )
  }

  return (
    <KhungMan di={props.di} lui={nutLui(props.lui)} tieuDe={props.phanBiet ? 'Phân biệt chữ' : 'Nghe và tìm'} ben={<NutLoa noiDung={['Con tìm chữ', q.dich.tenAm]} />}>
      <p className="tien-do" aria-label={`Câu ${cau + 1} trên ${SO_CAU}`}>{'⭐'.repeat(sao)}<span className="mo">{'☆'.repeat(SO_CAU - sao)}</span></p>
      <section className={`luoi-lua-chon so-${q.luaChon.length}`}>
        {q.luaChon.map((m) => (
          <button key={m.chu} type="button" onClick={() => chon(m)}
            className={`o-chu to ${lac === m.chu ? 'lac' : ''} ${dung === m.chu ? 'dung' : ''} ${goiY === m.chu ? 'goi-y' : ''}`}>
            {m.chu}
          </button>
        ))}
      </section>
    </KhungMan>
  )
}
