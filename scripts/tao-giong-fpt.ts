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
import { lapDanhSachThu } from '../src/logic/danh-sach-thu.ts'

const goc = join(dirname(fileURLToPath(import.meta.url)), '..')
const { values: o } = parseArgs({
  options: {
    giong: { type: 'string', default: '' },
    dot: { type: 'string', default: '4' },
    model: { type: 'string', default: 'FPT.TTS-pro' },
    mau: { type: 'boolean', default: false },
    dem: { type: 'boolean', default: false },
  },
})
if (!o.dem && !o.giong) throw new Error('Thiếu --giong (tên giọng của FPT)')

const dl = JSON.parse(readFileSync(join(goc, 'public/data/noi-dung.json'), 'utf8')) as DuLieuApp
const loTrinh = Object.keys(dl.loTrinh)[0]
const MAU = ['bờ', 'huyền', 'bà', 'ngã', 'anh', 'bà bế bé', 'Chào con! Hôm nay mình cùng tập đọc nhé.']
const nhom = lapDanhSachThu(dl, loTrinh).filter((n) => n.dot <= Number(o.dot))
const ds = o.mau ? MAU : nhom.flatMap((n) => n.muc.map((m) => m.chu))

/** FPT.AI cần ít nhất 3 ký tự: chữ ngắn thì thêm dấu chấm phía sau. */
const vanBan = (chu: string) => chu.normalize('NFC').padEnd(3, '.')

if (o.dem) {
  for (const dot of [1, 2, 3, 4]) {
    const c = nhom.filter((n) => n.dot === dot).flatMap((n) => n.muc)
    console.log(`Đợt ${dot}: ${c.length} chữ, ${c.reduce((s, m) => s + vanBan(m.chu).length, 0)} ký tự`)
  }
  process.exit(0)
}

const khoa = process.env.FPT_API_KEY
if (!khoa) throw new Error('Chưa có FPT_API_KEY')

async function tao(chu: string): Promise<Buffer> {
  const r = await fetch('https://token-api.fpt.ai/v1/audio/speech', {
    method: 'POST',
    headers: { Authorization: `Bearer ${khoa}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ model: o.model, voice: o.giong, input: vanBan(chu), response_format: 'mp3' }),
  })
  const loai = r.headers.get('content-type') ?? ''
  if (!r.ok || loai.includes('json')) throw new Error(`FPT trả lỗi ${r.status}: ${(await r.text()).slice(0, 200)}`)
  return Buffer.from(await r.arrayBuffer())
}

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
      writeFileSync(m.file, await tao(m.chu))
      if (++xong % 100 === 0) console.log(`Xong ${xong}, còn ${hang.length}`)
    } catch (e) {
      loi++
      console.error(`Lỗi "${m.chu}": ${(e as Error).message}`)
    }
  }
}
await Promise.all(Array.from({ length: 6 }, tho))
console.log(`Tạo mới ${xong} file, lỗi ${loi}${loi ? ' (chạy lại để làm tiếp)' : ''}`)
if (loi) process.exitCode = 1
