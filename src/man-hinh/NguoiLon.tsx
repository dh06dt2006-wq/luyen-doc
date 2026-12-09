import { useMemo, useState } from 'react'
import { coGiongViet } from '../am-thanh.ts'
import type { DuLieuApp } from '../du-lieu.ts'
import type { ThanhId } from '../engine/thanh.ts'
import { chayMayGhep } from '../logic/may-ghep.ts'
import { datBaiDaXong, datPhutMoiPhien, hetNghi, useTienDo, xoaTienDo } from '../logic/tien-do.ts'
import { KhungMan, type Di } from './chung.tsx'

/** Khu người lớn: thông tin dữ liệu và công cụ thử ghép để kiểm tra. */
export function NguoiLon(props: { dl: DuLieuApp; di: Di }) {
  const { dl } = props
  const [amDau, setAmDau] = useState('b')
  const [van, setVan] = useState('an')
  const [thanh, setThanh] = useState<ThanhId>('huyen')
  const kq = useMemo(() => chayMayGhep(dl, amDau, van, thanh), [dl, amDau, van, thanh])
  const td = useTienDo()
  const [xacNhanXoa, setXacNhanXoa] = useState(false)
  const dsBai = dl.loTrinh[td.loTrinh] ?? []

  const the = Object.entries(td.the)
  const dangQuen = the.filter(([, t]) => t.hop === 1 && t.sai > 0).sort(([, a], [, b]) => b.sai - a.sai).slice(0, 12)
  const daNho = the.filter(([, t]) => t.hop >= 3).length
  const tongDung = the.reduce((n, [, t]) => n + t.dung, 0)
  const tongSai = the.reduce((n, [, t]) => n + t.sai, 0)
  const bayNgay = [...Array(7)].map((_, i) => {
    const d = new Date(Date.now() - (6 - i) * 86_400_000).toISOString().slice(0, 10)
    return { ngay: d.slice(5).split('-').reverse().join('/'), phut: td.phutTheoNgay[d] ?? 0 }
  })

  return (
    <KhungMan di={props.di} tieuDe="Dành cho người lớn">
      <section className="nguoi-lon">
        <h2>Tiến độ của bé</h2>
        <ul>
          <li>Đã học xong {td.baiDaXong}/{dsBai.length} bài{td.baiDaXong < dsBai.length && dsBai[td.baiDaXong] ? `; bài tiếp theo: ${dsBai[td.baiDaXong].ten}` : ''}</li>
          <li>Trả lời đúng {tongDung + tongSai ? Math.round((100 * tongDung) / (tongDung + tongSai)) : 0}% ({tongDung} đúng, {tongSai} chưa đúng); {daNho} chữ/tiếng đã nhớ chắc (hộp 3 trở lên)</li>
          <li>Đang quên: {dangQuen.length ? dangQuen.map(([k]) => k.split(':')[1]).join(', ') : 'chưa có'}</li>
          <li>Phút học 7 ngày qua: {bayNgay.map((d) => `${d.ngay}: ${d.phut}`).join(' · ')}</li>
        </ul>
        <div className="hang-nut-nl">
          <label>Mở tới bài{' '}
            <select value={td.baiDaXong} onChange={(e) => datBaiDaXong(Number(e.target.value))}>
              {[0, ...dsBai.map((b) => b.bai)].map((n) => <option key={n} value={n}>{n === 0 ? 'chưa học' : `${n} (đã xong)`}</option>)}
            </select>
          </label>
          <label>Mỗi phiên học{' '}
            <select value={td.phutMoiPhien} onChange={(e) => datPhutMoiPhien(Number(e.target.value))}>
              {[5, 10, 15, 20, 30, 0].map((n) => <option key={n} value={n}>{n ? `${n} phút` : 'không giới hạn'}</option>)}
            </select>
          </label>
          {td.nghiDen > Date.now() && <button type="button" onClick={hetNghi}>Cho bé học tiếp</button>}
          <button type="button" onClick={() => { if (xacNhanXoa) { xoaTienDo(); setXacNhanXoa(false) } else setXacNhanXoa(true) }}>
            {xacNhanXoa ? 'Bấm lần nữa để xoá hết tiến độ' : 'Xoá tiến độ'}
          </button>
        </div>

        <h2>Dữ liệu</h2>
        <ul>
          <li>{dl.chuCai.length} chữ cái, {dl.amDau.length - 1} âm đầu, {dl.van.length} vần, {dl.thanh.length} thanh</li>
          <li>{dl.tieng.length.toLocaleString('vi')} tiếng viết đúng chính tả; kiểu đặt dấu: {dl.kieuDatDau === 'moi' ? 'hoà, thuỷ' : 'hòa, thủy'}</li>
          <li>Lộ trình: {Object.keys(dl.loTrinh).join(', ')}</li>
          <li>File thu âm thật: {dl.fileAm.length} (còn lại dùng giọng máy)</li>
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
