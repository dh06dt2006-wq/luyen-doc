import '../tro-am.css'
import { useEffect, useMemo, useRef, useState } from 'react'
import { doc, loiKhen, rung } from '../am-thanh.ts'
import type { DuLieuApp } from '../du-lieu.ts'
import { useCaiDat } from '../logic/cai-dat.ts'
import { useTienDo } from '../logic/tien-do.ts'
import { amDeChoi, khoHinhAm, loiHoi, nhipTranh, taoCauAm, THU_TU_LOAI, toChuTranh, type CauAm, type HinhAm, type LoaiCau } from '../logic/tro-am.ts'
import { ChoDocLai } from './ChoDocLai.tsx'
import { AnhTu, KhungMan, NutLoa, nutLui, useGoiY, type Di } from './chung.tsx'
import { BieuTuong } from './BieuTuong.tsx'

const SO_CAU = THU_TU_LOAI.length

/**
 * Trò chơi âm (Montessori PR 2): chỉ có tranh và tiếng, không có chữ.
 * Chạm tranh: đúng thì khen, sai thì app nói tên tranh và âm của nó (không phạt),
 * lần hai vẫn sai thì tô sáng đáp án như các trò khác (học không sai).
 * Khi app đọc tên các tranh, tranh đang được gọi sáng lên để bé biết tên nào là tranh nào.
 * Chữ chỉ hiện SAU khi bé đã chạm (âm đầu hoặc vần tô hồng), để nối tiếng với mặt chữ
 * mà không biến trò nghe thành trò đọc. Bé chọn sai thì mọi tranh hiện chữ để bé so.
 * Chọn đúng rồi bé phải đọc lại tên tranh (🎤, như Bảng tiếng) mới sang câu kế;
 * ba mẹ tắt "Chờ bé đọc lại" trong Góc ba mẹ thì tự sang câu như cũ.
 * Âm bé chọn sai được hỏi lại ở câu âm đầu sau.
 */
export function TroAm(props: { dl: DuLieuApp; di: Di; lui?: () => void }) {
  const cd = useCaiDat()
  const td = useTienDo()
  const kho = useMemo(() => khoHinhAm(props.dl), [props.dl])
  const dsBai = props.dl.loTrinh[td.loTrinh] ?? Object.values(props.dl.loTrinh)[0] ?? []
  const cacAm = useMemo(() => amDeChoi(kho, dsBai, td.baiDaXong), [kho, td.baiDaXong])
  const tenDoc = (am: string) => props.dl.amDau.find((a) => a.am === am)?.tenDoc ?? am
  const daHoi = useRef(new Set<string>())
  const amOn = useRef<string | undefined>(undefined)
  const tao = (i: number): CauAm | undefined => {
    for (let lan = 0; lan < 20; lan++) {
      const loai = THU_TU_LOAI[(i + lan) % SO_CAU]
      const c = taoCauAm(kho, cacAm, loai, cd.soLuaChon, Math.random, { daHoi: daHoi.current, amOn: amOn.current })
      if (c) {
        if (c.loai === 'am-dau') amOn.current = undefined
        daHoi.current.add(c.dapAn)
        return c
      }
    }
    return undefined
  }

  const [cau, setCau] = useState(0)
  const [sao, setSao] = useState(0)
  const [q, setQ] = useState<CauAm | undefined>(() => tao(0))
  const [lac, setLac] = useState<string>()
  const [dung, setDung] = useState<string>()
  /** Tranh bé đã chạm trong câu này: hiện chữ dưới tranh. */
  const [daCham, setDaCham] = useState<Set<string>>(new Set())
  /** Bé đã chọn sai ở câu này: mọi tranh hiện chữ. */
  const [daSai, setDaSai] = useState(false)
  /** Đã chọn đúng, đang chờ bé đọc lại tên tranh. */
  const [choDoc, setChoDoc] = useState<HinhAm>()
  /** Tranh đang được đọc tên (-1: tranh mẫu, undefined: không tranh nào). */
  const [dangDoc, setDangDoc] = useState<number>()
  /** Tranh đáp án của lượt, để ôn lại ở màn cuối. */
  const [daGap, setDaGap] = useState<{ h: HinhAm; loai: LoaiCau }[]>([])
  const { goiY, daGoiY, goi, giu, reset } = useGoiY(cd.choGiay)
  const hoi = q ? loiHoi(q, tenDoc) : []

  /** Đọc câu hỏi, sáng tranh đang được gọi tên. */
  const docHoi = () => {
    if (!q) return
    doc(hoi, { khiDocNhip: (i) => setDangDoc(i < nhipTranh(q.loai) ? (q.loai === 'cung-van' ? -1 : undefined) : i - nhipTranh(q.loai)) })
      .finally(() => setDangDoc(undefined))
  }
  useEffect(() => { docHoi() }, [q])

  const giaiThich = (h: HinhAm) => {
    if (!q) return []
    if (q.loai === 'cung-van') return [h.tu]
    return [h.tu, `âm ${tenDoc(h.am)}`]
  }

  const choiLai = () => {
    daHoi.current = new Set(); amOn.current = undefined
    setCau(0); setSao(0); setDaGap([]); setDaCham(new Set()); setDaSai(false); setChoDoc(undefined); setDung(undefined); setQ(tao(0))
  }

  const sangCauKe = () => {
    setDung(undefined)
    setChoDoc(undefined)
    setDaSai(false)
    setDaCham(new Set())
    setCau((c) => c + 1)
    setQ(tao(cau + 1))
  }

  const chon = (h: HinhAm) => {
    if (!q || dung) return
    setDangDoc(undefined)
    setDaCham((d) => new Set(d).add(h.tu))
    if (h.tu === q.dapAn) {
      reset()
      setDung(h.tu)
      setSao((s) => s + 1)
      setDaGap((g) => [...g, { h, loai: q.loai }])
      const loi = q.loai === 'cung-van' && q.mau ? [loiKhen(), q.mau.tu, h.tu] : [loiKhen(), ...giaiThich(h)]
      if (cd.choBeDocLai !== 0) {
        doc([...loi, 'Con đọc lại nhé', h.tu]).finally(() => setChoDoc(h))
        return
      }
      doc(loi).then(() => new Promise((r) => setTimeout(r, 500))).then(sangCauKe)
      return
    }
    setDaSai(true)
    if (q.loai === 'am-dau') amOn.current = q.am
    setLac(h.tu)
    rung([30, 40, 30])
    setTimeout(() => setLac(undefined), 500)
    if (!daGoiY) goi(q.dapAn, [...giaiThich(h), 'Mình nghe lại nhé', ...hoi])
    else { giu(q.dapAn); doc(giaiThich(h)) }
  }

  if (!q) {
    return (
      <KhungMan di={props.di} lui={nutLui(props.lui)} tieuDe="Trò chơi âm">
        <p className="ghi-chu-nho">Chưa đủ tranh để chơi.</p>
      </KhungMan>
    )
  }

  if (cau >= SO_CAU) {
    return (
      <KhungMan di={props.di} lui={nutLui(props.lui)} tieuDe="Xong rồi!">
        <section className="hoan-thanh">
          <p className="sao-lon">{'⭐'.repeat(Math.min(sao, 10))}</p>
          <p className="ta-on-lai" aria-hidden>👂</p>
          <section className="luoi-hinh ta-da-gap" aria-label="Các tranh con vừa tìm">
            {daGap.map(({ h, loai }) => (
              <button key={h.tu} type="button" className="o-hinh" aria-label={h.tu} onClick={() => doc(giaiThichCuoi(h, loai, tenDoc))}>
                <AnhTu tu={h.tu} emoji={h.hinh} />
                <ChuTranh h={h} loai={loai} />
              </button>
            ))}
          </section>
          <button type="button" className="nut-chinh" aria-label="Chơi lại" onClick={choiLai}><BieuTuong ten="choi-lai" /></button>
        </section>
      </KhungMan>
    )
  }

  const xong = dung !== undefined
  return (
    <KhungMan di={props.di} lui={nutLui(props.lui)} tieuDe="Trò chơi âm" ben={<NutLoa noiDung={hoi} />}>
      <p className="tien-do" aria-label={`Câu ${cau + 1} trên ${SO_CAU}`}>{'⭐'.repeat(sao)}<span className="mo">{'☆'.repeat(SO_CAU - sao)}</span></p>
      {q.loai === 'cung-van' && q.mau && (
        <div className="ta-mau">
          <button type="button" className={`o-hinh mau ${dangDoc === -1 ? 'ta-dang-doc' : ''}`} aria-label={`Tranh mẫu ${q.mau.tu}`} onClick={() => doc(q.mau!.tu)}>
            <AnhTu tu={q.mau.tu} emoji={q.mau.hinh} />
            {xong && <ChuTranh h={q.mau} loai="cung-van" />}
          </button>
          <span className="ta-goi" aria-hidden>🎵</span>
        </div>
      )}
      {q.loai !== 'cung-van' && (
        <button type="button" className="ta-goi lon ta-nghe-lai" aria-label="Nghe lại câu hỏi" onClick={docHoi}>
          {q.loai === 'am-dau' ? '👂' : '🧐'}
        </button>
      )}
      <section className={`luoi-lua-chon so-${q.luaChon.length}`}>
        {q.luaChon.map((h, i) => {
          const sai = daCham.has(h.tu) && h.tu !== q.dapAn
          return (
            <button key={h.tu} type="button" aria-label={h.tu} onClick={() => chon(h)}
              className={`o-hinh ${lac === h.tu ? 'lac' : ''} ${dung === h.tu ? 'dung' : ''} ${goiY === h.tu ? 'goi-y' : ''} ${dangDoc === i ? 'ta-dang-doc' : ''} ${sai ? 'da-sai' : ''}`}>
              <AnhTu tu={h.tu} emoji={h.hinh} />
              {daCham.has(h.tu) ? <ChuTranh h={h} loai={q.loai} /> : daSai && <span className="chu-tu">{h.tu}</span>}
            </button>
          )
        })}
      </section>
      {choDoc && (
        <ChoDocLai key={choDoc.tu} chu={choDoc.tu} dapAn={[choDoc.tu, choDoc.tu.split(' ')[0]]}
          docMau={() => doc(choDoc.tu)} khiDung={sangCauKe} />
      )}
    </KhungMan>
  )
}

/** Chữ dưới tranh: âm đầu hoặc vần tô hồng. */
function ChuTranh(props: { h: HinhAm; loai: LoaiCau }) {
  return (
    <span className="chu-tu">
      {toChuTranh(props.h, props.loai).map((d, i) => d.dam ? <b key={i} className="van-to">{d.chu}</b> : <span key={i}>{d.chu}</span>)}
    </span>
  )
}

function giaiThichCuoi(h: HinhAm, loai: LoaiCau, tenDoc: (am: string) => string): string[] {
  return loai === 'cung-van' ? [h.tu, `vần ${h.van}`] : [h.tu, `âm ${tenDoc(h.am)}`]
}
