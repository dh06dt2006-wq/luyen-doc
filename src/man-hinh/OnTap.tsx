import { useCallback, useEffect, useMemo, useState } from 'react'
import { doc, loiKhen, rung } from '../am-thanh.ts'
import type { DuLieuApp } from '../du-lieu.ts'
import { useCaiDat } from '../logic/cai-dat.ts'
import { loiHoi, taoBuoiOn, type KhoOn, type MucOn } from '../logic/on-tap.ts'
import { ghiTraLoi, layTienDo, themSao } from '../logic/tien-do.ts'
import { KhungMan, mucNhac, NutLoa, useGoiY, type Di } from './chung.tsx'
import { BieuTuong } from './BieuTuong.tsx'

/** Dựng kho nhiễu từ dữ liệu app (một lần). */
export function khoOnTu(dl: DuLieuApp): KhoOn {
  const tenAm = new Map<string, string>()
  for (const c of dl.chuCai) tenAm.set(c.chu, c.tenAm)
  for (const a of dl.amDau) if (a.am) tenAm.set(a.am, a.tenDoc)
  const tieng = [...new Set(dl.tuNgu.flatMap((t) => t.split(' ')))]
  return { tenAm, tieng, van: dl.van.map((v) => v.van) }
}

/**
 * Ôn tập hôm nay: chỉ những chữ/tiếng/vần đã tới hạn ôn, tối đa 8 câu.
 * Gợi ý giống Nghe và tìm: sai lần 1 → đọc lại và tô sáng, không phạt.
 * Xong buổi ôn được 1 sao Kho báu.
 */
export function OnTap(props: { dl: DuLieuApp; di: Di }) {
  const cd = useCaiDat()
  const kho = useMemo(() => khoOnTu(props.dl), [props.dl])
  // Tạo một lần khi vào màn: trả lời xong thẻ sẽ dời hạn, không được tính lại giữa chừng.
  const [buoi, setBuoi] = useState(() => taoBuoiOn(layTienDo().the, Date.now(), kho, Math.min(cd.soLuaChon, 4)))
  const [i, setI] = useState(0)
  const [sao, setSao] = useState(0)
  const [lac, setLac] = useState<string>()
  const [dung, setDung] = useState<string>()
  const { goiY, daGoiY, goi, giu, reset } = useGoiY(cd.choGiay)
  const q = buoi[i]

  const hoi = useCallback((m: MucOn) => doc(loiHoi(m)), [])
  useEffect(() => {
    if (q) hoi(q.dich)
    else if (buoi.length === 0) doc(['Hôm nay con ôn xong rồi', 'Giỏi quá'])
  }, [q, buoi.length, hoi])

  const chon = (m: MucOn) => {
    if (!q || dung) return
    if (m.khoa === q.dich.khoa) {
      ghiTraLoi(q.dich.khoa as `chu:${string}`, true, Date.now(), mucNhac(goiY, daGoiY))
      reset()
      setDung(m.khoa)
      setSao((s) => s + 1)
      const cuoi = i + 1 === buoi.length
      if (cuoi) themSao(1)
      doc(cuoi ? [loiKhen(), m.doc, 'Con được một sao'] : [loiKhen(), m.doc]).then(() => {
        setDung(undefined)
        setI((n) => n + 1)
      })
    } else {
      setLac(m.khoa)
      rung([30, 40, 30])
      if (!daGoiY) goi(q.dich.khoa, ['Đây là', q.dich.doc, ...loiHoi(q.dich)])
      else {
        ghiTraLoi(q.dich.khoa as `chu:${string}`, false, Date.now())
        giu(q.dich.khoa)
        doc(['Đây là', m.doc])
      }
      setTimeout(() => setLac(undefined), 500)
    }
  }

  if (!q) {
    return (
      <KhungMan di={props.di} tieuDe="Ôn tập">
        <section className="hoan-thanh">
          <p className="sao-lon">{buoi.length ? '⭐'.repeat(Math.min(sao, 10)) : '🌟'}</p>
          <p className="sao-box">{buoi.length ? 'Ôn xong rồi! Con được 1 sao.' : 'Hôm nay con ôn xong rồi!'}</p>
          {buoi.length > 0 && (
            <button type="button" className="nut-chinh" aria-label="Ôn thêm"
              onClick={() => { setBuoi(taoBuoiOn(layTienDo().the, Date.now(), kho, Math.min(cd.soLuaChon, 4))); setI(0); setSao(0) }}><BieuTuong ten="choi-lai" /></button>
          )}
          <button type="button" className="nut-chinh" aria-label="Về trang chủ" onClick={() => props.di('trang-chu')}><BieuTuong ten="nha" /></button>
        </section>
      </KhungMan>
    )
  }

  return (
    <KhungMan di={props.di} tieuDe="Ôn tập" ben={<NutLoa noiDung={loiHoi(q.dich)} />}>
      <p className="tien-do" aria-label={`Câu ${i + 1} trên ${buoi.length}`}>{'⭐'.repeat(sao)}<span className="mo">{'☆'.repeat(buoi.length - sao)}</span></p>
      <section className={`luoi-lua-chon so-${q.luaChon.length}`}>
        {q.luaChon.map((m) => (
          <button key={m.khoa} type="button" onClick={() => chon(m)}
            className={`o-chu to ${lac === m.khoa ? 'lac' : ''} ${dung === m.khoa ? 'dung' : ''} ${goiY === m.khoa ? 'goi-y' : ''}`}>
            {m.hien}
          </button>
        ))}
      </section>
    </KhungMan>
  )
}
