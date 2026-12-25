/**
 * Tải sẵn toàn bộ ảnh thật để bé học khi không có mạng. Phần còn lại của app (bài học, truyện,
 * trò chơi) đã được service worker giữ từ lần mở đầu; riêng kho ảnh nặng nên bình thường
 * mở chủ đề nào mới tải chủ đề đó (vite.config.ts, cache CACHE_ANH).
 */

/** Trùng `cacheName` của kho ảnh trong vite.config.ts. */
export const CACHE_ANH = 'anh-nhin-hinh'

export interface TepAnh { duong: string; byte: number }

/** Danh sách ảnh và cỡ từng ảnh, sinh lúc build (scripts/build-data.ts). */
export async function dsAnh(): Promise<TepAnh[]> {
  const r = await fetch(`${import.meta.env.BASE_URL}data/anh.json`)
  if (!r.ok) throw new Error(`Không tải được danh sách ảnh (${r.status})`)
  return ((await r.json()) as [string, number][]).map(([d, byte]) => ({ duong: `${import.meta.env.BASE_URL}anh/${d}`, byte }))
}

export const coTheTaiSan = (): boolean => typeof caches !== 'undefined'

export async function anhDaCo(): Promise<Set<string>> {
  const c = await caches.open(CACHE_ANH)
  return new Set((await c.keys()).map((r) => decodeURIComponent(new URL(r.url).pathname)))
}

export const tongByte = (ds: readonly TepAnh[]): number => ds.reduce((n, t) => n + t.byte, 0)
export const doMB = (byte: number): string => `${(byte / 1e6).toLocaleString('vi-VN', { maximumFractionDigits: byte < 1e7 ? 1 : 0 })} MB`

/** Tải một ảnh và cất vào cache. */
async function taiMot(t: TepAnh, tin?: AbortSignal): Promise<void> {
  const r = await fetch(t.duong, { signal: tin })
  if (!r.ok || !r.headers.get('content-type')?.startsWith('image/')) throw new Error(`Không tải được ${t.duong}`)
  await (await caches.open(CACHE_ANH)).put(t.duong, r)
}

/**
 * Tải các ảnh còn thiếu, `song` ảnh một lúc. Ảnh lỗi thử lại một lần; lỗi liền 5 ảnh thì coi như
 * mất mạng và dừng. Trả về số ảnh chưa tải được.
 */
export async function taiNhieu(
  ds: readonly TepAnh[], bao: (t: TepAnh) => void, tin?: AbortSignal, tai: typeof taiMot = taiMot, song = 5,
): Promise<number> {
  const cho = ds.map((t) => ({ t, lan: 0 }))
  let xong = 0
  let loiLien = 0
  const tho = async () => {
    while (cho.length && loiLien < 5 && !tin?.aborted) {
      const x = cho.shift()!
      try {
        await tai(x.t, tin)
        xong++
        loiLien = 0
        bao(x.t)
      } catch {
        loiLien++
        if (++x.lan < 2) cho.push(x)
      }
    }
  }
  await Promise.all(Array.from({ length: song }, tho))
  return ds.length - xong
}
