import { useMemo, useState } from 'react'
import { CacTheChoi } from './ChoiCung.tsx'
import type { DuLieuApp } from '../du-lieu.ts'
import { useCaiDat } from '../logic/cai-dat.ts'
import { tomTatTuan, vanBanTomTat, type NgayHoc } from '../logic/bang-tuan.ts'
import { layHoSoHienTai } from '../logic/ho-so.ts'
import { useTienDo } from '../logic/tien-do.ts'

/** Cột phút học 7 ngày: một màu, đầu cột bo tròn, chạm/di chuột để xem số phút. */
function CotPhut(props: { ngay: NgayHoc[] }) {
  const [chon, setChon] = useState<number>()
  const max = Math.max(10, ...props.ngay.map((d) => d.phut))
  const W = 280
  const H = 120
  const cot = W / 7
  const rong = 18
  return (
    <figure className="cot-phut">
      <svg viewBox={`0 0 ${W} ${H + 22}`} role="img" aria-label={props.ngay.map((d) => `${d.thu} ${d.phut} phút`).join(', ')}>
        <line x1={0} x2={W} y1={H} y2={H} className="truc" />
        {props.ngay.map((d, i) => {
          const h = Math.round((d.phut / max) * (H - 18))
          const x = i * cot + (cot - rong) / 2
          return (
            <g key={d.khoa} onMouseEnter={() => setChon(i)} onMouseLeave={() => setChon(undefined)} onClick={() => setChon(chon === i ? undefined : i)}>
              {/* Vùng chạm rộng hơn cột */}
              <rect x={i * cot} y={0} width={cot} height={H + 22} fill="transparent" />
              {h > 0 && <path className={`cot${chon === i ? ' chon' : ''}`}
                d={`M${x},${H} V${H - h + 4} q0,-4 4,-4 h${rong - 8} q4,0 4,4 V${H} Z`} />}
              {(chon === i || (chon === undefined && i === 6)) && (
                <text x={x + rong / 2} y={H - h - 5} textAnchor="middle" className="so">{d.phut}′</text>
              )}
              <text x={x + rong / 2} y={H + 16} textAnchor="middle" className={`nhan${i === 6 ? ' hom-nay' : ''}`}>{i === 6 ? 'Nay' : d.thu}</text>
            </g>
          )
        })}
      </svg>
    </figure>
  )
}

/** Khu người lớn: tuần này của bé bằng lời dễ hiểu + gợi ý chơi cùng bé. */
export function BangTuan(props: { dl: DuLieuApp }) {
  const td = useTienDo()
  const cd = useCaiDat()
  const dsBai = props.dl.loTrinh[td.loTrinh] ?? []
  const tt = useMemo(() => tomTatTuan(td.phutTheoNgay, td.the, dsBai, td.baiDaXong, undefined, undefined, td.nham), [td, dsBai])
  const [daChep, setDaChep] = useState(false)
  const ten = layHoSoHienTai().ten
  const baiGanNhat = dsBai.find((b) => b.bai === Math.max(1, td.baiDaXong))

  const chiaSe = async () => {
    const s = vanBanTomTat(ten, tt, td.baiDaXong, dsBai.length)
    try {
      if (navigator.share) { await navigator.share({ text: s }); return }
      await navigator.clipboard.writeText(s)
      setDaChep(true)
      setTimeout(() => setDaChep(false), 2000)
    } catch { /* người dùng huỷ chia sẻ */ }
  }

  return (
    <div className="bang-tuan">
      <div className="o-so-lieu">
        <div><b>{tt.soNgayHoc}/7</b><span>ngày có học</span></div>
        <div><b>{tt.tongPhut}</b><span>phút cả tuần</span></div>
        <div><b>{tt.tbPhut}</b><span>phút mỗi buổi</span></div>
      </div>
      <CotPhut ngay={tt.ngay} />
      {Object.keys(td.sachDaDoc).length > 0 && <p className="ghi-chu-nmo">Từ trước tới nay bé đã tự đọc hết {Object.keys(td.sachDaDoc).length} cuốn trong Sách của con.</p>}
      {(tt.nham.length > 0 || tt.cap.length === 0) && <h3>Bé còn hay nhầm</h3>}
      {tt.nham.length
        ? <p className="chu-nham">{tt.nham.map((n) => <span key={n.loai + n.muc} title={`Sai ${n.saiGanDay}/${n.luot} lần gần đây`}>{n.muc}</span>)}</p>
        : tt.cap.length === 0 && <p className="ghi-chu-nmo">Chưa thấy chữ nào bé nhầm nhiều lần gần đây.</p>}
      {tt.cap.length > 0 && (
        <>
          <h3>Cặp chữ hay lẫn</h3>
          <p className="chu-nham">{tt.cap.map((c) => <span key={c.a + c.b}>{c.a} và {c.b}</span>)}</p>
          {cd.tuChinhDoKho && <p className="ghi-chu-nmo">App đang hay hỏi lại các cặp này khi bé chơi trộn trong Nghe và tìm, Phân biệt chữ.</p>}
        </>
      )}
      <h3>Gợi ý chơi cùng bé tuần này</h3>
      <ol className="goi-y-choi">{tt.goiY.map((g) => <li key={g}>{g}</li>)}</ol>
      {baiGanNhat && (
        <>
          <h3>Chơi cùng bé theo bài {baiGanNhat.bai}</h3>
          <CacTheChoi dl={props.dl} b={baiGanNhat} />
        </>
      )}
      <div className="hang-nut-nl">
        <button type="button" onClick={chiaSe}>📤 Gửi tóm tắt tuần (Zalo, tin nhắn)</button>
        {daChep && <span className="ghi-chu-nmo">Đã chép, dán vào tin nhắn nhé.</span>}
      </div>
    </div>
  )
}
