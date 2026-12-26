/**
 * Bài hát của nhà mình: ba mẹ gõ lời, chọn tệp nhạc có sẵn trong máy hoặc tự hát rồi thu, và chạm theo
 * để canh lời. Bài có tác giả vẫn dùng được cho riêng bé vì tất cả chỉ nằm trong IndexedDB của máy này:
 * không vào lớp nội dung ba mẹ, không đồng bộ, không xuất bản.
 */
import { useEffect, useState } from 'react'
import { idbDel, idbGet, idbKeys, idbSet } from '../lib/idb.ts'

const BAI = 'bai-hat-nha:'
const TIENG = 'bai-hat-tieng:'
export const NANG_TOI_DA = 20 * 1024 * 1024
export const TOI_DA_BAI = 30
export const PHUT_THU = 5

/** `hat`: bản có lời. `nen`: bản chỉ có nhạc, để karaoke. */
export type LoaiTieng = 'hat' | 'nen'
export interface BaiNha { id: string; ten: string; hinh: string; loi: string[]; luc: number; /** Giây bắt đầu từng câu; bản nào chưa có tiếng thì không có khoá. */ moc: Partial<Record<LoaiTieng, number[]>> }

const nghe = new Set<() => void>()
const bao = () => nghe.forEach((f) => f())
const khoaTieng = (id: string, loai: LoaiTieng) => `${TIENG}${id}:${loai}`

export async function cacBaiNha(): Promise<BaiNha[]> {
  const ds = await Promise.all((await idbKeys(BAI)).map((k) => idbGet<BaiNha>(k)))
  return ds.filter((b): b is BaiNha => !!b).sort((a, b) => a.luc - b.luc)
}

/** Mốc câu chỉ đúng với lời cũ: đổi số câu thì bỏ mốc để canh lại (tiếng vẫn giữ). */
export function mocSauKhiSua(cu: BaiNha | undefined, loi: readonly string[]): BaiNha['moc'] {
  if (!cu) return {}
  return cu.loi.length === loi.length ? cu.moc : Object.fromEntries(Object.keys(cu.moc).map((k) => [k, []]))
}

/** Bản này đã canh đủ câu, bé hát được. */
export const daCanh = (b: BaiNha, loai: LoaiTieng): boolean => !!b.moc[loai]?.length && b.moc[loai]!.length === b.loi.length

export async function luuBaiNha(b: BaiNha): Promise<void> {
  await idbSet(BAI + b.id, b)
  bao()
}

export async function luuTieng(b: BaiNha, loai: LoaiTieng, tep: Blob): Promise<void> {
  // Để thẳng thành mảng byte như kho-thu-am.ts, không lưu Blob.
  await idbSet(khoaTieng(b.id, loai), { du: await tep.arrayBuffer(), loai: tep.type })
  await luuBaiNha({ ...b, moc: { ...b.moc, [loai]: [] } })
}

export async function layTieng(id: string, loai: LoaiTieng): Promise<Blob | undefined> {
  const d = await idbGet<{ du: ArrayBuffer; loai: string }>(khoaTieng(id, loai))
  return d && new Blob([d.du], { type: d.loai })
}

export async function xoaTieng(b: BaiNha, loai: LoaiTieng): Promise<void> {
  await idbDel(khoaTieng(b.id, loai))
  const { [loai]: _, ...moc } = b.moc
  await luuBaiNha({ ...b, moc })
}

export async function xoaBaiNha(id: string): Promise<void> {
  await Promise.all([idbDel(BAI + id), idbDel(khoaTieng(id, 'hat')), idbDel(khoaTieng(id, 'nen'))])
  bao()
}

/** Các bài đang có, tự cập nhật; undefined khi chưa đọc xong. */
export function useBaiNha(): BaiNha[] | undefined {
  const [ds, setDs] = useState<BaiNha[]>()
  useEffect(() => {
    let song = true
    const nap = () => { cacBaiNha().then((x) => { if (song) setDs(x) }, () => { if (song) setDs([]) }) }
    nap()
    nghe.add(nap)
    return () => { song = false; nghe.delete(nap) }
  }, [])
  return ds
}
