/**
 * Gói sao lưu bản thu: một file .zip gồm am-thanh/*.wav (người thu) hoặc *.mp3
 * (giọng tạo sẵn, xem scripts/dong-goi-giong.ts) và danh-muc.json
 * (nối tên file với chữ được đọc, vì chữ có thể chứa ký tự không đặt tên file được).
 */
import { docZip, taoZip, type TepZip } from '../lib/zip.ts'
import { TAN_SO_LUU } from '../lib/xu-ly-am.ts'
import { danhSachDaThu, layBanThu, luuThuAm, theoLo, xoaThuAm } from './kho-thu-am.ts'

/** Giọng tạo sẵn lưu bằng MP3 64 kbps cho nhẹ; người thu trong Phòng thu là WAV. */
const LOAI_MP3 = 'audio/mpeg'
const laMp3 = (b: Blob) => b.type === LOAI_MP3

export function tenFileAn(chu: string, daDung: Set<string>, duoi = 'wav'): string {
  const goc = chu.replace(/[\\/:*?"<>|]/g, '').replace(/\s+/g, ' ').trim() || 'ban-thu'
  let ten = goc
  for (let i = 2; daDung.has(ten); i++) ten = `${goc} (${i})`
  daDung.add(ten)
  return `${ten}.${duoi}`
}

export async function taoGoiSaoLuu(): Promise<{ zip: Uint8Array; so: number }> {
  const daDung = new Set<string>()
  const tep: TepZip[] = []
  const danhMuc: Record<string, string> = {}
  for (const chu of (await danhSachDaThu()).sort()) {
    const b = await layBanThu(chu)
    if (!b) continue
    const ten = `am-thanh/${tenFileAn(chu, daDung, laMp3(b.wav) ? 'mp3' : 'wav')}`
    danhMuc[ten] = chu
    tep.push({ ten, du: new Uint8Array(await b.wav.arrayBuffer()) })
  }
  tep.unshift({ ten: 'danh-muc.json', du: new TextEncoder().encode(JSON.stringify(danhMuc, null, 1)) })
  return { zip: taoZip(tep), so: tep.length - 1 }
}

/**
 * Nhập gói sao lưu; bản thu trùng chữ sẽ bị thay bằng bản trong gói. Riêng giọng tạo sẵn
 * (MP3) không đè lên bản người thật đã thu.
 */
export async function nhapGoiSaoLuu(du: Uint8Array): Promise<number> {
  const tep = docZip(du)
  const dm = tep.find((t) => t.ten === 'danh-muc.json')
  if (!dm) throw new Error('Gói không có danh-muc.json — không phải gói bản thu của app')
  const danhMuc = JSON.parse(new TextDecoder().decode(dm.du)) as Record<string, string>
  // Bộ giọng tạo sẵn mới thay hẳn bộ cũ, để không lẫn hai giọng. Bản ba mẹ tự tạo thêm thì giữ.
  if (tep.some((t) => t.ten.endsWith('.mp3') && danhMuc[t.ten])) {
    await theoLo(await danhSachDaThu(), async (chu) => {
      const cu = await layBanThu(chu)
      if (cu && laMp3(cu.wav) && !cu.tuTao) await xoaThuAm(chu)
    })
  }
  let so = 0
  await theoLo(tep, async (t) => {
    const chu = danhMuc[t.ten]
    if (!chu) return
    if (t.ten.endsWith('.mp3')) {
      const cu = await layBanThu(chu)
      if (cu && !laMp3(cu.wav)) return
      await luuThuAm(chu, { wav: new Blob([t.du as BlobPart], { type: LOAI_MP3 }), giay: t.du.length / 8000, luc: Date.now() })
      so++
      return
    }
    if (!t.ten.endsWith('.wav')) return
    await luuThuAm(chu, { wav: new Blob([t.du as BlobPart], { type: 'audio/wav' }), giay: (t.du.length - 44) / 2 / TAN_SO_LUU, luc: Date.now() })
    so++
  })
  return so
}
