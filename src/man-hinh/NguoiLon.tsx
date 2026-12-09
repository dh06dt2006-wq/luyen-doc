import { useMemo, useState } from 'react'
import { coGiongViet } from '../am-thanh.ts'
import type { DuLieuApp } from '../du-lieu.ts'
import type { ThanhId } from '../engine/thanh.ts'
import { chayMayGhep } from '../logic/may-ghep.ts'
import { KhungMan, type Di } from './chung.tsx'

/** Khu người lớn: thông tin dữ liệu và công cụ thử ghép để kiểm tra. */
export function NguoiLon(props: { dl: DuLieuApp; di: Di }) {
  const { dl } = props
  const [amDau, setAmDau] = useState('b')
  const [van, setVan] = useState('an')
  const [thanh, setThanh] = useState<ThanhId>('huyen')
  const kq = useMemo(() => chayMayGhep(dl, amDau, van, thanh), [dl, amDau, van, thanh])

  return (
    <KhungMan di={props.di} tieuDe="Dành cho người lớn">
      <section className="nguoi-lon">
        <h2>Dữ liệu</h2>
        <ul>
          <li>{dl.chuCai.length} chữ cái, {dl.amDau.length - 1} âm đầu, {dl.van.length} vần, {dl.thanh.length} thanh</li>
          <li>{dl.tieng.length.toLocaleString('vi')} tiếng viết đúng chính tả; kiểu đặt dấu: {dl.kieuDatDau === 'moi' ? 'hoà, thuỷ' : 'hòa, thủy'}</li>
          <li>Lộ trình: {Object.keys(dl.loTrinh).join(', ')}</li>
          <li>Giọng đọc tiếng Việt trên máy này: {coGiongViet() ? 'có' : 'chưa thấy (cài giọng Tiếng Việt trong cài đặt máy để bé nghe được)'}</li>
        </ul>

        <h2>Thử ghép</h2>
        <div className="thu-ghep">
          <select aria-label="Âm đầu" value={amDau} onChange={(e) => setAmDau(e.target.value)}>
            {dl.amDau.map((a) => <option key={a.am} value={a.am}>{a.am || '(không)'}</option>)}
          </select>
          <select aria-label="Vần" value={van} onChange={(e) => setVan(e.target.value)}>
            {dl.van.map((v) => <option key={v.van} value={v.van}>{v.van}</option>)}
          </select>
          <select aria-label="Thanh" value={thanh} onChange={(e) => setThanh(e.target.value as ThanhId)}>
            {dl.thanh.map((t) => <option key={t.id} value={t.id}>{t.ten}</option>)}
          </select>
        </div>
        {kq?.hopLe && <p><strong className="tieng-vua">{kq.tieng}</strong> · đánh vần: {[...kq.nhipVan, ...kq.nhip].join(' – ')}</p>}
        {kq && !kq.hopLe && <p>Không ghép được ({kq.lyDo}). Lời nhắc cho bé: “{kq.loiNhac}”</p>}
      </section>
    </KhungMan>
  )
}
