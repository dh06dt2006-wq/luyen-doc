import { useMemo } from 'react'
import type { DuLieuApp } from '../du-lieu.ts'
import { tachTieng, taoTraCuu } from '../engine/noi-dung.ts'
import { daMoToiBai, docDuoc, type DaMo } from './mo-khoa.ts'
import { useTienDo } from './tien-do.ts'

/** Những gì bé đã học (theo tiến độ) và các tra cứu hay dùng. */
export function useDaHoc(dl: DuLieuApp) {
  const td = useTienDo()
  const dsBai = dl.loTrinh[td.loTrinh] ?? []
  const traCuu = useMemo(() => taoTraCuu(dl.tieng), [dl])
  const mo: DaMo = useMemo(() => daMoToiBai(dsBai, td.baiDaXong), [dsBai, td.baiDaXong])
  const tuCoHinh = useMemo(
    () => dl.tuCoHinh.map((t) => ({ ...t, docDuoc: tachTieng(t.tu).every((x) => docDuoc(traCuu.get(x), mo)) })),
    [dl, traCuu, mo],
  )
  /** Chữ cái đã học; chưa học bài nào thì dùng cả bảng (trừ q). */
  const chuDaHoc = useMemo(() => {
    const ds = dl.chuCai.filter((c) => mo.chu.has(c.chu))
    return ds.length >= 4 ? ds : dl.chuCai.filter((c) => c.chu !== 'q')
  }, [dl, mo])
  /** Câu đọc của các bài đã học (chưa có thì lấy câu của 3 bài đầu có câu). */
  const cauDaHoc = useMemo(() => {
    const da = dsBai.slice(0, td.baiDaXong).flatMap((b) => b.cauDoc)
    return da.length ? da : dsBai.flatMap((b) => b.cauDoc).slice(0, 3)
  }, [dsBai, td.baiDaXong])
  return { td, dsBai, traCuu, mo, tuCoHinh, chuDaHoc, cauDaHoc }
}
