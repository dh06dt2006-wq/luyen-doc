import '../may-ghep.css'
import { type CSSProperties, type ReactNode } from 'react'
import { doc, rung } from '../am-thanh.ts'
import { useCaiDat } from '../logic/cai-dat.ts'
import { HUONG_DAN } from '../logic/huong-dan.ts'
import { loiChuaMo, moTheoThuTu } from '../logic/lo-trinh.ts'
import { khoaMan, type TroMan } from '../logic/level-ghep.ts'
import { useTienDo } from '../logic/tien-do.ts'
import { BieuTuong } from './BieuTuong.tsx'
import { KhungMan, type Di } from './chung.tsx'

/** Một xưởng (nhóm màn) trên màn chọn. Màn đánh số liền nhau từ 1. */
export interface XuongChon<M extends { id: number; ten: string }> { id: string; ten: string; hinh: string; mau: string; man: M[] }

/**
 * Màn chọn level dùng chung cho các trò luyện: mỗi xưởng một dải màu, mỗi màn một thẻ có số,
 * hình mẫu và sao. Màn sau mở khi xong màn trước (theo cài đặt học theo lộ trình).
 */
export function ChonMan<M extends { id: number; ten: string }>(props: {
  di: Di
  tieuDe: string
  tro: TroMan
  xuong: XuongChon<M>[]
  mau: (m: M) => ReactNode
  vao: (id: number) => void
  /** Nút ở góc phải đầu màn. */
  ben?: ReactNode
  /** Chế độ chơi thêm ở cuối trang (ghép tự do, theo bài đang học). */
  them?: { ten: string; hinh: string; vao: () => void }
}) {
  const { saoMan } = useTienDo()
  const theoLoTrinh = useCaiDat().hocTheoLoTrinh
  const tatCa = props.xuong.flatMap((x) => x.man)
  const saoCua = (m: M) => saoMan[khoaMan(props.tro, m.id)] ?? 0
  const mo = moTheoThuTu(tatCa, (m) => saoCua(m) > 0, theoLoTrinh)
  const tiep = tatCa.find((m) => !saoCua(m))?.id
  return (
    <KhungMan di={props.di} tieuDe={props.tieuDe} ben={props.ben}
      huongDan={{ hinh: HUONG_DAN[props.tieuDe]?.hinh, loi: ['Con chọn một màn để chơi nhé'] }}>
      <div className="mg-nha-may">
        {props.xuong.map((x) => (
          <section key={x.id} className="mg-xuong" style={{ '--mau-xuong': x.mau } as CSSProperties}>
            <button type="button" className="mg-bien" onClick={() => doc(x.ten)}><span aria-hidden>{x.hinh}</span> {x.ten}</button>
            <div className="mg-day">
              {x.man.map((m) => {
                const sao = saoCua(m)
                const daMo = mo[tatCa.indexOf(m)]
                return (
                  <button key={m.id} type="button"
                    className={`mg-the ${daMo ? '' : 'khoa'} ${sao ? 'xong' : ''} ${m.id === tiep && daMo ? 'tiep' : ''}`}
                    aria-label={`Màn ${m.id}: ${m.ten}. ${daMo ? (sao ? `${sao} trên 3 sao` : 'Chưa chơi') : 'Chưa mở'}`}
                    onClick={() => { if (daMo) props.vao(m.id); else { rung([20, 40, 20]); doc(loiChuaMo()) } }}>
                    <span className="mg-so">{m.id}</span>
                    <span className="mg-mau" aria-hidden>{props.mau(m)}</span>
                    <span className="mg-sao" aria-hidden>
                      {daMo ? [1, 2, 3].map((i) => <i key={i} className={i <= sao ? 'co' : ''}>★</i>) : <BieuTuong ten="khoa" />}
                    </span>
                  </button>
                )
              })}
            </div>
            <span className="mg-bang-chuyen" aria-hidden />
          </section>
        ))}
        {props.them && (
          <button type="button" className="mg-tu-do" onClick={() => { doc(props.them!.ten); props.them!.vao() }}>
            <span aria-hidden>{props.them.hinh}</span> {props.them.ten}
          </button>
        )}
      </div>
    </KhungMan>
  )
}
