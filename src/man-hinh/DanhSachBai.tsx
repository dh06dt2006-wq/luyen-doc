import { doc } from '../am-thanh.ts'
import type { DuLieuApp } from '../du-lieu.ts'
import { useCaiDat } from '../logic/cai-dat.ts'
import { baiDaMo, loiChuaMo } from '../logic/lo-trinh.ts'
import { useTienDo } from '../logic/tien-do.ts'
import { KhungMan, type Di } from './chung.tsx'

/**
 * Module 3: danh sách bài. Bài đã xong có ✓, bài kế tiếp sáng lên, bài sau đó khoá
 * (ba mẹ tắt "Học theo lộ trình" thì mở hết).
 */
export function DanhSachBai(props: { dl: DuLieuApp; di: Di; moBai: (bai: number) => void }) {
  const td = useTienDo()
  const { hocTheoLoTrinh } = useCaiDat()
  const bai = props.dl.loTrinh[td.loTrinh] ?? Object.values(props.dl.loTrinh)[0] ?? []
  return (
    <KhungMan di={props.di} tieuDe="Bài học">
      <section className="luoi-bai">
        {bai.map((b) => {
          const xong = b.bai <= td.baiDaXong
          const dangHoc = b.bai === td.baiDaXong + 1
          const khoa = !baiDaMo(b.bai, td.baiDaXong, hocTheoLoTrinh)
          const nhan = [...new Set([...b.chuMoi, ...b.amDauMoi.filter((a) => a.length > 1), ...b.vanMoi.filter((v) => v.length > 1)])].join(' ') || b.vanMoi.join(' ')
          return (
            <button key={b.bai} type="button" aria-disabled={khoa} aria-label={`Bài ${b.bai}: ${b.ten}${khoa ? ' (chưa mở)' : ''}`}
              className={`o-bai ${xong ? 'xong' : ''} ${dangHoc ? 'dang-hoc' : ''} ${khoa ? 'chua-mo-lt' : ''}`}
              onClick={() => { if (khoa) { doc(loiChuaMo(td.baiDaXong + 1)); return } doc(`Bài ${b.bai}`); props.moBai(b.bai) }}>
              <span className="so-bai">{b.bai}</span>
              <span className="chu-bai">{nhan}</span>
              <span className="dau-bai" aria-hidden>{xong ? '✓' : khoa ? '🔒' : '▶'}</span>
            </button>
          )
        })}
      </section>
    </KhungMan>
  )
}
