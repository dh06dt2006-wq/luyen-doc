import '../ky-nang.css'
import { datCaiDat, useCaiDat } from '../logic/cai-dat.ts'
import { cacKyNang, CAC_MUC_GIUP, CAC_NHOM, KY_NANG_BAT_SAN, NGAY_TU_LAM, tienDoCua, type KyNang, type TienDoKyNang } from '../logic/ky-nang.ts'
import { datBuocKyNang, useTienDo } from '../logic/tien-do.ts'

/** Khu người lớn: chọn kỹ năng cho bé, bước đang tập, và xem các lượt gần nhất. */
export function CaiDatKyNang() {
  const { kyNangBat } = useCaiDat()
  const td = useTienDo()
  const doi = (id: string, bat: boolean) => datCaiDat({ kyNangBat: bat ? [...kyNangBat, id] : kyNangBat.filter((x) => x !== id) })
  const tatCa = cacKyNang().map((k) => k.id)
  const daHet = tatCa.every((id) => kyNangBat.includes(id))
  return (
    <>
      <p>Bé chỉ thấy các việc đang bật. Nên bật 1 đến 3 việc một lúc, bé vững rồi hãy thêm. Đang bật: <b>{kyNangBat.length}</b> trên {tatCa.length} việc.</p>
      <button type="button" className="nut-phu" onClick={() => datCaiDat({ kyNangBat: daHet ? [...KY_NANG_BAT_SAN] : tatCa })}>{daHet ? 'Chỉ bật 3 việc đầu' : 'Bật tất cả'}</button>
      <p className="ghi-chu-nmo">Mỗi lượt ba mẹ ghi: {CAC_MUC_GIUP.map((m) => `${m.hinh} ${m.ten.toLowerCase()}`).join(' · ')}.</p>
      {CAC_NHOM.map((n) => (
        <section key={n.id}>
          <h2>{n.ten}</h2>
          {n.id === 'an-toan' && <p className="ghi-chu-nmo"><b>App chỉ giúp bé làm quen.</b> Bé cần tập ngoài đời nhiều lần với ba mẹ. Làm được trong app không có nghĩa là bé đã an toàn khi ở một mình.</p>}
          <div className="nhom-cai-dat">
            {cacKyNang().filter((k) => k.nhom === n.id).map((k) => (
              <MotViec key={k.id} kn={k} t={td.kyNang[k.id]} bat={kyNangBat.includes(k.id)} cuoiCung={kyNangBat.length === 1} doi={(b) => doi(k.id, b)} />
            ))}
          </div>
        </section>
      ))}
    </>
  )
}

function MotViec(props: { kn: KyNang; t?: TienDoKyNang; bat: boolean; cuoiCung: boolean; doi: (bat: boolean) => void }) {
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
      {(bat || t.luot.length > 0) && (
        <p className="ghi-chu-nmo">
          {t.xong ? 'Bé đã tự làm được cả việc này.' : t.luot.length ? `Tự làm ${t.ngayTuLam.length} trên ${NGAY_TU_LAM} ngày.` : 'Chưa tập lần nào.'}
          {t.luot.length > 0 && <> Các lượt gần nhất: <span className="kn-nl-tien" role="img" aria-label={t.luot.slice(-10).map((l) => CAC_MUC_GIUP.find((m) => m.id === l.muc)!.ten).join(', ')}>{t.luot.slice(-10).map((l) => CAC_MUC_GIUP.find((m) => m.id === l.muc)!.hinh).join('')}</span></>}
        </p>
      )}
    </>
  )
}
