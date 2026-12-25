import '../may-ghep.css'
import { useEffect, useRef, useState, type ReactNode } from 'react'
import { doc, loiKhen, rung } from '../am-thanh.ts'
import { tachTieng } from '../engine/noi-dung.ts'
import { tiengMay } from '../lib/tieng-may.ts'
import { useCaiDat } from '../logic/cai-dat.ts'
import { HUONG_DAN } from '../logic/huong-dan.ts'
import { khoaMan, saoManGhep, tenMan } from '../logic/level-ghep.ts'
import { XUONG_TRO, type Buoc, type CauMan, type Kho, type LuaChon, type ManTro, type TroChon } from '../logic/level-tro.ts'
import { botO } from '../logic/do-kho.ts'
import { ghiChonChu, ghiNham, ghiSaoMan, ghiTraLoi, layTienDo } from '../logic/tien-do.ts'
import { BieuTuong } from './BieuTuong.tsx'
import { ChoDocLai } from './ChoDocLai.tsx'
import { AnhTu, KhungMan, NutLoa, type Di } from './chung.tsx'
import { MatKhoi } from './MayGhepMan.tsx'
import { XongMan } from './XongMan.tsx'

/**
 * Chơi một màn của các trò "chạm để chọn". Bạn máy ở trên ra đề (tranh, chữ hoặc sóng âm),
 * bé chọn ở dưới. Nhầm thì app nói tên thứ vừa chạm; nhầm hai lần thì đáp án sáng lên.
 */
export function ChoiChon(props: {
  kho: Kho; di: Di; tro: TroChon; tieuDe: string; man: ManTro; ben?: ReactNode; ve: () => void; vao: (id: number) => void
}) {
  const { man, tro } = props
  const { choBeDocLai, tuChinhDoKho } = useCaiDat()
  /** Trò nghe rồi chọn chữ: nhớ cặp hay nhầm, và bớt ô cho vừa mức của bé. */
  const chonChu = tro === 'nghe-tim' || tro === 'phan-biet'
  const [ds] = useState(() => {
    const ds = man.tao(props.kho)
    if (!chonChu || !tuChinhDoKho) return ds
    const { doKho, nham } = layTienDo()
    return ds.map((c) => ({ ...c, buoc: c.buoc.map((b) => ({ ...b, luaChon: botO(b.luaChon, (l) => b.dung.includes(l.id), doKho.so, nham) })) }))
  })
  const [so, setSo] = useState(0)
  const [iBuoc, setIBuoc] = useState(0)
  const [daDung, setDaDung] = useState<string[]>([])
  const [daCham, setDaCham] = useState<string[]>([])
  const [nham, setNham] = useState<string>()
  const [saiBuoc, setSaiBuoc] = useState(0)
  const [saiCau, setSaiCau] = useState(0)
  const [saiMan, setSaiMan] = useState(0)
  const [dangDoc, setDangDoc] = useState<number>()
  const [vui, setVui] = useState(false)
  const [choDoc, setChoDoc] = useState(false)
  const conSong = useRef(true)
  const henNham = useRef(0)
  useEffect(() => { conSong.current = true; return () => { conSong.current = false; clearTimeout(henNham.current) } }, [])

  const cau = ds[so] as CauMan | undefined
  const buoc = cau?.buoc[iBuoc] as Buoc | undefined

  const docHoi = (dau: string[] = []) => {
    const hoi = cau?.cau ? ['Con đọc câu này nhé'] : buoc?.loiHoi ?? []
    const tu = buoc?.tenTu
    doc([...dau, ...hoi], tu === undefined ? {} : { khiDocNhip: (i) => { if (conSong.current) setDangDoc(i - dau.length - tu) } })
      .finally(() => { if (conSong.current) setDangDoc(undefined) })
  }
  useEffect(() => { if (cau) docHoi(so === 0 && iBuoc === 0 ? [tenMan(man.id), man.ten] : []) }, [so, iBuoc]) // eslint-disable-line react-hooks/exhaustive-deps

  const goc = HUONG_DAN[props.tieuDe]
  const khung = {
    di: props.di, tieuDe: `Màn ${man.id}`, ben: props.ben, lop: 'man-may-ghep',
    huongDan: { hinh: goc?.hinh, loi: [man.ten, ...(goc?.loi ?? [])] }, lui: { nhan: 'Chọn màn', ve: props.ve },
  }
  if (!cau) {
    return (
      <KhungMan {...khung}>
        <XongMan id={man.id} soMan={XUONG_TRO[tro].flatMap((x) => x.man).length} sao={saoManGhep(saiMan)}
          sanPham={ds.flatMap((c) => c.sanPham)} vao={props.vao} ve={props.ve} />
      </KhungMan>
    )
  }

  const sangCau = () => {
    if (!conSong.current) return
    if (so + 1 >= ds.length) ghiSaoMan(khoaMan(tro, man.id), saoManGhep(saiMan))
    setVui(false); setChoDoc(false); setDaDung([]); setDaCham([]); setSaiBuoc(0); setSaiCau(0); setIBuoc(0); setSo(so + 1)
  }

  const chon = async (l: LuaChon) => {
    if (!buoc || vui || daDung.includes(l.id)) return
    setDangDoc(undefined)
    setDaCham((d) => [...d, l.id])
    if (!buoc.dung.includes(l.id)) {
      rung([20, 40, 20])
      setNham(l.id)
      clearTimeout(henNham.current)
      henNham.current = window.setTimeout(() => setNham(undefined), 600)
      setSaiBuoc((n) => n + 1); setSaiCau((n) => n + 1); setSaiMan((n) => n + 1)
      if (chonChu) ghiNham(buoc.dung[0], l.id)
      doc(l.loiNham)
      return
    }
    rung(); tiengMay('cach')
    const moi = [...daDung, l.id]
    setDaDung(moi); setNham(undefined)
    const tenTranh = cau.tau ? [l.id] : []
    if (moi.length < buoc.dung.length) { doc([...tenTranh, ...buoc.loiDung]); return }
    setVui(true)
    if (chonChu) ghiChonChu(l.id, buoc.luaChon.filter((x) => x.id !== l.id).map((x) => x.id), saiBuoc === 0)
    const xongCau = iBuoc + 1 >= cau.buoc.length
    if (xongCau && cau.the) ghiTraLoi(cau.the, saiCau === 0, Date.now(), saiCau >= 2 ? 'co-nhac' : 'doc-lap')
    const phaiDocLai = xongCau && cau.docLai && choBeDocLai !== 0
    await Promise.all([
      doc([...tenTranh, ...buoc.loiDung, ...(xongCau ? [loiKhen()] : []), ...(phaiDocLai ? ['Con đọc lại nhé', cau.docLai!] : [])]),
      new Promise((r) => setTimeout(r, xongCau ? 1200 : 400)),
    ])
    if (!conSong.current) return
    if (!xongCau) { setVui(false); setDaDung([]); setDaCham([]); setSaiBuoc(0); setIBuoc(iBuoc + 1); return }
    if (phaiDocLai) setChoDoc(true)
    else sangCau()
  }

  const goiY = saiBuoc >= 2 && !vui
  return (
    <KhungMan {...khung}>
      <p className="mg-den" role="img" aria-label={`Câu ${so + 1} trên ${ds.length}`}>
        {ds.map((_, i) => <i key={i} className={i < so ? 'sang' : i === so ? 'dang' : ''} />)}
      </p>
      <div className="mg-choi">
        <section className={`mg-may mg-ban ${tro} ${vui ? 'ra' : ''} ${nham ? 'nham' : ''}`} aria-label="Bạn máy">
          <span className="mg-mat" aria-hidden><i /><i /></span>
          {cau.thang ? <CaiThang bac={cau.thang} moi={vui ? daDung[0] : undefined} tong={ds.length + 1} khiCham={() => docHoi()} />
            : cau.cau ? <CauDoc key={so} cau={cau.cau} xong={sangCau} />
              : (
                <button type="button" className={`mg-man-hinh ${cau.chu ? 'co-chu' : ''}`} aria-label="Nghe lại" onClick={() => { if (!vui) { if (cau.loiMan) doc(cau.loiMan); else docHoi() } }}>
                  {cau.hinh && <span className="mg-hinh" aria-hidden key={`h${so}`}>{cau.hinh}</span>}
                  {cau.chu && <span className={`mg-chu-de ${cau.chu.length > 4 ? 'dai' : ''}`} key={`c${so}`}>{cau.chu}</span>}
                  {!cau.hinh && !cau.chu && <span className="mg-song" aria-hidden>{[0, 1, 2, 3, 4].map((i) => <i key={i} />)}</span>}
                  <BieuTuong ten="loa" />
                </button>
              )}
          {buoc?.phan && (
            <div className="mg-cac-khe">
              {cau.buoc.map((b, i) => {
                const day = i < iBuoc || (i === iBuoc && vui)
                return (
                  <span key={b.phan} className={`mg-khe mg-${b.phan} ${day ? 'day' : 'trong'} ${i === iBuoc && !day ? 'dang' : ''}`}>
                    {day ? <span className="mg-roi"><MatKhoi phan={b.phan!} gt={b.dung[0]} /></span> : '?'}
                  </span>
                )
              })}
            </div>
          )}
          {cau.tau && buoc && (
            <div className="mg-tau" role="img" aria-label={`Đã tìm ${daDung.length} trên ${buoc.dung.length} tranh`}>
              <span className="dau">🚂</span>
              {buoc.dung.map((_, i) => {
                const l = buoc.luaChon.find((x) => x.id === daDung[i])
                return <span key={i} className={`toa ${l ? 'day' : ''}`}>{l && <span className="mg-roi">{l.hinh}</span>}</span>
              })}
            </div>
          )}
        </section>
        {buoc && (
          <section className={`mg-chon ${buoc.phan ? 'khoi' : buoc.luaChon[0].hinh ? 'tranh' : 'chu'} so-${buoc.luaChon.length}`} aria-label="Lựa chọn">
            {buoc.luaChon.map((l, i) => {
              const trung = daDung.includes(l.id)
              const lop = `${trung ? 'dung' : ''} ${nham === l.id ? 'nham' : ''} ${goiY && !trung && buoc.dung.includes(l.id) ? 'goi-y' : ''} ${dangDoc === i ? 'dang-doc' : ''} ${vui && !trung ? 'thua' : ''}`
              if (!l.hinh) {
                return (
                  <button key={l.id} type="button" className={`mg-khoi ${buoc.phan ? `mg-${buoc.phan}` : 'mg-thuong'} ${lop}`} aria-label={l.thanh ? undefined : l.chu} onClick={() => chon(l)}>
                    {l.thanh ? <MatKhoi phan="thanh" gt={l.thanh} /> : l.chu}
                  </button>
                )
              }
              // Chữ dưới tranh chỉ hiện sau khi bé chạm; đã nhầm thì mọi tranh hiện chữ để bé so.
              const cham = daCham.includes(l.id)
              const hienChu = l.to && (cham || saiBuoc > 0)
              return (
                <button key={l.id} type="button" className={`mg-tranh ${lop}`} aria-label={cau.chu && !cau.tau ? `Tranh ${i + 1}` : l.id} onClick={() => chon(l)}>
                  <AnhTu tu={l.id} emoji={l.hinh} />
                  {hienChu && <span className="mg-chu-tranh">{l.to!.map((d, k) => (d.dam && cham && buoc.dung.includes(l.id) ? <b key={k}>{d.chu}</b> : <span key={k}>{d.chu}</span>))}</span>}
                </button>
              )
            })}
          </section>
        )}
      </div>
      {choDoc && cau.docLai && (
        <ChoDocLai chu={cau.docLai} dapAn={[cau.docLai, cau.docLai.split(' ')[0]]} docMau={() => doc(cau.docLai!)} khiDung={sangCau} />
      )}
    </KhungMan>
  )
}

/** Thang chữ: bạn khỉ leo từng bậc tới ngôi sao; hiện bậc đang đứng, bậc ngay dưới và bậc sắp tới. */
function CaiThang(props: { bac: string[]; moi?: string; tong: number; khiCham: () => void }) {
  const { bac, moi, tong } = props
  const len = moi ? [...bac, moi] : bac
  const dung = len.length - 1
  const thay = [dung + 1, dung, dung - 1].filter((i) => i >= 0 && i < tong)
  return (
    <button type="button" className="mg-thang-leo" aria-label={`Bậc ${len.length} trên ${tong}: ${len[dung]}. Nghe lại`} onClick={props.khiCham}>
      <span className="dich" aria-hidden>{dung + 1 >= tong ? '🏆' : '⭐'}</span>
      {thay.map((i) => (
        <span key={i} className={`bac ${i === dung ? 'dang' : ''} ${i > dung ? 'toi' : ''}`}>
          {i === dung && <span className="khi" aria-hidden>🐒</span>}
          <b>{len[i] ?? '?'}</b>
        </span>
      ))}
    </button>
  )
}

/** Đọc câu: bé đọc to từng tiếng (chạm để nghe), đọc xong thì app đọc lại cả câu, tô tiếng đang đọc. */
function CauDoc(props: { cau: string; xong: () => void }) {
  const [dangDoc, setDangDoc] = useState<number>()
  const [ket, setKet] = useState(false)
  const tieng = tachTieng(props.cau)
  const docXong = async () => {
    setKet(true)
    await Promise.all([doc([tieng, loiKhen()], { khiDocNhip: setDangDoc }), new Promise((r) => setTimeout(r, 900))])
    props.xong()
  }
  return (
    <div className="mg-cau">
      <p className="cau-lon">
        {props.cau.split(/\s+/).map((tu, i) => (
          <button key={i} type="button" disabled={ket} className={`tieng-cau ${dangDoc === i ? 'dang-doc' : ''}`} onClick={() => doc(tieng[i])}>{tu}</button>
        ))}
      </p>
      <div className="hang-nut">
        <NutLoa noiDung={[tieng]} nhan="Nghe cả câu" />
        <button type="button" className="nut-chinh" disabled={ket} aria-label="Con đọc xong rồi" onClick={docXong}><BieuTuong ten="xong" /></button>
      </div>
    </div>
  )
}
