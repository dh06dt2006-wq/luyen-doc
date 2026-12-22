/**
 * Các chặng thêm cho Bài học: thanh chặng, Ôn bài cũ, Trò chơi lật thẻ với chữ của bài,
 * Kể chuyện có chữ của bài, Tổng kết. Khung chặng ở src/logic/khung-bai.ts.
 */
import { useEffect, useMemo, useState } from 'react'
import '../doc-truyen.css'
import '../khung-bai.css'
import { doc, dungDoc, loiKhen, rung } from '../am-thanh.ts'
import { layCaiDat } from '../logic/cai-dat.ts'
import type { MucHoc } from '../logic/ba-giai-doan.ts'
import { nhomTheoChang, laTiengMoi, type BuocBai, type TruyenCuaBai, type TuTroChoi } from '../logic/khung-bai.ts'
import { ghiTraLoi } from '../logic/tien-do.ts'
import { taoBoThe, type TheLat } from '../logic/tro-choi.ts'
import { CanhTruyen } from './CanhTruyen.tsx'
import { cauDeDoc, ghiDaDoc, gomCum, tachCau } from '../logic/truyen.ts'
import { NhanRa } from './BaGiaiDoan.tsx'
import { AnhTu, NutLoa } from './chung.tsx'
import { BieuTuong } from './BieuTuong.tsx'

/**
 * Thanh chặng đầu bài: mỗi chặng một ô (hình + tên khi đang ở chặng đó),
 * dưới ô đang làm có chấm nhỏ cho từng bước trong chặng. Chạm ô để nghe tên chặng.
 */
export function ThanhChang(props: { cacBuoc: BuocBai[]; iBuoc: number }) {
  const nhom = nhomTheoChang(props.cacBuoc)
  const dangO = nhom.find(({ buoc }) => props.iBuoc >= buoc[0] && props.iBuoc <= buoc[buoc.length - 1])
  return (
    <>
    <nav className="thanh-chang" aria-label={`Bước ${props.iBuoc + 1} trên ${props.cacBuoc.length}`}>
      {nhom.map(({ chang, buoc }) => {
        const dau = buoc[0]
        const cuoi = buoc[buoc.length - 1]
        const trangThai = props.iBuoc > cuoi ? 'xong' : props.iBuoc >= dau ? 'dang' : 'chua'
        return (
          <button key={chang.id} type="button" className={`o-chang ${trangThai} chang-${chang.id}`}
            aria-label={chang.ten} aria-current={trangThai === 'dang' ? 'step' : undefined}
            onClick={() => doc([chang.ten, chang.loi])}>
            <span className="o-chang-hinh" aria-hidden>{trangThai === 'xong' ? '✓' : chang.icon}</span>
            {trangThai === 'dang' && <span className="o-chang-ten">{chang.ten}</span>}
            {trangThai === 'dang' && buoc.length > 1 && (
              <span className="o-chang-cham" aria-hidden>
                {buoc.map((i) => <i key={i} className={i < props.iBuoc ? 'xong' : i === props.iBuoc ? 'dang' : ''} />)}
              </span>
            )}
          </button>
        )
      })}
    </nav>
    {/* Màn hẹp (điện thoại dọc): tên chặng + chấm bước nằm dòng dưới cho thanh chặng vừa một hàng. */}
    {dangO && (
      <p className="ten-chang-duoi" aria-hidden>
        <b>{dangO.chang.ten}</b>
        {dangO.buoc.length > 1 && (
          <span className="o-chang-cham">{dangO.buoc.map((i) => <i key={i} className={i < props.iBuoc ? 'xong' : i === props.iBuoc ? 'dang' : ''} />)}</span>
        )}
      </p>
    )}
    </>
  )
}

/** 🔁 Ôn bài cũ: nghe rồi chạm chữ đã học ở bài trước (như giai đoạn 2, với chữ cũ). */
export function OnBaiCu(props: { on: MucHoc[]; nhieu: MucHoc[]; ten: (chu: string) => string; xong: () => void }) {
  return (
    <section className="on-bai-cu">
      <p className="kb-loi-nho">Hôm trước con đã học: <b>{[...props.on, ...props.nhieu].slice(0, 6).map((m) => m.chu).join(', ')}</b></p>
      <NhanRa moi={props.on} daHoc={props.nhieu} ten={props.ten} xong={props.xong} />
    </section>
  )
}

/** 🎮 Trò chơi trong bài: lật thẻ tìm cặp chữ – hình với từ có chữ mới của bài. */
export function LatTheBai(props: { tu: TuTroChoi[]; xong: () => void }) {
  const bo = useMemo(() => taoBoThe(props.tu, props.tu.length), [props.tu])
  const [mo, setMo] = useState<number[]>([])
  const [daGhep, setDaGhep] = useState<Set<string>>(new Set())
  const [soLat, setSoLat] = useState(0)
  const [thang, setThang] = useState(false)
  useEffect(() => { doc('Con lật thẻ, tìm hai thẻ giống nhau nhé') }, [])

  const lat = (t: TheLat) => {
    if (thang || mo.length >= 2 || mo.includes(t.id) || daGhep.has(t.cap)) return
    rung()
    doc(t.cap)
    const moMoi = [...mo, t.id]
    setMo(moMoi)
    if (moMoi.length < 2) return
    setSoLat((n) => n + 1)
    const [a, b] = moMoi.map((id) => bo.find((x) => x.id === id)!)
    if (a.cap === b.cap) {
      const moi = new Set(daGhep).add(a.cap)
      setTimeout(() => {
        setDaGhep(moi); setMo([])
        ghiTraLoi(`tieng:${a.cap}`, true)
        if (moi.size === props.tu.length) { setThang(true); doc([loiKhen(), 'Con tìm được hết các cặp rồi']).then(props.xong) }
      }, 500)
    } else {
      setTimeout(() => setMo([]), 1100)
    }
  }

  return (
    <section className="lat-the-bai">
      <div className="dong-hoi"><NutLoa noiDung="Con lật thẻ, tìm hai thẻ giống nhau nhé" /></div>
      {thang && <p className="sao-lon">{soLat <= props.tu.length + 2 ? '⭐⭐⭐' : soLat <= props.tu.length * 2 ? '⭐⭐' : '⭐'}</p>}
      <div className={`luoi-the so-${bo.length}`}>
        {bo.map((t) => {
          const lo = mo.includes(t.id) || daGhep.has(t.cap)
          return (
            <button key={t.id} type="button" aria-label={lo ? t.cap : 'Thẻ úp'} onClick={() => lat(t)}
              className={`the-lat ${lo ? 'lo' : ''} ${daGhep.has(t.cap) ? 'dung' : ''}`}>
              <span className={t.kieu === 'chu' ? `mat-chu${t.noiDung.length > 4 ? ' dai' : ''}` : 'mat-hinh'}>{lo ? t.noiDung : '❓'}</span>
            </button>
          )
        })}
      </div>
    </section>
  )
}

/**
 * 📚 Kể chuyện: app kể một truyện có chữ mới của bài, từng trang. Tiếng có âm/vần mới
 * được tô màu, bé chạm để nghe. Hết truyện app nói ý nghĩa và hỏi bé một câu để kể lại.
 */
export function KeChuyenBai(props: { tc: TruyenCuaBai; tenDonVi: string; xong: () => void }) {
  const { truyen, tiengMoi } = props.tc
  const [so, setSo] = useState(0)
  const [cauSang, setCauSang] = useState<number>()
  const [daCham, setDaCham] = useState<Set<string>>(new Set())
  const [het, setHet] = useState(false)
  const trang = truyen.trang[so]
  const tocDo = Math.min(layCaiDat().tocDoDoc, 0.8)

  const keTrang = (dau: string[] = []) => {
    dungDoc()
    doc([...dau, ...trang.cau.map(cauDeDoc)], { tocDo, khiDocNhip: (i) => setCauSang(i >= dau.length ? i - dau.length : undefined) })
      .then(() => setCauSang(undefined))
  }
  useEffect(() => {
    if (het) return
    keTrang(so === 0 ? ['Mình cùng nghe chuyện', truyen.ten, 'Con tìm tiếng có', props.tenDonVi, 'nhé'] : [])
  }, [so, het])
  useEffect(() => () => dungDoc(), [])

  const keYNghia = () => {
    dungDoc()
    doc(['Câu chuyện muốn nói với con rằng', ...truyen.yNghia, truyen.hoi, 'Con kể lại chuyện cho ba mẹ nghe nhé'], { tocDo })
  }
  const sang = (d: number) => {
    if (so + d >= truyen.trang.length) { ghiDaDoc(truyen.id); setHet(true); keYNghia(); return }
    if (so + d >= 0) setSo(so + d)
  }

  if (het) {
    return (
      <section className="ke-chuyen het">
        <p className="kc-ten">{truyen.bia} {truyen.ten}</p>
        <div className="dt-y-nghia">
          <h2>💡 Ý nghĩa câu chuyện <button type="button" className="dt-nghe-cau" aria-label="Nghe ý nghĩa câu chuyện" onClick={keYNghia}><BieuTuong ten="loa" /></button></h2>
          {truyen.yNghia.map((c, i) => <p key={i}>{c}</p>)}
          <p className="dt-hoi">💬 {truyen.hoi}</p>
          <p className="dt-hoi">🗣️ Con kể lại chuyện cho ba mẹ nghe nhé.</p>
        </div>
        <p className="kc-tim">Tiếng có <b>{props.tenDonVi}</b> trong chuyện: {tiengMoi.map((t) => <span key={t} className="kc-moi tinh">{t}</span>)}</p>
        <button type="button" className="nut-chinh" aria-label="Tiếp" onClick={() => { dungDoc(); props.xong() }}><BieuTuong ten="tiep" /></button>
      </section>
    )
  }

  return (
    <section className="ke-chuyen">
      <p className="kc-ten">{truyen.bia} {truyen.ten}</p>
      <p className="kc-tim nho">Con tìm tiếng có <b className="kc-moi">{props.tenDonVi}</b> nhé</p>
      <CanhTruyen key={so} truyen={truyen} trang={trang} lop="kc-canh" khiCham={() => setCauSang(undefined)} />
      <div className="kc-chu">
        {trang.cau.map((c, i) => (
          <p key={`${so}-${i}`} className={`kc-cau ${cauSang === i ? 'dang-doc' : ''}`}>
            {gomCum(tachCau(c)).map(({ truoc, m, sau }, j) => {
              const ma = `${so}-${i}-${j}`
              const tu = m.loai === 'chu' ? m.chu.toLowerCase() : m.tu
              const moi = m.loai === 'chu' ? laTiengMoi(tu, tiengMoi) : tu.split(' ').some((x) => laTiengMoi(x, tiengMoi))
              return (
                <span key={j} className="dt-cum">
                  {truoc}
                  {m.loai === 'chu' ? (
                    <button type="button" className={`kc-tu ${moi ? 'kc-moi' : ''} ${daCham.has(ma) ? 'da-cham' : ''}`}
                      onClick={() => { if (moi) { rung(); setDaCham((s) => new Set(s).add(ma)) } doc(tu) }}>{m.chu}</button>
                  ) : (
                    <button type="button" className={`kc-tranh ${moi ? 'kc-moi' : ''}`} aria-label={m.tu}
                      onClick={() => { setDaCham((s) => new Set(s).add(ma)); doc(m.tu) }}>
                      <span aria-hidden>{m.hinh}</span>
                      {(daCham.has(ma) || moi) && <small>{m.tu}</small>}
                    </button>
                  )}
                  {sau}
                </span>
              )
            })}
          </p>
        ))}
      </div>
      <span className="dt-so-trang" aria-label={`Trang ${so + 1} trên ${truyen.trang.length}`}>
        {truyen.trang.map((_, i) => <i key={i} className={i === so ? 'dang' : ''} />)}
      </span>
      <nav className="dt-dieu-huong">
        <button type="button" className="nut-tron" aria-label="Trang trước" disabled={so === 0} onClick={() => sang(-1)}><BieuTuong ten="lui" /></button>
        <button type="button" className="nut-chinh" aria-label="Kể lại trang này" onClick={() => keTrang()}><BieuTuong ten="loa" /></button>
        <button type="button" className="nut-tron" aria-label={so === truyen.trang.length - 1 ? 'Hết truyện' : 'Trang sau'} onClick={() => sang(1)}>
          {so === truyen.trang.length - 1 ? <BieuTuong ten="xong" /> : <BieuTuong ten="tiep" />}
        </button>
      </nav>
    </section>
  )
}

/** ⭐ Tổng kết: bài hôm nay con đã đi qua những chặng nào, học chữ gì, từ gì. */
export function TongKet(props: { cacBuoc: BuocBai[]; chuMoi: string[]; tuKhoa: { tu: string; hinh?: string }[]; ten: (chu: string) => string }) {
  const nhom = nhomTheoChang(props.cacBuoc).filter((x) => x.chang.id !== 'tong-ket')
  return (
    <div className="tong-ket">
      <p className="tk-hang" aria-label="Các chặng con đã làm">
        {nhom.map(({ chang }) => (
          <button key={chang.id} type="button" className="tk-chang" onClick={() => doc(chang.ten)}>
            <span aria-hidden>{chang.icon}</span><small>{chang.ten}</small><b aria-hidden>✓</b>
          </button>
        ))}
      </p>
      {props.chuMoi.length > 0 && (
        <p className="tk-hang">
          <span className="tk-nhan">Chữ mới:</span>
          {props.chuMoi.map((c) => <button key={c} type="button" className="o-chu" onClick={() => doc(props.ten(c))}>{c}</button>)}
        </p>
      )}
      {props.tuKhoa.length > 0 && (
        <p className="tk-hang">
          {props.tuKhoa.map((t) => (
            <button key={t.tu} type="button" className="tk-tu" onClick={() => doc(t.tu)}>
              {t.hinh && <span className="hinh"><AnhTu tu={t.tu} emoji={t.hinh} /></span>}<span>{t.tu}</span>
            </button>
          ))}
        </p>
      )}
    </div>
  )
}
