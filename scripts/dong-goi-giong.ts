/**
 * Đóng gói giọng đã tạo (giong-tam/<giọng>/) thành .zip để nhập ở Phòng thu → Nhập gói.
 *   node scripts/dong-goi-giong.ts <giọng> <file.zip>
 */
import { readdirSync, readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import type { DuLieuApp } from '../src/du-lieu.ts'
import type { KhoHinh } from '../src/engine/nhin-hinh.ts'
import { lapDanhSachThu } from '../src/logic/danh-sach-thu.ts'
import { khoaAm } from '../src/logic/kho-thu-am.ts'
import { taoZip, type TepZip } from '../src/lib/zip.ts'

const [giong, ra] = process.argv.slice(2)
if (!giong || !ra) throw new Error('Cách dùng: node scripts/dong-goi-giong.ts <giọng> <file.zip>')
const thuMuc = join('giong-tam', giong)
const co = new Set(readdirSync(thuMuc))
const dl = JSON.parse(readFileSync('public/data/noi-dung.json', 'utf8')) as DuLieuApp
const khoHinh = JSON.parse(readFileSync('public/data/nhin-hinh.json', 'utf8')) as KhoHinh
const danhMuc: Record<string, string> = {}
const tep: TepZip[] = []
let thieu = 0
for (const { chu } of lapDanhSachThu(dl, Object.keys(dl.loTrinh)[0], khoHinh).flatMap((n) => n.muc)) {
  const goc = `${chu.normalize('NFC').toLowerCase().replace(/[/\\?]/g, '_')}.mp3`
  if (!co.has(goc)) { thieu++; continue }
  const ten = `am-thanh/${tep.length + 1}.mp3`
  danhMuc[ten] = khoaAm(chu)
  tep.push({ ten, du: new Uint8Array(readFileSync(join(thuMuc, goc))) })
}
tep.unshift({ ten: 'danh-muc.json', du: new TextEncoder().encode(JSON.stringify(danhMuc)) })
writeFileSync(ra, taoZip(tep))
console.log(`${tep.length - 1} chữ, thiếu ${thieu} → ${ra}`)
