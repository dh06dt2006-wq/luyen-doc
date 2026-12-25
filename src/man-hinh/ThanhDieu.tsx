import '../dau-thanh.css'
import '../tap-viet.css'
import { useEffect, useMemo, useState, type ReactNode } from 'react'
import { doc, dungDoc, loiKhen, rung } from '../am-thanh.ts'
import type { DuLieuApp } from '../du-lieu.ts'
import { tenThanh } from '../engine/danh-van.ts'
import { datDauThanh, type ThanhId } from '../engine/thanh.ts'
import { boDauThanh } from '../logic/bang-chu.ts'
import { useCaiDat } from '../logic/cai-dat.ts'
import {
  chamDat, DAU, dauDeChoi, DU_DAU, khoTuDau, loiSaiDat, phiaDung, taoChonDau, taoDatDau, taoTimDau, TIENG_GOC, trangThaiDau, viTriDau,
  type CauChon, type CauTim, type Phia, type TrangThaiDau, type TuDau,
} from '../logic/dau-thanh.ts'
import { loiChuaMo } from '../logic/lo-trinh.ts'
import { ghiDauDaQuen, useTienDo } from '../logic/tien-do.ts'
import { DAU_RIENG } from '../tap-viet/mau.ts'
import { DauThanh, HoanThanh, KhungMan, NutLoa, type Di } from './chung.tsx'
import { BieuTuong } from './BieuTuong.tsx'
import { TapMotBai } from './TapViet.tsx'

type Tro = 'doi' | 'tim' | 'chon' | 'dat' | 'viet'

const CAC_TRO: { id: Tro; hinh: string; ten: string; mau: string }[] = [
  { id: 'doi', hinh: '🔄', ten: 'Đổi dấu', mau: 'var(--o-cam)' },
  { id: 'tim', hinh: '🔎', ten: 'Tìm dấu', mau: 'var(--o-la)' },
  { id: 'chon', hinh: '👂', ten: 'Chọn dấu', mau: 'var(--o-troi)' },
  { id: 'dat', hinh: '📍', ten: 'Đặt dấu', mau: 'var(--o-tim)' },
  { id: 'viet', hinh: '✏️', ten: 'Viết dấu', mau: 'var(--o-hong)' },
]

/**
 * Khu Dấu thanh: làm quen từng dấu (hình, giọng, chỗ đặt, ví dụ), rồi năm trò:
 * đổi dấu nghe nghĩa đổi, tìm dấu, chọn dấu còn thiếu, đặt dấu đúng chỗ, viết dấu.
 * Học theo lộ trình: dấu mở lần lượt, trò chơi chỉ dùng dấu bé đã quen.
 */
export function ThanhDieu(props: { dl: DuLieuApp; di: Di }) {
  const { dl, di } = props
  const td = useTienDo()
  const { hocTheoLoTrinh } = useCaiDat()
  const [dau, setDau] = useState<ThanhId>()
  const [tro, setTro] = useState<Tro>()
  const loTrinh = dl.loTrinh[td.loTrinh] ?? []
  const tt = useMemo(() => trangThaiDau(loTrinh, td.baiDaXong, td.dauDaQuen, hocTheoLoTrinh), [loTrinh, td.baiDaXong, td.dauDaQuen, hocTheoLoTrinh])
  const choi = useMemo(() => dauDeChoi(tt, hocTheoLoTrinh), [tt, hocTheoLoTrinh])
  const kho = useMemo(() => khoTuDau(dl), [dl])
  const ve = () => { dungDoc(); setDau(undefined); setTro(undefined) }

  if (dau) {
    const ke = tt.thuTu[tt.thuTu.indexOf(dau) + 1]
    return <LamQuenDau key={dau} dl={dl} di={di} ve={ve} dau={dau} tiep={() => (ke ? setDau(ke) : ve())} />
  }
  if (tro === 'doi') return <DoiDau dl={dl} di={di} ve={ve} dau={choi} />
  if (tro === 'tim') return <TimDau di={di} ve={ve} dau={choi} kho={kho} />
  if (tro === 'chon') return <ChonDau di={di} ve={ve} dau={choi} kho={kho} />
  if (tro === 'dat') return <DatDau di={di} ve={ve} dau={choi} kho={kho} />
  if (tro === 'viet') return <VietDau dl={dl} di={di} ve={ve} dau={choi} />

  return (
    <KhungMan di={di} tieuDe="Dấu thanh">
      <nav className="dt-cac-dau" aria-label="Làm quen các dấu">
        {tt.thuTu.map((t) => <ODau key={t} thanh={t} tt={tt} mo={() => setDau(t)} />)}
      </nav>
      <nav className="luoi-o dt-cac-tro" aria-label="Chơi với dấu">
        {CAC_TRO.map((o) => {
          // Viết và đổi dấu chỉ cần một dấu; ba trò hỏi đáp cần có cái để chọn.
          const mo = choi.length >= (o.id === 'viet' || o.id === 'doi' ? 1 : DU_DAU)
          return (
            <button key={o.id} type="button" className={`o-lon ${mo ? '' : 'chua-mo-lt'}`} style={mo ? { background: o.mau } : undefined}
              aria-label={mo ? o.ten : `${o.ten} (chưa mở)`}
              onClick={() => { if (!mo) { doc('Con làm quen thêm dấu rồi chơi nhé'); return } doc(o.ten); setTro(o.id) }}>
              <span className="bieu-tuong" aria-hidden>{o.hinh}</span>
              <span className="ten-o">{o.ten}</span>
            </button>
          )
        })}
      </nav>
    </KhungMan>
  )
}

function ODau(props: { thanh: ThanhId; tt: TrangThaiDau; mo: () => void }) {
  const { thanh, tt } = props
  const mo = tt.mo.has(thanh)
  const ten = DAU[thanh].ten
  return (
    <button type="button" className={`dt-o th-${thanh} ${mo ? '' : 'chua-mo-lt'} ${tt.daQuen.has(thanh) ? 'da-quen' : ''}`}
      aria-label={mo ? ten : `${ten} (chưa mở)`}
      onClick={() => { if (!mo) { doc(loiChuaMo()); return } rung(); props.mo() }}>
      <DauThanh thanh={thanh} />
      <span className="dt-ten">{ten.replace('dấu ', '')}</span>
    </button>
  )
}

const NutVe = (props: { ve: () => void }) => (
  <button type="button" className="nut-tron" aria-label="Các dấu thanh" onClick={props.ve}>🎵</button>
)

/** Tiếng có dấu tô màu: chữ có dấu nằm dưới, chữ không dấu đè lên, chỉ dấu lộ màu ra. */
function TiengToDau(props: { tieng: string }) {
  const chu = [...props.tieng.normalize('NFC')]
  const khong = [...boDauThanh(props.tieng)]
  const vt = viTriDau(props.tieng)
  return (
    <span className="dt-tieng" role="img" aria-label={props.tieng}>
      {chu.map((c, i) => (i === vt
        ? <span key={i} className="dt-chu-dau">{c}<span className="dt-de">{khong[i] === 'i' ? 'ı' : khong[i]}</span></span>
        : <span key={i}>{c}</span>))}
    </span>
  )
}

/** Làm quen một dấu: hình dấu, đường giọng đi, chỗ đặt, rồi ba tiếng có hình để nghe. */
function LamQuenDau(props: { dl: DuLieuApp; di: Di; ve: () => void; dau: ThanhId; tiep: () => void }) {
  const { dau } = props
  const gt = DAU[dau]
  const [daNghe, setDaNghe] = useState<string[]>([])
  const [lan, setLan] = useState(0)
  const [nhip, setNhip] = useState(-1)
  const loi = [gt.ten, gt.hinh, gt.giong, ...(gt.cho ? [gt.cho] : [])]
  const xong = daNghe.length === gt.viDu.length
  const hinhCua = (tu: string) => props.dl.tuCoHinh.find((t) => t.tu === tu)?.hinh

  const gioiThieu = (them: string[] = []) => {
    void doc([...loi, ...them], { khiDocNhip: (i) => { setNhip(i); if (i === 2) setLan((x) => x + 1) } })
  }
  useEffect(() => { gioiThieu(['Con chạm vào từng hình để nghe nhé']); return dungDoc }, [])

  const nghe = (tu: string) => {
    rung()
    setNhip(-1)
    doc(dau === 'ngang' ? tu : [boDauThanh(tu), tenThanh(dau), tu])
    if (daNghe.includes(tu)) return
    const moi = [...daNghe, tu]
    setDaNghe(moi)
    if (moi.length === gt.viDu.length) ghiDauDaQuen(dau)
  }

  return (
    <KhungMan di={props.di} tieuDe={gt.ten[0].toUpperCase() + gt.ten.slice(1)} huongDan={{ loi: loi.slice(1) }} ben={<NutVe ve={props.ve} />} lop={`man-dau th-${dau}`}>
      <button type="button" className="dt-the" aria-label={`Nghe lại: ${gt.ten}`} onClick={() => gioiThieu()}>
        <span className={`dt-dau-lon ${nhip === 0 || nhip === 1 ? 'dang-doc' : ''}`}><DauThanh thanh={dau} /></span>
        <svg className={`dt-giong ${nhip === 2 ? 'dang-doc' : ''}`} viewBox="0 0 120 62" aria-hidden>
          <path d={gt.duong} className="dt-duong-nen" />
          <path key={lan} d={gt.duong} pathLength={1} className="dt-duong" />
        </svg>
        {gt.cho && (
          <span className={`dt-cho ${nhip === 3 ? 'dang-doc' : ''}`} aria-hidden>
            {phiaDung(dau) === 'tren' && <DauThanh thanh={dau} />}
            <span className="dt-o-chu" />
            {phiaDung(dau) === 'duoi' && <DauThanh thanh={dau} />}
          </span>
        )}
      </button>
      <p className="dt-loi">{gt.hinh}. {gt.giong}.{gt.cho && ` ${gt.cho}.`}</p>
      <div className="dt-vi-du">
        {gt.viDu.map((tu) => (
          <button key={tu} type="button" className={`o-hinh ${daNghe.includes(tu) ? 'dung' : ''}`} aria-label={tu} onClick={() => nghe(tu)}>
            <span className="hinh" aria-hidden>{hinhCua(tu)}</span>
            <TiengToDau tieng={tu} />
          </button>
        ))}
      </div>
      {xong && <button type="button" className="nut-chinh giua" aria-label="Tiếp" onClick={props.tiep}><BieuTuong ten="tiep" /></button>}
    </KhungMan>
  )
}

/** Đổi dấu: một tiếng, chạm dấu nào thì ra tiếng mới và nghĩa mới. */
function DoiDau(props: { dl: DuLieuApp; di: Di; ve: () => void; dau: ThanhId[] }) {
  const { dl } = props
  const [goc, setGoc] = useState(0)
  const [thanh, setThanh] = useState<ThanhId>('ngang')
  const g = TIENG_GOC[goc]
  const khongDau = g.amDau + g.van
  const tieng = g.amDau + datDauThanh(g.van, thanh, dl.kieuDatDau)
  const t = useMemo(() => dl.tieng.find((x) => x.tieng === tieng), [dl, tieng])
  const coHinh = dl.tuCoHinh.find((x) => x.tu === tieng)?.hinh
  // Tiếng tự nó có hình (cá 🐟) thì hiện hình; không thì hiện từ có tiếng đó (bọ → bọ rùa).
  const nghia = (x: string) => {
    const y = dl.tieng.find((k) => k.tieng === x)
    if (y?.muc === 'khong') return ['Tiếng này mình không dùng']
    return y?.viDu && !dl.tuCoHinh.some((k) => k.tu === x) ? [y.viDu] : []
  }

  const chon = (moi: ThanhId) => {
    rung()
    setThanh(moi)
    const x = g.amDau + datDauThanh(g.van, moi, dl.kieuDatDau)
    doc([...(moi === 'ngang' ? [x] : [khongDau, tenThanh(moi), x]), ...nghia(x)])
  }

  return (
    <KhungMan di={props.di} tieuDe="Đổi dấu" ben={<NutVe ve={props.ve} />}>
      <button type="button" className={`dt-ket-qua ${t?.muc === 'khong' ? 'khong-dung' : ''}`} aria-label={`Nghe ${tieng}`} onClick={() => doc([tieng, ...nghia(tieng)])}>
        <span className="dt-nghia" aria-hidden>{coHinh ?? (t?.muc === 'khong' ? '' : t?.viDu ? t.hinh : '')}</span>
        <span className="dt-tieng-lon">{tieng}</span>
        <span className="dth-tu">{t?.muc === 'khong' ? 'không dùng' : coHinh ? '' : t?.viDu}</span>
      </button>
      <div className="dt-hang-dau">
        {(['ngang', ...props.dau] as ThanhId[]).map((x) => (
          <button key={x} type="button" className={`dt-nut-dau th-${x} ${thanh === x ? 'dang-chon' : ''}`} aria-label={DAU[x].ten} aria-pressed={thanh === x} onClick={() => chon(x)}>
            <DauThanh thanh={x} />
          </button>
        ))}
      </div>
      <button type="button" className="nut-chinh giua" aria-label="Đổi tiếng khác"
        onClick={() => { const i = (goc + 1) % TIENG_GOC.length; setGoc(i); setThanh('ngang'); doc(TIENG_GOC[i].amDau + TIENG_GOC[i].van) }}><BieuTuong ten="doi" /></button>
    </KhungMan>
  )
}

/** Khung chung của ba trò hỏi đáp: đọc đề, đếm lượt, sao, lắc khi sai, gợi ý sau hai lần sai. */
function useLuot<T>(tao: () => T[], de: (c: T) => string[]) {
  const [cau, setCau] = useState(tao)
  const [i, setI] = useState(0)
  const [sai, setSai] = useState(0)
  const [sao, setSao] = useState(0)
  const [lac, setLac] = useState<string>()
  const [dung, setDung] = useState<string>()
  const c = cau[i] as T | undefined
  useEffect(() => { if (c) doc(de(c)) }, [c])
  useEffect(() => dungDoc, [])
  // Đúng thì đợi đọc xong lời khen mới sang câu sau (rời màn thì thôi).
  useEffect(() => {
    if (!dung) return
    const h = setTimeout(() => { setDung(undefined); setSai(0); setI((x) => x + 1) }, 2600)
    return () => clearTimeout(h)
  }, [dung])
  useEffect(() => {
    if (!lac) return
    const h = setTimeout(() => setLac(undefined), 450)
    return () => clearTimeout(h)
  }, [lac])
  return {
    c, i, sao, tong: cau.length, xong: !!dung,
    traLoi: (khoa: string, laDung: boolean, loi: string[]) => {
      if (dung) return
      rung()
      if (laDung) { setDung(khoa); if (!sai) setSao((x) => x + 1) } else { setSai((x) => x + 1); setLac(khoa) }
      doc(loi)
    },
    lop: (khoa: string, laDung: boolean) => [lac === khoa ? 'lac' : '', dung === khoa ? 'dung' : '', !dung && sai >= 2 && laDung ? 'dt-goi-y' : ''].join(' '),
    choiLai: () => { setCau(tao()); setI(0); setSai(0); setSao(0) },
  }
}

interface PropsTro { di: Di; ve: () => void; dau: ThanhId[]; kho: TuDau[] }

function DongHoi(props: { de: string[]; i: number; tong: number; children?: ReactNode }) {
  return (
    <div className="dong-hoi">
      <NutLoa noiDung={props.de} />
      {props.children}
      <span className="tien-do nho" aria-label={`Lượt ${props.i + 1} trên ${props.tong}`}>
        {Array.from({ length: props.tong }, (_, k) => (k < props.i ? '●' : '○')).join('')}
      </span>
    </div>
  )
}

const deTim = (c: CauTim) => (c.kieu === 'dau' ? ['Con tìm', DAU[c.dich].ten] : ['Con tìm tiếng', 'Có', DAU[c.dich].ten])

/** Tìm dấu: nghe tên, chạm đúng mặt dấu; sau đó tìm tiếng có dấu ấy. */
function TimDau(props: PropsTro) {
  const l = useLuot(() => taoTimDau(props.dau, props.kho), deTim)
  const { c } = l
  if (!c) return <HoanThanh di={props.di} tieuDe="Tìm dấu" sao={l.sao} choiLai={l.choiLai} ben={<NutVe ve={props.ve} />} />
  return (
    <KhungMan di={props.di} tieuDe="Tìm dấu" ben={<NutVe ve={props.ve} />}>
      <DongHoi de={deTim(c)} i={l.i} tong={l.tong} />
      {c.kieu === 'dau' ? (
        <div className={`luoi-lua-chon so-${c.luaChon.length === 3 ? 3 : 4} ${c.luaChon.length === 4 ? 'dt-bon-dau' : ''}`}>
          {c.luaChon.map((t) => (
            <button key={t} type="button" className={`o-chu to ${l.lop(t, t === c.dich)}`} aria-label={DAU[t].ten}
              onClick={() => l.traLoi(t, t === c.dich, t === c.dich ? [loiKhen(), DAU[t].ten] : ['Đây là', DAU[t].ten, 'Con tìm', DAU[c.dich].ten])}>
              <DauThanh thanh={t} />
            </button>
          ))}
        </div>
      ) : (
        <div className="dt-vi-du dt-giua">
          {c.tu.map((k) => (
            <button key={k.tu} type="button" className={`o-hinh ${l.lop(k.tu, k.thanh === c.dich)}`} aria-label={k.tu}
              onClick={() => l.traLoi(k.tu, k.thanh === c.dich, k.thanh === c.dich ? [loiKhen(), k.tu] : [k.tu, 'Có', DAU[k.thanh].ten, 'Con tìm', DAU[c.dich].ten])}>
              <span className="hinh" aria-hidden>{k.hinh}</span>
              <span className="chu-tu">{k.tu}</span>
            </button>
          ))}
        </div>
      )}
    </KhungMan>
  )
}

const deChon = (c: CauChon) => ['Con chọn dấu cho tiếng', c.tu.tu]

/** Chọn dấu: thấy hình, nghe tiếng, chữ còn thiếu dấu; bé chọn dấu đúng. */
function ChonDau(props: PropsTro) {
  const l = useLuot(() => taoChonDau(props.dau, props.kho), deChon)
  const { c } = l
  if (!c) return <HoanThanh di={props.di} tieuDe="Chọn dấu" sao={l.sao} choiLai={l.choiLai} ben={<NutVe ve={props.ve} />} />
  const { tu } = c
  return (
    <KhungMan di={props.di} tieuDe="Chọn dấu" ben={<NutVe ve={props.ve} />}>
      <DongHoi de={deChon(c)} i={l.i} tong={l.tong} />
      <button type="button" className="dt-de-bai" aria-label={`Nghe ${tu.tu}`} onClick={() => doc(tu.tu)}>
        <span className="dt-nghia" aria-hidden>{tu.hinh}</span>
        <span className="dt-tieng-lon">{l.xong ? <TiengToDau tieng={tu.tu} /> : tu.khongDau}</span>
      </button>
      <div className="dt-hang-dau">
        {c.luaChon.map((t) => (
          <button key={t} type="button" className={`dt-nut-dau th-${t} ${l.lop(t, t === tu.thanh)}`} aria-label={DAU[t].ten}
            onClick={() => l.traLoi(t, t === tu.thanh, t === tu.thanh ? [tu.khongDau, tenThanh(t), tu.tu, loiKhen()] : ['Đây là', DAU[t].ten, 'Con nghe lại nhé', tu.tu])}>
            <DauThanh thanh={t} />
          </button>
        ))}
      </div>
    </KhungMan>
  )
}

const deDat = (k: TuDau) => ['Con đặt', DAU[k.thanh].ten, 'vào tiếng', k.tu]

/** Đặt dấu: mỗi chữ có ô trống ở trên và ở dưới, bé chạm đúng ô để dấu nằm vào. */
function DatDau(props: PropsTro) {
  const l = useLuot(() => taoDatDau(props.dau, props.kho), deDat)
  const tu = l.c
  if (!tu) return <HoanThanh di={props.di} tieuDe="Đặt dấu" sao={l.sao} choiLai={l.choiLai} ben={<NutVe ve={props.ve} />} />
  const chu = [...tu.khongDau]
  const o = (i: number, phia: Phia) => {
    const kq = chamDat(tu, i, phia)
    const khoa = `${i}-${phia}`
    return (
      <button type="button" className={`dt-cho-dat ${l.lop(khoa, kq === 'dung')}`} aria-label={`${phia === 'tren' ? 'Trên' : 'Dưới'} chữ ${chu[i]}`}
        onClick={() => l.traLoi(khoa, kq === 'dung', kq === 'dung' ? [tu.khongDau, tenThanh(tu.thanh), tu.tu, loiKhen()] : [loiSaiDat(kq, tu.thanh)])}>
        {l.xong && kq === 'dung' && <DauThanh thanh={tu.thanh} />}
      </button>
    )
  }
  return (
    <KhungMan di={props.di} tieuDe="Đặt dấu" ben={<NutVe ve={props.ve} />}>
      <DongHoi de={deDat(tu)} i={l.i} tong={l.tong}>
        <span className={`dt-dau-cam th-${tu.thanh}`}><DauThanh thanh={tu.thanh} /></span>
      </DongHoi>
      <div className="dt-dat">
        <span className="dt-nghia" aria-hidden>{tu.hinh}</span>
        <div className="dt-hang-chu" key={l.i}>
          {chu.map((c, i) => (
            <div key={i} className="dt-cot-chu">
              {o(i, 'tren')}
              <span className="dth-chu">{c}</span>
              {o(i, 'duoi')}
            </div>
          ))}
        </div>
        <span className={`dt-tieng-xong ${l.xong ? 'hien' : ''}`}>{l.xong ? <TiengToDau tieng={tu.tu} /> : ''}</span>
      </div>
    </KhungMan>
  )
}

/** Viết dấu: nét của dấu đứng riêng, phóng to, tập đủ bốn mức như Tập viết. */
function VietDau(props: { dl: DuLieuApp; di: Di; ve: () => void; dau: ThanhId[] }) {
  const td = useTienDo()
  const [id, setId] = useState<string>()
  const ds = props.dau.flatMap((t) => DAU_RIENG.filter((b) => b.id === `dau-rieng:${t}`).map((bai) => ({ t, bai })))
  const i = ds.findIndex((x) => x.bai.id === id)
  if (i >= 0) {
    return <TapMotBai key={id} bai={ds[i].bai} di={props.di} chuCai={props.dl.chuCai} veDanhSach={() => { dungDoc(); setId(undefined) }}
      sangBaiKe={i + 1 < ds.length ? () => setId(ds[i + 1].bai.id) : undefined} />
  }
  return (
    <KhungMan di={props.di} tieuDe="Viết dấu" ben={<NutVe ve={props.ve} />}>
      <nav className="dt-cac-dau">
        {ds.map(({ t, bai }) => (
          <button key={t} type="button" className={`dt-o th-${t}`} aria-label={DAU[t].ten} onClick={() => setId(bai.id)}>
            <DauThanh thanh={t} />
            <span className="dt-ten">{DAU[t].ten.replace('dấu ', '')}</span>
            <span className="sao-nho" aria-hidden>{'⭐'.repeat(td.tapViet[bai.id] ?? 0) || ' '}</span>
          </button>
        ))}
      </nav>
    </KhungMan>
  )
}
