/**
 * Tạo giọng đọc miền Nam bằng FPT.AI Text to Speech (token-api.fpt.ai).
 *
 *   node scripts/tao-giong-fpt.ts --dem              # chỉ đếm số chữ, số ký tự, không gọi mạng
 *   node scripts/tao-giong-fpt.ts --giong <tên> --mau
 *   node scripts/tao-giong-fpt.ts --giong <tên> --dot 1
 *
 * Khoá API đọc từ biến môi trường FPT_API_KEY, không ghi vào mã nguồn. File ra nằm ở
 * giong-tam/<giọng>/ (không commit): chỉ đưa vào app khi đã rõ quyền dùng file của FPT.AI.
 * File đã có thì bỏ qua, nên chạy lại là làm tiếp, không tốn ký tự lần nữa.
 */
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { parseArgs } from 'node:util'
import type { DuLieuApp } from '../src/du-lieu.ts'
import type { KhoHinh } from '../src/engine/nhin-hinh.ts'
import { lapDanhSachThu } from '../src/logic/danh-sach-thu.ts'
import { goiFpt, MODEL_FPT, vanBanDoc } from '../src/logic/tao-giong.ts'

const goc = join(dirname(fileURLToPath(import.meta.url)), '..')
const { values: o } = parseArgs({
  options: {
    giong: { type: 'string', default: '' },
    dot: { type: 'string', default: '4' },
    /** Các nhóm bỏ qua, cách nhau dấu phẩy (vd tu-ngu,cau). */
    bo: { type: 'string', default: '' },
    model: { type: 'string', default: MODEL_FPT },
    /** Số lần gọi cùng lúc. FPT báo bận (503) khi tài khoản có quá 16 lần gọi đang chạy. */
    luong: { type: 'string', default: '10' },
    mau: { type: 'boolean', default: false },
    dem: { type: 'boolean', default: false },
  },
})
if (!o.dem && !o.giong) throw new Error('Thiếu --giong (tên giọng của FPT)')

const dl = JSON.parse(readFileSync(join(goc, 'public/data/noi-dung.json'), 'utf8')) as DuLieuApp
const khoHinh = JSON.parse(readFileSync(join(goc, 'public/data/nhin-hinh.json'), 'utf8')) as KhoHinh
const loTrinh = Object.keys(dl.loTrinh)[0]
const MAU = ['bờ', 'huyền', 'bà', 'ngã', 'anh', 'bà bế bé', 'Chào con! Hôm nay mình cùng tập đọc nhé.']
const nhom = lapDanhSachThu(dl, loTrinh, khoHinh).filter((n) => n.dot <= Number(o.dot) && !o.bo.split(',').includes(n.id))
const ds = o.mau ? MAU : nhom.flatMap((n) => n.muc.map((m) => m.chu))

if (o.dem) {
  for (const dot of [1, 2, 3, 4]) {
    const c = nhom.filter((n) => n.dot === dot).flatMap((n) => n.muc)
    console.log(`Đợt ${dot}: ${c.length} chữ, ${c.reduce((s, m) => s + vanBanDoc(m.chu).length, 0)} ký tự`)
  }
  process.exit(0)
}

const khoa = process.env.FPT_API_KEY
if (!khoa) throw new Error('Chưa có FPT_API_KEY')

const thuMuc = join(goc, 'giong-tam', o.giong)
mkdirSync(thuMuc, { recursive: true })
let loi = 0
let xong = 0
const hang = [...new Set(ds)].map((chu) => ({ chu, file: join(thuMuc, `${chu.normalize('NFC').toLowerCase().replace(/[/\\?]/g, '_')}.mp3`) }))
  .filter((m) => !existsSync(m.file))

async function tho(): Promise<void> {
  for (let m = hang.shift(); m; m = hang.shift()) {
    if (loi >= 10) return
    try {
      writeFileSync(m.file, await goiFpt(m.chu, khoa!, { giong: o.giong, model: o.model }))
      if (++xong % 100 === 0) console.log(`Xong ${xong}, còn ${hang.length}`)
    } catch (e) {
      loi++
      console.error(`Lỗi "${m.chu}": ${(e as Error).message}`)
    }
  }
}
await Promise.all(Array.from({ length: Number(o.luong) }, tho))
console.log(`Tạo mới ${xong} file, lỗi ${loi}${loi ? ' (chạy lại để làm tiếp)' : ''}`)
if (loi) process.exitCode = 1
