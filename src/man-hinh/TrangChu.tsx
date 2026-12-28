import { useMemo, useState } from 'react'
import { doc, loiKhen } from '../am-thanh.ts'
import type { ManHinh } from '../App.tsx'
import { useCaiDat } from '../logic/cai-dat.ts'
import { denGioHoc, docNhacGio } from '../logic/nhac-gio.ts'
import { ngayKhoa, tuanNay } from '../logic/chuyen-can.ts'
import { HangTuan } from './ChuyenCan.tsx'
import { soCanOn, TOI_DA_ON } from '../logic/on-tap.ts'
import { muaQua, GIA_QUA, useTienDo } from '../logic/tien-do.ts'
import { NutTieuDe, type Di } from './chung.tsx'
import type { DuLieuApp } from '../du-lieu.ts'
import { taoTraCuu } from '../engine/noi-dung.ts'
import { keSach, sachMoi } from '../logic/sach-nho.ts'
import { keViec } from '../logic/ke-viec.ts'
import { loiHomNay, viecHomNay } from '../logic/hom-nay.ts'
import { BieuTuong } from './BieuTuong.tsx'
import { HopThoai } from './HopThoai.tsx'
import { DongTaiGiong } from './GiongKem.tsx'

const O: { man: ManHinh; bieuTuong: string; ten: string; mau: string }[] = [
  { man: 'hanh-trinh', bieuTuong: '🗺️', ten: 'Hành trình', mau: 'var(--o-do)' },
  { man: 'doc-truyen', bieuTuong: '📚', ten: 'Đọc truyện', mau: 'var(--o-bac-ha)' },
  { man: 'sach-nho', bieuTuong: '📗', ten: 'Sách của con', mau: 'var(--o-la)' },
  { man: 'doc-roi-lam', bieuTuong: '🤸', ten: 'Đọc rồi làm', mau: 'var(--o-vang)' },
  { man: 'hoc-hat', bieuTuong: '🎤', ten: 'Học hát', mau: 'var(--o-tim)' },
  { man: 'chu-cai', bieuTuong: '🔤', ten: 'Chữ cái', mau: 'var(--o-cam)' },
  { man: 'phat-am', bieuTuong: '👄', ten: 'Tập phát âm', mau: 'var(--o-hong)' },
  { man: 'so-dem', bieuTuong: '🔢', ten: 'Số đếm', mau: 'var(--o-la)' },
  { man: 'tro-am', bieuTuong: '🎧', ten: 'Trò chơi âm', mau: 'var(--o-cam)' },
  { man: 'nghe-tim', bieuTuong: '👂', ten: 'Nghe và tìm', mau: 'var(--o-la)' },
  { man: 'phan-biet', bieuTuong: '🔍', ten: 'Phân biệt chữ', mau: 'var(--o-troi)' },
  { man: 'thanh-dieu', bieuTuong: '🎵', ten: 'Dấu thanh', mau: 'var(--o-tim)' },
  { man: 'ky-nang', bieuTuong: '🧼', ten: 'Kỹ năng sống', mau: 'var(--o-troi)' },
  { man: 'tap-viet', bieuTuong: '✏️', ten: 'Tập viết', mau: 'var(--o-hong)' },
  { man: 'ghep-van', bieuTuong: '🧩', ten: 'Ghép vần', mau: 'var(--o-vang)' },
  { man: 'bang-tieng', bieuTuong: '📋', ten: 'Bảng tiếng', mau: 'var(--o-cham)' },
  { man: 'tro-choi', bieuTuong: '🎮', ten: 'Trò chơi', mau: 'var(--o-duong)' },
]

/** Trang chủ: first–then (GĐ3.4) + Kho báu đổi quà bằng sao (GĐ4.1). */
export function TrangChu(props: { di: Di; dl: DuLieuApp }) {
  const td = useTienDo()
  const cd = useCaiDat()
  const [quaVuaMua, setQuaVuaMua] = useState<string>()
  // Tới giờ học (ba mẹ hẹn trong khu người lớn) mà hôm nay chưa học phút nào → nhắc bé.
  const homNay = ngayKhoa()
  const nhacHoc = denGioHoc(docNhacGio()) && !(td.phutTheoNgay[homNay] > 0)
  const canOn = soCanOn(td.the, Date.now())
  const [xemHet, setXemHet] = useState(false)
  const dsBai = props.dl.loTrinh[td.loTrinh] ?? Object.values(props.dl.loTrinh)[0] ?? []
  const traCuu = useMemo(() => taoTraCuu(props.dl.tieng), [props.dl.tieng])
  const sach = useMemo(() => sachMoi(keSach(dsBai, traCuu, td.baiDaXong, true), td.sachDaDoc)?.ten, [dsBai, traCuu, td.baiDaXong, td.sachDaDoc])
  const ke = useMemo(() => keViec({ dsBai, baiDaXong: td.baiDaXong, soCanOn: canOn, ngay: new Date(), sachMoi: sach }), [dsBai, td.baiDaXong, canOn, sach])
  const dungKe = cd.keViec && !xemHet
  const viec = viecHomNay(td.the, td.phutTheoNgay)
  const tenAm = (c: string) => props.dl.amDau.find((a) => a.am === c)?.tenDoc || props.dl.chuCai.find((x) => x.chu === c)?.tenAm || c
  const docHomNay = () => doc(loiHomNay({ ...viec, chu: viec.chu.map(tenAm) }))

  const mua = (qua: string) => {
    if (muaQua()) {
      setQuaVuaMua(qua)
      doc([loiKhen(), ...(/\p{L}/u.test(qua) ? ['Con được', qua] : ['Con được một phần thưởng'])])
      setTimeout(() => setQuaVuaMua(undefined), 3000)
    } else {
      doc([`Chưa đủ ${GIA_QUA} sao`, 'Mình học thêm nhé'])
    }
  }

  return (
    <main className="man trang-chu">
      <header className="thanh-tren">
        <div />
        <h1 className="tieu-de lon">
          <NutTieuDe tieuDe="Luyện Đọc" loi={['Luyện Đọc', 'Con chọn một ô để học nhé']} />
        </h1>
        <button type="button" className="nut-tron nho" aria-label="Dành cho người lớn" onClick={() => props.di('cong')}><BieuTuong ten="cai-dat" /></button>
      </header>
      <DongTaiGiong />
      {nhacHoc && (
        <button type="button" className="nhac-den-gio" onClick={() => { doc('Đến giờ học rồi'); props.di('hanh-trinh') }}>
          ⏰ Đến giờ học rồi!
        </button>
      )}
      {dungKe ? (
        <>
          <HangTuan tuan={tuanNay(td.phutTheoNgay, cd.mucTieuPhut)} mucTieu={cd.mucTieuPhut}
            onClick={() => { doc('Lịch của con'); props.di('chuyen-can') }} />
          <p className="ke-loi" aria-hidden>Hôm nay con muốn làm gì?</p>
          <nav className={`ke-viec so-${ke.length}`} aria-label="Kệ việc của con">
            {ke.map((v) => (
              <button key={v.man} type="button" className="o-ke" style={{ background: v.mau }}
                onClick={() => { doc(v.ten); props.di(v.man) }}>
                <span className="bieu-tuong" aria-hidden>{v.bieuTuong}</span>
                <span className="ten-o">{v.ten}</span>
                {v.phu && <span className="phu-o">{v.phu}</span>}
              </button>
            ))}
          </nav>
          <button type="button" className="o-ke-ngang" onClick={() => { doc('Kỹ năng sống'); props.di('ky-nang') }}>
            <span className="bieu-tuong" aria-hidden>🧼</span>
            <span><span className="ten-o">Kỹ năng sống</span><span className="phu-o">Làm thật cùng ba mẹ</span></span>
          </button>
          <button type="button" className="o-ke-ngang phat-am" onClick={() => { doc('Tập phát âm'); props.di('phat-am') }}>
            <span className="bieu-tuong" aria-hidden>👄</span>
            <span><span className="ten-o">Tập phát âm</span><span className="phu-o">Nhìn miệng, nói theo</span></span>
          </button>
          <button type="button" className="o-ke-ngang hoc-hat" onClick={() => { doc('Học hát'); props.di('hoc-hat') }}>
            <span className="bieu-tuong" aria-hidden>🎤</span>
            <span><span className="ten-o">Học hát</span><span className="phu-o">Nghe hát, rồi con hát</span></span>
          </button>
          <button type="button" className="nut-xem-het" onClick={() => { doc('Tất cả'); setXemHet(true) }}>Xem tất cả ▾</button>
        </>
      ) : (
        <>
        <div className="first-then">
          <button type="button" className="o dau-tien" onClick={() => { doc('Hành trình'); props.di('hanh-trinh') }}>
            🗺️ Hành trình
          </button>
          <span className="mui-ten" aria-hidden>→</span>
          {cd.khoBauBat
            ? <span className="o sau-do" aria-label="Sau đó nhận phần thưởng">{cd.khoBau[0] ?? '🎁'}</span>
            : <span className="o sau-do" aria-label="Sau đó con đi chơi">🌳</span>}
        </div>
        <HangTuan tuan={tuanNay(td.phutTheoNgay, cd.mucTieuPhut)} mucTieu={cd.mucTieuPhut}
          onClick={() => { doc('Lịch của con'); props.di('chuyen-can') }} />
        {canOn > 0 && (
          <button type="button" className="nut-on-tap" aria-label={`Ôn tập hôm nay, ${canOn} chữ`}
            onClick={() => { doc('Ôn tập hôm nay'); props.di('on-tap') }}>
            <BieuTuong ten="choi-lai" /> Ôn tập hôm nay <span className="so-on">{Math.min(canOn, TOI_DA_ON)}</span>
          </button>
        )}
        <nav className="luoi-o">
          {O.map((o) => (
            <button key={o.man} type="button" className="o-lon" style={{ background: o.mau }}
              onClick={() => { doc(o.ten); props.di(o.man) }}>
              <span className="bieu-tuong" aria-hidden>{o.bieuTuong}</span>
              <span className="ten-o">{o.ten}</span>
            </button>
          ))}
        </nav>
          {cd.keViec && <button type="button" className="nut-xem-het" onClick={() => setXemHet(false)}>Thu gọn ▴</button>}
        </>
      )}
      {cd.khoBauBat ? (
        <section className="kho-bau">
          <p className="sao-box" aria-label={`Đang có ${td.sao} sao`}>{'⭐'.repeat(Math.min(td.sao, 10))} {td.sao} sao</p>
          <div className="luoi-hinh">
            {cd.khoBau.map((qua, i) => (
              <button key={`${qua}-${i}`} type="button" aria-label={`Đổi ${qua} bằng ${GIA_QUA} sao`}
                className={`o-hinh ${td.sao >= GIA_QUA ? '' : 'mo'}`} onClick={() => mua(qua)}>
                <span aria-hidden>{qua}</span>
              </button>
            ))}
          </div>
          <p className="ghi-chu-nmo">{GIA_QUA} sao đổi một phần thưởng — con tự chọn lúc nào</p>
        </section>
      ) : (
        <section className="hom-nay" aria-label="Hôm nay con đã làm">
          <h2 className="hom-nay-tieu-de">
            Hôm nay con đã làm
            <button type="button" className="nut-tron nho" aria-label="Nghe" onClick={docHomNay}><BieuTuong ten="loa" /></button>
          </h2>
          {viec.phut > 0 && <p className="hom-nay-phut">⏱️ {viec.phut} phút</p>}
          {[...viec.chu, ...viec.van, ...viec.tieng].length ? (
            <div className="hom-nay-ds">
              {viec.chu.map((c) => <button key={`c-${c}`} type="button" className="hom-nay-the chu" onClick={() => doc(tenAm(c))}>{c}</button>)}
              {viec.van.map((v) => <button key={`v-${v}`} type="button" className="hom-nay-the van" onClick={() => doc(v)}>{v}</button>)}
              {viec.tieng.map((t) => <button key={`t-${t}`} type="button" className="hom-nay-the tieng" onClick={() => doc(t)}>{t}</button>)}
            </div>
          ) : <p className="ghi-chu-nmo">Con học xong một bài, chữ con gặp sẽ hiện ở đây.</p>}
        </section>
      )}
      {quaVuaMua && (
        <HopThoai nhan="Phần thưởng" dong={() => setQuaVuaMua(undefined)}>
          <p style={{ fontSize: 72, textAlign: 'center', margin: 0 }}>{quaVuaMua}</p>
          <p className="sao-box">Quà của con!</p>
        </HopThoai>
      )}
    </main>
  )
}
