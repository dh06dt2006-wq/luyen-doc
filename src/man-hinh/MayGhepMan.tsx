import '../may-ghep.css'
import { useEffect, useMemo, useRef, useState, type CSSProperties } from 'react'
import { doc, dungDoc, loiKhen, rung } from '../am-thanh.ts'
import type { DuLieuApp } from '../du-lieu.ts'
import { TEN_THANH } from '../engine/danh-van.ts'
import { taoTraCuu, type Tieng } from '../engine/noi-dung.ts'
import { tiengMay } from '../lib/tieng-may.ts'
import {
  CAC_MAN_GHEP, CAC_PHAN, khoaMan, LOI_GAT_CAN, LOI_LAP_KHOI, LOI_NGHE_LAP, LOI_TRANH_LAP, SO_CAU_MAN, saoManGhep, taoManGhep, tenMan, XUONG, type ManGhep,
} from '../logic/level-ghep.ts'
import type { Phan } from '../logic/luyen-van.ts'
import { chayMayGhep } from '../logic/may-ghep.ts'
import { ghiSaoMan, ghiTraLoi } from '../logic/tien-do.ts'
import { BieuTuong } from './BieuTuong.tsx'
import { DauThanh, KhungMan, NutVeGhepVan, type Di } from './chung.tsx'
import { ChonMan } from './ChonMan.tsx'
import { GhepVan } from './GhepVan.tsx'

type TroMay = 'may-ghep' | 'nghe-ghep' | 'tranh-ghep'

/**
 * Ba trò lắp tiếng trên cùng một cái máy, cùng 12 màn:
 * - Máy ghép vần: thấy tranh và nghe tiếng.
 * - Nghe rồi ghép: chỉ nghe; tranh là món quà hiện ra khi ghép xong (hoặc khi bé cần gợi ý).
 * - Nhìn tranh ghép: chỉ thấy tranh, bé tự gọi tên; chạm loa mới nghe tiếng.
 */
const TRO: Record<TroMay, { ten: string; hinh: string; loi: string; them: { ten: string; hinh: string; cheDo: 'tu-do' | 'nghe' | 'tranh' } }> = {
  'may-ghep': { ten: 'Máy ghép vần', hinh: '🤖', loi: LOI_LAP_KHOI, them: { ten: 'Ghép tự do', hinh: '🧩', cheDo: 'tu-do' } },
  'nghe-ghep': { ten: 'Nghe rồi ghép', hinh: '👂', loi: LOI_NGHE_LAP, them: { ten: 'Theo bài đang học', hinh: '📖', cheDo: 'nghe' } },
  'tranh-ghep': { ten: 'Nhìn tranh ghép', hinh: '🖼️', loi: LOI_TRANH_LAP, them: { ten: 'Theo bài đang học', hinh: '📖', cheDo: 'tranh' } },
}

export function MayGhepMan(props: { dl: DuLieuApp; di: Di; tro: TroMay }) {
  const tro = TRO[props.tro]
  const [dang, setDang] = useState<number | 'them'>()
  // Mỗi lần vào màn (kể cả chơi lại) là một lượt mới.
  const [luot, setLuot] = useState(0)
  const vao = (m: number | 'them' | undefined) => { setDang(m); setLuot((n) => n + 1); scrollTo(0, 0) }
  const ve = () => { dungDoc(); vao(undefined) }

  if (dang === 'them') return <GhepVan dl={props.dl} di={props.di} cheDo={tro.them.cheDo} lui={ve} />
  const man = CAC_MAN_GHEP.find((m) => m.id === dang)
  if (man) return <ChoiMan key={luot} dl={props.dl} di={props.di} tro={props.tro} man={man} ve={ve} vao={vao} />
  return <ChonMan di={props.di} tieuDe={tro.ten} tro={props.tro} xuong={XUONG} vao={vao}
    mau={(m) => <HinhMau man={m} />} them={{ ...tro.them, vao: () => vao('them') }} />
}

/** Hình mẫu nhỏ trên thẻ màn: chữ tiêu biểu, hoặc khối đã có và khe trống bé phải lắp. */
function HinhMau(props: { man: ManGhep }) {
  const { nhan } = props.man
  if (nhan) return nhan.chu.map((c) => <b key={c} className={`mg-${nhan.phan}`}><MatKhoi phan={nhan.phan} gt={c} /></b>)
  const khe = props.man.khe[2]
  return CAC_PHAN.filter((p) => p !== 'thanh' || props.man.coThanh).map((p) => <i key={p} className={`mg-${p} ${khe.includes(p) ? 'trong' : ''}`} />)
}

// ---------- Chơi một màn ----------

type Pha = 'lap' | 'san' | 'chay' | 'ra'
const cho = (ms: number) => new Promise<void>((r) => setTimeout(r, ms))

function MatKhoi(props: { phan: Phan; gt: string }) {
  return props.phan === 'thanh' ? <DauThanh thanh={props.gt} /> : <>{props.gt || '◌'}</>
}

function BanhRang(props: { lop: string }) {
  return (
    <svg className={`mg-banh ${props.lop}`} viewBox="-50 -50 100 100" aria-hidden>
      {Array.from({ length: 8 }, (_, i) => <rect key={i} x="-9" y="-48" width="18" height="22" rx="5" transform={`rotate(${i * 45})`} />)}
      <circle r="35" /><circle className="lo" r="13" />
    </svg>
  )
}

function ChoiMan(props: { dl: DuLieuApp; di: Di; tro: TroMay; man: ManGhep; ve: () => void; vao: (m: number) => void }) {
  const { dl, man } = props
  const tro = TRO[props.tro]
  const [dsCau] = useState(() => taoManGhep(man, taoTraCuu(dl.tieng)))
  const [so, setSo] = useState(0)
  const [da, setDa] = useState<Phan[]>([])
  const [pha, setPha] = useState<Pha>('lap')
  const [nhip, setNhip] = useState('')
  const [nham, setNham] = useState<string>()
  const [saiCau, setSaiCau] = useState(0)
  const [saiMan, setSaiMan] = useState(0)
  const conSong = useRef(true)
  const henNham = useRef(0)
  useEffect(() => { conSong.current = true; return () => { conSong.current = false; clearTimeout(henNham.current) } }, [])

  const cau = dsCau[so]
  const dich = cau?.dich
  // Lời nghe lại (chạm màn hình của máy) luôn có tiếng; lời ra đề thì tuỳ trò.
  const loiNghe = dich ? ['Con ghép tiếng', dich.tieng, dich.viDu ?? ''] : []
  const loiDe = props.tro === 'tranh-ghep' ? ['Đây là gì?'] : loiNghe
  const nhipDanhVan = useMemo(() => {
    const kq = dich && chayMayGhep(dl, dich.amDau, dich.van, dich.thanh)
    return kq?.hopLe ? [...kq.nhipVan, ...kq.nhip] : []
  }, [dl, dich])

  useEffect(() => {
    if (dich) doc(so === 0 ? [tenMan(man.id), tro.loi, ...loiDe] : loiDe)
  }, [dich]) // eslint-disable-line react-hooks/exhaustive-deps

  const huongDan = { hinh: tro.hinh, loi: [man.ten, tro.loi] }
  const khung = { di: props.di, tieuDe: `Màn ${man.id}`, huongDan, lui: { nhan: 'Chọn màn', ve: props.ve }, lop: 'man-may-ghep', ben: <NutVeGhepVan di={props.di} /> }

  if (!cau || !dich) {
    return <KhungMan {...khung}><XongMan man={man} sao={saoManGhep(saiMan)} sanPham={dsCau.map((c) => c.dich)} vao={props.vao} ve={props.ve} /></KhungMan>
  }

  const docKhoi = (p: Phan, gt: string): string =>
    p === 'amDau' ? dl.amDau.find((a) => a.am === gt)?.tenDoc || 'không có âm đầu'
      : p === 'van' ? gt : gt === 'ngang' ? 'không dấu' : `dấu ${TEN_THANH[gt as Tieng['thanh']]}`

  const daLap = (p: Phan) => !cau.khe.includes(p) || da.includes(p)

  const chonKhoi = (p: Phan, gt: string) => {
    if (pha !== 'lap' || daLap(p)) return
    if (gt === dich[p]) {
      const moi = [...da, p]
      rung(); tiengMay('cach')
      setDa(moi); setNham(undefined)
      const du = moi.length === cau.khe.length
      if (du) setPha('san')
      doc([docKhoi(p, gt), du ? LOI_GAT_CAN : ''])
    } else {
      rung([20, 40, 20])
      setNham(`${p}:${gt}`)
      clearTimeout(henNham.current)
      henNham.current = window.setTimeout(() => setNham(undefined), 600)
      setSaiCau((n) => n + 1); setSaiMan((n) => n + 1)
      // Nhầm lần hai thì đánh vần mẫu cho bé nghe và khối đúng sáng lên.
      doc(saiCau >= 1 ? [docKhoi(p, gt), 'Con nghe đánh vần nhé', ...nhipDanhVan] : [docKhoi(p, gt), 'Chưa đúng', 'Con nghe lại nhé', dich.tieng])
    }
  }

  const gatCan = async () => {
    if (pha !== 'san') return
    rung([15, 30, 15]); tiengMay('gat')
    setPha('chay'); setNhip('')
    const cuoi = nhipDanhVan.length - 1
    ghiTraLoi(`tieng:${dich.tieng}`, saiCau === 0, Date.now(), saiCau >= 2 ? 'co-nhac' : 'doc-lap')
    const docXong = doc([...nhipDanhVan, dich.viDu ?? '', loiKhen()], {
      khiDocNhip: (i) => {
        if (!conSong.current) return
        if (i >= cuoi) setPha('ra')
        else setNhip(nhipDanhVan[i])
      },
    })
    await Promise.all([docXong, cho(2400)])
    if (!conSong.current) return
    // Lần đọc bị cắt giữa chừng (bé chạm tiêu đề): vẫn cho bé thấy tiếng vừa ghép.
    setPha('ra')
    await cho(500)
    if (!conSong.current) return
    if (so + 1 >= dsCau.length) ghiSaoMan(khoaMan(props.tro, man.id), saoManGhep(saiMan))
    setSo(so + 1); setDa([]); setPha('lap'); setSaiCau(0)
  }

  // Nghe rồi ghép: giấu tranh tới khi máy chạy xong; nhầm hai lần thì hé tranh làm gợi ý.
  const hienTranh = props.tro !== 'nghe-ghep' || pha === 'ra' || saiCau >= 2
  const cacPhan = CAC_PHAN.filter((p) => p !== 'thanh' || man.coThanh)
  return (
    <KhungMan {...khung}>
      <p className="mg-den" role="img" aria-label={`Câu ${so + 1} trên ${dsCau.length}`}>
        {dsCau.map((_, i) => <i key={i} className={i < so ? 'sang' : i === so ? 'dang' : ''} />)}
      </p>
      <div className="mg-choi">
        <section className={`mg-may ${props.tro} ${pha} ${nham ? 'nham' : ''}`} aria-label="Máy ghép vần">
          <span className="mg-ong-khoi" aria-hidden><i /><i /><i /></span>
          <span className="mg-mat" aria-hidden><i /><i /></span>
          <BanhRang lop="trai" /><BanhRang lop="phai" />
          <button type="button" className="mg-man-hinh" aria-label="Nghe lại tiếng cần ghép" onClick={() => { if (pha === 'lap' || pha === 'san') doc(loiNghe) }}>
            {hienTranh
              ? <span className="mg-hinh" aria-hidden key={dich.tieng}>{dich.hinh}</span>
              : <span className="mg-song" aria-hidden>{[0, 1, 2, 3, 4].map((i) => <i key={i} />)}</span>}
            <BieuTuong ten="loa" />
          </button>
          <div className="mg-cac-khe">
            {cacPhan.map((p) => (
              <button key={p} type="button" disabled={!daLap(p)} className={`mg-khe mg-${p} ${daLap(p) ? 'day' : 'trong'}`}
                aria-label={daLap(p) ? docKhoi(p, dich[p]) : 'Khe trống'} onClick={() => { if (pha === 'lap' || pha === 'san') doc(docKhoi(p, dich[p])) }}>
                {daLap(p) ? <span key={so} className={cau.khe.includes(p) ? 'mg-roi' : ''}><MatKhoi phan={p} gt={dich[p]} /></span> : '?'}
              </button>
            ))}
          </div>
          <div className="mg-duoi">
            <div className="mg-cua-ra" aria-live="polite">
              {pha === 'ra' ? <span className="mg-tieng">{dich.tieng}</span> : pha === 'chay' ? <span className="mg-nhip">{nhip}</span> : <span className="mg-cho" aria-hidden>▪ ▪ ▪</span>}
              {pha === 'ra' && <span className="mg-phao" aria-hidden>{['⭐', '✨', '🎉', '⭐', '✨', '🎈'].map((x, i) => <i key={i} style={{ '--i': i } as CSSProperties}>{x}</i>)}</span>}
            </div>
            <button type="button" className="mg-can" disabled={pha !== 'san'} aria-label="Gạt cần cho máy chạy" onClick={gatCan}>
              <svg viewBox="0 0 80 96" aria-hidden>
                <rect x="12" y="72" width="56" height="20" rx="8" className="de" />
                <g className="tay"><path d="M40 76V30" /><circle cx="40" cy="22" r="17" /></g>
              </svg>
            </button>
          </div>
        </section>
        <section className="mg-khay" aria-label="Các khối">
          {cau.khe.map((p) => (
            <div key={`${so}${p}`} className="mg-hang">
              {cau.khoi[p]!.map((gt) => {
                const lapRoi = da.includes(p)
                const goiY = saiCau >= 2 && !lapRoi && gt === dich[p]
                return (
                  <button key={gt} type="button" disabled={lapRoi || pha !== 'lap'}
                    className={`mg-khoi mg-${p} ${lapRoi ? (gt === dich[p] ? 'di' : 'thua') : ''} ${nham === `${p}:${gt}` ? 'nham' : ''} ${goiY ? 'goi-y' : ''}`}
                    aria-label={docKhoi(p, gt)} onClick={() => chonKhoi(p, gt)}>
                    <MatKhoi phan={p} gt={gt} />
                  </button>
                )
              })}
            </div>
          ))}
        </section>
      </div>
    </KhungMan>
  )
}

/** Xong màn: sao, kệ các tiếng bé vừa ghép (chạm để nghe lại), sang màn sau hoặc chơi lại. */
function XongMan(props: { man: ManGhep; sao: number; sanPham: Tieng[]; vao: (m: number) => void; ve: () => void }) {
  const { man, sao } = props
  const sau = CAC_MAN_GHEP.find((m) => m.id === man.id + 1)
  useEffect(() => {
    doc(['Con giỏi lắm!', ['Con được một sao', 'Con được hai sao', 'Con được ba sao'][sao - 1], sau ? 'Màn mới mở rồi' : ''])
  }, []) // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <section className="hoan-thanh mg-xong">
      <p className="mg-sao to" role="img" aria-label={`${sao} trên 3 sao`}>{[1, 2, 3].map((i) => <i key={i} className={i <= sao ? 'co' : ''}>★</i>)}</p>
      <div className="mg-ke">
        {props.sanPham.slice(0, SO_CAU_MAN).map((t) => (
          <button key={t.tieng} type="button" onClick={() => doc([t.tieng, t.viDu ?? ''])}>
            <span aria-hidden>{t.hinh}</span><b>{t.tieng}</b>
          </button>
        ))}
      </div>
      <div className="hang-nut">
        <button type="button" className="nut-chinh mg-phu" aria-label="Chơi lại màn này" onClick={() => props.vao(man.id)}><BieuTuong ten="choi-lai" /></button>
        {sau
          ? <button type="button" className="nut-chinh" aria-label={`Sang màn ${sau.id}`} onClick={() => props.vao(sau.id)}>{sau.id} <BieuTuong ten="tiep" /></button>
          : <button type="button" className="nut-chinh" aria-label="Chọn màn" onClick={props.ve}><BieuTuong ten="xong" /></button>}
      </div>
    </section>
  )
}
