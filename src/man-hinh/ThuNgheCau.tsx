import { useEffect, useMemo, useRef, useState } from 'react'
import '../doc-truyen.css'
import '../sach-nho.css'
import { doc, dungDoc } from '../am-thanh.ts'
import type { DuLieuApp } from '../du-lieu.ts'
import { taoTraCuu } from '../engine/noi-dung.ts'
import { CAN_DUNG, chonCauThu, khopTungChu, SO_CAU, tongKet, type KetQuaCau } from '../logic/nghe-cau.ts'
import { tachTu } from '../logic/nghe-be.ts'
import { useTienDo } from '../logic/tien-do.ts'
import { coNhanGiong, ngheMotLan } from '../nghe-giong.ts'
import { BieuTuong } from './BieuTuong.tsx'

/** Bé dừng lâu bằng này thì app đọc giúp chữ kế. */
const DUNG_LAU = 4000
/** Một câu nghe tối đa bằng này rồi thôi. */
const TOI_DA = 45_000

const LOI = {
  'bi-chan': 'Máy chưa cho dùng micro hoặc nhận giọng nói. Trên iPhone/iPad cần bật Cài đặt → Cài đặt chung → Bàn phím → Bật Đọc chính tả.',
  'khong-ho-tro': 'Trình duyệt này không nhận được giọng nói tiếng Việt.',
  loi: 'Máy không nghe được lúc này. Kiểm tra mạng rồi thử lại.',
}

/**
 * Bản thử cho ba mẹ, để trong khu người lớn: bé đọc 10 câu, máy tô từng chữ nghe được,
 * ba mẹ chấm từng câu, cuối cùng biết máy nghe có đủ tin được không.
 */
export function ThuNgheCau(props: { dl: DuLieuApp }) {
  const td = useTienDo()
  const traCuu = useMemo(() => taoTraCuu(props.dl.tieng), [props.dl.tieng])
  const loTrinh = props.dl.loTrinh[td.loTrinh] ?? Object.values(props.dl.loTrinh)[0] ?? []
  const [ds, setDs] = useState<string[]>()
  const [kq, setKq] = useState<KetQuaCau[]>([])
  const [daChep, setDaChep] = useState(false)
  const batDau = () => { setKq([]); setDaChep(false); setDs(chonCauThu(props.dl.cau, loTrinh, traCuu, td.baiDaXong)) }

  if (!coNhanGiong()) return <p>{LOI['khong-ho-tro']} Ba mẹ thử bằng Safari trên iPhone, iPad hoặc Chrome.</p>

  if (!ds) {
    return (
      <>
        <p>Đây là bản thử, chưa có trong bài học của bé. Bé đọc {SO_CAU} câu, máy tô xanh từng chữ nghe được. Sau mỗi câu, ba mẹ cho biết bé đọc đúng hay chưa.</p>
        <p>Nếu máy và ba mẹ cùng ý từ {CAN_DUNG} trên {SO_CAU} câu thì mới nên đưa vào bài học.</p>
        <p><b>Về riêng tư:</b> khi máy nghe, tiếng của bé có thể được gửi lên dịch vụ nhận giọng nói của Google (Chrome, Android) hoặc Apple (iPhone, iPad). App không lưu lại tiếng.</p>
        <div className="hang-nut-nl"><button type="button" className="nut-chinh" onClick={batDau}>Đồng ý và bắt đầu thử</button></div>
      </>
    )
  }

  if (kq.length >= ds.length) {
    const t = tongKet(kq)
    const chep = async () => {
      const dong = kq.map((k, i) => `${i + 1}. ${k.cau}: bé ${k.beDung ? 'đúng' : 'chưa đúng'}, máy ${k.mayDung ? 'nhận' : 'không nhận'}${k.mayDung && !k.mayDungThanh ? ' (sai dấu thanh)' : ''}`)
      try {
        await navigator.clipboard.writeText([`Thử nghe bé đọc cả câu: máy nhận đúng ${t.khop}/${kq.length} câu, tính cả dấu thanh ${t.khopThanh}/${kq.length}.`, ...dong].join('\n'))
        setDaChep(true)
      } catch { /* máy không cho chép */ }
    }
    return (
      <>
        <h2>Máy nhận đúng {t.khop}/{kq.length} câu</h2>
        <p>{t.dat ? 'Đủ tốt để làm tiếp thành phần luyện đọc trong bài.' : `Chưa đủ ${CAN_DUNG} câu, nên chưa đưa vào bài học của bé.`}</p>
        <ul>
          <li>Tính cả dấu thanh: {t.khopThanh}/{kq.length} câu.</li>
          <li>Bé đọc đúng mà máy không nhận: {t.choSaiOan} câu.</li>
        </ul>
        <div className="hang-nut-nl">
          <button type="button" onClick={chep}>{daChep ? 'Đã chép' : 'Chép kết quả'}</button>
          <button type="button" onClick={batDau}>Thử lại từ đầu</button>
        </div>
      </>
    )
  }

  const cau = ds[kq.length]
  return <MotCau key={kq.length} cau={cau} thu={kq.length + 1} tong={ds.length} xong={(k) => setKq([...kq, k])} />
}

function MotCau(props: { cau: string; thu: number; tong: number; xong: (k: KetQuaCau) => void }) {
  const chu = useMemo(() => tachTu(props.cau), [props.cau])
  const trong = () => chu.map(() => false)
  const [da, setDa] = useState<boolean[]>(trong)
  const [giup, setGiup] = useState<boolean[]>(trong)
  const [dang, setDang] = useState<'cho' | 'nghe' | 'giup' | 'cham'>('cho')
  const [loi, setLoi] = useState<string>()
  const thanh = useRef(trong())
  /** Tăng khi rời câu hoặc đọc lại, để vòng nghe cũ tự dừng. */
  const luot = useRef(0)
  const huy = useRef<() => void>(undefined)
  const thoi = () => { luot.current++; huy.current?.(); dungDoc() }
  useEffect(() => thoi, [])

  const nghe = async () => {
    thoi()
    const cua = luot.current
    setLoi(undefined)
    let co = trong()
    const daGiup = trong()
    thanh.current = trong()
    setDa(co); setGiup(daGiup)
    const batDau = Date.now()
    let tienLuc = batDau
    while (cua === luot.current && co.includes(false) && Date.now() - batDau < TOI_DA) {
      setDang('nghe')
      const nen = co
      const nenThanh = thanh.current
      const lan = ngheMotLan({
        choToiDa: 12_000,
        khop: (ds) => {
          const moi = khopTungChu(chu, nen, ds, true)
          thanh.current = khopTungChu(chu, nenThanh, ds, false)
          if (cua === luot.current && moi.some((x, i) => x && !co[i])) { tienLuc = Date.now(); co = moi.map((x, i) => x || co[i]); setDa(co) }
          return !co.includes(false)
        },
      })
      huy.current = lan.huy
      const canh = setInterval(() => { if (Date.now() - tienLuc > DUNG_LAU) lan.huy() }, 250)
      const k = await lan.xong
      clearInterval(canh)
      if (cua !== luot.current) return
      if (k.loai === 'bi-chan' || k.loai === 'khong-ho-tro' || k.loai === 'loi') { setLoi(LOI[k.loai]); setDang('cho'); return }
      if (!co.includes(false)) break
      // Safari tự dừng nghe sau mỗi hơi: chưa tới lúc giúp thì nghe tiếp, nghỉ một nhịp cho máy nhả micro.
      if (Date.now() - tienLuc <= DUNG_LAU) { await new Promise((r) => setTimeout(r, 200)); continue }
      const i = co.indexOf(false)
      daGiup[i] = true
      co = co.map((x, j) => x || j === i)
      setGiup([...daGiup]); setDa(co); setDang('giup')
      await doc(chu[i])
      if (cua !== luot.current) return
      tienLuc = Date.now()
    }
    if (cua === luot.current) setDang('cham')
  }

  const dangNghe = dang === 'nghe' || dang === 'giup'
  const cham = (beDung: boolean) => {
    const khongGiup = !giup.includes(true)
    thoi()
    props.xong({ cau: props.cau, beDung, mayDung: khongGiup && !da.includes(false), mayDungThanh: khongGiup && !thanh.current.includes(false) })
  }
  return (
    <div className="tnc">
      <p className="ghi-chu-nmo">Câu {props.thu}/{props.tong}</p>
      <p className="sn-cau tnc-cau">
        {chu.map((c, i) => <span key={i} className={giup[i] ? 'giup' : da[i] ? 'duoc' : ''}>{i === 0 ? c[0].toUpperCase() + c.slice(1) : c}</span>)}
      </p>
      <p className="ghi-chu-nho" role="status">
        {loi ?? (dang === 'nghe' ? 'Máy đang nghe, bé đọc đi nào…' : dang === 'giup' ? 'App đọc giúp một chữ…' : dang === 'cham' ? 'Bé đọc câu này thế nào?' : 'Bấm micro rồi cho bé đọc cả câu.')}
      </p>
      {!dangNghe && (
        <button type="button" className="nut-thu-sach" aria-label={dang === 'cham' ? 'Đọc lại câu này' : 'Bắt đầu nghe'} onClick={nghe}><BieuTuong ten={dang === 'cham' ? 'choi-lai' : 'mic'} /></button>
      )}
      {dangNghe && <button type="button" className="nut-thu-sach dang-thu" aria-label="Bé đọc xong" onClick={() => { thoi(); setDang('cham') }}><BieuTuong ten="xong" /></button>}
      {dang === 'cham' && (
        <div className="hang-nut-nl">
          <button type="button" className="nut-chinh" onClick={() => cham(true)}>Bé đọc đúng</button>
          <button type="button" onClick={() => cham(false)}>Bé đọc chưa đúng</button>
        </div>
      )}
      <p className="ghi-chu-nmo"><span className="tnc-mau duoc">Xanh</span> máy nghe được, <span className="tnc-mau giup">cam</span> app đọc giúp.</p>
    </div>
  )
}
