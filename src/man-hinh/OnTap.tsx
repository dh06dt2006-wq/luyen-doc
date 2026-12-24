import { useEffect, useMemo, useState } from 'react'
import { doc } from '../am-thanh.ts'
import type { DuLieuApp } from '../du-lieu.ts'
import { loiMau, taoBuoiOn } from '../logic/on-tap.ts'
import { layTienDo, themSao } from '../logic/tien-do.ts'
import { AnhTu, KhungMan, type Di } from './chung.tsx'
import { BieuTuong } from './BieuTuong.tsx'
import { khoOnTu, OnHinh } from './OnHinh.tsx'

/**
 * Ôn tập hôm nay: vài chữ/tiếng/vần đã tới hạn ôn, ôn bằng hình (xem OnHinh.tsx).
 * Xong buổi ôn được 1 sao Kho báu, và thấy lại các hình vừa ôn để chạm nghe.
 */
export function OnTap(props: { dl: DuLieuApp; di: Di }) {
  const kho = useMemo(() => khoOnTu(props.dl), [props.dl])
  const taoBuoi = () => taoBuoiOn(layTienDo().the, Date.now(), kho)
  // Tạo một lần khi vào màn: ôn xong thẻ sẽ dời hạn, không được tính lại giữa chừng.
  const [buoi, setBuoi] = useState(taoBuoi)
  const [lan, setLan] = useState(0)
  const [xong, setXong] = useState(buoi.length === 0)
  useEffect(() => { if (buoi.length === 0) doc(['Hôm nay con ôn xong rồi', 'Giỏi quá']) }, [buoi])

  if (!xong) {
    return (
      <KhungMan di={props.di} tieuDe="Ôn tập">
        <OnHinh key={lan} cau={buoi} xong={() => { themSao(1); setXong(true); doc(['Con cố gắng lắm!', 'Con được một sao']) }} />
      </KhungMan>
    )
  }

  const onThem = () => { const moi = taoBuoi(); setBuoi(moi); setLan(lan + 1); setXong(moi.length === 0) }
  return (
    <KhungMan di={props.di} tieuDe="Ôn tập">
      <section className="hoan-thanh">
        <p className="sao-lon">{buoi.length ? '⭐' : '🌟'}</p>
        <p className="sao-box">{buoi.length ? 'Ôn xong rồi! Con được 1 sao.' : 'Hôm nay con ôn xong rồi!'}</p>
        <div className="on-da-on">
          {buoi.map((c) => (
            <button key={c.dich.khoa} type="button" className="o-hinh" aria-label={loiMau(c).join(', ')} onClick={() => doc(loiMau(c))}>
              {c.tu ? <AnhTu tu={c.tu.tu} emoji={c.tu.hinh} /> : <span className="on-chu-thay-hinh">{c.dich.hien}</span>}
            </button>
          ))}
        </div>
        <div className="on-nut-cuoi">
          {buoi.length > 0 && <button type="button" className="nut-tron" aria-label="Ôn thêm" onClick={onThem}><BieuTuong ten="choi-lai" /></button>}
          <button type="button" className="nut-chinh" aria-label="Về trang chủ" onClick={() => props.di('trang-chu')}><BieuTuong ten="nha" /></button>
        </div>
      </section>
    </KhungMan>
  )
}
