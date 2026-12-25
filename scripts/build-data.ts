/**
 * Dựng dữ liệu cho app từ các bảng CSV trong content/.
 *   node scripts/build-data.ts
 * - Sinh bảng `tieng` (mọi tiếng viết đúng chính tả).
 * - Kiểm tra bảng âm, vần, ví dụ và các lộ trình bài học; có lỗi thì dừng.
 * - Ghi public/data/noi-dung.json cho app đọc.
 */
import { execFileSync } from 'node:child_process'
import { existsSync, mkdirSync, readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import {
  docCau, docLoTrinh, docNoiDung, docTiengItGap, docTuCoHinh, docTuNgu, dungBangTieng, ganNghia, kiemTraNoiDung, taoTraCuu, type BaiHoc,
} from '../src/engine/noi-dung.ts'
import { docKhoHinh, docNguonAnh, giayPhepDuoc, kiemTraKhoHinh } from '../src/engine/nhin-hinh.ts'
import { CAC_BO, CAC_FILE_BA_ME, docLop, fileBaMe, kiemTraLop } from '../src/logic/kho-noi-dung.ts'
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

const tuNgu = docTuNgu(doc('tu-ngu.csv')).flatMap((n) => n.tu)
const tiengItGap = docTiengItGap(doc('tieng-it-gap.csv'))
const cau = docCau(doc('cau.csv'))

const tieng = dungBangTieng(nd, KIEU_DAT_DAU)
const loi = kiemTraNoiDung(nd, tieng, loTrinh, tuCoHinh, { tuNgu, tiengItGap, cau })
// Mọi tiếng người soạn đưa vào nội dung đều tính là thông dụng.
ganNghia(tieng, {
  tuThongDung: [
    ...tuNgu,
    ...nd.van.map((v) => v.viDu),
    ...nd.amDau.map((a) => a.tuViDu),
    ...Object.values(loTrinh).flatMap((ds) => ds.flatMap((b) => [...b.tuKhoa, ...b.cauDoc])),
    ...cau,
  ],
  tiengItGap,
  tuCoHinh,
})

// Kho Nhìn hình đoán chữ: chỉ đưa vào app những từ đã có ảnh, ảnh nào cũng phải ghi rõ nguồn.
const khoHinh = docKhoHinh(doc('hinh-chu-de.csv'), doc('hinh-tu.csv'))
loi.push(...kiemTraKhoHinh(khoHinh, new Set(tieng.map((t) => t.tieng))))
const nguonAnh = docNguonAnh(doc('nguon-anh.csv'))
const coNguon = new Set(nguonAnh.map((n) => `${n.chuDe}/${n.id}`))
for (const n of nguonAnh) if (!giayPhepDuoc(n.giayPhep)) loi.push(`nguon-anh.csv: ảnh "${n.id}" có giấy phép "${n.giayPhep}" không dùng được`)
const thieuAnh: string[] = []
const tuCoAnh = khoHinh.tu.filter((t) => {
  const co = existsSync(join(goc, 'public/anh', t.chuDe, `${t.id}.webp`))
  if (!co) thieuAnh.push(t.tu)
  else if (!coNguon.has(`${t.chuDe}/${t.id}`)) loi.push(`nguon-anh.csv: ảnh "${t.tu}" chưa ghi nguồn`)
  return co
})

// Nội dung ba mẹ thêm, sửa, ẩn từ khu Quản trị (xem src/logic/kho-noi-dung.ts).
const baMe = Object.fromEntries(CAC_BO.map((b) => [b.id, docLop(fileBaMe(b.id), doc(fileBaMe(b.id)))]))
for (const b of CAC_BO) loi.push(...kiemTraLop(b, baMe[b.id], { tra: taoTraCuu(tieng), lop: baMe, goc: {} }).map((l) => `${fileBaMe(b.id)}: ${l}`))

if (loi.length) {
  console.error(`Dữ liệu có ${loi.length} lỗi:\n- ${loi.join('\n- ')}`)
  process.exit(1)
}

// File thu âm thật: public/am-thanh/<nội dung đọc>.mp3 (vd "bờ.mp3", "bà bế bé.mp3").
const thuMucAm = join(goc, 'public/am-thanh')
const fileAm = existsSync(thuMucAm)
  ? readdirSync(thuMucAm).filter((f) => /\.(mp3|m4a|ogg|wav)$/.test(f)).map((f) => f.normalize('NFC'))
  : []

// Bản gốc các file khu Quản trị sửa được: app tải về để so với bản nháp và xuất bản.
const FILE_SUA_DUOC = ['tu-ngu.csv', 'cau.csv', 'tu-khoa.csv', ...Object.keys(loTrinh).map((id) => `lo-trinh/${id}.csv`), ...CAC_FILE_BA_ME]
for (const f of FILE_SUA_DUOC) {
  const dich = join(goc, 'public/data/csv', f)
  mkdirSync(dirname(dich), { recursive: true })
  writeFileSync(dich, doc(f))
}

const ra = join(goc, 'public/data/noi-dung.json')
mkdirSync(dirname(ra), { recursive: true })
// Bỏ các trường rỗng cho nhẹ file.
const tiengGon = tieng.map((t) => Object.fromEntries(Object.entries(t).filter(([, v]) => v !== undefined)))
// Giờ commit của bản này: app so để biết web đã có lần đồng bộ của ba mẹ chưa (src/logic/dong-bo.ts).
let luc = Date.now()
try { luc = Number(execFileSync('git', ['log', '-1', '--format=%ct'], { cwd: goc, encoding: 'utf8' })) * 1000 } catch { /* không có git */ }
writeFileSync(ra, JSON.stringify({ luc, kieuDatDau: KIEU_DAT_DAU, ...nd, loTrinh, tuCoHinh, tuNgu, cau, fileAm, baMe, tieng: tiengGon }))
writeFileSync(join(goc, 'public/data/nhin-hinh.json'), JSON.stringify({ chuDe: khoHinh.chuDe, tu: tuCoAnh }))
// Ảnh và cỡ từng ảnh, cho nút tải sẵn trong khu người lớn (src/logic/tai-san.ts).
writeFileSync(join(goc, 'public/data/anh.json'), JSON.stringify(tuCoAnh.map((t) => {
  const duong = `${t.chuDe}/${t.id}.webp`
  return [duong, statSync(join(goc, 'public/anh', duong)).size]
})))
// Trang ghi công tác giả ảnh (giấy phép CC BY, CC BY-SA yêu cầu), mở từ khu người lớn.
const h = (s: string) => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]!)
const tenTu = new Map(khoHinh.tu.map((t) => [`${t.chuDe}/${t.id}`, t.tu]))
writeFileSync(join(goc, 'public/data/nguon-anh.html'), `<!doctype html><html lang="vi"><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>Nguồn ảnh</title>
<body style="font:16px/1.5 system-ui;max-width:900px;margin:auto;padding:16px"><h1>Nguồn ảnh</h1>
<p>Ảnh trong trò Nhìn hình đoán chữ lấy từ Wikimedia Commons, đã thu nhỏ. Ảnh đã chỉnh dùng lại theo đúng giấy phép của ảnh gốc.</p><ul>
${nguonAnh.map((n) => `<li><b>${h(tenTu.get(`${n.chuDe}/${n.id}`) ?? n.id)}</b>: <a href="${h(n.trang)}">${h(n.file)}</a>, ${h(n.tacGia)}, ${h(n.giayPhep)}</li>`).join('\n')}
</ul></body></html>`)
console.log(`Nhìn hình: ${tuCoAnh.length} từ có ảnh / ${khoHinh.chuDe.length} chủ đề${thieuAnh.length ? `; chưa có ảnh: ${thieuAnh.join(', ')}` : ''}`)
console.log(
  `OK: ${nd.chuCai.length} chữ cái, ${nd.amDau.length - 1} âm đầu, ${nd.van.length} vần, ` +
    `${tieng.length} tiếng đúng chính tả (${tieng.filter((t) => t.muc === 'thong_dung').length} thông dụng, ` +
    `${tieng.filter((t) => t.muc === 'it_gap').length} ít gặp), ${tuNgu.length} từ ngữ, ${cau.length} câu, ${Object.keys(loTrinh).length} lộ trình, ${tuCoHinh.length} từ có hình, ${fileAm.length} file thu âm → public/data/noi-dung.json`,
)
