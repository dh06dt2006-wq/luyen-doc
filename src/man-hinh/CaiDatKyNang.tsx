import '../ky-nang.css'
import { useLayoutEffect, useState } from 'react'
import { datCaiDat, useCaiDat } from '../logic/cai-dat.ts'
import { cacKyNang, CAC_MUC_GIUP, CAC_NHOM, KY_NANG_BAT_SAN, NGAY_TU_LAM, tienDoCua, type KyNang, type TienDoKyNang } from '../logic/ky-nang.ts'
import { cungLoai, GIAY_QUAY_BUOC, khoaCuaBuoc, TOI_DA_BUOC, useCacDoan } from '../logic/nguoi-than.ts'
import { datBuocKyNang, useTienDo } from '../logic/tien-do.ts'
import { BieuTuong } from './BieuTuong.tsx'
import { MayQuay } from './NguoiThan.tsx'

/** Khu người lớn: chọn kỹ năng cho bé, bước đang tập, và xem các lượt gần nhất. */
export function CaiDatKyNang() {
  const { kyNangBat, giamHoatAnh } = useCaiDat()
  const [quay, setQuay] = useState<KyNang>()
  const co = useCacDoan()
  const td = useTienDo()
  const doi = (id: string, bat: boolean) => datCaiDat({ kyNangBat: bat ? [...kyNangBat, id] : kyNangBat.filter((x) => x !== id) })
  const tatCa = cacKyNang().map((k) => k.id)
  const daHet = tatCa.every((id) => kyNangBat.includes(id))
  if (quay) return <QuayBuoc kn={quay} co={co} ve={() => setQuay(undefined)} />
  return (
    <>
      <p>Bé chỉ thấy các việc đang bật. Nên bật 1 đến 3 việc một lúc, bé vững rồi hãy thêm. Đang bật: <b>{kyNangBat.length}</b> trên {tatCa.length} việc.</p>
      <button type="button" className="nut-phu" onClick={() => datCaiDat({ kyNangBat: daHet ? [...KY_NANG_BAT_SAN] : tatCa })}>{daHet ? 'Chỉ bật 3 việc đầu' : 'Bật tất cả'}</button>
      <p className="ghi-chu-nmo">Mỗi lượt ba mẹ ghi: {CAC_MUC_GIUP.map((m) => `${m.hinh} ${m.ten.toLowerCase()}`).join(' · ')}.</p>
      {giamHoatAnh && <p className="ghi-chu-nmo">Máy đang bật <b>Giảm hoạt ảnh</b> (Cài đặt cho bé) nên hình trong phim mẫu đứng yên. Tắt đi để hình cử động.</p>}
      {CAC_NHOM.map((n) => (
        <section key={n.id}>
          <h2>{n.ten}</h2>
          {n.id === 'an-toan' && <p className="ghi-chu-nmo"><b>App chỉ giúp bé làm quen.</b> Bé cần tập ngoài đời nhiều lần với ba mẹ. Làm được trong app không có nghĩa là bé đã an toàn khi ở một mình.</p>}
          <div className="nhom-cai-dat">
            {cacKyNang().filter((k) => k.nhom === n.id).map((k) => (
              <MotViec key={k.id} kn={k} t={td.kyNang[k.id]} bat={kyNangBat.includes(k.id)} cuoiCung={kyNangBat.length === 1} doi={(b) => doi(k.id, b)} soVideo={k.buoc.filter((b) => co.has(khoaCuaBuoc(k.id, b.id))).length} quay={() => setQuay(k)} />
            ))}
          </div>
        </section>
      ))}
    </>
  )
}

function MotViec(props: { kn: KyNang; t?: TienDoKyNang; bat: boolean; cuoiCung: boolean; doi: (bat: boolean) => void; soVideo: number; quay: () => void }) {
  const { kn, bat } = props
  const t = tienDoCua(kn, props.t)
  const id = `kn-${kn.id}`
  return (
    <>
      <div className="hang-cai-dat">
        <label htmlFor={id}>{kn.ten}</label>
        <input id={id} type="checkbox" checked={bat} disabled={bat && props.cuoiCung} onChange={(e) => props.doi(e.target.checked)} />
      </div>
      {bat && kn.cach === 'tu-cuoi' && (
        <div className="hang-cai-dat">
          <label htmlFor={`${id}-buoc`}>Bé làm từ bước</label>
          <select id={`${id}-buoc`} value={t.buoc} onChange={(e) => datBuocKyNang(kn.id, Number(e.target.value))}>
            {kn.buoc.map((b, i) => <option key={b.id} value={i}>{i + 1}. {b.ten}</option>)}
          </select>
        </div>
      )}
      {bat && kn.cach !== 'bang' && (
        <button type="button" className="hang-muc" onClick={props.quay}>
          <span className="ten-muc">Quay video mẫu của nhà mình{props.soVideo > 0 && ` (${props.soVideo}/${kn.buoc.length} bước)`}</span>
          <span className="mui-muc" aria-hidden><BieuTuong ten="lui" /></span>
        </button>
      )}
      {(bat || t.luot.length > 0) && (
        <p className="ghi-chu-nmo">
          {t.xong ? 'Bé đã tự làm được cả việc này.' : t.luot.length ? `Tự làm ${t.ngayTuLam.length} trên ${NGAY_TU_LAM} ngày.` : 'Chưa tập lần nào.'}
          {t.luot.length > 0 && <> Các lượt gần nhất: <span className="kn-nl-tien" role="img" aria-label={t.luot.slice(-10).map((l) => CAC_MUC_GIUP.find((m) => m.id === l.muc)!.ten).join(', ')}>{t.luot.slice(-10).map((l) => CAC_MUC_GIUP.find((m) => m.id === l.muc)!.hinh).join('')}</span></>}
        </p>
      )}
    </>
  )
}

/** Ba mẹ quay từng bước ở nhà: bé thấy đúng bồn rửa, đúng người nhà mình. Bước chưa quay vẫn dùng hình vẽ. */
function QuayBuoc(props: { kn: KyNang; co: Set<string>; ve: () => void }) {
  const { kn, co } = props
  const [buoc, setBuoc] = useState<string>()
  useLayoutEffect(() => { window.scrollTo(0, 0) }, [])
  const dang = kn.buoc.find((b) => b.id === buoc)
  return (
    <>
      <h2>Video mẫu: {kn.ten}</h2>
      <p>Chọn một bước, quay tối đa {GIAY_QUAY_BUOC} giây hoặc lấy video có sẵn. Bé sẽ xem đoạn đó thay cho hình vẽ. Bước nào chưa quay vẫn dùng hình vẽ.</p>
      <p className="ghi-chu-nmo">{kn.id === 'di-ve-sinh' ? 'Bước đi vệ sinh chỉ nên quay đồ vật như bồn cầu, nút giật nước, đừng quay lúc bé thay đồ. ' : ''}Phim chiếu không tiếng để bé nghe rõ lời app đọc. Video chỉ nằm trên máy này, không gửi đi đâu. Đang có {cungLoai(co, khoaCuaBuoc('', '')).length}/{TOI_DA_BUOC} đoạn.</p>
      <div className="nhom-cai-dat">
        {kn.buoc.map((b, i) => (
          <button key={b.id} type="button" className="hang-muc" aria-pressed={buoc === b.id} onClick={() => setBuoc(b.id)}>
            <span className="ten-muc">{i + 1}. {b.ten}</span>
            {co.has(khoaCuaBuoc(kn.id, b.id)) && <span className="dau-chon" role="img" aria-label="đã quay"><BieuTuong ten="xong" /></span>}
          </button>
        ))}
      </div>
      {dang && <MayQuay key={dang.id} sau khoa={khoaCuaBuoc(kn.id, dang.id)} tieuDe={dang.ten} dan="Quay gần tay hoặc người đang làm, đủ sáng, chỉ một động tác." noiXem="Kỹ năng sống" giay={GIAY_QUAY_BUOC} toiDa={TOI_DA_BUOC} daCo={co.has(khoaCuaBuoc(kn.id, dang.id))} />}
      <button type="button" className="nut-phu" onClick={props.ve}>Về danh sách việc</button>
    </>
  )
}
