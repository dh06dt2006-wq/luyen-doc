import { useEffect, useMemo, useRef, useState, type CSSProperties } from 'react'
import { doc, dungDoc, loiKhen, rung } from '../am-thanh.ts'
import { useCaiDat } from '../logic/cai-dat.ts'
import type { DuLieuApp } from '../du-lieu.ts'
import { layHoSoHienTai } from '../logic/ho-so.ts'
import { taoTraCuu, tachTieng, type BaiHoc, type Tieng, type TuCoHinh } from '../engine/noi-dung.ts'
import { taoCauHoi, type CauHoi } from '../logic/nghe-tim.ts'
import { chayMayGhep } from '../logic/may-ghep.ts'
import { chuaDonVi, daMoToiBai, tuDocDuoc } from '../logic/mo-khoa.ts'
import { ghiTraLoi, layTienDo, useTienDo, xongBai } from '../logic/tien-do.ts'
import { baiVietCuaBai } from '../tap-viet/mau.ts'
import { TapToBai } from './TapViet.tsx'
import { NutChoiCung } from './ChoiCung.tsx'
import { GoiTen, NhanRa } from './BaGiaiDoan.tsx'
import { mucDaHoc, mucMoiCuaBai } from '../logic/ba-giai-doan.ts'
import { docSo } from '../logic/doc-so.ts'
import { BUOC_BAI } from '../logic/huong-dan.ts'
import { KhungMan, AnhTu, lopTongQuat, mucNhac, NutLoa, useGoiY, type Di } from './chung.tsx'
import { chonOnBaiCu, chonTruyenChoBai, docDuocToiBai, tuChoTroChoi, xepBuoc, type BuocBai } from '../logic/khung-bai.ts'
import { keSach, sachMoi } from '../logic/sach-nho.ts'
import { truyenDaDoc } from '../logic/truyen.ts'
import { KeChuyenBai, LatTheBai, OnBaiCu, ThanhChang, TongKet } from './BaiHocThem.tsx'
import { BieuTuong } from './BieuTuong.tsx'
import { MiengNoi } from './MiengNoi.tsx'
import '../sach-nho.css'

type Buoc = BuocBai

const ICON_BUOC: Record<Buoc, string> = {
  'on-bai-cu': '🔁', 'tro-choi': '🎮', 'ke-chuyen': '📚',
  'lam-quen': '👀', 'nhan-ra': '👉', 'goi-ten': '🗣️', 'tim-hinh': '🔍', 'noi': '🧩', 'doc-cau': '📖', 'tap-to': '✏️', 'ghi-am': '🎙️', 'nghe-chi': '👂', 'xong': '⭐',
}

function tron<T>(a: T[]): T[] {
  const b = [...a]
  for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]] }
  return b
}

/**
 * Module 3: một bài học theo chặng (src/logic/khung-bai.ts):
 * Ôn bài cũ → Học chữ mới → Đọc → Viết → Trò chơi → Kể chuyện → Tổng kết.
 * Bước nào không đủ dữ liệu thì tự bỏ qua.
 * GĐ6.1: bé "chưa nói" thì bước ghi âm thay bằng nghe–chỉ, không bao giờ hỏi micro.
 */
export function HocBai(props: { dl: DuLieuApp; di: Di; bai: number; veBanDo: () => void }) {
  const { dl } = props
  const td = useTienDo()
  const cd = useCaiDat()
  const chuaNoi = layHoSoHienTai().chuaNoi
  const dsBai = dl.loTrinh[td.loTrinh] ?? []
  const b = dsBai[props.bai - 1]
  const traCuu = useMemo(() => taoTraCuu(dl.tieng), [dl])
  const mo = useMemo(() => daMoToiBai(dsBai, props.bai), [dsBai, props.bai])

  const donVi = { amDau: b?.amDauMoi ?? [], van: b?.vanMoi ?? [], chu: b?.chuMoi ?? [] }
  // Đọc đủ mọi âm/vần mới của bài (vd bài "ch, kh" đọc "chờ và khờ"): hình nào có
  // một trong các âm đó đều tính là đúng, nên lời hỏi phải nêu hết.
  const tenDonVi = useMemo(() => {
    if (!b) return ''
    const ten = b.amDauMoi.length
      ? b.amDauMoi.map((a) => dl.amDau.find((x) => x.am === a)?.tenDoc ?? a)
      : b.chuMoi.length
        ? b.chuMoi.map((c) => dl.chuCai.find((x) => x.chu === c)?.tenAm ?? c)
        : b.vanMoi
    return ten.join(' và ')
  }, [b, dl])

  const coDonVi = (tu: string) => tachTieng(tu).some((x) => { const t = traCuu.get(x); return !!t && chuaDonVi(t, x, donVi) })

  // GĐ2.3: số hình/từ theo cài đặt từng bé (2 → 4 → 6).
  const hinhTimDuoc = useMemo(() => {
    const co = tron(dl.tuCoHinh.filter((t) => coDonVi(t.tu))).slice(0, 3)
    const khong = tron(dl.tuCoHinh.filter((t) => !coDonVi(t.tu))).slice(0, Math.max(0, cd.soLuaChon - co.length))
    return co.length >= 2 ? tron([...co, ...khong]) : []
  }, [dl, props.bai, cd.soLuaChon])
  const tuNoi = useMemo(() => tron(tuDocDuoc(dl, traCuu, mo)).slice(0, Math.max(2, cd.soLuaChon)), [dl, traCuu, mo, cd.soLuaChon])
  const vietDuoc = useMemo(() => (b ? baiVietCuaBai(b) : []), [b])
  const coGhiAm = !chuaNoi && typeof MediaRecorder !== 'undefined' && !!navigator.mediaDevices?.getUserMedia

  // Montessori PR 3: bài học 3 giai đoạn (Làm quen = giai đoạn 1).
  const moi3 = useMemo(() => (b ? mucMoiCuaBai(b) : []), [b])
  const daHoc3 = useMemo(() => (b ? mucDaHoc(dsBai, b.bai) : []), [dsBai, b])
  const tenMuc = (x: string) => dl.amDau.find((a) => a.am === x)?.tenDoc || dl.chuCai.find((c) => c.chu === x)?.tenAm || x
  const coBaGd = cd.baGiaiDoan && moi3.length > 0

  // Chặng thêm: ôn bài cũ, trò chơi, kể chuyện (ba mẹ tắt được từng chặng).
  const onCu = useMemo(() => (b ? chonOnBaiCu(dsBai, b.bai, layTienDo().the, Date.now()) : { on: [], nhieu: [] }), [dsBai, b])
  const tuChoi = useMemo(() => (b ? tuChoTroChoi(dl.tuCoHinh, coDonVi, docDuocToiBai(dsBai, b.bai, traCuu)) : []), [dl, dsBai, b, traCuu])
  const truyen = useMemo(() => (b ? chonTruyenChoBai(b, dsBai, traCuu, truyenDaDoc()) : undefined), [b, dsBai, traCuu])

  const cacBuoc: Buoc[] = useMemo(() => xepBuoc(new Set<Buoc>([
    ...(cd.onBaiCu && onCu.on.length ? ['on-bai-cu' as const] : []),
    'lam-quen',
    ...(coBaGd && moi3.length + daHoc3.length >= 2 ? ['nhan-ra' as const] : []),
    ...(coBaGd && !chuaNoi ? ['goi-ten' as const] : []),
    ...(hinhTimDuoc.length ? ['tim-hinh' as const] : []),
    ...(tuNoi.length >= 2 ? ['noi' as const] : []),
    'doc-cau',
    ...(coGhiAm ? ['ghi-am' as const] : chuaNoi ? ['nghe-chi' as const] : []),
    ...(cd.tapToTrongBai && vietDuoc.length ? ['tap-to' as const] : []),
    ...(cd.troChoiTrongBai && tuChoi.length ? ['tro-choi' as const] : []),
    ...(cd.keChuyenTrongBai && truyen ? ['ke-chuyen' as const] : []),
    'xong',
  ])), [b?.bai])
  const [iBuoc, setIBuoc] = useState(0)
  const [choTiep, setChoTiep] = useState(false)
  const buoc = cacBuoc[iBuoc]
  // Sang bước kế luôn tắt nút ▶️ chờ (kể cả khi bấm ▶️ trên thanh), không thì bước sau hiện sẵn ▶️.
  const tiep = () => { setChoTiep(false); setIBuoc((i) => Math.min(i + 1, cacBuoc.length - 1)) }
  // GĐ3.1: xong bước KHÔNG tự nhảy — hiện nút ▶️, lời khen phát xong, màn đứng yên.
  const ketThuc = () => { if (cd.khongTuNhayBuoc) setChoTiep(true); else tiep() }

  // Học lại bài cũ thì không được thêm sao: chỉ báo "thêm 1 sao" khi thật sự có.
  const [duocSao, setDuocSao] = useState(false)
  useEffect(() => {
    if (buoc === 'xong' && b) {
      setDuocSao(b.bai > layTienDo().baiDaXong)
      xongBai(b.bai)
      doc(['Con giỏi lắm!', 'Xong bài', docSo(b.bai), ...(moi3.length ? ['Hôm nay con học', ...moi3.map((m) => tenMuc(m.chu))] : [])])
    }
  }, [buoc, b])
  // Sách nhỏ vừa sức với bài vừa học: mời bé tự đọc ở cuối bài.
  const sach = useMemo(() => (b ? sachMoi(keSach(dsBai, traCuu, b.bai, true), td.sachDaDoc) : undefined), [b, dsBai, traCuu, td.sachDaDoc])
  // Rời bài (về danh sách, về nhà, hết giờ) thì tắt tiếng đang đọc.
  useEffect(() => () => dungDoc(), [])

  if (!b) return <KhungMan di={props.di} tieuDe="Hành trình"><p>Không tìm thấy bài.</p></KhungMan>

  const nutTiep = <button type="button" className="nut-tron" aria-label="Tiếp" onClick={tiep}><BieuTuong ten="tiep" /></button>
  const thanhBuoc = <ThanhChang cacBuoc={cacBuoc} iBuoc={iBuoc} />

  return (
    <KhungMan di={props.di} tieuDe={`Bài ${b.bai}`}
      huongDan={{ hinh: ICON_BUOC[buoc], loi: [BUOC_BAI[buoc].ten, BUOC_BAI[buoc].loi] }} ben={buoc !== 'xong' && buoc !== 'tap-to' ? nutTiep : undefined}>
      {thanhBuoc}
      {buoc === 'on-bai-cu' && <OnBaiCu dl={dl} on={onCu.on} xong={tiep} />}
      {buoc === 'lam-quen' && <LamQuen dl={dl} b={b} traCuu={traCuu} />}
      {buoc === 'nhan-ra' && <NhanRa moi={moi3} daHoc={daHoc3} ten={tenMuc} xong={ketThuc} />}
      {buoc === 'goi-ten' && <GoiTen moi={moi3} ten={tenMuc} dungMic={cd.choBeDocLai > 0} xong={ketThuc} />}
      {buoc === 'tim-hinh' && <TimHinh ds={hinhTimDuoc} dung={coDonVi} tenDonVi={tenDonVi} xong={ketThuc} choGiay={cd.choGiay} />}
      {buoc === 'noi' && <NoiTuHinh ds={tuNoi} xong={ketThuc} choGiay={cd.choGiay} chuaNoi={chuaNoi} />}
      {buoc === 'doc-cau' && <DocCau cau={b.cauDoc.length ? b.cauDoc : [b.tuKhoa.join(' ')]} dung={coDonVi} tenDonVi={tenDonVi} xong={ketThuc} />}
      {buoc === 'ghi-am' && <GhiAm cau={b.cauDoc[0] ?? b.tuKhoa.join(' ')} />}
      {buoc === 'tap-to' && <TapToBai cacBai={vietDuoc} chuCai={props.dl.chuCai} xong={ketThuc} />}
      {buoc === 'nghe-chi' && <NgheChi dl={dl} tu={b.tuKhoa} choGiay={cd.choGiay} xong={ketThuc} />}
      {buoc === 'tro-choi' && <LatTheBai tu={tuChoi} xong={ketThuc} />}
      {buoc === 'ke-chuyen' && truyen && <KeChuyenBai tc={truyen} tenDonVi={tenDonVi} xong={tiep} />}
      {choTiep && buoc !== 'xong' && (
        <button type="button" className="nut-chinh" aria-label="Tiếp" onClick={() => { setChoTiep(false); tiep() }}><BieuTuong ten="tiep" /></button>
      )}
      {buoc === 'xong' && (
        <section className="hoan-thanh">
          <p className="sao-lon">⭐⭐⭐</p>
          <TongKet cacBuoc={cacBuoc} chuMoi={moi3.map((m) => m.chu)} ten={tenMuc}
            tuKhoa={b.tuKhoa.map((tu) => ({ tu, hinh: dl.tuCoHinh.find((h) => h.tu === tu)?.hinh }))} />
          <p className="ghi-chu-nho">{duocSao ? `Con được thêm 1 sao — đang có ${td.sao} sao` : `Con đang có ${td.sao} sao`}</p>
          {sach && (
            <button type="button" className="sn-moi" onClick={() => { doc(['Con có sách để tự đọc', sach.ten]); props.di('sach-nho') }}>
              <span aria-hidden>{sach.bia}</span><span><small>Sách của con</small>{sach.ten}</span>
            </button>
          )}
          <button type="button" className="nut-chinh" aria-label="Về bản đồ Hành trình" onClick={props.veBanDo}>🗺️</button>
          <NutChoiCung dl={dl} b={b} />
        </section>
      )}
    </KhungMan>
  )
}

function LamQuen(props: { dl: DuLieuApp; b: BaiHoc; traCuu: Map<string, Tieng> }) {
  const { dl, b } = props
  const td = useTienDo()
  const cd = useCaiDat()
  const moi = [...new Set([...b.chuMoi, ...b.amDauMoi.filter((a) => !b.chuMoi.includes(a)), ...b.vanMoi.filter((v) => !b.chuMoi.includes(v))])]
  const tenAm = (x: string) => dl.amDau.find((a) => a.am === x)?.tenDoc || dl.chuCai.find((c) => c.chu === x)?.tenAm || x
  const thanhMoi = b.thanhMoi.filter((t) => t !== 'ngang')
  useEffect(() => { doc(['Hôm nay mình học', ...moi.map(tenAm), ...thanhMoi.map((t) => `dấu ${dl.thanh.find((x) => x.id === t)?.ten}`)]) }, [b.bai])

  const docTu = (tu: string) => {
    const t = props.traCuu.get(tu)
    const kq = t && chayMayGhep(dl, t.amDau, t.van, t.thanh)
    doc(kq?.hopLe ? [...kq.nhipVan, ...kq.nhip] : tu)
  }
  const lop = (the: Parameters<typeof lopTongQuat>[0]) => lopTongQuat(the, cd.thachThucChu)
  return (
    <section className="lam-quen">
      <MiengNoi lop="to" />
      <div className="hang-chu-moi">
        {moi.map((x) => {
          const khoaThe = b.vanMoi.includes(x) ? `van:${x}` : `chu:${x}`
          return (
            <button key={x} type="button" className={`o-chu to${lop(td.the[khoaThe])}`} onClick={() => { rung(); doc(tenAm(x)) }}>
              {x}<small className="chu-hoa">{x.length === 1 ? x.toUpperCase() : ''}</small>
            </button>
          )
        })}
      </div>
      <div className="hang-tu-khoa">
        {b.tuKhoa.map((tu) => {
          const hinh = dl.tuCoHinh.find((h) => h.tu === tu)?.hinh
          return (
            <button key={tu} type="button" className={`the-tu${lop(td.the[`tieng:${tu}`])}`} onClick={() => docTu(tu)}>
              {hinh && <span className="hinh"><AnhTu tu={tu} emoji={hinh} /></span>}
              <span className="chu-tu">{tu}</span>
            </button>
          )
        })}
      </div>
    </section>
  )
}

/** GĐ1.3: tìm hình theo nguyên tắc "không sai" — sai lần 1 chỉ được gợi ý, không bị phạt. */
function TimHinh(props: { ds: TuCoHinh[]; dung: (tu: string) => boolean; tenDonVi: string; xong: () => void; choGiay: number }) {
  const [daTim, setDaTim] = useState<Set<string>>(new Set())
  const { goiY, daGoiY, goi, giu, reset } = useGoiY(props.choGiay)
  const canTim = props.ds.filter((t) => props.dung(t.tu)).length
  const loiHoi = ['Con chạm vào hình có', props.tenDonVi]
  useEffect(() => { doc(loiHoi) }, [])
  const dapAnTiep = () => props.ds.find((t) => props.dung(t.tu) && !daTim.has(t.tu))?.tu

  const cham = (t: TuCoHinh) => {
    if (daTim.has(t.tu)) return
    if (props.dung(t.tu)) {
      ghiTraLoi(`tieng:${t.tu}`, true, Date.now(), mucNhac(goiY, daGoiY))
      const moi = new Set(daTim).add(t.tu)
      setDaTim(moi)
      reset() // bỏ tô sáng gợi ý cũ, không thì khung cam đứng mãi trên hình đã tìm
      if (moi.size >= canTim) doc([t.tu, loiKhen()]).then(props.xong)
      else doc(t.tu)
    } else {
      const dapAn = dapAnTiep()
      if (dapAn === undefined) return
      if (!daGoiY) goi(dapAn, ['Đây là', dapAn]) // không rung, không "không có"
      else {
        ghiTraLoi(`tieng:${dapAn}`, false, Date.now()) // vẫn nhầm dù đã gợi ý → ghi 'sai'
        giu(dapAn) // giữ tô sáng, chờ bé chạm theo
        doc([t.tu])
      }
    }
  }
  return (
    <section>
      <div className="dong-hoi"><NutLoa noiDung={loiHoi} /></div>
      <div className="luoi-hinh">
        {props.ds.map((t) => (
          <button key={t.tu} type="button" aria-label={t.tu} onClick={() => cham(t)}
            className={`o-hinh ${daTim.has(t.tu) ? 'dung' : ''} ${goiY === t.tu ? 'goi-y' : ''}`}>
            <AnhTu tu={t.tu} emoji={t.hinh} />
          </button>
        ))}
      </div>
    </section>
  )
}

function NoiTuHinh(props: { ds: TuCoHinh[]; xong: () => void; choGiay: number; chuaNoi: boolean }) {
  const hinh = useMemo(() => tron(props.ds), [props.ds])
  const [chonTu, setChonTu] = useState<string>()
  const [daNoi, setDaNoi] = useState<Set<string>>(new Set())
  const { goiY, daGoiY, goi, giu, reset } = useGoiY(props.choGiay)
  const loiHoi = props.chuaNoi ? ['Nghe rồi chỉ'] : ['Con nối chữ với hình nhé']
  useEffect(() => { doc(loiHoi) }, [])

  const chon = (t: TuCoHinh) => { setChonTu(t.tu); reset(); doc(t.tu) }
  const chamHinh = (t: TuCoHinh) => {
    if (!chonTu || daNoi.has(t.tu)) { doc(t.tu); return }
    if (chonTu === t.tu) {
      ghiTraLoi(`tieng:${t.tu}`, true, Date.now(), mucNhac(goiY, daGoiY))
      const moi = new Set(daNoi).add(t.tu)
      setDaNoi(moi); setChonTu(undefined); reset()
      if (moi.size === props.ds.length) doc([t.tu, loiKhen()]).then(props.xong)
      else doc(t.tu)
    } else {
      const dapAn = chonTu
      if (!daGoiY) goi(dapAn, ['Đây là', dapAn])
      else {
        ghiTraLoi(`tieng:${dapAn}`, false, Date.now())
        giu(dapAn)
        doc(['Đây là', t.tu])
      }
    }
  }
  return (
    <section>
      <div className="dong-hoi"><NutLoa noiDung={loiHoi} /></div>
      <div className="hai-cot" style={{ '--so-hang': props.ds.length } as CSSProperties}>
        <div className="cot">
          {props.ds.map((t) => (
            <button key={t.tu} type="button" aria-pressed={chonTu === t.tu} disabled={daNoi.has(t.tu)}
              className={`the-tu chi-chu ${chonTu === t.tu ? 'dang-chon' : ''} ${daNoi.has(t.tu) ? 'dung' : ''}`}
              onClick={() => chon(t)}>
              <span className="chu-tu">{t.tu}</span>
            </button>
          ))}
        </div>
        <div className="cot">
          {hinh.map((t) => (
            <button key={t.tu} type="button" aria-label={`Hình ${t.tu}`} onClick={() => chamHinh(t)}
              className={`o-hinh ${daNoi.has(t.tu) ? 'dung' : ''} ${goiY === t.tu ? 'goi-y' : ''}`}>
              <AnhTu tu={t.tu} emoji={t.hinh} />
            </button>
          ))}
        </div>
      </div>
    </section>
  )
}

function DocCau(props: { cau: string[]; dung: (tu: string) => boolean; tenDonVi: string; xong: () => void }) {
  const td = useTienDo()
  const cd = useCaiDat()
  const [iCau, setICau] = useState(0)
  const [dangDoc, setDangDoc] = useState<number>()
  const [gach, setGach] = useState<Set<number>>(new Set())
  const [lac, setLac] = useState<number>()
  const [daXong, setDaXong] = useState(false)
  const cau = props.cau[iCau]
  const tieng = cau.split(/\s+/)
  const canGach = tieng.map((t, i) => (props.dung(t) ? i : -1)).filter((i) => i >= 0)

  const karaoke = () => doc([tieng], { khiDocNhip: setDangDoc }).then(() => setDangDoc(undefined))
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
      // GĐ1.4: chạm nhầm → đọc nhịp đó + gạch nhạt tạm thời, KHÔNG rung.
      setLac(i); doc(tieng[i]); setTimeout(() => setLac(undefined), 500)
    }
  }
  const xongCau = canGach.every((j) => gach.has(j))

  return (
    <section className="doc-cau">
      <MiengNoi lop="to" />
      <div className="dong-hoi">
        <NutLoa noiDung={[tieng]} />
        {canGach.length > 0 && <button type="button" className="nut-tron" aria-label="Tìm tiếng có âm mới" onClick={() => doc(['Con chạm vào tiếng có', props.tenDonVi])}>✏️</button>}
      </div>
      <p className="cau-lon">
        {tieng.map((t, i) => (
          <button key={i} type="button" onClick={() => chamTieng(i)}
            className={`tieng-cau ${dangDoc === i ? 'dang-doc' : ''} ${gach.has(i) ? 'gach' : ''} ${lac === i ? 'lac' : ''}${lopTongQuat(td.the[`tieng:${t}`], cd.thachThucChu)}`}>
            {i === 0 ? t[0].toUpperCase() + t.slice(1) : t}
          </button>
        ))}
        <span className="cham-cau">.</span>
      </p>
      {xongCau && !daXong && (
        <button type="button" className="nut-chinh" aria-label="Tiếp"
          onClick={() => { if (iCau + 1 < props.cau.length) setICau(iCau + 1); else { setDaXong(true); props.xong() } }}><BieuTuong ten="tiep" /></button>
      )}
    </section>
  )
}

/** GĐ6.1: bé chưa nói — nghe rồi chỉ hình thay cho bước đọc to. Không dùng micro. */
function NgheChi(props: { dl: DuLieuApp; tu: string[]; choGiay: number; xong: () => void }) {
  const { goiY, daGoiY, goi, giu, reset } = useGoiY(props.choGiay)
  const kho = useMemo(() => props.tu.map((t) => ({ chu: t, tenAm: t })), [props.tu])
  const soLuaChon = Math.min(4, Math.max(2, kho.length))
  const [q, setQ] = useState<CauHoi>(() => taoCauHoi(kho, soLuaChon, false, Math.random))
  const [soCau, setSoCau] = useState(0)
  const hinhCua = (tu: string) => props.dl.tuCoHinh.find((h) => h.tu === tu)?.hinh
  const hoi = ['Con nghe rồi chỉ', q.dich.tenAm]
  useEffect(() => { doc(hoi) }, [q.dich.chu])

  const cham = (m: { chu: string; tenAm: string }) => {
    if (m.chu === q.dich.chu) {
      ghiTraLoi(`tieng:${m.chu}`, true, Date.now(), mucNhac(goiY, daGoiY))
      reset()
      const xongBayGio = soCau + 1 >= 3
      if (xongBayGio) doc([loiKhen()]).then(props.xong)
      else {
        doc([loiKhen(), m.tenAm])
        setSoCau((n) => n + 1)
        setQ((cu) => taoCauHoi(kho, soLuaChon, false, Math.random, cu.dich.chu))
      }
    } else {
      if (!daGoiY) goi(q.dich.chu, ['Đây là', q.dich.tenAm])
      else {
        ghiTraLoi(`tieng:${q.dich.chu}`, false, Date.now())
        giu(q.dich.chu)
        doc([m.tenAm])
      }
    }
  }

  return (
    <section>
      <div className="dong-hoi"><NutLoa noiDung={hoi} /></div>
      <p className="ghi-chu-nmo">{soCau + 1}/3</p>
      <div className="luoi-hinh">
        {q.luaChon.map((m) => (
          <button key={m.chu} type="button" aria-label={m.tenAm} onClick={() => cham(m)}
            className={`o-hinh ${goiY === m.chu ? 'goi-y' : ''}`}>
            <AnhTu tu={m.chu} emoji={hinhCua(m.chu) ?? '🔤'} />
            <span className="chu-tu">{m.chu}</span>
          </button>
        ))}
      </div>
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
      <MiengNoi lop="to" />
      <p className="cau-lon tinh">{props.cau[0].toUpperCase() + props.cau.slice(1)}.</p>
      <div className="hang-nut">
        {trangThai !== 'dang-ghi'
          ? <button type="button" className="nut-ghi" aria-label="Ghi âm" onClick={batDau}>🎙️</button>
          : <button type="button" className="nut-ghi dang-ghi" aria-label="Dừng ghi" onClick={() => rec.current?.stop()}>⏹️</button>}
        {trangThai === 'co-ban-ghi' && <button type="button" className="nut-ghi" aria-label="Nghe lại giọng con" onClick={() => url.current && new Audio(url.current).play()}>👂</button>}
      </div>
      {trangThai === 'loi' && <p className="ghi-chu-nho">Máy chưa cho dùng micro. Ba mẹ có thể bấm <BieuTuong ten="tiep" /> để bỏ qua.</p>}
      <p className="ghi-chu-nho">Bản ghi chỉ nằm trong máy, tự mất khi rời bài.</p>
    </section>
  )
}
