import '../nhin-hinh.css'
import { useEffect, useRef, useState } from 'react'
import { doc, dungDoc, loiKhen, rung } from '../am-thanh.ts'
import type { ChuDeHinh, KhoHinh, TuHinh } from '../engine/nhin-hinh.ts'
import { duongAnh, soDaBiet, taiKhoHinh, taoLuotHinh, type CauHinh } from '../logic/nhin-hinh.ts'
import { ghiHinh, layTienDo, themSao, useTienDo } from '../logic/tien-do.ts'
import { BieuTuong } from './BieuTuong.tsx'
import { HoanThanh, KhungMan, type Di } from './chung.tsx'
import { NutVeTroChoi } from './TroChoi.tsx'

const TEN = 'Nhìn hình đoán chữ'
const TAT_CA: ChuDeHinh = { id: 'tat-ca', ten: 'Tất cả', bieuTuong: '🎲' }

/** Nhìn ảnh thật, chọn đúng tên; đúng thì nghe một câu kiến thức. Kèm album để xem từng chủ đề. */
export function NhinHinh(props: { di: Di }) {
  const [kho, setKho] = useState<KhoHinh>()
  const [loi, setLoi] = useState(false)
  const [chon, setChon] = useState<{ cd: ChuDeHinh; man: 'album' | 'choi' }>()
  const taiLai = () => { setLoi(false); taiKhoHinh().then(setKho, () => setLoi(true)) }
  useEffect(taiLai, [])

  if (!kho) {
    return (
      <KhungMan di={props.di} tieuDe={TEN} ben={<NutVeTroChoi di={props.di} />}>
        <section className="hoan-thanh">
          {loi ? <button type="button" className="nut-chinh" aria-label="Tải lại" onClick={taiLai}><BieuTuong ten="choi-lai" /></button> : <p className="sao-lon" aria-busy="true">⏳</p>}
        </section>
      </KhungMan>
    )
  }
  if (!chon) return <ChonChuDe di={props.di} kho={kho} mo={(cd) => setChon({ cd, man: cd === TAT_CA ? 'choi' : 'album' })} />
  const ds = chon.cd === TAT_CA ? kho.tu : kho.tu.filter((t) => t.chuDe === chon.cd.id)
  const ve = () => { dungDoc(); setChon(undefined) }
  return chon.man === 'album'
    ? <Album di={props.di} cd={chon.cd} ds={ds} ve={ve} choi={() => setChon({ cd: chon.cd, man: 'choi' })} />
    : <Choi di={props.di} cd={chon.cd} ds={ds} kho={kho} ve={ve} />
}

function NutVe(props: { ve: () => void }) {
  return <button type="button" className="nut-tron" aria-label="Các chủ đề" onClick={props.ve}>🖼️</button>
}

function ChonChuDe(props: { di: Di; kho: KhoHinh; mo: (cd: ChuDeHinh) => void }) {
  const { hinhDaBiet } = useTienDo()
  return (
    <KhungMan di={props.di} tieuDe={TEN} ben={<NutVeTroChoi di={props.di} />}>
      <nav className="nh-luoi">
        <button type="button" className="nh-chu-de nh-tat-ca" onClick={() => props.mo(TAT_CA)}>
          <span className="nh-xuc-xac" aria-hidden>🎲</span>
          <span className="nh-ten">Tất cả</span>
          <span className="nh-dem">{soDaBiet(props.kho.tu, hinhDaBiet)}/{props.kho.tu.length}</span>
        </button>
        {props.kho.chuDe.map((cd) => {
          const ds = props.kho.tu.filter((t) => t.chuDe === cd.id)
          if (!ds.length) return null
          return (
            <button key={cd.id} type="button" className="nh-chu-de" onClick={() => { doc(cd.ten); props.mo(cd) }}>
              <img src={duongAnh(ds[0])} alt="" loading="lazy" />
              <span className="nh-ten">{cd.bieuTuong} {cd.ten}</span>
              <span className="nh-dem">{soDaBiet(ds, hinhDaBiet)}/{ds.length}</span>
            </button>
          )
        })}
      </nav>
    </KhungMan>
  )
}

/** Album một chủ đề: chạm ảnh để xem to, nghe tên và câu kiến thức. */
function Album(props: { di: Di; cd: ChuDeHinh; ds: TuHinh[]; ve: () => void; choi: () => void }) {
  const { ds, cd } = props
  const { hinhDaBiet } = useTienDo()
  const [i, setI] = useState<number>()
  // Tải sẵn cả chủ đề để lần sau xem, chơi được khi không có mạng.
  useEffect(() => { ds.forEach((t) => { new Image().src = duongAnh(t) }) }, [cd.id]) // eslint-disable-line react-hooks/exhaustive-deps
  const xem = (k: number) => {
    const t = ds[(k + ds.length) % ds.length]
    setI((k + ds.length) % ds.length)
    doc([t.tu, t.kienThuc])
  }
  const huongDan = { hinh: cd.bieuTuong, loi: ['Con chạm vào hình để nghe tên nhé'] }
  if (i !== undefined) {
    const t = ds[i]
    return (
      <KhungMan di={props.di} tieuDe={cd.ten} huongDan={huongDan} lop="man-nhin-hinh"
        ben={<button type="button" className="nut-tron" aria-label="Các hình" onClick={() => { dungDoc(); setI(undefined) }}>🖼️</button>}>
        <AnhTo t={t} cham={() => doc(t.tu)} />
        <TheKienThuc t={t} />
        <div className="nh-hang-nut">
          <button type="button" className="nut-tron" aria-label="Hình trước" onClick={() => xem(i - 1)}><BieuTuong ten="lui" /></button>
          <button type="button" className="nut-tron loa" aria-label="Nghe lại" onClick={() => doc([t.tu, t.kienThuc])}><BieuTuong ten="loa" /></button>
          <button type="button" className="nut-tron" aria-label="Hình sau" onClick={() => xem(i + 1)}><BieuTuong ten="toi" /></button>
        </div>
      </KhungMan>
    )
  }
  return (
    <KhungMan di={props.di} tieuDe={cd.ten} huongDan={huongDan} ben={<NutVe ve={props.ve} />}>
      <div className="nh-hang-nut tren">
        <button type="button" className="nut-chinh" onClick={props.choi}><BieuTuong ten="tiep" /> Đoán chữ</button>
      </div>
      <section className="nh-album">
        {ds.map((t, k) => (
          <button key={t.id} type="button" className="nh-o" onClick={() => xem(k)}>
            <img src={duongAnh(t)} alt="" loading="lazy" />
            <span>{t.tu}{(hinhDaBiet[t.id] ?? 0) > 0 && <em aria-label="Đã đoán đúng"> ⭐</em>}</span>
          </button>
        ))}
      </section>
    </KhungMan>
  )
}

function Choi(props: { di: Di; cd: ChuDeHinh; ds: TuHinh[]; kho: KhoHinh; ve: () => void }) {
  const taoMoi = () => taoLuotHinh(props.ds, props.kho.tu, layTienDo().hinhDaBiet)
  const [luot, setLuot] = useState<CauHinh[]>(taoMoi)
  const [so, setSo] = useState(0)
  const [saiRoi, setSaiRoi] = useState<string[]>([])
  const [dung, setDung] = useState(false)
  const [dangDoc, setDangDoc] = useState<number>()
  const soDung = useRef(0)
  const cau = luot[so] as CauHinh | undefined
  const tieuDe = props.cd.ten
  const huongDan = { hinh: props.cd.bieuTuong, loi: ['Con nhìn hình', 'rồi chạm vào tên đúng nhé'] }

  useEffect(() => {
    if (cau) doc('Đây là gì nhỉ?')
    const sau = luot[so + 1]
    if (sau) new Image().src = duongAnh(sau.dich)
  }, [cau]) // eslint-disable-line react-hooks/exhaustive-deps

  if (!cau) {
    return <HoanThanh di={props.di} tieuDe={tieuDe} sao={soDung.current} ben={<NutVe ve={props.ve} />}
      choiLai={() => { soDung.current = 0; setLuot(taoMoi()); setSo(0) }} />
  }
  const { dich, luaChon } = cau

  const chon = (t: TuHinh) => {
    if (dung || saiRoi.includes(t.id)) return
    setDangDoc(undefined)
    if (t.id !== dich.id) {
      setSaiRoi((s) => [...s, t.id]); rung([30, 40, 30])
      doc(['Đây không phải là', t.tu, 'Con thử lại nhé'])
      return
    }
    setDung(true)
    // Chỉ tính là đã biết khi đoán đúng ngay lần đầu.
    if (!saiRoi.length) { soDung.current++; ghiHinh(dich.id) }
    doc([t.tu, loiKhen(), t.kienThuc])
  }
  const tiep = () => {
    dungDoc()
    if (so + 1 >= luot.length) themSao(1)
    setDung(false); setSaiRoi([]); setSo((s) => s + 1)
  }
  /** Bé chưa đọc được: nghe lần lượt từng đáp án, đáp án đang đọc sáng lên. */
  const ngheDapAn = () => {
    void doc(['Đây là gì nhỉ?', ...luaChon.map((t) => t.tu)], { khiDocNhip: (k) => setDangDoc(k ? k - 1 : undefined) })
      .then(() => setDangDoc(undefined))
  }

  return (
    <KhungMan di={props.di} tieuDe={tieuDe} huongDan={huongDan} lop="man-nhin-hinh" ben={<NutVe ve={props.ve} />}>
      <p className="nh-tien-do" aria-label={`Hình ${so + 1} trên ${luot.length}`}>{so + 1}/{luot.length}</p>
      <AnhTo key={dich.id} t={dich} an={!dung} cham={() => doc(dung ? dich.tu : 'Đây là gì nhỉ?')} />
      {dung ? (
        <>
          <TheKienThuc t={dich} />
          <div className="nh-hang-nut">
            <button type="button" className="nut-tron loa" aria-label="Nghe lại" onClick={() => doc([dich.tu, dich.kienThuc])}><BieuTuong ten="loa" /></button>
            <button type="button" className="nut-chinh" aria-label="Hình tiếp theo" onClick={tiep}><BieuTuong ten="toi" /></button>
          </div>
        </>
      ) : (
        <>
          <section className="nh-lua-chon">
            {luaChon.map((t, k) => (
              <button key={t.id} type="button" disabled={saiRoi.includes(t.id)} onClick={() => chon(t)}
                className={`nh-dap-an ${saiRoi.includes(t.id) ? 'sai' : ''} ${dangDoc === k ? 'dang-doc' : ''}`}>{t.tu}</button>
            ))}
          </section>
          <div className="nh-hang-nut">
            <button type="button" className="nut-tron loa" aria-label="Nghe các đáp án" onClick={ngheDapAn}><BieuTuong ten="loa" /></button>
          </div>
        </>
      )}
    </KhungMan>
  )
}

/** Ảnh to. `an`: đang đoán, chưa cho trình đọc màn hình biết tên. */
function AnhTo(props: { t: TuHinh; an?: boolean; cham: () => void }) {
  return (
    <button type="button" className="nh-anh" onClick={props.cham} aria-label={props.an ? 'Hình cần đoán' : props.t.tu}>
      <img src={duongAnh(props.t)} alt="" />
    </button>
  )
}

function TheKienThuc(props: { t: TuHinh }) {
  return (
    <section className="nh-kien-thuc">
      <p className="nh-tu">{props.t.tu}</p>
      <p>{props.t.kienThuc}</p>
    </section>
  )
}
