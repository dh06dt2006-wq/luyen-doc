import { useEffect, useMemo, useState } from 'react'
import { doc, loiKhen, rung } from '../am-thanh.ts'
import { useCaiDat } from '../logic/cai-dat.ts'
import { luaChonGiaiDoan2, luotHoi, type MucHoc } from '../logic/ba-giai-doan.ts'
import { ghiChonChu, ghiNham, ghiTraLoi, layTienDo } from '../logic/tien-do.ts'
import { ChoDocLai } from './ChoDocLai.tsx'
import { mucNhac, NutLoa, useGoiY } from './chung.tsx'
import { BieuTuong } from './BieuTuong.tsx'

/**
 * Giai đoạn 2 của bài học 3 giai đoạn: "Con chạm vào mờ".
 * Chạm nhầm: app nói tên ô vừa chạm, rồi chỉ lại âm cần tìm ("Đây là mờ") — tức là
 * quay về giai đoạn 1 cho âm đó — và hỏi lại. Không báo sai, không trừ gì.
 */
export function NhanRa(props: { moi: MucHoc[]; daHoc: MucHoc[]; ten: (chu: string) => string; xong: () => void }) {
  const cd = useCaiDat()
  const luaChon = useMemo(() => luaChonGiaiDoan2(props.moi, props.daHoc, undefined, cd.tuChinhDoKho ? layTienDo().doKho.so : cd.soLuaChon), [props.moi, props.daHoc])
  const luot = useMemo(() => luotHoi(props.moi), [props.moi])
  const [i, setI] = useState(0)
  const [dung, setDung] = useState<string>()
  const [lac, setLac] = useState<string>()
  const { goiY, daGoiY, goi, giu, reset } = useGoiY(Math.min(cd.choGiay, 3))
  const hoi = luot[i] ? ['Con chạm vào', props.ten(luot[i].chu)] : []

  useEffect(() => { if (!luaChon.length) props.xong() }, [])
  useEffect(() => { if (luaChon.length && luot[i]) doc(hoi) }, [i])

  if (!luaChon.length || !luot[i]) return null
  const dich = luot[i]

  const cham = (m: MucHoc) => {
    if (dung) return
    if (m.chu === dich.chu) {
      ghiTraLoi(dich.khoa, true, Date.now(), mucNhac(goiY, daGoiY))
      ghiChonChu(dich.chu, luaChon.filter((x) => x.chu !== dich.chu).map((x) => x.chu), !goiY && !daGoiY)
      reset()
      setDung(m.chu)
      rung([20, 40, 20])
      doc([loiKhen(), props.ten(m.chu)]).then(() => {
        setDung(undefined)
        if (i + 1 >= luot.length) props.xong()
        else setI(i + 1)
      })
      return
    }
    setLac(m.chu)
    ghiNham(dich.chu, m.chu)
    setTimeout(() => setLac(undefined), 500)
    // Quay lại giai đoạn 1 cho âm cần tìm.
    if (!daGoiY) goi(dich.chu, ['Đây là', props.ten(m.chu), 'Còn đây là', props.ten(dich.chu), ...hoi])
    else { ghiTraLoi(dich.khoa, false, Date.now()); giu(dich.chu); doc(['Đây là', props.ten(dich.chu)]) }
  }

  return (
    <section className="ba-gd">
      <div className="dong-hoi"><NutLoa noiDung={hoi} /></div>
      <p className="ba-gd-buoc" aria-label={`Lượt ${i + 1} trên ${luot.length}`}>
        {'●'.repeat(i)}<span className="mo">{'○'.repeat(luot.length - i)}</span>
      </p>
      <div className={`luoi-lua-chon so-${luaChon.length}`}>
        {luaChon.map((m) => (
          <button key={m.chu} type="button" onClick={() => cham(m)}
            className={`o-chu to ${lac === m.chu ? 'lac' : ''} ${dung === m.chu ? 'dung' : ''} ${goiY === m.chu ? 'goi-y' : ''}`}>
            {m.chu}
          </button>
        ))}
      </div>
    </section>
  )
}

/**
 * Giai đoạn 3: "Đây là gì?" — bé tự nói tên âm. Có micro thì dùng khung Chờ đọc lại
 * (máy nghe; sai 2 lần hoặc không nghe được thì ba mẹ bấm 👍). Bé chưa nói hoặc ba mẹ
 * tắt "chờ bé đọc lại" thì bé nói to, chạm 🔊 để nghe đáp án rồi sang âm kế.
 */
export function GoiTen(props: { moi: MucHoc[]; ten: (chu: string) => string; dungMic: boolean; xong: () => void }) {
  const [i, setI] = useState(0)
  const [daNghe, setDaNghe] = useState(false)
  const m = props.moi[i]
  useEffect(() => { if (m) { setDaNghe(false); doc('Đây là gì?') } }, [i])
  if (!m) return null
  const ke = () => { if (i + 1 >= props.moi.length) props.xong(); else setI(i + 1) }
  const ten = props.ten(m.chu)
  return (
    <section className="ba-gd goi-ten">
      <p className="ba-gd-hoi">Đây là gì?</p>
      <p className="o-chu rat-to">{m.chu}</p>
      {props.dungMic ? (
        <ChoDocLai key={m.chu} chu={m.chu} dapAn={[ten, ten.split(' ')[0], m.chu]}
          docMau={() => doc(ten)}
          khiDung={() => { ghiTraLoi(m.khoa, true, Date.now(), 'doc-lap'); ke() }} />
      ) : (
        <>
          <p className="ghi-chu-nho">Con nói to nhé, rồi chạm <BieuTuong ten="loa" /> nghe xem đúng không.</p>
          <div className="hang-nut-gd">
            <button type="button" className="nut-tron loa" aria-label="Nghe đáp án"
              onClick={() => { rung(); setDaNghe(true); doc(ten) }}><BieuTuong ten="loa" /></button>
            {daNghe && <button type="button" className="nut-chinh" aria-label="Tiếp" onClick={ke}><BieuTuong ten="tiep" /></button>}
          </div>
        </>
      )}
    </section>
  )
}
