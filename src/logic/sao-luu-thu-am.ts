/**
 * Gói sao lưu bản thu: một file .zip gồm am-thanh/*.wav (người thu) hoặc *.mp3
 * (giọng tạo sẵn, xem scripts/dong-goi-giong.ts) và danh-muc.json
 * (nối tên file với chữ được đọc, vì chữ có thể chứa ký tự không đặt tên file được).
 */
import { docZip, taoZip, type TepZip } from '../lib/zip.ts'
import { TAN_SO_LUU } from '../lib/xu-ly-am.ts'
import { type BanThu, duyetBanThu, khoaAm, luuNhieu, xoaNhieu } from './kho-thu-am.ts'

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
  const kho: [string, BanThu][] = []
  await duyetBanThu((chu, b) => { kho.push([chu, b]) })
  for (const [chu, b] of kho.sort((x, y) => (x[0] < y[0] ? -1 : 1))) {
    const ten = `am-thanh/${tenFileAn(chu, daDung, laMp3(b.wav) ? 'mp3' : 'wav')}`
    danhMuc[ten] = chu
    tep.push({ ten, du: new Uint8Array(await b.wav.arrayBuffer()) })
  }
  tep.unshift({ ten: 'danh-muc.json', du: new TextEncoder().encode(JSON.stringify(danhMuc, null, 1)) })
  return { zip: taoZip(tep), so: tep.length - 1 }
}

/** Các bản thu trong một gói .zip, kèm chữ được đọc. */
export function docGoi(du: Uint8Array): [string, BanThu][] {
  const tep = docZip(du)
  const dm = tep.find((t) => t.ten === 'danh-muc.json')
  if (!dm) throw new Error('Gói không có danh-muc.json — không phải gói bản thu của app')
  const danhMuc = JSON.parse(new TextDecoder().decode(dm.du)) as Record<string, string>
  const luc = Date.now()
  const kq: [string, BanThu][] = []
  for (const t of tep) {
    const chu = danhMuc[t.ten]
    if (!chu) continue
    if (t.ten.endsWith('.mp3')) kq.push([chu, { wav: new Blob([t.du as BlobPart], { type: LOAI_MP3 }), giay: t.du.length / 8000, luc }])
    else if (t.ten.endsWith('.wav')) kq.push([chu, { wav: new Blob([t.du as BlobPart], { type: 'audio/wav' }), giay: (t.du.length - 44) / 2 / TAN_SO_LUU, luc }])
  }
  return kq
}

/**
 * Nhập gói sao lưu; bản thu trùng chữ sẽ bị thay bằng bản trong gói. Riêng giọng tạo sẵn
 * (MP3) không đè lên bản người thật đã thu.
 */
export async function nhapGoiSaoLuu(du: Uint8Array, bao?: (xong: number, tong: number) => void): Promise<number> {
  const trongGoi = docGoi(du)
  const nguoiThu = new Set<string>()
  const mayCu: string[] = []
  await duyetBanThu((chu, b) => { if (!laMp3(b.wav)) nguoiThu.add(chu); else if (!b.tuTao) mayCu.push(chu) })

  const coMp3 = trongGoi.some(([, b]) => laMp3(b.wav))
  const moi = trongGoi.filter(([chu, b]) => !laMp3(b.wav) || !nguoiThu.has(khoaAm(chu)))
  await luuNhieu(moi, (xong) => bao?.(xong, moi.length))
  // Bộ giọng tạo sẵn mới thay hẳn bộ cũ, để không lẫn hai giọng. Bản ba mẹ tự tạo thêm thì giữ.
  // Ghi xong bộ mới rồi mới xoá: nhập dở (hết chỗ, tắt máy) thì bộ cũ vẫn dùng được.
  if (coMp3) {
    const co = new Set(moi.map(([chu]) => khoaAm(chu)))
    await xoaNhieu(mayCu.filter((chu) => !co.has(chu)))
  }
  return moi.length
}
