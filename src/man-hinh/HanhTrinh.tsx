import { useEffect, useLayoutEffect, useMemo, useRef, useState, type CSSProperties } from 'react'
import { createPortal } from 'react-dom'
import { doc, loiKhen } from '../am-thanh.ts'
import type { DuLieuApp } from '../du-lieu.ts'
import type { BaiHoc } from '../engine/noi-dung.ts'
import { CAO_DICH, duongCong, RONG, veBanDo, type Diem } from '../logic/ban-do.ts'
import { chiaChang, chuCuaBai, ngayGiayKhen, type Chang } from '../logic/hanh-trinh.ts'
import { useCaiDat } from '../logic/cai-dat.ts'
import { layHoSoHienTai } from '../logic/ho-so.ts'
import { baiDaMo, loiChuaMo } from '../logic/lo-trinh.ts'
import { useTienDo } from '../logic/tien-do.ts'
import { CanhDich, CanhVung } from './CanhBanDo.tsx'
import { KhungMan, type Di } from './chung.tsx'
import '../ban-do.css'

export function useChang(dl: DuLieuApp): Chang[] {
  const td = useTienDo()
  const bai = dl.loTrinh[td.loTrinh] ?? Object.values(dl.loTrinh)[0] ?? []
  return useMemo(() => chiaChang(bai, td.baiDaXong), [bai, td.baiDaXong])
}

/**
 * Bản đồ hành trình cho bé, kiểu bản đồ level: mỗi bài là một màn trên đường uốn lượn đi từ dưới lên,
 * mỗi chủ đề là một vùng đất có cảnh riêng, cuối vùng có nhãn con vật cho album.
 * Mở ra là cuộn tới bài đang học. Chạm một màn đã mở để thấy chữ của bài rồi bấm ▶ vào học;
 * màn chưa mở thì bé phải học xong bài trước (ba mẹ tắt "Học theo lộ trình" thì mở hết).
 */
export function HanhTrinh(props: { dl: DuLieuApp; di: Di; moBai: (bai: number) => void }) {
  const chang = useChang(props.dl)
  const td = useTienDo()
  const { hocTheoLoTrinh } = useCaiDat()
  const [baiXem, setBaiXem] = useState<BaiHoc>()
  const [xemAlbum, setXemAlbum] = useState(false)
  const [xaBe, setXaBe] = useState(false)
  const choBe = useRef<HTMLButtonElement>(null)
  const banDo = useMemo(() => veBanDo(chang), [chang])
  const soXong = chang.filter((c) => c.trangThai === 'xong').length
  const baiDangHoc = td.baiDaXong + 1

  // Phần đường bé đã đi: từ bài 1 tới bài đang học (học hết thì tới lâu đài).
  const cacDiem = banDo.vung.flatMap((v) => v.cacBai)
  const beO = cacDiem.find((p) => p.bai.bai === baiDangHoc) ?? banDo.dich
  const daDi = duongCong(banDo.duong.filter((p) => p.y >= beO.y))

  const veChoBe = (muot: boolean) => {
    if (choBe.current) choBe.current.scrollIntoView({ block: 'center', behavior: muot ? 'smooth' : 'instant' })
    else window.scrollTo({ top: 0, behavior: muot ? 'smooth' : 'instant' })
  }
  useLayoutEffect(() => { veChoBe(false); return () => window.scrollTo(0, 0) }, [])

  // Kéo đi xa thì hiện nút đưa về chỗ bé đang đứng.
  useEffect(() => {
    if (!choBe.current || typeof IntersectionObserver === 'undefined') return
    const mat = new IntersectionObserver(([e]) => setXaBe(!e.isIntersecting))
    mat.observe(choBe.current)
    return () => mat.disconnect()
  }, [baiDangHoc])

  const chamBai = (b: BaiHoc) => {
    if (!baiDaMo(b.bai, td.baiDaXong, hocTheoLoTrinh)) { doc(loiChuaMo(baiDangHoc)); return }
    setBaiXem(b)
    doc([`Bài ${b.bai}`, 'Con bấm nút tam giác để học nhé'])
  }

  const chamNhan = (c: Chang) => {
    if (c.trangThai === 'xong') doc([loiKhen(), `Con đã học xong ${c.ten}`])
    else doc([`Con học xong ${c.ten} thì được một nhãn dán nhé`])
  }

  return (
    <KhungMan di={props.di} tieuDe="Hành trình" lop="man-ban-do"
      ben={<button type="button" className="nut-tron" aria-label={`Album của con: ${soXong} trên ${chang.length} nhãn`} onClick={() => setXemAlbum(true)}>📒</button>}>
      <section className="ban-do" style={{ height: `calc(${banDo.cao} * var(--u))` }} aria-label={`Đã xong ${Math.min(td.baiDaXong, cacDiem.length)} trên ${cacDiem.length} bài`}>
        <svg className="canh-ban-do" viewBox={`0 0 ${RONG} ${banDo.cao}`} aria-hidden>
          <CanhDich cao={CAO_DICH} x={banDo.dich.x} y={banDo.dich.y} />
          {/* Vẽ từ trên xuống để mép sóng của vùng dưới đè lên vùng trên. */}
          {[...banDo.vung].reverse().map((v) => <CanhVung key={v.chang.stt} vung={v} />)}
          <g className="duong-di">
            <path className="vien-duong" d={duongCong(banDo.duong)} />
            <path className="long-duong" d={duongCong(banDo.duong)} />
            <path className="da-di" d={daDi} />
            <path className="vach-duong" d={duongCong(banDo.duong)} />
          </g>
        </svg>

        {banDo.vung.map((v) => (
          <div key={v.chang.stt}>
            <span className="bien-chang" style={viTri(v.bien)}>{v.chang.ten}</span>
            {v.cacBai.map((p) => {
              const xong = p.bai.bai <= td.baiDaXong
              const dangHoc = p.bai.bai === baiDangHoc
              const mo = baiDaMo(p.bai.bai, td.baiDaXong, hocTheoLoTrinh)
              return (
                <button key={p.bai.bai} ref={dangHoc ? choBe : undefined} type="button" style={viTri(p)}
                  className={`man-choi ${xong ? 'xong' : dangHoc ? 'dang-hoc' : mo ? 'mo-san' : 'khoa-lt'}`}
                  aria-label={`Bài ${p.bai.bai}: ${chuCuaBai(p.bai)}, ${xong ? 'đã xong' : dangHoc ? 'đang học' : mo ? 'đã mở' : 'chưa mở'}`}
                  onClick={() => chamBai(p.bai)}>
                  {xong && <span className="sao-man" aria-hidden>⭐</span>}
                  {dangHoc && <span className="be-dung" aria-hidden>🧒</span>}
                  <span className="nut-man" aria-hidden>{p.bai.bai}{!mo && <span className="khoa-man-choi">🔒</span>}</span>
                  <span className="chu-man" aria-hidden>{chuCuaBai(p.bai)}</span>
                </button>
              )
            })}
            <button type="button" className={`nhan-chang ${v.chang.trangThai === 'xong' ? 'co' : ''}`} style={viTri(v.nhan)}
              aria-label={`Nhãn ${v.chang.ten}: ${v.chang.trangThai === 'xong' ? 'đã có' : 'chưa có'}`} onClick={() => chamNhan(v.chang)}>
              <span aria-hidden>{v.chang.trangThai === 'xong' ? v.chang.nhan : '🎁'}</span>
            </button>
          </div>
        ))}
      </section>

      {xaBe && <button type="button" className="nut-tron nut-cho-be" aria-label="Về bài đang học" onClick={() => veChoBe(true)}>🧒</button>}

      {baiXem && (
        <div className="modal-nen" onClick={() => setBaiXem(undefined)}>
          <div className="modal-hop hop-man" role="dialog" aria-label={`Bài ${baiXem.bai}`} onClick={(e) => e.stopPropagation()}>
            <button type="button" className="nut-tron nho dong-hop" aria-label="Đóng" onClick={() => setBaiXem(undefined)}>✕</button>
            <p className="ruy-bang">Bài {baiXem.bai}</p>
            <p className="chu-hop">{chuCuaBai(baiXem)}</p>
            <button type="button" className="nut-chinh nut-vao-hoc" aria-label="Vào học" onClick={() => props.moBai(baiXem.bai)}>▶</button>
          </div>
        </div>
      )}

      {xemAlbum && (
        <div className="modal-nen" onClick={() => setXemAlbum(false)}>
          <div className="modal-hop hop-album" role="dialog" aria-label="Album của con" onClick={(e) => e.stopPropagation()}>
            <button type="button" className="nut-tron nho dong-hop" aria-label="Đóng" onClick={() => setXemAlbum(false)}>✕</button>
            <h2>Album của con · {soXong}/{chang.length}</h2>
            <section className="album">
              {chang.map((c) => (
                <button key={c.stt} type="button" className={`o-album ${c.trangThai === 'xong' ? 'co' : ''}`}
                  aria-label={c.trangThai === 'xong' ? c.ten : `${c.ten}: chưa có`} onClick={() => chamNhan(c)}>
                  <span aria-hidden>{c.trangThai === 'xong' ? c.nhan : '❔'}</span>
                </button>
              ))}
            </section>
          </div>
        </div>
      )}
    </KhungMan>
  )
}

const viTri = (p: Diem): CSSProperties => ({ left: `calc(50% + ${p.x - RONG / 2} * var(--u))`, top: `calc(${p.y} * var(--u))` })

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
