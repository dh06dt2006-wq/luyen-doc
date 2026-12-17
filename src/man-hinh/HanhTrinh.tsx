import { useEffect, useState } from 'react'
import { createPortal } from 'react-dom'
import { doc, loiKhen } from '../am-thanh.ts'
import type { DuLieuApp } from '../du-lieu.ts'
import { chiaChang, ngayGiayKhen, type Chang } from '../logic/hanh-trinh.ts'
import { useCaiDat } from '../logic/cai-dat.ts'
import { layHoSoHienTai } from '../logic/ho-so.ts'
import { baiDaMo, loiChuaMo } from '../logic/lo-trinh.ts'
import { useTienDo } from '../logic/tien-do.ts'
import { KhungMan, type Di } from './chung.tsx'

export function useChang(dl: DuLieuApp): Chang[] {
  const td = useTienDo()
  const bai = dl.loTrinh[td.loTrinh] ?? Object.values(dl.loTrinh)[0] ?? []
  return chiaChang(bai, td.baiDaXong)
}

/**
 * Bản đồ hành trình cho bé: các chặng (chủ đề) xếp thành đường ngoằn ngoèo,
 * chặng đang học có hình bé, xong chặng có nhãn con vật. Dưới là album nhãn.
 * Chạm một chặng đã mở để thấy các bài của chặng và vào học; chặng chưa mở thì
 * bé phải học xong chặng trước (ba mẹ tắt "Học theo lộ trình" thì mở hết).
 */
export function HanhTrinh(props: { dl: DuLieuApp; di: Di; moBai: (bai: number) => void }) {
  const chang = useChang(props.dl)
  const td = useTienDo()
  const { hocTheoLoTrinh } = useCaiDat()
  const [dangXem, setDangXem] = useState<Chang>()
  const soXong = chang.filter((c) => c.trangThai === 'xong').length
  const changMo = (c: Chang) => !hocTheoLoTrinh || c.trangThai !== 'chua-mo'

  const cham = (c: Chang) => {
    if (!changMo(c)) {
      const truoc = chang[c.stt - 2]
      doc(['Chặng này chưa mở', truoc ? `Con học xong ${truoc.ten} trước nhé` : 'Con học bài trước nhé'])
      return
    }
    setDangXem(c)
    if (c.trangThai === 'xong') doc([loiKhen(), `Con đã học xong ${c.ten}`])
    else if (c.trangThai === 'dang-hoc') doc([`Con đang học ${c.ten}`, `Còn ${c.cacBai.length - c.soXong} bài nữa`])
    else doc(c.ten)
  }

  const vaoBai = (bai: number) => {
    if (!baiDaMo(bai, td.baiDaXong, hocTheoLoTrinh)) { doc(loiChuaMo(td.baiDaXong + 1)); return }
    doc(`Bài ${bai}`)
    setDangXem(undefined)
    props.moBai(bai)
  }

  return (
    <KhungMan di={props.di} tieuDe="Hành trình">
      <section className="ban-do" aria-label={`Đã xong ${soXong} trên ${chang.length} chặng`}>
        {chang.map((c, i) => (
          <div key={c.ten} className={`tram ${i % 2 ? 'phai' : 'trai'}`}>
            <button type="button" className={`diem-tram ${c.trangThai} ${changMo(c) ? '' : 'khoa-lt'}`} aria-label={`${c.ten}: ${c.trangThai === 'xong' ? 'đã xong' : c.trangThai === 'dang-hoc' ? 'đang học' : 'chưa mở'}`}
              onClick={() => cham(c)}>
              <span className="hinh-tram" aria-hidden>{c.trangThai === 'xong' ? c.nhan : c.trangThai === 'dang-hoc' ? '🧒' : changMo(c) ? c.stt : '🔒'}</span>
              {c.trangThai === 'dang-hoc' && <span className="tien-do-tram" aria-hidden>{'●'.repeat(c.soXong)}{'○'.repeat(c.cacBai.length - c.soXong)}</span>}
            </button>
            <span className="chu-tram">{c.chuMoi.slice(0, 4).join(' ')}</span>
          </div>
        ))}
        <div className="tram dich"><span className="diem-tram dich" aria-hidden>🏁</span></div>
      </section>

      <h2>Album của con · {soXong}/{chang.length}</h2>
      <section className="album">
        {chang.map((c) => (
          <button key={c.ten} type="button" className={`o-album ${c.trangThai === 'xong' ? 'co' : ''}`}
            aria-label={c.trangThai === 'xong' ? c.ten : 'Chưa có'} onClick={() => cham(c)}>
            <span aria-hidden>{c.trangThai === 'xong' ? c.nhan : '❔'}</span>
          </button>
        ))}
      </section>

      {dangXem && (
        <div className="modal-nen" onClick={() => setDangXem(undefined)}>
          <div className="modal-hop" role="dialog" aria-label={dangXem.ten}>
            {dangXem.trangThai === 'xong' && <p style={{ fontSize: 96, textAlign: 'center', margin: 0 }}>{dangXem.nhan}</p>}
            <p className="sao-box">{dangXem.ten}</p>
            <p className="chu-tram lon">{dangXem.chuMoi.join(' ')}</p>
            <div className="bai-chang" onClick={(e) => e.stopPropagation()}>
              {dangXem.cacBai.map((b) => {
                const xong = b.bai <= td.baiDaXong
                const mo = baiDaMo(b.bai, td.baiDaXong, hocTheoLoTrinh)
                return (
                  <button key={b.bai} type="button" className={`o-bai-chang ${xong ? 'xong' : ''} ${b.bai === td.baiDaXong + 1 ? 'dang-hoc' : ''} ${mo ? '' : 'khoa-lt'}`}
                    aria-label={`Bài ${b.bai}${mo ? '' : ' (chưa mở)'}`} onClick={() => vaoBai(b.bai)}>
                    <span className="so-bai">Bài {b.bai}</span>
                    <span aria-hidden>{xong ? '✓' : mo ? '▶' : '🔒'}</span>
                  </button>
                )
              })}
            </div>
          </div>
        </div>
      )}
    </KhungMan>
  )
}

/** Giấy khen in được (A4 ngang). Chỉ hiện khi in — xem CSS `.giay-khen-in`. */
function GiayKhen(props: { chang: Chang; ten: string }) {
  return createPortal(
    <div className="giay-khen-in">
      <div className="khung-giay">
        <p className="tieu-de-giay">GIẤY KHEN</p>
        <p className="tang">Tặng bé</p>
        <p className="ten-be">{props.ten}</p>
        <p>đã học xong <b>{props.chang.ten}</b></p>
        <p className="chu-giay">{props.chang.chuMoi.join('  ')}</p>
        <p className="nhan-giay">{props.chang.nhan}</p>
        <p className="ngay-giay">Ngày {ngayGiayKhen()}</p>
      </div>
    </div>,
    document.body,
  )
}

/** Khu người lớn: danh sách giấy khen của các chặng đã xong, bấm để in. */
export function DanhSachGiayKhen(props: { dl: DuLieuApp }) {
  const xong = useChang(props.dl).filter((c) => c.trangThai === 'xong')
  const [dangIn, setDangIn] = useState<Chang>()
  const tenBe = layHoSoHienTai().ten

  useEffect(() => {
    if (!dangIn) return
    const xongIn = () => { document.body.classList.remove('dang-in'); setDangIn(undefined) }
    document.body.classList.add('dang-in')
    window.addEventListener('afterprint', xongIn, { once: true })
    // Chờ React vẽ giấy khen xong rồi mới mở hộp in.
    const h = setTimeout(() => window.print(), 50)
    return () => { clearTimeout(h); window.removeEventListener('afterprint', xongIn); document.body.classList.remove('dang-in') }
  }, [dangIn])

  if (!xong.length) return <p className="ghi-chu-nmo">Bé học xong một chủ đề (4 bài) là có giấy khen để in.</p>
  return (
    <div className="hang-nut-nl">
      {xong.map((c) => (
        <button key={c.ten} type="button" onClick={() => setDangIn(c)}>🖨️ {c.nhan} {c.ten}</button>
      ))}
      {dangIn && <GiayKhen chang={dangIn} ten={tenBe} />}
    </div>
  )
}
