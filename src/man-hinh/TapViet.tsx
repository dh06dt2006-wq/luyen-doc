import '../tap-viet.css'
import { useEffect, useState } from 'react'
import { doc, dungDoc, loiKhen } from '../am-thanh.ts'
import type { DoKho } from '../engine/cham-net.ts'
import { useCaiDat } from '../logic/cai-dat.ts'
import { ghiTapViet, useTienDo } from '../logic/tien-do.ts'
import { NHOM_NET, TAT_CA_BAI, timBai, type BaiViet } from '../tap-viet/mau.ts'
import { BangVe, XemMau, type MucViet } from './BangVe.tsx'
import { KhungMan, ThanhBuoc, type Di } from './chung.tsx'

const DO_KHO: DoKho[] = ['de', 'vua', 'chuan']
const ICON_MUC = ['👀', '✏️', '🖍️', '✍️']

/** Tập viết: danh sách nét cơ bản theo nhóm, chạm một nét để tập 4 mức. */
export function TapViet(props: { di: Di }) {
  const td = useTienDo()
  const [dangTap, setDangTap] = useState<string>()
  const bai = dangTap ? timBai(dangTap) : undefined

  if (bai) {
    const i = TAT_CA_BAI.indexOf(bai)
    const ke = TAT_CA_BAI[i + 1]
    return <TapMotBai key={bai.id} bai={bai} di={props.di} veDanhSach={() => setDangTap(undefined)}
      sangBaiKe={ke ? () => setDangTap(ke.id) : undefined} />
  }

  return (
    <KhungMan di={props.di} tieuDe="Tập viết">
      {NHOM_NET.map((nhom) => (
        <section key={nhom.id} className="nhom-viet">
          <h2>{nhom.ten}</h2>
          <div className="luoi-viet">
            {nhom.bai.map((b) => {
              const sao = td.tapViet[b.id] ?? 0
              return (
                <button key={b.id} type="button" className={`o-viet ${sao ? 'da-xong' : ''}`} aria-label={b.ten}
                  onClick={() => { doc(b.ten); setDangTap(b.id) }}>
                  <HinhNho bai={b} />
                  <span className="sao-nho" aria-hidden>{sao ? '⭐'.repeat(sao) : ' '}</span>
                </button>
              )
            })}
          </div>
        </section>
      ))}
    </KhungMan>
  )
}

/** Hình nét nhỏ trên nút chọn (không ô li). */
function HinhNho(props: { bai: BaiViet }) {
  const ds = props.bai.net.flatMap((n) => n.diem)
  const x0 = Math.min(...ds.map((p) => p.x)) - 0.5
  const x1 = Math.max(...ds.map((p) => p.x)) + 0.5
  const y0 = Math.min(...ds.map((p) => p.y)) - 0.5
  const y1 = Math.max(...ds.map((p) => p.y)) + 0.5
  const c = Math.max(x1 - x0, y1 - y0)
  return (
    <svg className="hinh-net-nho" viewBox={`${(x0 + x1 - c) / 2} ${-(y0 + y1 + c) / 2} ${c} ${c}`} aria-hidden>
      <line x1={-10} x2={10} y1={0} y2={0} className="ke-chan-nho" />
      {props.bai.net.map((n, k) => (
        <polyline key={k} points={n.diem.map((p) => `${p.x},${-p.y}`).join(' ')} className="net-nho" />
      ))}
    </svg>
  )
}

/** Một nét/chữ qua 4 mức: xem mẫu → tô theo chấm → tô mờ → viết theo mẫu. */
function TapMotBai(props: { bai: BaiViet; di: Di; veDanhSach: () => void; sangBaiKe?: () => void }) {
  const { bai } = props
  const cd = useCaiDat()
  const [muc, setMuc] = useState<MucViet>(1)
  const [xemXong, setXemXong] = useState(false)
  const [lanXem, setLanXem] = useState(0)
  const [saoCacMuc, setSaoCacMuc] = useState<number[]>([])
  const [ketQua, setKetQua] = useState<number>()

  useEffect(() => { doc([bai.ten, 'Con xem mẫu nhé']) }, [bai])

  const xongMuc = (sao: 1 | 2 | 3) => {
    if (sao < 2) {
      // Chưa đạt 2 sao: làm lại mức này, không lùi mức.
      doc(['Gần được rồi', 'Mình làm lại nhé'])
      setLanXem((x) => x + 1)
      return
    }
    const moi = [...saoCacMuc, sao]
    setSaoCacMuc(moi)
    if (muc === 4) {
      const tong = Math.round(moi.slice(-3).reduce((s, x) => s + x, 0) / Math.min(3, moi.length)) as 1 | 2 | 3
      ghiTapViet(bai.id, tong)
      setKetQua(tong)
      doc([loiKhen(), `Con được ${tong} sao`])
      return
    }
    doc(loiKhen())
    setMuc((muc + 1) as MucViet)
  }

  const nutTiep = muc === 1 && xemXong
    ? <button type="button" className="nut-tron" aria-label="Con tô nhé" onClick={() => { dungDoc(); setMuc(2) }}>▶️</button>
    : <button type="button" className="nut-tron" aria-label="Các nét" onClick={() => { dungDoc(); props.veDanhSach() }}>📋</button>

  if (ketQua !== undefined) {
    return (
      <KhungMan di={props.di} tieuDe={bai.ten} ben={<button type="button" className="nut-tron" aria-label="Các nét" onClick={props.veDanhSach}>📋</button>}>
        <section className="hoan-thanh">
          <p className="sao-lon">{'⭐'.repeat(ketQua)}</p>
          <div className="nut-viet">
            <button type="button" className="nut-chinh" aria-label="Tập lại" onClick={() => { setKetQua(undefined); setSaoCacMuc([]); setMuc(1); setXemXong(false); setLanXem((x) => x + 1) }}>🔁</button>
            {props.sangBaiKe && <button type="button" className="nut-chinh" aria-label="Nét tiếp theo" onClick={props.sangBaiKe}>▶️</button>}
          </div>
        </section>
      </KhungMan>
    )
  }

  return (
    <KhungMan di={props.di} tieuDe={bai.ten} ben={nutTiep}>
      <ThanhBuoc buoc={ICON_MUC.map((icon, i) => ({ id: `m${i}`, icon }))} iBuoc={muc - 1} />
      {muc === 1 ? (
        <div className="khu-viet">
          <XemMau bai={bai} lan={lanXem} xong={() => setXemXong(true)} />
          <div className="nut-viet">
            <button type="button" className="nut-tron" aria-label="Xem lại" onClick={() => { setXemXong(false); setLanXem((x) => x + 1); doc(bai.ten) }}>🔁</button>
            {xemXong && <button type="button" className="nut-chinh" aria-label="Con tô nhé" onClick={() => { dungDoc(); setMuc(2) }}>✏️ ▶️</button>}
          </div>
        </div>
      ) : (
        <BangVe key={`${muc}-${lanXem}`} bai={bai} muc={muc} doKho={DO_KHO[cd.doKhoViet]} xong={xongMuc} />
      )}
    </KhungMan>
  )
}
