import type { AmDau, BaiHoc, ChuCai, Thanh, Tieng, TuCoHinh, Van } from './engine/noi-dung.ts'
import type { KieuDatDau } from './engine/thanh.ts'
import type { CacLop } from './logic/lop-de.ts'

/** Dữ liệu do `npm run data` sinh ra ở public/data/noi-dung.json. */
export interface DuLieuApp {
  kieuDatDau: KieuDatDau
  chuCai: ChuCai[]
  amDau: AmDau[]
  van: Van[]
  thanh: Thanh[]
  loTrinh: Record<string, BaiHoc[]>
  tuCoHinh: TuCoHinh[]
  /** Từ ngữ thông dụng cho bé (content/tu-ngu.csv). */
  tuNgu: string[]
  /** Câu ngắn (content/cau.csv); bài đọc được tính lúc chạy theo tiến độ. */
  cau: string[]
  /** Tên các file trong public/am-thanh/ (thu âm thật). */
  fileAm: string[]
  /** Nội dung ba mẹ thêm, sửa, ẩn đã xuất bản (content/ba-me/, xem kho-noi-dung.ts). */
  baMe?: CacLop
  /** Giờ commit mà bản web này dựng từ đó, để biết web đã có lần đồng bộ nào. */
  luc?: number
  tieng: Tieng[]
}

export async function taiDuLieu(): Promise<DuLieuApp> {
  const res = await fetch(`${import.meta.env.BASE_URL}data/noi-dung.json`)
  if (!res.ok) throw new Error(`Không tải được dữ liệu (${res.status})`)
  return res.json()
}
