import { useEffect, useMemo, useRef, useState } from 'react'
import { doc, loiKhen, rung } from '../am-thanh.ts'
import type { DuLieuApp } from '../du-lieu.ts'
import { taoTraCuu, tachTieng, type BaiHoc, type Tieng, type TuCoHinh } from '../engine/noi-dung.ts'
import { chayMayGhep } from '../logic/may-ghep.ts'
import { chuaDonVi, daMoToiBai, tuDocDuoc } from '../logic/mo-khoa.ts'
import { ghiTraLoi, useTienDo, xongBai } from '../logic/tien-do.ts'
import { KhungMan, NutLoa, type Di } from './chung.tsx'

type Buoc = 'lam-quen' | 'tim-hinh' | 'noi' | 'doc-cau' | 'ghi-am' | 'xong'

function tron<T>(a: T[]): T[] {
  const b = [...a]
  for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]] }
  return b
}

/** Module 3: một bài học 5 bước. Bước nào không đủ dữ liệu thì tự bỏ qua. */
export function HocBai(props: { dl: DuLieuApp; di: Di; bai: number; veDanhSach: () => void }) {
  const { dl } = props
  const td = useTienDo()
  const dsBai = dl.loTrinh[td.loTrinh] ?? []
  const b = dsBai[props.bai - 1]
  const traCuu = useMemo(() => taoTraCuu(dl.tieng), [dl])
  const mo = useMemo(() => daMoToiBai(dsBai, props.bai), [dsBai, props.bai])

  const donVi = { amDau: b?.amDauMoi ?? [], van: b?.vanMoi ?? [], chu: b?.chuMoi ?? [] }
  const tenDonVi = useMemo(() => {
    if (!b) return ''
    const a = b.amDauMoi[0]
    if (a) return dl.amDau.find((x) => x.am === a)?.tenDoc ?? a
    const c = b.chuMoi[0]
    if (c) return dl.chuCai.find((x) => x.chu === c)?.tenAm ?? c
    return b.vanMoi[0] ?? ''
  }, [b, dl])

  const coDonVi = (tu: string) => tachTieng(tu).some((x) => { const t = traCuu.get(x); return !!t && chuaDonVi(t, x, donVi) })

  const hinhTimDuoc = useMemo(() => {
    const co = tron(dl.tuCoHinh.filter((t) => coDonVi(t.tu))).slice(0, 3)
    const khong = tron(dl.tuCoHinh.filter((t) => !coDonVi(t.tu))).slice(0, 6 - co.length)
    return co.length >= 2 ? tron([...co, ...khong]) : []
  }, [dl, props.bai])
  const tuNoi = useMemo(() => tron(tuDocDuoc(dl, traCuu, mo)).slice(0, 3), [dl, traCuu, mo])
  const coGhiAm = typeof MediaRecorder !== 'undefined' && !!navigator.mediaDevices?.getUserMedia

  const cacBuoc: Buoc[] = [
    'lam-quen',
    ...(hinhTimDuoc.length ? ['tim-hinh' as const] : []),
    ...(tuNoi.length >= 2 ? ['noi' as const] : []),
    'doc-cau',
    ...(coGhiAm ? ['ghi-am' as const] : []),
    'xong',
  ]
  const [iBuoc, setIBuoc] = useState(0)
  const buoc = cacBuoc[iBuoc]
  const tiep = () => setIBuoc((i) => Math.min(i + 1, cacBuoc.length - 1))

  useEffect(() => { if (buoc === 'xong' && b) { xongBai(b.bai); doc(['Con giỏi lắm!', 'Xong bài', String(b.bai)]) } }, [buoc, b])

  if (!b) return <KhungMan di={props.di} tieuDe="Bài học"><p>Không tìm thấy bài.</p></KhungMan>

  const nutTiep = <button type="button" className="nut-tron" aria-label="Tiếp" onClick={tiep}>▶️</button>
  const tienDo = <p className="cham-buoc" aria-label={`Bước ${iBuoc + 1}`}>{cacBuoc.slice(0, -1).map((_, i) => <span key={i} className={i <= iBuoc ? 'sang' : ''} />)}</p>

  return (
    <KhungMan di={props.di} tieuDe={`Bài ${b.bai}`} ben={buoc !== 'xong' ? nutTiep : undefined}>
      {tienDo}
      {buoc === 'lam-quen' && <LamQuen dl={dl} b={b} traCuu={traCuu} />}
      {buoc === 'tim-hinh' && <TimHinh ds={hinhTimDuoc} dung={coDonVi} tenDonVi={tenDonVi} xong={tiep} />}
      {buoc === 'noi' && <NoiTuHinh ds={tuNoi} xong={tiep} />}
      {buoc === 'doc-cau' && <DocCau cau={b.cauDoc.length ? b.cauDoc : [b.tuKhoa.join(' ')]} dung={coDonVi} tenDonVi={tenDonVi} xong={tiep} />}
      {buoc === 'ghi-am' && <GhiAm cau={b.cauDoc[0] ?? b.tuKhoa.join(' ')} />}
      {buoc === 'xong' && (
        <section className="hoan-thanh">
          <p className="sao-lon">⭐⭐⭐</p>
          <button type="button" className="nut-chinh" aria-label="Về danh sách bài" onClick={props.veDanhSach}>📖</button>
        </section>
      )}
    </KhungMan>
  )
}

function LamQuen(props: { dl: DuLieuApp; b: BaiHoc; traCuu: Map<string, Tieng> }) {
  const { dl, b } = props
  const moi = [...new Set([...b.chuMoi, ...b.amDauMoi.filter((a) => !b.chuMoi.includes(a)), ...b.vanMoi.filter((v) => !b.chuMoi.includes(v))])]
  const tenAm = (x: string) => dl.amDau.find((a) => a.am === x)?.tenDoc || dl.chuCai.find((c) => c.chu === x)?.tenAm || x
  const thanhMoi = b.thanhMoi.filter((t) => t !== 'ngang')
  useEffect(() => { doc(['Hôm nay mình học', ...moi.map(tenAm), ...thanhMoi.map((t) => `dấu ${dl.thanh.find((x) => x.id === t)?.ten}`)]) }, [b.bai])

  const docTu = (tu: string) => {
    const t = props.traCuu.get(tu)
    const kq = t && chayMayGhep(dl, t.amDau, t.van, t.thanh)
    doc(kq?.hopLe ? [...kq.nhipVan, ...kq.nhip] : tu)
  }
  return (
    <section className="lam-quen">
      <div className="hang-chu-moi">
        {moi.map((x) => (
          <button key={x} type="button" className="o-chu to" onClick={() => { rung(); doc(tenAm(x)) }}>
            {x}<small className="chu-hoa">{x.length === 1 ? x.toUpperCase() : ''}</small>
          </button>
        ))}
      </div>
      <div className="hang-tu-khoa">
        {b.tuKhoa.map((tu) => {
          const hinh = dl.tuCoHinh.find((h) => h.tu === tu)?.hinh
          return (
            <button key={tu} type="button" className="the-tu" onClick={() => docTu(tu)}>
              {hinh && <span className="hinh" aria-hidden>{hinh}</span>}
              <span className="chu-tu">{tu}</span>
            </button>
          )
        })}
      </div>
    </section>
  )
}

function TimHinh(props: { ds: TuCoHinh[]; dung: (tu: string) => boolean; tenDonVi: string; xong: () => void }) {
  const [daTim, setDaTim] = useState<Set<string>>(new Set())
  const [lac, setLac] = useState<string>()
  const canTim = props.ds.filter((t) => props.dung(t.tu)).length
  const loiHoi = ['Con chạm vào hình có', props.tenDonVi]
  useEffect(() => { doc(loiHoi) }, [])

  const cham = (t: TuCoHinh) => {
    if (daTim.has(t.tu)) return
    if (props.dung(t.tu)) {
      const moi = new Set(daTim).add(t.tu)
      setDaTim(moi)
      ghiTraLoi(`tieng:${t.tu}`, true)
      if (moi.size >= canTim) doc([t.tu, loiKhen()]).then(props.xong)
      else doc(t.tu)
    } else {
      setLac(t.tu); rung([30, 40, 30])
      doc([t.tu, 'không có', props.tenDonVi])
      setTimeout(() => setLac(undefined), 500)
    }
  }
  return (
    <section>
      <div className="dong-hoi"><NutLoa noiDung={loiHoi} /></div>
      <div className="luoi-hinh">
        {props.ds.map((t) => (
          <button key={t.tu} type="button" aria-label={t.tu} onClick={() => cham(t)}
            className={`o-hinh ${daTim.has(t.tu) ? 'dung' : ''} ${lac === t.tu ? 'lac' : ''}`}>
            <span aria-hidden>{t.hinh}</span>
          </button>
        ))}
      </div>
    </section>
  )
}

function NoiTuHinh(props: { ds: TuCoHinh[]; xong: () => void }) {
  const hinh = useMemo(() => tron(props.ds), [props.ds])
  const [chonTu, setChonTu] = useState<string>()
  const [daNoi, setDaNoi] = useState<Set<string>>(new Set())
  const [lac, setLac] = useState<string>()
  useEffect(() => { doc('Con nối chữ với hình nhé') }, [])

  const chamHinh = (t: TuCoHinh) => {
    if (!chonTu || daNoi.has(t.tu)) { doc(t.tu); return }
    if (chonTu === t.tu) {
      const moi = new Set(daNoi).add(t.tu)
      setDaNoi(moi); setChonTu(undefined)
      ghiTraLoi(`tieng:${t.tu}`, true)
      if (moi.size === props.ds.length) doc([t.tu, loiKhen()]).then(props.xong)
      else doc(t.tu)
    } else {
      ghiTraLoi(`tieng:${chonTu}`, false)
      setLac(t.tu); rung([30, 40, 30]); doc(['Đây là', t.tu])
      setTimeout(() => setLac(undefined), 500)
    }
  }
  return (
    <section className="hai-cot">
      <div className="cot">
        {props.ds.map((t) => (
          <button key={t.tu} type="button" aria-pressed={chonTu === t.tu} disabled={daNoi.has(t.tu)}
            className={`the-tu chi-chu ${chonTu === t.tu ? 'dang-chon' : ''} ${daNoi.has(t.tu) ? 'dung' : ''}`}
            onClick={() => setChonTu(t.tu)}>
            <span className="chu-tu">{t.tu}</span>
          </button>
        ))}
      </div>
      <div className="cot">
        {hinh.map((t) => (
          <button key={t.tu} type="button" aria-label={`Hình ${t.tu}`} onClick={() => chamHinh(t)}
            className={`o-hinh ${daNoi.has(t.tu) ? 'dung' : ''} ${lac === t.tu ? 'lac' : ''}`}>
            <span aria-hidden>{t.hinh}</span>
          </button>
        ))}
      </div>
    </section>
  )
}

function DocCau(props: { cau: string[]; dung: (tu: string) => boolean; tenDonVi: string; xong: () => void }) {
  const [iCau, setICau] = useState(0)
  const [dangDoc, setDangDoc] = useState<number>()
  const [gach, setGach] = useState<Set<number>>(new Set())
  const [lac, setLac] = useState<number>()
  const cau = props.cau[iCau]
  const tieng = cau.split(/\s+/)
  const canGach = tieng.map((t, i) => (props.dung(t) ? i : -1)).filter((i) => i >= 0)

  const karaoke = () => doc(tieng, { tocDo: 0.7, nghi: 250, khiDocNhip: setDangDoc }).then(() => setDangDoc(undefined))
  useEffect(() => { setGach(new Set()); karaoke() }, [iCau])

  const chamTieng = (i: number) => {
    if (gach.has(i)) { doc(tieng[i]); return }
    if (canGach.includes(i)) {
      const moi = new Set(gach).add(i)
      setGach(moi)
      rung()
      doc(tieng[i])
      if (canGach.every((j) => moi.has(j))) setTimeout(() => doc(loiKhen()), 600)
    } else {
      setLac(i); doc(tieng[i]); setTimeout(() => setLac(undefined), 500)
    }
  }
  const xongCau = canGach.every((j) => gach.has(j))

  return (
    <section className="doc-cau">
      <div className="dong-hoi">
        <NutLoa noiDung={tieng} />
        {canGach.length > 0 && <button type="button" className="nut-tron" aria-label="Tìm tiếng có âm mới" onClick={() => doc(['Con chạm vào tiếng có', props.tenDonVi])}>✏️</button>}
      </div>
      <p className="cau-lon">
        {tieng.map((t, i) => (
          <button key={i} type="button" onClick={() => chamTieng(i)}
            className={`tieng-cau ${dangDoc === i ? 'dang-doc' : ''} ${gach.has(i) ? 'gach' : ''} ${lac === i ? 'lac' : ''}`}>
            {i === 0 ? t[0].toUpperCase() + t.slice(1) : t}
          </button>
        ))}
        <span className="cham-cau">.</span>
      </p>
      {xongCau && (
        <button type="button" className="nut-chinh" aria-label="Tiếp"
          onClick={() => (iCau + 1 < props.cau.length ? setICau(iCau + 1) : props.xong())}>▶️</button>
      )}
    </section>
  )
}

function GhiAm(props: { cau: string }) {
  const [trangThai, setTrangThai] = useState<'cho' | 'dang-ghi' | 'co-ban-ghi' | 'loi'>('cho')
  const url = useRef<string>(undefined)
  const rec = useRef<MediaRecorder>(undefined)
  useEffect(() => { doc(['Con đọc to câu này nhé', props.cau]); return () => { if (url.current) URL.revokeObjectURL(url.current); rec.current?.stream.getTracks().forEach((t) => t.stop()) } }, [props.cau])

  const batDau = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true })
      const r = new MediaRecorder(stream)
      const phan: Blob[] = []
      r.ondataavailable = (e) => phan.push(e.data)
      r.onstop = () => {
        stream.getTracks().forEach((t) => t.stop())
        if (url.current) URL.revokeObjectURL(url.current)
        url.current = URL.createObjectURL(new Blob(phan, { type: r.mimeType }))
        setTrangThai('co-ban-ghi')
        new Audio(url.current).play().catch(() => {})
      }
      rec.current = r
      r.start()
      setTrangThai('dang-ghi')
      setTimeout(() => { if (r.state === 'recording') r.stop() }, 6000)
    } catch {
      setTrangThai('loi')
    }
  }

  return (
    <section className="ghi-am">
      <p className="cau-lon tinh">{props.cau[0].toUpperCase() + props.cau.slice(1)}.</p>
      <div className="hang-nut">
        {trangThai !== 'dang-ghi'
          ? <button type="button" className="nut-ghi" aria-label="Ghi âm" onClick={batDau}>🎙️</button>
          : <button type="button" className="nut-ghi dang-ghi" aria-label="Dừng ghi" onClick={() => rec.current?.stop()}>⏹️</button>}
        {trangThai === 'co-ban-ghi' && <button type="button" className="nut-ghi" aria-label="Nghe lại giọng con" onClick={() => url.current && new Audio(url.current).play()}>👂</button>}
      </div>
      {trangThai === 'loi' && <p className="ghi-chu-nho">Máy chưa cho dùng micro. Bố mẹ có thể bấm ▶️ để bỏ qua.</p>}
      <p className="ghi-chu-nho">Bản ghi chỉ nằm trong máy, tự mất khi rời bài.</p>
    </section>
  )
}
