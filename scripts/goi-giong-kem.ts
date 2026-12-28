/**
 * Khoá gói giọng (.zip của dong-goi-giong.ts) thành các phần để app tự tải, xem src/logic/giong-kem.ts.
 *   MA_GIONG=<mã gia đình> node scripts/goi-giong-kem.ts <gói.zip> <thư mục ra>
 * Không đặt MA_GIONG thì tạo mã mới và in ra. Đưa thư mục ra lên nhánh giong-kem, deploy.yml chép
 * vào giong/ cạnh app. Chạy lại trên thư mục cũ với cùng mã thì phần nào không đổi giữ nguyên file,
 * các máy chỉ tải phần đổi. KHÔNG ghi mã vào repo.
 */
import { existsSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { chuanMa, khoaLai, lapKhoa, moKhoa, sangHex, taoMa, tuHex } from '../src/lib/khoa-goi.ts'
import { crc32, docZip, taoZip, type TepZip } from '../src/lib/zip.ts'
import type { GoiGiong } from '../src/logic/giong-kem.ts'

const SO_PHAN = 24
const [zip, ra] = process.argv.slice(2)
if (!zip || !ra) throw new Error('Cách dùng: node scripts/goi-giong-kem.ts <gói.zip> <thư mục ra>')
const ma = process.env.MA_GIONG || taoMa()
const ma8 = new TextEncoder()
const sha = async (b: Uint8Array<ArrayBuffer>) => new Uint8Array(await crypto.subtle.digest('SHA-256', b))

mkdirSync(ra, { recursive: true })
const fileGoi = join(ra, 'goi.json')
const cu = existsSync(fileGoi) ? JSON.parse(readFileSync(fileGoi, 'utf8')) as GoiGiong : undefined
const muoi = cu?.muoi ?? sangHex(crypto.getRandomValues(new Uint8Array(16)))
const khoa = await lapKhoa(ma, muoi)
if (cu) await moKhoa(khoa, tuHex(cu.thu)).catch(() => { throw new Error('MA_GIONG khác mã của bộ đang có trong thư mục ra') })

const tep = docZip(new Uint8Array(readFileSync(zip)))
const danhMuc = JSON.parse(new TextDecoder().decode(tep.find((t) => t.ten === 'danh-muc.json')!.du)) as Record<string, string>
// Chia theo chữ (không theo thứ tự) để thêm vài câu mới thì chỉ vài phần đổi.
const phan: [string, Uint8Array][][] = Array.from({ length: SO_PHAN }, () => [])
for (const t of tep) if (danhMuc[t.ten]) phan[crc32(ma8.encode(danhMuc[t.ten])) % SO_PHAN].push([danhMuc[t.ten], t.du])

const goi: GoiGiong = { muoi, thu: cu?.thu ?? sangHex(await khoaLai(khoa, ma8.encode('luyen-doc'))), phan: [] }
for (const p of phan) {
  if (!p.length) continue
  p.sort((a, b) => (a[0] < b[0] ? -1 : 1))
  const dm: Record<string, string> = {}
  const con: TepZip[] = p.map(([chu, du], i) => { const ten = `am-thanh/${i + 1}.mp3`; dm[ten] = chu; return { ten, du } })
  const goc = new Uint8Array(taoZip([{ ten: 'danh-muc.json', du: ma8.encode(JSON.stringify(dm)) }, ...con]))
  // Tên theo nội dung, trộn thêm mã để người ngoài không đoán được nội dung từ tên.
  const trong = await sha(goc)
  const ten = sangHex(await sha(new Uint8Array([...ma8.encode(chuanMa(ma)), ...trong]))).slice(0, 20)
  const file = join(ra, `${ten}.bin`)
  if (!existsSync(file)) writeFileSync(file, await khoaLai(khoa, goc))
  goi.phan.push({ ten, so: p.length, byte: goc.length })
}
writeFileSync(fileGoi, JSON.stringify(goi))
const dung = new Set(goi.phan.map((p) => `${p.ten}.bin`))
for (const f of readdirSync(ra)) if (f.endsWith('.bin') && !dung.has(f)) rmSync(join(ra, f))
console.log(`${goi.phan.length} phần, ${goi.phan.reduce((s, p) => s + p.so, 0)} bản → ${ra}`)
if (!process.env.MA_GIONG) console.log(`Mã gia đình (giữ kín): ${ma}`)
