import '../tap-viet.css'
import { useEffect, useMemo, useState } from 'react'
import { doc, dungDoc, loiKhen } from '../am-thanh.ts'
import type { DoKho } from '../engine/cham-net.ts'
import type { Diem } from '../engine/net-viet.ts'
import { luuVaoVo } from '../logic/vo-cua-be.ts'
import { useCaiDat } from '../logic/cai-dat.ts'
import { baiDaMo, baiDayThanh, loiChuaMo, moTheoThuTu } from '../logic/lo-trinh.ts'
import { ghiTapViet, useTienDo } from '../logic/tien-do.ts'
import type { DuLieuApp } from '../du-lieu.ts'
import { baiDayChu, tiengTheoBai, vanTheoBai, CHU_CAI, CHU_SO, DAU_THANH, loiGioiThieu, NHOM_NET, timBai, type BaiViet, type NhomViet } from '../tap-viet/mau.ts'
import { BangVe, XemMau, type MucViet } from './BangVe.tsx'
import { KhungMan, ThanhBuoc, type Di } from './chung.tsx'
import { MUC_VIET } from '../logic/huong-dan.ts'
import { ChuNham } from './ChuNham.tsx'
import { ChoDocLai } from './ChoDocLai.tsx'
import { docLaiViet, type DocLaiViet } from '../logic/doc-lai-viet.ts'
import type { ChuCai } from '../engine/noi-dung.ts'
import { BieuTuong } from './BieuTuong.tsx'

const DO_KHO: DoKho[] = ['de', 'vua', 'chuan']
const ICON_MUC = ['👀', '✏️', '🖍️', '✍️']

/**
 * Tập viết: nét cơ bản theo nhóm, chữ cái theo thứ tự bài học, chữ số, dấu thanh.
 * Chạm một mục để tập 4 mức.
 * Học theo lộ trình (mặc định bật): chữ, dấu, vần của bài chưa học bị khoá; nét cơ bản và
 * chữ số mở lần lượt, viết xong mục trước mới mở mục sau. Ba mẹ tắt thì mở hết.
 */
export function TapViet(props: { di: Di; dl: DuLieuApp }) {
  const td = useTienDo()
  const { hocTheoLoTrinh } = useCaiDat()
  const [dangTap, setDangTap] = useState<string>()
  const [nham, setNham] = useState(false)
  const bai = useMemo(() => (dangTap ? timBai(dangTap) : undefined), [dangTap])
  const loTrinh = props.dl.loTrinh[td.loTrinh] ?? []
  const cacNhom: (NhomViet & { baiCua?: (b: BaiViet) => number | undefined })[] = useMemo(() => {
    const baiCua = (b: BaiViet) => (b.nhan ? baiDayChu(loTrinh, b.nhan) : undefined)
    const chu = [...CHU_CAI].sort((a, b) => (baiCua(a) ?? 999) - (baiCua(b) ?? 999))
    // Vần, tiếng chỉ hiện tới bài bé đang học (bài đã xong + 1), không thì danh sách quá dài.
    const toiBai = td.baiDaXong + 1
    const van = vanTheoBai(loTrinh).filter((x) => x.bai <= toiBai)
    const tieng = tiengTheoBai(loTrinh).filter((x) => x.bai <= toiBai)
    const soBai = new Map([...van, ...tieng].map((x) => [x.viet.id, x.bai]))
    return [
      ...NHOM_NET,
      { id: 'chu', ten: 'Chữ cái', bai: chu, baiCua },
      { id: 'dau', ten: 'Dấu thanh', bai: DAU_THANH, baiCua: (b: BaiViet) => baiDayThanh(loTrinh, b.id.replace(/^dau:/, '')) },
      { id: 'van', ten: 'Vần', bai: van.map((x) => x.viet), baiCua: (b: BaiViet) => soBai.get(b.id) },
      { id: 'tieng', ten: 'Tiếng', bai: tieng.map((x) => x.viet), baiCua: (b: BaiViet) => soBai.get(b.id) },
      { id: 'so', ten: 'Chữ số', bai: CHU_SO },
    ]
  }, [loTrinh, td.baiDaXong])

  /** Mục nào đang khoá, và khoá tới bài nào (undefined = chờ mục trước). */
  const khoa = useMemo(() => {
    const m = new Map<string, { bai?: number }>()
    for (const n of cacNhom) {
      // Chữ cái luôn mở hết (ba mẹ muốn bé tập chữ nào cũng được); chữ bài chưa học chỉ hiện mờ.
      if (n.id === 'chu') continue
      for (const b of n.bai) {
        const so = n.baiCua?.(b)
        if (!baiDaMo(so, td.baiDaXong, hocTheoLoTrinh)) m.set(b.id, { bai: so })
      }
    }
    // Nét cơ bản (cả 5 nhóm là một đường) và chữ số: viết xong mục trước mới mở mục sau.
    for (const ds of [NHOM_NET.flatMap((n) => n.bai), CHU_SO]) {
      moTheoThuTu(ds, (b) => (td.tapViet[b.id] ?? 0) > 0, hocTheoLoTrinh).forEach((mo, i) => { if (!mo) m.set(ds[i].id, {}) })
    }
    return m
  }, [cacNhom, td.baiDaXong, td.tapViet, hocTheoLoTrinh])

  if (nham) return <ChuNham di={props.di} dl={props.dl} veTapViet={() => setNham(false)} />

  if (bai) {
    const dsPhang = cacNhom.flatMap((n) => n.bai)
    const i = dsPhang.findIndex((b) => b.id === bai.id)
    const ke = dsPhang.slice(i + 1).find((b) => !khoa.has(b.id))
    return <TapMotBai key={bai.id} bai={bai} di={props.di} chuCai={props.dl.chuCai} veDanhSach={() => setDangTap(undefined)}
      sangBaiKe={ke ? () => setDangTap(ke.id) : undefined} />
  }

  return (
    <KhungMan di={props.di} tieuDe="Tập viết"
      ben={<button type="button" className="nut-tron" aria-label="Chữ nhám" onClick={() => { doc('Chữ nhám'); setNham(true) }}>🖐️</button>}>
      {cacNhom.map((nhom) => (
        <section key={nhom.id} className="nhom-viet">
          <h2>{nhom.ten}</h2>
          {!nhom.bai.length && <p className="ghi-chu-nmo">Học tới bài có {nhom.ten.toLowerCase()} mới sẽ mở thêm ở đây.</p>}
          <div className="luoi-viet">
            {nhom.bai.map((b) => {
              const sao = td.tapViet[b.id] ?? 0
              const baiSo = nhom.baiCua?.(b)
              const chuaHoc = baiSo !== undefined && baiSo > td.baiDaXong + 1
              const k = khoa.get(b.id)
              return (
                <button key={b.id} type="button" className={`o-viet ${sao ? 'da-xong' : ''} ${chuaHoc && !k ? 'mo' : ''} ${k ? 'chua-mo-lt' : ''}`}
                  aria-label={k ? `${b.ten} (chưa mở)` : b.ten}
                  onClick={() => { if (k) { doc(loiChuaMo(k.bai)); return } doc(b.ten); setDangTap(b.id) }}>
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
export function TapMotBai(props: { bai: BaiViet; di: Di; chuCai: ChuCai[]; veDanhSach: () => void; sangBaiKe?: () => void }) {
  const { bai } = props
  const cd = useCaiDat()
  const [muc, setMuc] = useState<MucViet>(1)
  const [xemXong, setXemXong] = useState(false)
  const [lanXem, setLanXem] = useState(0)
  const [saoCacMuc, setSaoCacMuc] = useState<number[]>([])
  const [ketQua, setKetQua] = useState<number>()
  /** Số lần đã viết đúng ở mức đang tập. */
  const [lanDung, setLanDung] = useState(0)
  /** Viết xong phải đọc to chữ vừa viết mới được sang bài khác (theo cài đặt "Chờ bé đọc lại"). */
  const [choDoc, setChoDoc] = useState<DocLaiViet>()

  useEffect(() => { doc([...loiGioiThieu(bai), 'Con xem mẫu nhé']) }, [bai])

  const xongMuc = (sao: 1 | 2 | 3, netBe: Diem[][]) => {
    if (muc === 4) void luuVaoVo(bai.id, bai.ten, sao, netBe)
    if (sao < 2) {
      // Chưa đạt 2 sao: làm lại mức này, không lùi mức.
      doc(['Gần được rồi', 'Mình làm lại nhé'])
      setLanXem((x) => x + 1)
      return
    }
    const moi = [...saoCacMuc, sao]
    setSaoCacMuc(moi)
    if (lanDung + 1 < cd.soLanViet) {
      // Đúng rồi nhưng chưa đủ số lần: viết lại trên bảng sạch.
      setLanDung(lanDung + 1)
      setLanXem((x) => x + 1)
      doc([loiKhen(), 'Con viết thêm lần nữa nhé'])
      return
    }
    setLanDung(0)
    if (muc === 4) {
      const cuoi = moi.slice(-cd.soLanViet)
      const tong = Math.round(cuoi.reduce((s, x) => s + x, 0) / cuoi.length) as 1 | 2 | 3
      ghiTapViet(bai.id, tong)
      setKetQua(tong)
      const dlv = cd.choBeDocLai !== 0 ? docLaiViet(bai, props.chuCai) : undefined
      setChoDoc(dlv)
      doc(dlv ? [loiKhen(), `Con được ${tong} sao`, 'Con đọc to chữ vừa viết nhé'] : [loiKhen(), `Con được ${tong} sao`])
      return
    }
    doc(loiKhen())
    setMuc((muc + 1) as MucViet)
  }

  const nutTiep = muc === 1 && xemXong
    ? <button type="button" className="nut-tron" aria-label="Con tô nhé" onClick={() => { dungDoc(); setMuc(2) }}><BieuTuong ten="tiep" /></button>
    : <button type="button" className="nut-tron" aria-label="Các nét" onClick={() => { dungDoc(); props.veDanhSach() }}>📋</button>

  if (ketQua !== undefined) {
    return (
      <KhungMan di={props.di} tieuDe={bai.ten} ben={<button type="button" className="nut-tron" aria-label="Các nét" onClick={props.veDanhSach}>📋</button>}>
        <section className="hoan-thanh">
          <p className="sao-lon">{'⭐'.repeat(ketQua)}</p>
          {choDoc && (
            <>
              <p className="chu-doc-lai">{choDoc.chu}</p>
              <ChoDocLai key={bai.id} chu={choDoc.chu} dapAn={choDoc.dapAn} docMau={() => doc(choDoc.mau)} khiDung={() => setChoDoc(undefined)} />
            </>
          )}
          {!choDoc && <div className="nut-viet">
            <button type="button" className="nut-chinh" aria-label="Tập lại" onClick={() => { setKetQua(undefined); setSaoCacMuc([]); setLanDung(0); setMuc(1); setXemXong(false); setLanXem((x) => x + 1) }}><BieuTuong ten="choi-lai" /></button>
            {props.sangBaiKe && <button type="button" className="nut-chinh" aria-label="Nét tiếp theo" onClick={props.sangBaiKe}><BieuTuong ten="tiep" /></button>}
          </div>}
        </section>
      </KhungMan>
    )
  }

  return (
    <KhungMan di={props.di} tieuDe={bai.ten} ben={nutTiep}
      huongDan={{ hinh: ICON_MUC[muc - 1], loi: [MUC_VIET[muc - 1].ten, MUC_VIET[muc - 1].loi] }}>
      <ThanhBuoc buoc={ICON_MUC.map((icon, i) => ({ id: `m${i}`, icon, ...MUC_VIET[i] }))} iBuoc={muc - 1} />
      {muc > 1 && <SoLan da={lanDung} can={cd.soLanViet} />}
      {muc === 1 ? (
        <div className="khu-viet">
          <XemMau bai={bai} lan={lanXem} xong={() => setXemXong(true)} />
          <div className="nut-viet">
            <button type="button" className="nut-tron" aria-label="Xem lại" onClick={() => { setXemXong(false); setLanXem((x) => x + 1); doc(bai.ten) }}><BieuTuong ten="choi-lai" /></button>
            {xemXong && <button type="button" className="nut-chinh" aria-label="Con tô nhé" onClick={() => { dungDoc(); setMuc(2) }}>✏️ <BieuTuong ten="tiep" /></button>}
          </div>
        </div>
      ) : (
        <BangVe key={`${muc}-${lanXem}`} bai={bai} muc={muc} doKho={DO_KHO[cd.doKhoViet]} xong={xongMuc} />
      )}
    </KhungMan>
  )
}

/**
 * Bước tập tô trong Bài học: chữ mới và dấu mới của bài, mỗi mục tô theo chấm rồi tô mờ.
 * Gọi `xong` khi tô hết (hoặc bài không có chữ nào có dữ liệu nét).
 */
export function TapToBai(props: { cacBai: BaiViet[]; chuCai: ChuCai[]; xong: () => void }) {
  const cd = useCaiDat()
  const [i, setI] = useState(0)
  const [muc, setMuc] = useState<2 | 3>(2)
  const [lan, setLan] = useState(0)
  const [lanDung, setLanDung] = useState(0)
  const [choDoc, setChoDoc] = useState<DocLaiViet>()
  const bai = props.cacBai[i]

  useEffect(() => { if (bai) doc(['Mình tập tô', ...loiGioiThieu(bai)]) }, [bai])
  useEffect(() => { if (!bai) props.xong() }, [bai])
  if (!bai) return null

  const xongMuc = (sao: 1 | 2 | 3) => {
    if (sao < 2) { doc(['Gần được rồi', 'Mình làm lại nhé']); setLan((x) => x + 1); return }
    if (lanDung + 1 < cd.soLanViet) {
      setLanDung(lanDung + 1); setLan((x) => x + 1)
      doc([loiKhen(), 'Con viết thêm lần nữa nhé'])
      return
    }
    setLanDung(0)
    if (muc === 2) { doc(loiKhen()); setMuc(3); return }
    ghiTapViet(bai.id, sao)
    const dlv = cd.choBeDocLai !== 0 ? docLaiViet(bai, props.chuCai) : undefined
    if (dlv) {
      // Tô xong phải đọc to chữ vừa tô mới sang chữ khác.
      doc([loiKhen(), 'Con đọc to chữ vừa viết nhé'])
      setChoDoc(dlv)
      return
    }
    doc(loiKhen())
    sangMucKe()
  }
  const sangMucKe = () => { setChoDoc(undefined); setMuc(2); setI(i + 1) }

  return (
    <section className="tap-to-bai">
      {props.cacBai.length > 1 && (
        <p className="nut-buoc" aria-hidden>{props.cacBai.map((b, k) => <span key={b.id} className={k < i ? 'xong' : k === i ? 'dang' : ''}>{b.nhan ?? '✏️'}</span>)}</p>
      )}
      <SoLan da={lanDung} can={cd.soLanViet} />
      <BangVe key={`${bai.id}-${muc}-${lan}`} bai={bai} muc={muc} doKho={DO_KHO[cd.doKhoViet]} xong={xongMuc} />
      {choDoc && (
        <ChoDocLai key={bai.id} chu={choDoc.chu} dapAn={choDoc.dapAn} docMau={() => doc(choDoc.mau)} khiDung={sangMucKe} />
      )}
    </section>
  )
}

/** Chấm đếm số lần đã viết đúng ở mức này: ●●○. */
function SoLan(props: { da: number; can: number }) {
  if (props.can <= 1) return null
  return (
    <p className="so-lan" aria-label={`Đã viết đúng ${props.da} trên ${props.can} lần`}>
      {Array.from({ length: props.can }, (_, k) => <span key={k} className={k < props.da ? 'xong' : ''} />)}
    </p>
  )
}
