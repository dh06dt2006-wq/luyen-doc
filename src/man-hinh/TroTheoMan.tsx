import { useMemo, useState, type ReactNode } from 'react'
import { dungDoc } from '../am-thanh.ts'
import type { DuLieuApp } from '../du-lieu.ts'
import { SO_CAU_BANG_CHU, taoKho, XUONG_BANG_CHU, XUONG_TRO, type ManTro, type TroChon } from '../logic/level-tro.ts'
import { BangChuDiDong } from './BangChuDiDong.tsx'
import { ChoiChon } from './ChoiChon.tsx'
import { ChonMan } from './ChonMan.tsx'
import { NutVeGhepVan, type Di } from './chung.tsx'
import { DocTu, TachTieng, ThangChu, TimVan } from './LuyenVan.tsx'
import { MatKhoi } from './MayGhepMan.tsx'
import { NgheTim } from './NgheTim.tsx'
import { TroAm } from './TroAm.tsx'

type Tro = TroChon | 'bang-chu'
type ManCu = { dl: DuLieuApp; di: Di; lui: () => void }

/**
 * Các trò luyện chia màn. `them`: cách chơi cũ (theo bài bé đang học, hay trộn mọi chữ),
 * vẫn vào được bằng nút cuối trang chọn màn.
 */
const TRO: Record<Tro, { ten: string; ghepVan?: boolean; them: { ten: string; hinh: string; man: (p: ManCu) => ReactNode } }> = {
  'tach-tieng': { ten: 'Tách tiếng', ghepVan: true, them: { ten: 'Theo bài đang học', hinh: '📖', man: (p) => <TachTieng {...p} /> } },
  'thang-chu': { ten: 'Thang chữ', ghepVan: true, them: { ten: 'Theo bài đang học', hinh: '📖', man: (p) => <ThangChu {...p} /> } },
  'tim-van': { ten: 'Tìm vần', ghepVan: true, them: { ten: 'Theo bài đang học', hinh: '📖', man: (p) => <TimVan {...p} /> } },
  'doc-tu': { ten: 'Đọc từ và câu', ghepVan: true, them: { ten: 'Theo bài đang học', hinh: '📖', man: (p) => <DocTu {...p} /> } },
  'bang-chu': { ten: 'Bảng chữ di động', ghepVan: true, them: { ten: 'Tự ghép', hinh: '✋', man: (p) => <BangChuDiDong {...p} /> } },
  'tro-am': { ten: 'Trò chơi âm', them: { ten: 'Theo bài đang học', hinh: '📖', man: (p) => <TroAm {...p} /> } },
  'nghe-tim': { ten: 'Nghe và tìm', them: { ten: 'Chơi trộn', hinh: '🔀', man: (p) => <NgheTim {...p} phanBiet={false} /> } },
  'phan-biet': { ten: 'Phân biệt chữ', them: { ten: 'Chơi trộn', hinh: '🔀', man: (p) => <NgheTim {...p} phanBiet /> } },
}

export function TroTheoMan(props: { dl: DuLieuApp; di: Di; tro: Tro }) {
  const { dl, di, tro } = props
  const t = TRO[tro]
  const [dang, setDang] = useState<number | 'them'>()
  // Mỗi lần vào màn (kể cả chơi lại) là một lượt mới.
  const [luot, setLuot] = useState(0)
  const kho = useMemo(() => taoKho(dl), [dl])
  const vao = (m: number | 'them' | undefined) => { setDang(m); setLuot((n) => n + 1); scrollTo(0, 0) }
  const ve = () => { dungDoc(); vao(undefined) }

  if (dang === 'them') return t.them.man({ dl, di, lui: ve })
  const xuong = tro === 'bang-chu' ? XUONG_BANG_CHU : XUONG_TRO[tro]
  const ben = t.ghepVan ? <NutVeGhepVan di={di} /> : undefined

  if (typeof dang === 'number') {
    if (tro === 'bang-chu') {
      const man = XUONG_BANG_CHU.flatMap((x) => x.man).find((m) => m.id === dang)!
      return <BangChuDiDong key={luot} dl={dl} di={di} lui={ve} man={{ ...man, soCau: SO_CAU_BANG_CHU, vao }} />
    }
    const man = XUONG_TRO[tro].flatMap((x) => x.man).find((m) => m.id === dang)!
    return <ChoiChon key={luot} kho={kho} di={di} tro={tro} tieuDe={t.ten} man={man} ben={ben} ve={ve} vao={vao} />
  }
  return <ChonMan<{ id: number; ten: string; nhan: ManTro['nhan'] }> di={di} tieuDe={t.ten} tro={tro} xuong={xuong} ben={ben} vao={vao}
    mau={({ nhan }) => nhan.chu.map((c) => <b key={c} className={nhan.phan ? `mg-${nhan.phan}` : 'mg-thuong'}><MatKhoi phan={nhan.phan ?? 'van'} gt={c} /></b>)}
    them={{ ...t.them, vao: () => vao('them') }} />
}
