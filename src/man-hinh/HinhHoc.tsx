import { useEffect, useState } from 'react'
import '../hinh-hoc.css'
import { doc, dungDoc, loiKhen, rung } from '../am-thanh.ts'
import {
  CAC_LOAI, dichTiep, duongHinh, ghiDaXem, GIOI_THIEU, hinhDaXem, loaiTrongTranh, taoLuot, TEN_HINH, TRANH_HINH,
  type Diem, type HinhVe, type LoaiHinh, type TranhHinh, xemDuHinh,
} from '../logic/hinh-hoc.ts'
import { useCaiDat } from '../logic/cai-dat.ts'
import { tron } from '../logic/tro-choi.ts'
import { HoanThanh, KhungMan, NutLoa, type Di } from './chung.tsx'
import { NutVeTroChoi } from './TroChoi.tsx'
import { BieuTuong } from './BieuTuong.tsx'

const SO_LUOT = 10
/** Lượt thứ mấy là tìm hình trong tranh (đếm từ 0). */
const LUOT_TRANH = [3, 6, 9]

/** Hình mẫu ở phần Làm quen: thẳng, cân đối, dễ đếm cạnh. */
const MAU: Record<LoaiHinh, { tam?: Diem; r?: number; dinh?: Diem[]; mau: string }> = {
  tron: { tam: [50, 50], r: 36, mau: '#ef5350' },
  vuong: { dinh: [[18, 18], [82, 18], [82, 82], [18, 82]], mau: '#42a5f5' },
  'tam-giac': { dinh: [[14, 82], [86, 82], [50, 18]], mau: '#66bb6a' },
  'chu-nhat': { dinh: [[8, 30], [92, 30], [92, 70], [8, 70]], mau: '#ffa726' },
}

type CheDo = 'lam-quen' | 'tim'

/** Hình học: làm quen 4 hình (đếm cạnh) rồi chơi tìm hình. */
export function HinhHoc(props: { di: Di }) {
  const [cheDo, setCheDo] = useState<CheDo>('lam-quen')
  const doi = (m: CheDo) => { dungDoc(); setCheDo(m) }
  if (cheDo === 'tim') return <TimHinh di={props.di} veLamQuen={() => doi('lam-quen')} />
  return <LamQuen di={props.di} choi={() => doi('tim')} />
}

function LamQuen(props: { di: Di; choi: () => void }) {
  const [dang, setDang] = useState<LoaiHinh>()
  const [canh, setCanh] = useState<number>()
  const [daXem, setDaXem] = useState(hinhDaXem)
  const { hocTheoLoTrinh } = useCaiDat()
  // Học theo lộ trình: làm quen đủ 4 hình rồi mới chơi Tìm hình.
  const choiDuoc = !hocTheoLoTrinh || xemDuHinh(daXem)

  const cham = (l: LoaiHinh) => {
    rung()
    setDang(l)
    setDaXem(ghiDaXem(l))
    setCanh(undefined)
    const gt = GIOI_THIEU[l]
    // Nhịp 0 là tên hình, các nhịp đếm tô sáng từng cạnh, nhịp cuối là câu tả.
    doc([TEN_HINH[l], ...gt.dem, gt.cuoi], {
      khiDocNhip: (i) => setCanh(i >= 1 && i <= gt.dem.length ? i - 1 : undefined),
    }).then(() => setCanh(undefined))
  }

  return (
    <KhungMan di={props.di} tieuDe="Hình học" ben={<NutVeTroChoi di={props.di} />} lop="man-hinh-hoc">
      <nav className="hh-luoi-mau">
        {CAC_LOAI.map((l) => {
          const h = MAU[l]
          const dinh = h.dinh
          return (
            <button key={l} type="button" className={`hh-mau ${dang === l ? 'dang-chon' : ''} ${!choiDuoc && daXem.includes(l) ? 'da-xem' : ''}`} aria-label={TEN_HINH[l]} onClick={() => cham(l)}>
              <svg viewBox="0 0 100 100" aria-hidden>
                <path d={duongHinh(h)} fill={h.mau} className="hh-net" />
                {dang === l && dinh && canh !== undefined && (
                  <line className="hh-canh" x1={dinh[canh][0]} y1={dinh[canh][1]}
                    x2={dinh[(canh + 1) % dinh.length][0]} y2={dinh[(canh + 1) % dinh.length][1]} />
                )}
              </svg>
              <span className="hh-ten">{TEN_HINH[l].replace('hình ', '')}</span>
            </button>
          )
        })}
      </nav>
      <div className="hh-choi">
        <button type="button" className={`nut-chinh ${choiDuoc ? '' : 'chua-mo-lt'}`} aria-label={choiDuoc ? 'Chơi tìm hình' : 'Chơi tìm hình (chưa mở)'}
          onClick={() => {
            if (!choiDuoc) { doc(['Con chạm xem hết các hình trước nhé', `Còn ${CAC_LOAI.length - daXem.length} hình nữa`]); return }
            doc('Tìm hình'); props.choi()
          }}>🔍 <BieuTuong ten="tiep" /></button>
      </div>
    </KhungMan>
  )
}

interface Luot { dich: LoaiHinh; hinh?: HinhVe[]; tranh?: TranhHinh }

function taoLuotMoi(i: number, truoc?: LoaiHinh): Luot {
  if (LUOT_TRANH.includes(i)) {
    const tranh = tron(TRANH_HINH)[0]
    return { dich: dichTiep(truoc, Math.random, loaiTrongTranh(tranh)), tranh }
  }
  const dich = dichTiep(truoc)
  return { dich, hinh: taoLuot(dich) }
}

const loiTim = (l: Luot) => l.tranh ? [`Con tìm ${TEN_HINH[l.dich]}`, `trong ${l.tranh.ten.toLowerCase()}`] : [`Con tìm ${TEN_HINH[l.dich]}`]

function TimHinh(props: { di: Di; veLamQuen: () => void }) {
  const [iLuot, setILuot] = useState(0)
  const [luot, setLuot] = useState<Luot>(() => taoLuotMoi(0))
  const [sai, setSai] = useState(0)
  const [sao, setSao] = useState(0)
  const [lac, setLac] = useState<string>()
  const [dung, setDung] = useState<string>()

  useEffect(() => { doc(loiTim(luot)) }, [luot])

  const ben = (
    <>
      <button type="button" className="nut-tron" aria-label="Làm quen các hình" onClick={props.veLamQuen}>👀</button>
      <NutVeTroChoi di={props.di} />
    </>
  )

  if (iLuot >= SO_LUOT) {
    return <HoanThanh di={props.di} tieuDe="Tìm hình" sao={sao} ben={<NutVeTroChoi di={props.di} />}
      choiLai={() => { setILuot(0); setSao(0); setSai(0); setLuot(taoLuotMoi(0)) }} />
  }

  const cham = (khoa: string, loai: LoaiHinh) => {
    if (dung) return
    if (loai === luot.dich) {
      rung()
      setDung(khoa)
      if (sai === 0) setSao((n) => n + 1)
      doc(loiKhen())
      setTimeout(() => {
        const moi = iLuot + 1
        setDung(undefined)
        setSai(0)
        setILuot(moi)
        if (moi < SO_LUOT) setLuot(taoLuotMoi(moi, luot.dich))
      }, 1100)
      return
    }
    setSai((n) => n + 1)
    setLac(khoa)
    setTimeout(() => setLac(undefined), 450)
    doc([`Đây là ${TEN_HINH[loai]}`, `Con tìm ${TEN_HINH[luot.dich]} nhé`])
  }

  const lop = (khoa: string, loai: LoaiHinh) => [
    lac === khoa ? 'lac' : '', dung === khoa ? 'dung' : '', sai >= 2 && loai === luot.dich ? 'goi-y' : '',
  ].join(' ')

  return (
    <KhungMan di={props.di} tieuDe="Tìm hình" ben={ben} lop="man-hinh-hoc">
      <div className="dong-hoi">
        <NutLoa noiDung={loiTim(luot)} />
        <span className="tien-do nho" aria-label={`Lượt ${iLuot + 1} trên ${SO_LUOT}`}>
          {Array.from({ length: SO_LUOT }, (_, i) => i < iLuot ? '●' : '○').join('')}
        </span>
      </div>
      {luot.tranh ? (
        <svg viewBox="0 0 200 160" className="hh-tranh" role="img" aria-label={luot.tranh.ten}>
          {luot.tranh.manh.map((m, i) => (
            <path key={i} d={duongHinh(m)} fill={m.mau} className={`hh-net hh-cham ${lop(`t${i}`, m.loai)}`}
              onClick={() => cham(`t${i}`, m.loai)} />
          ))}
        </svg>
      ) : (
        <div className="hh-luoi">
          {luot.hinh!.map((h) => (
            <button key={`${iLuot}-${h.id}`} type="button" className={`hh-o ${lop(`h${h.id}`, h.loai)}`}
              aria-label={`Hình ${h.id + 1}`} onClick={() => cham(`h${h.id}`, h.loai)}>
              <svg viewBox="0 0 100 100" aria-hidden><path d={duongHinh(h)} fill={h.mau} className="hh-net" /></svg>
            </button>
          ))}
        </div>
      )}
    </KhungMan>
  )
}
