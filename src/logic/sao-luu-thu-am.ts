/**
 * Gói sao lưu bản thu: một file .zip gồm am-thanh/*.wav và danh-muc.json
 * (nối tên file với chữ được đọc, vì chữ có thể chứa ký tự không đặt tên file được).
 */
import { docZip, taoZip, type TepZip } from '../lib/zip.ts'
import { TAN_SO_LUU } from '../lib/xu-ly-am.ts'
import { danhSachDaThu, layBanThu, luuThuAm } from './kho-thu-am.ts'

export function tenFileAn(chu: string, daDung: Set<string>): string {
  const goc = chu.replace(/[\\/:*?"<>|]/g, '').replace(/\s+/g, ' ').trim() || 'ban-thu'
  let ten = goc
  for (let i = 2; daDung.has(ten); i++) ten = `${goc} (${i})`
  daDung.add(ten)
  return `${ten}.wav`
}

export async function taoGoiSaoLuu(): Promise<{ zip: Uint8Array; so: number }> {
  const daDung = new Set<string>()
  const tep: TepZip[] = []
  const danhMuc: Record<string, string> = {}
  for (const chu of (await danhSachDaThu()).sort()) {
    const b = await layBanThu(chu)
    if (!b) continue
    const ten = `am-thanh/${tenFileAn(chu, daDung)}`
    danhMuc[ten] = chu
    tep.push({ ten, du: new Uint8Array(await b.wav.arrayBuffer()) })
  }
  tep.unshift({ ten: 'danh-muc.json', du: new TextEncoder().encode(JSON.stringify(danhMuc, null, 1)) })
  return { zip: taoZip(tep), so: tep.length - 1 }
}

/** Nhập gói sao lưu; bản thu trùng chữ sẽ bị thay bằng bản trong gói. */
export async function nhapGoiSaoLuu(du: Uint8Array): Promise<number> {
  const tep = docZip(du)
  const dm = tep.find((t) => t.ten === 'danh-muc.json')
  if (!dm) throw new Error('Gói không có danh-muc.json — không phải gói bản thu của app')
  const danhMuc = JSON.parse(new TextDecoder().decode(dm.du)) as Record<string, string>
  let so = 0
  for (const t of tep) {
    const chu = danhMuc[t.ten]
    if (!chu || !t.ten.endsWith('.wav')) continue
    await luuThuAm(chu, { wav: new Blob([t.du as BlobPart], { type: 'audio/wav' }), giay: (t.du.length - 44) / 2 / TAN_SO_LUU, luc: Date.now() })
    so++
  }
  return so
}
