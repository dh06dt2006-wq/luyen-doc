import { useEffect, useMemo } from 'react'
import { doc } from '../am-thanh.ts'
import type { DuLieuApp } from '../du-lieu.ts'
import { amDeTim, nhiemVuNgoai } from '../logic/gio-hoc.ts'
import { useTienDo } from '../logic/tien-do.ts'
import type { Di } from './chung.tsx'
import { BieuTuong } from './BieuTuong.tsx'

/**
 * Hết giờ học: màn hình nghỉ. Chỉ người lớn (qua cổng) mới cho học thêm.
 * Montessori PR 1: lúc nghỉ bé có "nhiệm vụ ngoài màn hình": đi tìm đồ vật có âm vừa học
 * và một việc vận động, để bài học nối với đồ vật thật và bé được rời màn hình.
 */
export function Nghi(props: { di: Di; dl: DuLieuApp; nghiDen: number }) {
  const td = useTienDo()
  const dsBai = props.dl.loTrinh[td.loTrinh] ?? Object.values(props.dl.loTrinh)[0] ?? []
  const nv = useMemo(() => nhiemVuNgoai(amDeTim(props.dl, dsBai, td.baiDaXong)), [props.nghiDen])
  // Lý do nghỉ (bản lưu cũ chưa có: nghỉ lâu hơn một lần nghỉ thường → đã học đủ giờ cả ngày).
  const lyDo = td.lyDoNghi ?? (props.nghiDen - Date.now() > (td.phutNghi + 1) * 60_000 ? 'ngay' : 'phien')
  const caNgay = lyDo !== 'phien'
  const loiNghi = lyDo === 'khung' ? 'Bây giờ chưa phải giờ học. Lát nữa mình học nha.'
    : lyDo === 'ngay' ? 'Hôm nay con học đủ rồi. Mai mình học tiếp nha.' : 'Mình nghỉ mắt một chút nhé.'
  const docNhiemVu = () => doc(['Con giỏi lắm!', loiNghi, 'Bây giờ con làm việc này nhé', ...nv.loi])
  useEffect(() => { docNhiemVu() }, [props.nghiDen])
  const gio = new Date(props.nghiDen).toLocaleTimeString('vi', { hour: '2-digit', minute: '2-digit' })
  return (
    <main className="man nghi">
      <p className="bieu-tuong-nghi" aria-hidden>{caNgay ? '🌙😴' : '🌳🏃'}</p>
      <p className="loi-nghi">{lyDo === 'khung' ? 'Giờ này chưa học nhé!' : caNgay ? 'Hôm nay con học đủ rồi!' : 'Con giỏi lắm! Nghỉ mắt nhé.'}</p>
      <ul className="nhiem-vu-ngoai" aria-label="Việc con làm lúc nghỉ">
        {nv.dong.map((d) => (
          <li key={d.chu}><span aria-hidden>{d.hinh}</span> {d.chu}</li>
        ))}
      </ul>
      <button type="button" className="nut-tron" aria-label="Nghe lại" onClick={docNhiemVu}><BieuTuong ten="loa" /></button>
      <p className="ghi-chu-nho">{new Date(props.nghiDen).toDateString() !== new Date().toDateString() ? `Mai học tiếp lúc ${gio}.` : `Học tiếp lúc ${gio}.`}</p>
      <button type="button" className="nut-tron nho" aria-label="Dành cho người lớn" onClick={() => props.di('cong')}><BieuTuong ten="cai-dat" /></button>
    </main>
  )
}
