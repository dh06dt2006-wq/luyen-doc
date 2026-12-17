import { useEffect, useMemo, useState } from 'react'
import '../doc-truyen.css'
import { doc, dungDoc, loiKhen } from '../am-thanh.ts'
import type { DuLieuApp } from '../du-lieu.ts'
import { taoTraCuu } from '../engine/noi-dung.ts'
import { useCaiDat } from '../logic/cai-dat.ts'
import { baiDaMo, loiChuaMo } from '../logic/lo-trinh.ts'
import { themSao, useTienDo } from '../logic/tien-do.ts'
import { cauDeDoc, dsTruyen, ghiDaDoc, gomCum, nhipTungChu, tachCau, truyenDaDoc, type Truyen } from '../logic/truyen.ts'
import { KhungMan, type Di } from './chung.tsx'

/** Đọc truyện cùng bé: danh sách truyện (mở dần theo lộ trình) và màn đọc từng trang. */
export function DocTruyen(props: { dl: DuLieuApp; di: Di }) {
  const td = useTienDo()
  const { hocTheoLoTrinh } = useCaiDat()
  const loTrinh = props.dl.loTrinh[td.loTrinh] ?? Object.values(props.dl.loTrinh)[0] ?? []
  const ds = useMemo(() => dsTruyen(loTrinh, taoTraCuu(props.dl.tieng)), [loTrinh, props.dl.tieng])
  const [dangDoc, setDangDoc] = useState<Truyen>()
  const [daDoc, setDaDoc] = useState(truyenDaDoc)

  if (dangDoc) {
    return <DocMotTruyen key={dangDoc.id} truyen={dangDoc} di={props.di}
      veDanhSach={() => { dungDoc(); setDangDoc(undefined); setDaDoc(truyenDaDoc()) }} />
  }

  return (
    <KhungMan di={props.di} tieuDe="Đọc truyện">
      <nav className="dt-luoi" aria-label="Các truyện">
        {ds.map(({ truyen, bai }) => {
          const mo = baiDaMo(bai, td.baiDaXong, hocTheoLoTrinh) || daDoc.has(truyen.id)
          return (
            <button key={truyen.id} type="button" className={`dt-bia ${mo ? '' : 'khoa'} ${daDoc.has(truyen.id) ? 'xong' : ''}`}
              aria-label={mo ? truyen.ten : `${truyen.ten}, chưa mở`}
              onClick={() => { if (!mo) { doc(loiChuaMo(bai)); return } doc(truyen.ten); setDangDoc(truyen) }}>
              <span className="dt-bia-hinh" aria-hidden>{truyen.bia}</span>
              <span className="dt-bia-ten">{truyen.ten}</span>
              {!mo && <span className="dt-dau" aria-hidden>🔒</span>}
              {daDoc.has(truyen.id) && <span className="dt-dau" aria-hidden>⭐</span>}
            </button>
          )
        })}
      </nav>
      <p className="ghi-chu-nmo">Chạm vào chữ hay tranh để nghe. Chữ bé đọc được, tranh thay cho từ khó.</p>
    </KhungMan>
  )
}

type DangNghe = { cau: number; chu?: number } | undefined

function DocMotTruyen(props: { truyen: Truyen; di: Di; veDanhSach: () => void }) {
  const { truyen } = props
  const [so, setSo] = useState(0)
  const [nghe, setNghe] = useState<DangNghe>()
  // Tranh bé đã chạm: hiện chữ nhỏ dưới tranh để bé nhìn mặt chữ.
  const [daCham, setDaCham] = useState<Set<string>>(new Set())
  const [xong, setXong] = useState(false)
  const trang = truyen.trang[so]

  useEffect(() => { setNghe(undefined); return () => dungDoc() }, [so])

  const ket = () => setNghe(undefined)
  const docTrang = () => {
    const cau = trang.cau
    doc(cau.map(cauDeDoc), { khiDocNhip: (i) => setNghe({ cau: i }) }).then(ket)
  }
  const docCham = (i: number) => {
    const nhip = nhipTungChu(trang.cau[i])
    doc(nhip, { khiDocNhip: (k) => setNghe({ cau: i, chu: k }), nghi: 250 }).then(ket)
  }
  const sang = (d: number) => {
    dungDoc()
    if (so + d >= truyen.trang.length) {
      ghiDaDoc(truyen.id); themSao(1); setXong(true)
      doc([loiKhen(), 'Con đọc hết truyện rồi'])
      return
    }
    setSo(Math.max(0, so + d))
  }

  const nutVe = <button type="button" className="nut-tron" aria-label="Các truyện" onClick={props.veDanhSach}>📚</button>

  if (xong) {
    return (
      <KhungMan di={props.di} tieuDe={truyen.ten} ben={nutVe}>
        <section className="hoan-thanh">
          <p className="sao-lon">⭐</p>
          <p className="dt-het">Hết truyện</p>
          <div className="dt-dieu-huong">
            <button type="button" className="nut-chinh" aria-label="Đọc lại" onClick={() => { setXong(false); setSo(0) }}>🔁</button>
            <button type="button" className="nut-chinh" aria-label="Truyện khác" onClick={props.veDanhSach}>📚</button>
          </div>
        </section>
      </KhungMan>
    )
  }

  // Mỗi cụm (chữ/tranh kèm dấu câu dính liền) là một nhịp của nhipTungChu, đánh số k để tô sáng.
  return (
    <KhungMan di={props.di} tieuDe={truyen.ten} ben={nutVe} lop="man-doc-truyen">
      <section className="dt-trang">
        <p className="dt-canh" aria-hidden>{trang.canh}</p>
        <div className="dt-chu">
          {trang.cau.map((c, i) => {
            let k = -1
            return (
              <p key={`${so}-${i}`} className={`dt-cau ${nghe?.cau === i && nghe.chu === undefined ? 'dang-doc' : ''}`}>
                {gomCum(tachCau(c)).map(({ truoc, m, sau }, j) => {
                  k++
                  const sang = nghe?.cau === i && nghe.chu === k
                  const ma = `${i}-${j}`
                  return (
                    <span key={j} className="dt-cum">
                      {truoc && <span className="dt-dau-cau">{truoc}</span>}
                      {m.loai === 'chu' ? (
                        <button type="button" className={`dt-tu ${sang ? 'sang' : ''}`}
                          onClick={() => doc(m.chu.toLowerCase())}>{m.chu}</button>
                      ) : (
                        <button type="button" className={`dt-tranh ${sang ? 'sang' : ''}`} aria-label={m.tu}
                          onClick={() => { doc(m.tu); setDaCham((s) => new Set(s).add(ma)) }}>
                          <span className="dt-tranh-hinh" aria-hidden>{m.hinh}</span>
                          <span className={`dt-tranh-chu ${daCham.has(ma) ? 'hien' : ''}`}>{m.tu}</span>
                        </button>
                      )}
                      {sau && <span className="dt-dau-cau">{sau}</span>}
                    </span>
                  )
                })}
                <button type="button" className="dt-nghe-cau" aria-label="Đọc chậm câu này" onClick={() => docCham(i)}>🐢</button>
              </p>
            )
          })}
        </div>
      </section>
      <nav className="dt-dieu-huong">
        <button type="button" className="nut-tron" aria-label="Trang trước" disabled={so === 0} onClick={() => sang(-1)}>◀</button>
        <button type="button" className="nut-chinh dt-doc-mau" aria-label="Đọc mẫu cả trang" onClick={docTrang}>🔊 Đọc mẫu</button>
        <span className="dt-so-trang" aria-label={`Trang ${so + 1} trên ${truyen.trang.length}`}>
          {truyen.trang.map((_, i) => <i key={i} className={i === so ? 'dang' : ''} />)}
        </span>
        <button type="button" className="nut-tron" aria-label={so === truyen.trang.length - 1 ? 'Xong' : 'Trang sau'} onClick={() => sang(1)}>
          {so === truyen.trang.length - 1 ? '✅' : '▶'}
        </button>
      </nav>
    </KhungMan>
  )
}
