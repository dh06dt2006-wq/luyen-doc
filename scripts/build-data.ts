/**
 * Dựng dữ liệu cho app từ các bảng CSV trong content/.
 *   node scripts/build-data.ts
 * - Sinh bảng `tieng` (mọi tiếng viết đúng chính tả).
 * - Kiểm tra bảng âm, vần, ví dụ và các lộ trình bài học; có lỗi thì dừng.
 * - Ghi public/data/noi-dung.json cho app đọc.
 */
import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { docLoTrinh, docNoiDung, docTuCoHinh, dungBangTieng, kiemTraNoiDung, tachTieng, type BaiHoc } from '../src/engine/noi-dung.ts'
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

const tuCoHinh = docTuCoHinh(doc('tu-khoa.csv'))

const tuDaDuyet = [
  ...tuCoHinh.flatMap((t) => tachTieng(t.tu)),
  ...nd.van.map((v) => v.viDu),
  ...nd.amDau.map((a) => a.tuViDu),
  ...Object.values(loTrinh).flatMap((ds) => ds.flatMap((b) => [...b.tuKhoa, ...b.cauDoc].flatMap(tachTieng))),
]
const tieng = dungBangTieng(nd, KIEU_DAT_DAU, tuDaDuyet)
const loi = kiemTraNoiDung(nd, tieng, loTrinh, tuCoHinh)

if (loi.length) {
  console.error(`Dữ liệu có ${loi.length} lỗi:\n- ${loi.join('\n- ')}`)
  process.exit(1)
}

// File thu âm thật: public/am-thanh/<nội dung đọc>.mp3 (vd "bờ.mp3", "bà bế bé.mp3").
const thuMucAm = join(goc, 'public/am-thanh')
const fileAm = existsSync(thuMucAm)
  ? readdirSync(thuMucAm).filter((f) => /\.(mp3|m4a|ogg)$/.test(f)).map((f) => f.normalize('NFC'))
  : []

const ra = join(goc, 'public/data/noi-dung.json')
mkdirSync(dirname(ra), { recursive: true })
writeFileSync(ra, JSON.stringify({ kieuDatDau: KIEU_DAT_DAU, ...nd, loTrinh, tuCoHinh, fileAm, tieng }))
console.log(
  `OK: ${nd.chuCai.length} chữ cái, ${nd.amDau.length - 1} âm đầu, ${nd.van.length} vần, ` +
    `${tieng.length} tiếng đúng chính tả, ${Object.keys(loTrinh).length} lộ trình, ${tuCoHinh.length} từ có hình, ${fileAm.length} file thu âm → public/data/noi-dung.json`,
)
