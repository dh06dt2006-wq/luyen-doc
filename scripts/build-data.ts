/**
 * Dựng dữ liệu cho app từ các bảng CSV trong content/.
 *   node scripts/build-data.ts
 * - Sinh bảng `tieng` (mọi tiếng viết đúng chính tả).
 * - Kiểm tra bảng âm, vần, ví dụ và các lộ trình bài học; có lỗi thì dừng.
 * - Ghi public/data/noi-dung.json cho app đọc.
 */
import { mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { docLoTrinh, docNoiDung, dungBangTieng, kiemTraNoiDung, type BaiHoc } from '../src/engine/noi-dung.ts'
import type { KieuDatDau } from '../src/engine/thanh.ts'

const goc = join(dirname(fileURLToPath(import.meta.url)), '..')
const doc = (p: string) => readFileSync(join(goc, 'content', p), 'utf8')

const KIEU_DAT_DAU: KieuDatDau = 'moi' // TODO: đối chiếu với SGK bé học (hoà/hòa)

const nd = docNoiDung({
  chuCai: doc('chu-cai.csv'),
  amDau: doc('am-dau.csv'),
  van: doc('van.csv'),
  thanh: doc('thanh.csv'),
})

const loTrinh: Record<string, BaiHoc[]> = {}
for (const f of readdirSync(join(goc, 'content/lo-trinh')).filter((f) => f.endsWith('.csv')).sort()) {
  loTrinh[f.replace(/\.csv$/, '')] = docLoTrinh(doc(join('lo-trinh', f)))
}

const tuDaDuyet = [
  ...nd.van.map((v) => v.viDu),
  ...nd.amDau.map((a) => a.tuViDu),
  ...Object.values(loTrinh).flatMap((ds) => ds.flatMap((b) => b.tuKhoa.flatMap((t) => t.split(/\s+/)))),
]
const tieng = dungBangTieng(nd, KIEU_DAT_DAU, tuDaDuyet)
const loi = kiemTraNoiDung(nd, tieng, loTrinh)

if (loi.length) {
  console.error(`Dữ liệu có ${loi.length} lỗi:\n- ${loi.join('\n- ')}`)
  process.exit(1)
}

const ra = join(goc, 'public/data/noi-dung.json')
mkdirSync(dirname(ra), { recursive: true })
writeFileSync(ra, JSON.stringify({ kieuDatDau: KIEU_DAT_DAU, ...nd, loTrinh, tieng }))
console.log(
  `OK: ${nd.chuCai.length} chữ cái, ${nd.amDau.length - 1} âm đầu, ${nd.van.length} vần, ` +
    `${tieng.length} tiếng đúng chính tả, ${Object.keys(loTrinh).length} lộ trình → public/data/noi-dung.json`,
)
