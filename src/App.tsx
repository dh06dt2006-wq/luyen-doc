import { useEffect, useMemo, useState } from 'react'
import { ghep, type LyDo } from './engine/ghep.ts'
import type { ThanhId } from './engine/thanh.ts'
import { taiDuLieu, type DuLieuApp } from './du-lieu.ts'

/**
 * Giai đoạn 0: trang "Thử ghép" để người lớn kiểm tra dữ liệu và engine.
 * Giao diện cho bé (Module 1–4) làm ở các giai đoạn sau.
 */
const LOI_NHAC: Record<LyDo, string> = {
  c_truoc_i_e_ee: 'Trước i, e, ê phải dùng k, gh, ngh.',
  k_chi_truoc_i_e_ee: 'k, gh, ngh chỉ đứng trước i, e, ê.',
  c_truoc_am_dem: 'Vần này đi với qu, không đi với c.',
  qu_van_khong_hop: 'qu không đi với vần này.',
  gi_ia: 'Với gi, dùng vần khác để khỏi trùng chữ.',
  thanh_van_tac: 'Vần tận cùng p, t, c, ch chỉ có dấu sắc hoặc nặng.',
  y_sau_phu_am: 'Sau phụ âm viết i, không viết y.',
}

export function App() {
  const [duLieu, setDuLieu] = useState<DuLieuApp>()
  const [loi, setLoi] = useState<string>()
  const [amDau, setAmDau] = useState('b')
  const [van, setVan] = useState('a')
  const [thanh, setThanh] = useState<ThanhId>('huyen')

  useEffect(() => {
    taiDuLieu().then(setDuLieu, (e: Error) => setLoi(e.message))
  }, [])

  const ketQua = useMemo(() => {
    const v = duLieu?.van.find((x) => x.van === van)
    if (!duLieu || !v) return undefined
    return ghep(amDau, v, thanh, { kieuDatDau: duLieu.kieuDatDau })
  }, [duLieu, amDau, van, thanh])

  if (loi) return <main className="trang"><p>{loi}</p></main>
  if (!duLieu) return <main className="trang"><p>Đang tải…</p></main>

  return (
    <main className="trang">
      <h1>Luyện Đọc · Thử ghép</h1>
      <p className="ghi-chu">
        Trang kiểm tra dữ liệu cho người lớn. {duLieu.tieng.length.toLocaleString('vi')} tiếng đúng chính tả từ{' '}
        {duLieu.amDau.length - 1} âm đầu, {duLieu.van.length} vần, 6 thanh.
      </p>

      <div className="lan-ghep">
        <Lan ten="Âm đầu" chon={amDau} doi={setAmDau}
          luaChon={duLieu.amDau.map((a) => ({ id: a.am, nhan: a.am || '∅' }))} />
        <Lan ten="Vần" chon={van} doi={setVan}
          luaChon={duLieu.van.map((v) => ({ id: v.van, nhan: v.van }))} />
        <Lan ten="Thanh" chon={thanh} doi={(t) => setThanh(t as ThanhId)}
          luaChon={duLieu.thanh.map((t) => ({ id: t.id, nhan: t.ten }))} />
      </div>

      <section className={`ket-qua ${ketQua?.hopLe ? 'dung' : 'chua'}`} aria-live="polite">
        {ketQua?.hopLe ? (
          <span className="tieng">{ketQua.tieng}</span>
        ) : ketQua ? (
          <>
            <span className="nhac">{LOI_NHAC[ketQua.lyDo]}</span>
            <span className="goi-y">
              Gợi ý: đổi {ketQua.goiY.lan === 'amDau' ? 'âm đầu' : ketQua.goiY.lan === 'van' ? 'vần' : 'thanh'}
              {ketQua.goiY.amDau && ` sang "${ketQua.goiY.amDau}"`}
              {ketQua.goiY.van && ` sang "${ketQua.goiY.van}"`}
            </span>
          </>
        ) : null}
      </section>
    </main>
  )
}

function Lan(props: { ten: string; chon: string; doi: (id: string) => void; luaChon: { id: string; nhan: string }[] }) {
  return (
    <fieldset className="lan">
      <legend>{props.ten}</legend>
      <div className="o-chon">
        {props.luaChon.map((o) => (
          <button key={o.id} type="button" className={o.id === props.chon ? 'dang-chon' : ''}
            aria-pressed={o.id === props.chon} onClick={() => props.doi(o.id)}>
            {o.nhan}
          </button>
        ))}
      </div>
    </fieldset>
  )
}
