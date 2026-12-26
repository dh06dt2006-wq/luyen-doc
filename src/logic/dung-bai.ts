/** Dựng bài hát thành file tiếng để phát: tìm bản thu từng tiếng trên máy, tách, hát theo nốt, đệm đàn. */
import { fileTieng } from '../am-thanh.ts'
import { TAN_SO_MAU, tachTieng, type TiengDaTach } from '../lib/giong-hat.ts'
import { phoiBai } from '../lib/phoi-nhac.ts'
import { sangWav } from '../lib/xu-ly-am.ts'
import { cachTim, type DongThoiGian } from './bai-hat.ts'

/** Tiếng đã tách, theo địa chỉ bản thu (ba mẹ thu lại thì địa chỉ đổi). */
const kho = new Map<string, Promise<TiengDaTach | undefined>>()

async function tach(url: string): Promise<TiengDaTach | undefined> {
  const du = await (await fetch(url)).arrayBuffer()
  // Ngữ cảnh offline ở đúng tần số mẫu: trình duyệt tự đổi tần số khi giải mã.
  const am = await new OfflineAudioContext(1, 1, TAN_SO_MAU).decodeAudioData(du)
  return tachTieng(am.getChannelData(0))
}

async function napGiong(tieng: readonly string[]): Promise<Map<string, TiengDaTach>> {
  const co = new Map<string, TiengDaTach>()
  await Promise.all([...new Set(tieng)].map(async (t) => {
    for (const c of cachTim(t)) {
      const url = fileTieng(c)
      if (!url) continue
      if (!kho.has(url)) kho.set(url, tach(url).catch(() => undefined))
      const g = await kho.get(url)
      if (g) { co.set(t, g); return }
    }
  }))
  return co
}

export interface BaiDaDung { wav: Blob; /** Số tiếng hát được trên tổng số tiếng khác nhau của bài. */ coGiong: number; can: number }

/** Trả về undefined khi `con()` báo không cần nữa. */
export async function dungBai(t: DongThoiGian, con: () => boolean): Promise<BaiDaDung | undefined> {
  const tieng = [...new Set(t.cau.filter((c) => c.mau).flatMap((c) => c.not.map((n) => n.tieng)))]
  const giong = await napGiong(tieng)
  if (!con()) return undefined
  const am = await phoiBai(t, { giong, con })
  if (!con()) return undefined
  return { wav: new Blob([sangWav(am, TAN_SO_MAU)], { type: 'audio/wav' }), coGiong: giong.size, can: tieng.length }
}
