/**
 * Người thân nói mẫu: đoạn video ngắn ba mẹ, ông bà quay lúc nói một âm hay một tiếng,
 * bé xem trong Tập phát âm thay cho khuôn mặt vẽ. Chỉ lưu trong IndexedDB của máy này,
 * dùng chung cho các bé; không đồng bộ, không gửi đi đâu.
 */
import { useEffect, useState } from 'react'
import { idbDel, idbGet, idbKeys, idbSet } from '../lib/idb.ts'

const TIEN_TO = 'nguoi-than:'
/** Mỗi đoạn khoảng nửa MB: 50 đoạn chừng 30 MB, đủ dùng mà không chiếm hết chỗ của máy. */
export const TOI_DA_DOAN = 50
export const GIAY_QUAY = 5

/** Để thẳng thành mảng byte như kho-thu-am.ts, không lưu Blob. */
interface DoanLuu { du: ArrayBuffer; loai: string; luc: number }

export const khoaCuaAm = (chu: string): string => `am:${chu}`
export const khoaCuaTieng = (tieng: string): string => `tieng:${tieng.normalize('NFC').toLowerCase()}`

const nghe = new Set<() => void>()
const bao = () => nghe.forEach((f) => f())

export async function cacDoan(): Promise<Set<string>> {
  try { return new Set((await idbKeys(TIEN_TO)).map((k) => k.slice(TIEN_TO.length))) } catch { return new Set() }
}

/** Trả về false khi đã đủ số đoạn (thay đoạn cũ thì luôn được). */
export async function luuDoan(khoa: string, video: Blob): Promise<boolean> {
  const co = await cacDoan()
  if (!co.has(khoa) && co.size >= TOI_DA_DOAN) return false
  await idbSet(TIEN_TO + khoa, { du: await video.arrayBuffer(), loai: video.type, luc: Date.now() } satisfies DoanLuu)
  bao()
  return true
}

export async function xoaDoan(khoa: string): Promise<void> {
  await idbDel(TIEN_TO + khoa)
  bao()
}

export async function layDoan(khoa: string): Promise<Blob | undefined> {
  const d = await idbGet<DoanLuu>(TIEN_TO + khoa)
  return d && new Blob([d.du], { type: d.loai })
}

/** Khoá của các đoạn đang có, tự cập nhật khi thêm, xoá. */
export function useCacDoan(): Set<string> {
  const [ds, setDs] = useState<Set<string>>(new Set())
  useEffect(() => {
    let song = true
    const nap = () => { cacDoan().then((x) => { if (song) setDs(x) }) }
    nap()
    nghe.add(nap)
    return () => { song = false; nghe.delete(nap) }
  }, [])
  return ds
}

/** Địa chỉ để phát một đoạn; undefined khi không có hoặc chưa đọc xong. */
export function useDoan(khoa: string | undefined): string | undefined {
  const [url, setUrl] = useState<{ khoa: string; url: string }>()
  useEffect(() => {
    if (!khoa) return
    let u: string | undefined
    let song = true
    layDoan(khoa).then((b) => { if (b && song) { u = URL.createObjectURL(b); setUrl({ khoa, url: u }) } }).catch(() => {})
    return () => { song = false; setUrl(undefined); if (u) URL.revokeObjectURL(u) }
  }, [khoa])
  return url?.khoa === khoa ? url?.url : undefined
}
