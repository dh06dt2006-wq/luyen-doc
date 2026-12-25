/**
 * Bản thử "nghe bé đọc cả câu": so lời máy nghe được với câu, theo từng chữ.
 * Mục đích là đo xem máy nghe trẻ nhỏ đọc tiếng Việt có đủ tin được không trước khi làm thật:
 * thử SO_CAU câu, ba mẹ chấm từng câu, máy phải cùng ý ba mẹ ở ít nhất CAN_DUNG câu.
 */
import type { BaiHoc, Tieng } from '../engine/noi-dung.ts'
import { baiCuaCau } from './doc-roi-lam.ts'
import { boThanh, tachTu } from './nghe-be.ts'
import { tron, type Rng } from './tro-choi.ts'

export const SO_CAU = 10
export const CAN_DUNG = 8

/**
 * Các chữ nghe thêm được, tính từ những chữ chưa có trong `da` (mảng đúng/sai theo từng chữ của câu).
 * Khớp theo đúng thứ tự (dãy con chung dài nhất, ưu tiên chữ đứng trước), nên câu có chữ lặp
 * ("bà bế bà") không bị tô nhầm chữ sau. `da` phải là trạng thái lúc bắt đầu lượt nghe, vì máy
 * trả lại cả lời từ đầu lượt mỗi khi nghe thêm.
 */
export function khopTungChu(chu: string[], da: readonly boolean[], nghe: string[], de: boolean): boolean[] {
  const chuan = (w: string) => (de ? boThanh(w) : w)
  const con = chu.map((_, i) => i).filter((i) => !da[i])
  const dich = con.map((i) => chuan(chu[i]))
  const ra = [...da]
  for (const cau of nghe) {
    const tu = tachTu(cau).map(chuan)
    const dp = Array.from({ length: dich.length + 1 }, () => new Array<number>(tu.length + 1).fill(0))
    for (let i = dich.length - 1; i >= 0; i--) for (let j = tu.length - 1; j >= 0; j--) {
      dp[i][j] = dich[i] === tu[j] ? 1 + dp[i + 1][j + 1] : Math.max(dp[i + 1][j], dp[i][j + 1])
    }
    for (let i = 0, j = 0; i < dich.length && j < tu.length;) {
      if (dich[i] === tu[j]) { ra[con[i]] = true; i++; j++ }
      else if (dp[i][j + 1] >= dp[i + 1][j]) j++
      else i++
    }
  }
  return ra
}

/** Câu để thử: 3 đến 6 chữ, ưu tiên câu bé đã học đủ chữ, chưa đủ thì thêm câu dễ nhất kế tiếp. */
export function chonCauThu(cau: readonly string[], loTrinh: BaiHoc[], traCuu: Map<string, Tieng>, baiDaXong: number, rng: Rng = Math.random): string[] {
  const ds = cau.flatMap((c) => {
    const n = c.split(/\s+/).length
    const bai = n >= 3 && n <= 6 ? baiCuaCau({ cau: c }, loTrinh, traCuu) : undefined
    return bai === undefined ? [] : [{ c, bai }]
  })
  const mo = tron(ds.filter((x) => x.bai <= baiDaXong), rng)
  const them = ds.filter((x) => x.bai > baiDaXong).sort((a, b) => a.bai - b.bai)
  return [...mo, ...them].slice(0, SO_CAU).map((x) => x.c)
}

export interface KetQuaCau {
  cau: string
  /** Ba mẹ chấm: bé đọc đúng cả câu. */
  beDung: boolean
  /** Máy nghe đủ mọi chữ, không phải đọc giúp; bỏ qua dấu thanh. */
  mayDung: boolean
  /** Như trên nhưng tính cả dấu thanh. */
  mayDungThanh: boolean
}

export function tongKet(ds: readonly KetQuaCau[]) {
  const khop = ds.filter((k) => k.mayDung === k.beDung).length
  return {
    khop,
    khopThanh: ds.filter((k) => k.mayDungThanh === k.beDung).length,
    /** Bé đọc đúng mà máy không nhận: kiểu sai làm bé nản nhất. */
    choSaiOan: ds.filter((k) => k.beDung && !k.mayDung).length,
    dat: ds.length >= SO_CAU && khop >= CAN_DUNG,
  }
}
