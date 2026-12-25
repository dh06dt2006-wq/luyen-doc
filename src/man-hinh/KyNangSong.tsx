import '../ky-nang.css'
import { useEffect, useLayoutEffect, useState } from 'react'
import { doc, dungDoc, rung } from '../am-thanh.ts'
import {
  buocBaMe, buocBia, buocLam, buocXem, cacKyNang, CAC_MUC_GIUP, loiSauLuot, LOI_BANG, mauKyNang, NGAY_TU_LAM, tienDoCua,
  type KyNang, type MucGiup, type TienDoKyNang,
} from '../logic/ky-nang.ts'
import { useCaiDat } from '../logic/cai-dat.ts'
import { datLamThat } from '../logic/lam-that.ts'
import { ghiKyNang, useTienDo } from '../logic/tien-do.ts'
import { BieuTuong } from './BieuTuong.tsx'
import { CaiDatKyNang } from './CaiDatKyNang.tsx'
import { HoiPhuHuynh } from './CongPhuHuynh.tsx'
import { KhungMan, type Di } from './chung.tsx'
import { HinhKyNang } from './HinhKyNang.tsx'
import { HinhNghe, PhimKyNang } from './PhimKyNang.tsx'

/**
 * Kỹ năng sống: chọn việc → xem phim mẫu cả việc → xem bước đang tập → làm thật cùng ba mẹ → ba mẹ ghi mức giúp → khen.
 * Bé chỉ cần chạm: không kéo thả, không đếm giờ, không có câu trả lời sai.
 */
export function KyNangSong(props: { di: Di }) {
  const td = useTienDo()
  const { kyNangBat } = useCaiDat()
  const [chon, setChon] = useState<KyNang>()
  /** Ba mẹ chọn việc ngay tại đây: qua câu hỏi người lớn rồi mới tới danh sách. */
  const [baMe, setBaMe] = useState<'hoi' | 'chon'>()
  useLayoutEffect(() => { window.scrollTo(0, 0) }, [baMe])
  if (chon) return <MotKyNang key={chon.id} di={props.di} kn={chon} ve={() => { dungDoc(); setChon(undefined) }} />
  if (baMe) {
    return (
      <KhungMan di={props.di} tieuDe="Chọn việc cho bé" nguoiLon lui={{ nhan: 'Kỹ năng sống', ve: () => setBaMe(undefined) }}>
        {baMe === 'hoi'
          ? <HoiPhuHuynh loiHoi="Ba mẹ trả lời để chọn việc cho bé" khiDung={() => setBaMe('chon')} />
          : <section className="nguoi-lon"><CaiDatKyNang /></section>}
      </KhungMan>
    )
  }
  const tatCa = cacKyNang()
  const ds = tatCa.filter((k) => kyNangBat.includes(k.id))
  const conLai = tatCa.length - ds.length
  return (
    <KhungMan di={props.di} tieuDe="Kỹ năng sống">
      {!ds.length && <p className="kn-ba-me">Các việc đang bật đã bị ẩn. Ba mẹ chọn việc khác cho bé nhé.</p>}
      <nav className="kn-chon" aria-label="Chọn một việc">
        {ds.map((k) => {
          const t = tienDoCua(k, td.kyNang[k.id])
          return (
            <button key={k.id} type="button" className="kn-o" style={{ background: mauKyNang(k) }}
              onClick={() => { rung(); if (k.cach === 'bang') doc([k.ten, LOI_BANG]); setChon(k) }}>
              <HinhKyNang id={buocBia(k).id} ten="" />
              <span className="ten-o">{k.ten}</span>
              {t.xong && <span className="kn-xong">⭐ Con tự làm được</span>}
            </button>
          )
        })}
      </nav>
      <button type="button" className="kn-them" onClick={() => { dungDoc(); setBaMe('hoi') }}>
        {conLai > 0 ? `Ba mẹ thêm việc (còn ${conLai})` : 'Ba mẹ chọn việc cho bé'} <BieuTuong ten="toi" />
      </button>
    </KhungMan>
  )
}

type Chang = { ten: 'phim' } | { ten: 'xem'; i: number } | { ten: 'lam'; i: number } | { ten: 'ghi' } | { ten: 'xong'; muc: MucGiup; hoan: () => void }

function MotKyNang(props: { di: Di; kn: KyNang; ve: () => void }) {
  const { kn } = props
  const td = useTienDo()
  // Giữ nguyên các bước của lượt này, kể cả khi ghi xong bé được thêm bước.
  const [t] = useState<TienDoKyNang>(() => tienDoCua(kn, td.kyNang[kn.id]))
  const [chang, setChang] = useState<Chang>(kn.cach === 'bang' ? { ten: 'lam', i: 0 } : { ten: 'phim' })
  const [cham, setCham] = useState<string>()
  const lamThat = chang.ten === 'lam' || chang.ten === 'ghi'

  // Sang chặng mới (và khi mở việc ở cuối danh sách dài) thì về đầu màn.
  useLayoutEffect(() => { window.scrollTo(0, 0) }, [chang])

  // Lúc làm thật: không tính phút học, không khoá, và giữ màn hình sáng để bé nhìn hình.
  useEffect(() => {
    if (!lamThat) return
    datLamThat(true)
    let khoaSang: WakeLockSentinel | undefined
    let song = true
    const giuSang = () => {
      if (document.visibilityState !== 'visible') return
      navigator.wakeLock?.request('screen').then((k) => { if (song) khoaSang = k; else void k.release() }, () => {})
    }
    giuSang()
    document.addEventListener('visibilitychange', giuSang)
    return () => {
      song = false
      datLamThat(false)
      document.removeEventListener('visibilitychange', giuSang)
      khoaSang?.release().catch(() => {})
    }
  }, [lamThat])

  const xem = buocXem(kn, t)
  const lam = buocLam(kn, t)
  const khung = { di: props.di, tieuDe: kn.ten, lui: { nhan: 'Chọn việc khác', ve: props.ve } }

  if (chang.ten === 'phim') {
    return (
      <KhungMan {...khung} huongDan={{ hinh: '🎬', loi: ['Con xem mẫu nhé'] }}>
        <PhimKyNang kn={kn} xong={() => { doc(xem[0].ten); setChang({ ten: 'xem', i: 0 }) }} />
      </KhungMan>
    )
  }

  if (chang.ten === 'xem') {
    const b = xem[chang.i]
    const ke = xem[chang.i + 1]
    return (
      <KhungMan {...khung} huongDan={{ hinh: '👀', loi: [b.ten] }}>
        <section className="kn-buoc">
          <HinhNghe kn={kn} buoc={b} dong />
          <div className="kn-ben">
            <Cham n={xem.length} i={chang.i} />
            {ke
              ? <button type="button" className="nut-chinh" onClick={() => { doc(ke.ten); setChang({ ten: 'xem', i: chang.i + 1 }) }}>Tiếp <BieuTuong ten="toi" /></button>
              : <button type="button" className="nut-chinh" onClick={() => { doc(['Mình làm thật nhé', lam[0].ten]); setChang({ ten: 'lam', i: 0 }) }}>Làm thật <BieuTuong ten="toi" /></button>}
            <button type="button" className="kn-nut-phim" onClick={() => setChang({ ten: 'phim' })}><BieuTuong ten="choi-lai" /> Xem phim mẫu</button>
          </div>
        </section>
      </KhungMan>
    )
  }

  if (chang.ten === 'lam' && kn.cach === 'bang') {
    return (
      <KhungMan {...khung} huongDan={{ hinh: '💬', loi: [LOI_BANG] }}>
        <section className="kn-bang">
          <div className="kn-bang-o">
            {lam.map((b) => (
              <button key={b.id} type="button" className="kn-o-bang" onClick={() => { rung(); doc(b.ten); setCham(b.id) }} aria-pressed={cham === b.id}>
                <HinhKyNang id={b.id} ten="" song={cham === b.id} />
                <span>{b.ten}</span>
              </button>
            ))}
          </div>
          <button type="button" className="nut-chinh" onClick={() => { dungDoc(); setChang({ ten: 'ghi' }) }}>Xong <BieuTuong ten="xong" /></button>
          <p className="kn-ba-me"><b>Mẹo:</b> {kn.meo}</p>
        </section>
      </KhungMan>
    )
  }

  if (chang.ten === 'lam') {
    const b = lam[chang.i]
    const ke = lam[chang.i + 1]
    const baMe = buocBaMe(kn, t)
    return (
      <KhungMan {...khung} huongDan={{ hinh: '🙌', loi: [b.ten] }}>
        <section className="kn-buoc">
          <HinhNghe kn={kn} buoc={b} />
          <div className="kn-ben">
            <Cham n={lam.length} i={chang.i} />
            {ke
              ? <button type="button" className="nut-chinh" onClick={() => { doc(ke.ten); setChang({ ten: 'lam', i: chang.i + 1 }) }}>Tiếp <BieuTuong ten="toi" /></button>
              : <button type="button" className="nut-chinh" onClick={() => { dungDoc(); setChang({ ten: 'ghi' }) }}>Xong <BieuTuong ten="xong" /></button>}
            {chang.i === 0 && (
              <div className="kn-ba-me">
                {baMe.length > 0 && <p><b>Ba mẹ làm trước:</b> {baMe.map((x) => x.ten.toLowerCase()).join(', ')}. Rồi tới phần của bé.</p>}
                <p><b>Mẹo:</b> {kn.meo}</p>
              </div>
            )}
          </div>
        </section>
      </KhungMan>
    )
  }

  if (chang.ten === 'ghi') {
    return (
      <KhungMan {...khung} nguoiLon>
        <section className="kn-ghi">
          <h2>Ba mẹ ghi giúp: lần này bé làm thế nào?</h2>
          <div className="kn-muc">
            {CAC_MUC_GIUP.map((m) => (
              <button key={m.id} type="button" className="kn-o-muc" onClick={() => {
                const hoan = ghiKyNang(kn.id, m.id)
                doc(loiSauLuot(kn, m.id))
                setChang({ ten: 'xong', muc: m.id, hoan })
              }}>
                <span aria-hidden>{m.hinh}</span>{m.ten}
              </button>
            ))}
          </div>
        </section>
      </KhungMan>
    )
  }

  const { muc, hoan } = chang
  const moi = tienDoCua(kn, td.kyNang[kn.id])
  return (
    <KhungMan {...khung} huongDan={{ hinh: '⭐', loi: loiSauLuot(kn, muc) }}>
      <section className="kn-buoc">
        <HinhKyNang id={(kn.cach === 'bang' && cham) || lam[lam.length - 1].id} ten={kn.ten} />
        <div className="kn-ben">
          <p className="kn-loi">{muc === 'chua-lam' ? 'Mình tập lúc khác nhé' : kn.khen}</p>
          {kn.nhom === 'an-toan' && <p className="kn-ba-me"><b>Bé vẫn cần người lớn ở bên</b>, kể cả khi đã làm được trong app.</p>}
        <p className="kn-ba-me">{loiChoBaMe(kn, t, moi)}</p>
          <button type="button" className="nut-chinh" onClick={props.ve}>Xong <BieuTuong ten="xong" /></button>
          <button type="button" className="kn-sua" onClick={() => { hoan(); dungDoc(); setChang({ ten: 'ghi' }) }}>Ba mẹ bấm nhầm? Ghi lại</button>
        </div>
      </section>
    </KhungMan>
  )
}

/** Một dòng cho ba mẹ biết lần sau tập gì. */
function loiChoBaMe(kn: KyNang, cu: TienDoKyNang, moi: TienDoKyNang): string {
  if (moi.xong) return cu.xong ? 'Bé đã tự làm được việc này. Thỉnh thoảng tập lại cho nhớ.' : `Bé đã tự làm được cả việc “${kn.ten}”.`
  if (moi.buoc < cu.buoc) return `Bé vững bước này rồi. Lần sau tập thêm: ${kn.buoc[moi.buoc].ten.toLowerCase()}.`
  return `Bé tự làm được ${moi.ngayTuLam.length} trên ${NGAY_TU_LAM} ngày. Lần sau tập lại ${kn.cach === 'tu-cuoi' ? 'bước' : 'việc'} này.`
}

function Cham(props: { n: number; i: number }) {
  if (props.n < 2) return null
  return <p className="kn-cham" role="img" aria-label={`Bước ${props.i + 1} trên ${props.n}`}>{Array.from({ length: props.n }, (_, i) => <span key={i} className={i <= props.i ? 'dang' : ''} />)}</p>
}
