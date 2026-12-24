import { doc } from '../am-thanh.ts'
import { useCaiDat } from '../logic/cai-dat.ts'
import { cacNgayDat, HUY_HIEU, huyHieuKeTiep, ngayKhoa, nhanCuaNgay, tuanNay, type NgayTrongTuan } from '../logic/chuyen-can.ts'
import { useTienDo } from '../logic/tien-do.ts'
import { KhungMan, type Di } from './chung.tsx'
import { BieuTuong } from './BieuTuong.tsx'

/** Một hàng 7 ô T2…CN: ngày đạt có nhãn dán, hôm nay có vòng tiến độ. */
export function HangTuan(props: { tuan: NgayTrongTuan[]; mucTieu: number; lon?: boolean; onClick?: () => void }) {
  const noiDung = props.tuan.map((d) => {
    const phanTram = Math.min(100, Math.round((100 * d.phut) / props.mucTieu))
    return (
      <span key={d.khoa} className={`o-ngay${d.dat ? ' dat' : ''}${d.laHomNay ? ' hom-nay' : ''}${d.chuaToi ? ' chua-toi' : ''}`}
        style={d.laHomNay && !d.dat ? { background: `conic-gradient(#f59e0b ${phanTram}%, #fff ${phanTram}%)` } : undefined}
        aria-label={`${d.thu}: ${d.dat ? 'đã đủ' : `${d.phut} phút`}`}>
        <span className="nhan" aria-hidden>{d.dat ? nhanCuaNgay(d.khoa) : ''}</span>
        <span className="thu">{d.thu}</span>
      </span>
    )
  })
  const lop = `hang-tuan${props.lon ? ' lon' : ''}`
  if (props.onClick) return <button type="button" className={lop} aria-label="Lịch chuyên cần" onClick={props.onClick}>{noiDung}</button>
  return <div className={lop}>{noiDung}</div>
}

/**
 * Lịch chuyên cần cho bé: tuần này, phút hôm nay và tủ huy hiệu.
 * Không có chuỗi bị đứt: huy hiệu tính theo tổng số ngày đã đạt.
 */
export function ChuyenCan(props: { di: Di }) {
  const td = useTienDo()
  const cd = useCaiDat()
  const tuan = tuanNay(td.phutTheoNgay, cd.mucTieuPhut)
  const homNay = td.phutTheoNgay[ngayKhoa()] ?? 0
  const soNgay = cacNgayDat(td.phutTheoNgay, cd.mucTieuPhut).length
  const keTiep = huyHieuKeTiep(soNgay)
  const loiHomNay = homNay >= cd.mucTieuPhut ? 'Hôm nay con học đủ rồi' : homNay > 0 ? `Hôm nay con đã học ${homNay} phút` : 'Hôm nay mình bắt đầu nhé'

  return (
    <KhungMan di={props.di} tieuDe="Lịch của con">
      <section className="chuyen-can">
        <HangTuan tuan={tuan} mucTieu={cd.mucTieuPhut} lon />
        <button type="button" className="dong-hom-nay" onClick={() => doc(loiHomNay)}>
          {homNay >= cd.mucTieuPhut ? `${nhanCuaNgay(ngayKhoa())} Hôm nay đủ rồi!` : `⏱️ Hôm nay ${homNay}/${cd.mucTieuPhut} phút`}
        </button>
        <h2>Huy hiệu</h2>
        <div className="tu-huy-hieu">
          {HUY_HIEU.map((h) => {
            const co = soNgay >= h.soNgay
            return (
              <button key={h.soNgay} type="button" className={`huy-hieu${co ? '' : ' khoa'}`} aria-label={h.ten}
                onClick={() => doc(co ? h.ten : `Còn ${h.soNgay - soNgay} ngày nữa`)}>
                <span aria-hidden>{co ? h.hinh : <BieuTuong ten="khoa" />}</span>
                <small>{h.soNgay} ngày</small>
              </button>
            )
          })}
        </div>
        <p className="ghi-chu-nmo">
          Đã học đủ {soNgay} ngày.{keTiep ? ` Thêm ${keTiep.soNgay - soNgay} ngày nữa là có ${keTiep.hinh}.` : ''}
        </p>
      </section>
    </KhungMan>
  )
}
