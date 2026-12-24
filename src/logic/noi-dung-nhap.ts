/**
 * Bản nháp nội dung của khu Quản trị. Mỗi bảng CSV sửa được, và mỗi lớp nội dung ba mẹ
 * (content/ba-me/*.json, xem kho-noi-dung.ts), có một bản nháp là TOÀN BỘ nội dung file (lưu localStorage, vài chục KB), nên xuất bản chỉ là ghi
 * đè file trong content/ và bước build vẫn kiểm tra như cũ.
 *
 * Bản gốc lấy từ public/data/csv/ (do `npm run data` chép ra). Nháp trùng bản gốc
 * (ví dụ sau khi PR xuất bản đã merge và web cập nhật) thì tự xoá.
 *
 * Kèm mỗi nháp là bản gốc lúc bắt đầu sửa, để biết ba mẹ đã sửa những chỗ nào và ghép
 * với nội dung mới hơn (ghep-nhap.ts) thay vì ghi đè.
 *
 * Nháp đã đồng bộ (dong-bo.ts) vẫn giữ tới khi web cập nhật, kèm dấu `luyen-doc:da-dong-bo:<file>`.
 */
import type { DuLieuApp } from '../du-lieu.ts'
import { docCsv, tachDong } from '../engine/csv.ts'
import { ghepNhap } from './ghep-nhap.ts'
import { CAC_BO, CAC_FILE_BA_ME, deLenDuLieu, docLop, fileBaMe, kiemTraLop, locLop } from './kho-noi-dung.ts'
import type { CacLop } from './lop-de.ts'
import { docCau, docLoTrinh, docTuCoHinh, docTuNgu, kiemTraNoiDung, tachTieng, taoTraCuu, type BaiHoc } from '../engine/noi-dung.ts'

const TIEN_TO = 'luyen-doc:nhap:'
const TIEN_TO_GOC = 'luyen-doc:nhap-goc:'
const TIEN_TO_LUU_Y = 'luyen-doc:nhap-luu-y:'
const TIEN_TO_DONG_BO = 'luyen-doc:da-dong-bo:'
const KHOA_DUNG_NHAP = 'luyen-doc:dung-nhap'

export const FILE_TU_NGU = 'tu-ngu.csv'
export const FILE_CAU = 'cau.csv'
export const FILE_TRANH = 'tu-khoa.csv'
export const fileLoTrinh = (id: string) => `lo-trinh/${id}.csv`

export function cacFileSuaDuoc(dl: Pick<DuLieuApp, 'loTrinh'>): string[] {
  return [FILE_TU_NGU, FILE_CAU, FILE_TRANH, ...Object.keys(dl.loTrinh).map(fileLoTrinh), ...CAC_FILE_BA_ME]
}

export function layNhap(file: string): string | undefined {
  return localStorage.getItem(TIEN_TO + file) ?? undefined
}
/** `goc`: bản gốc mà nháp này được sửa từ đó; chỉ ghi ở lần sửa đầu tiên. */
export function luuNhap(file: string, noiDung: string, goc?: string): void {
  if (goc !== undefined && layGocNhap(file) === undefined) localStorage.setItem(TIEN_TO_GOC + file, goc)
  localStorage.setItem(TIEN_TO + file, noiDung)
}
export function xoaNhap(file: string): void {
  for (const t of [TIEN_TO, TIEN_TO_GOC, TIEN_TO_LUU_Y, TIEN_TO_DONG_BO]) localStorage.removeItem(t + file)
}
/**
 * Lưu chỗ ba mẹ vừa sửa; đúng như bản web thì không giữ nháp nữa. Riêng bảng đã đồng bộ mà
 * web chưa cập nhật thì vẫn giữ, để lần đồng bộ sau biết ba mẹ đã bỏ chỗ sửa đó.
 * Trả về còn nháp hay không.
 */
export function datNhap(file: string, moi: string, web: string): boolean {
  if (giongNhau(moi, web) && !layDaDongBo(file)) { xoaNhap(file); return false }
  luuNhap(file, moi, web)
  return true
}

/** Bản nháp lúc đồng bộ lần cuối, và giờ commit trên GitHub đã chứa nó. */
export interface DaDongBo { nhap: string; luc: number }
export function layDaDongBo(file: string): DaDongBo | undefined {
  try { return JSON.parse(localStorage.getItem(TIEN_TO_DONG_BO + file) ?? 'null') ?? undefined } catch { return undefined }
}
export function ghiDaDongBo(file: string, d: DaDongBo): void {
  localStorage.setItem(TIEN_TO_DONG_BO + file, JSON.stringify(d))
}
/** Bản để so xem ba mẹ sửa gì kể từ lần gửi trước (hoặc từ lúc bắt đầu sửa). */
export async function coSoNhap(file: string): Promise<string> {
  return layDaDongBo(file)?.nhap ?? layGocNhap(file) ?? taiGoc(file)
}
/** Bản gốc lúc bắt đầu nháp. */
export function layGocNhap(file: string): string | undefined {
  return localStorage.getItem(TIEN_TO_GOC + file) ?? undefined
}
/** Chỗ ba mẹ và bản web cùng sửa, gặp khi ghép nháp với bản web mới. */
export function layLuuY(file: string): string[] {
  return (localStorage.getItem(TIEN_TO_LUU_Y + file) ?? '').split('\n').filter(Boolean)
}
export function tatCaNhap(dl: Pick<DuLieuApp, 'loTrinh'>): Record<string, string> {
  const kq: Record<string, string> = {}
  for (const f of cacFileSuaDuoc(dl)) { const n = layNhap(f); if (n !== undefined) kq[f] = n }
  return kq
}

/** Chỗ ba mẹ sửa có hiện cho bé trên máy này không. Mặc định có; ba mẹ tắt được. */
export function dangDungNhap(): boolean {
  return localStorage.getItem(KHOA_DUNG_NHAP) !== '0'
}
export function datDungNhap(co: boolean): void {
  if (co) localStorage.removeItem(KHOA_DUNG_NHAP)
  else localStorage.setItem(KHOA_DUNG_NHAP, '0')
}

const cacheGoc = new Map<string, string>()
/** Bản gốc (đang có trên web) của một file. */
export async function taiGoc(file: string): Promise<string> {
  const co = cacheGoc.get(file)
  if (co !== undefined) return co
  const res = await fetch(`${import.meta.env.BASE_URL}data/csv/${file}`, { cache: 'no-cache' })
  if (!res.ok) throw new Error(`Không tải được ${file} (${res.status})`)
  const t = (await res.text()).normalize('NFC')
  cacheGoc.set(file, t)
  return t
}

/** So bỏ khác biệt xuống dòng cuối / CRLF. */
export const giongNhau = (a: string, b: string) => a.replace(/\r\n/g, '\n').trim() === b.replace(/\r\n/g, '\n').trim()

/**
 * Web có bản mới thì ghép nháp vào bản mới đó; nháp không còn gì khác thì xoá.
 * Trả về các file còn nháp.
 */
export async function donNhap(dl: Pick<DuLieuApp, 'loTrinh' | 'luc'>): Promise<string[]> {
  const con: string[] = []
  for (const [f, n] of Object.entries(tatCaNhap(dl))) {
    try {
      // Đã đồng bộ nhưng web chưa kịp cập nhật: giữ nguyên để bé vẫn thấy chỗ ba mẹ sửa.
      const daGui = layDaDongBo(f)
      if (daGui && (dl.luc ?? 0) < daGui.luc) { con.push(f); continue }
      const web = await taiGoc(f)
      // Nháp từ trước khi app biết lưu bản gốc: coi bản web hiện tại là bản gốc.
      const goc = daGui?.nhap ?? layGocNhap(f) ?? web
      const kq = ghepNhap(f, goc, n, web)
      if (giongNhau(kq.noiDung, web)) { xoaNhap(f); continue }
      localStorage.setItem(TIEN_TO + f, kq.noiDung)
      localStorage.setItem(TIEN_TO_GOC + f, web)
      localStorage.removeItem(TIEN_TO_DONG_BO + f)
      if (kq.luuY.length) localStorage.setItem(TIEN_TO_LUU_Y + f, [...new Set([...layLuuY(f), ...kq.luuY])].join('\n'))
    } catch { /* mất mạng: giữ nháp */ }
    con.push(f)
  }
  return con
}

/** Nội dung đọc từ một bộ file (nháp hoặc gốc). */
export interface BoNoiDung {
  tuNgu?: string[]
  cau?: string[]
  tuCoHinh?: DuLieuApp['tuCoHinh']
  loTrinh: Record<string, BaiHoc[]>
  /** Chỉ các lớp có trong bộ file. */
  baMe: CacLop
}

export function docBo(files: Record<string, string>, dl: Pick<DuLieuApp, 'loTrinh'>): BoNoiDung {
  const bo: BoNoiDung = { loTrinh: {}, baMe: {} }
  if (files[FILE_TU_NGU] !== undefined) bo.tuNgu = docTuNgu(files[FILE_TU_NGU]).flatMap((n) => n.tu)
  if (files[FILE_CAU] !== undefined) bo.cau = docCau(files[FILE_CAU])
  if (files[FILE_TRANH] !== undefined) bo.tuCoHinh = docTuCoHinh(files[FILE_TRANH])
  for (const id of Object.keys(dl.loTrinh)) {
    const f = files[fileLoTrinh(id)]
    if (f !== undefined) bo.loTrinh[id] = docLoTrinh(f)
  }
  for (const b of CAC_BO) {
    const f = fileBaMe(b.id)
    if (files[f] !== undefined) bo.baMe[b.id] = docLop(f, files[f])
  }
  return bo
}

/** Dữ liệu app sau khi đè bản nháp lên (chỉ các bảng có nháp). */
export function apDungNhap(dl: DuLieuApp, files: Record<string, string>): DuLieuApp {
  const bo = docBo(files, dl)
  const moi: DuLieuApp = {
    ...dl,
    tuNgu: bo.tuNgu ?? dl.tuNgu,
    cau: bo.cau ?? dl.cau,
    tuCoHinh: bo.tuCoHinh ?? dl.tuCoHinh,
    loTrinh: { ...dl.loTrinh, ...bo.loTrinh },
  }
  // Tiếng có trong từ mới thì tính là thông dụng (bản build sẽ tính lại đầy đủ).
  const tuMoi = [...moi.tuNgu, ...moi.cau, ...moi.tuCoHinh.map((t) => t.tu), ...Object.values(moi.loTrinh).flat().flatMap((b) => [...b.tuKhoa, ...b.cauDoc])]
  const hinh = new Map(moi.tuCoHinh.map((t) => [t.tu, t.hinh]))
  const viDu = new Map<string, string>()
  for (const tu of tuMoi) for (const t of tachTieng(tu)) if (!viDu.has(t) || (tu.includes(' ') && !viDu.get(t)!.includes(' '))) viDu.set(t, tu)
  moi.tieng = dl.tieng.map((t) => {
    if (t.muc === 'thong_dung' || !viDu.has(t.tieng)) return t
    const vd = viDu.get(t.tieng)!
    return { ...t, muc: 'thong_dung', viDu: vd !== t.tieng ? vd : t.viDu, hinh: hinh.get(t.tieng) ?? hinh.get(vd) ?? t.hinh }
  })
  return deLenDuLieu(moi, locLop({ ...dl.baMe, ...bo.baMe }, taoTraCuu(dl.tieng)))
}

/**
 * Dữ liệu bé đang dùng: bản web, đè thêm chỗ ba mẹ sửa trên máy này (nếu đang bật).
 * Bảng nháp còn lỗi thì chưa dùng tới khi ba mẹ sửa xong.
 */
export function duLieuChoBe(dl: DuLieuApp): DuLieuApp {
  const files = dangDungNhap() ? tatCaNhap(dl) : {}
  return apDungNhap(dl, Object.fromEntries(Object.entries(files).filter(([f, n]) => CAC_FILE_BA_ME.includes(f) || !kiemTraNhap(dl, { [f]: n }).length)))
}

/** Kiểm tra bộ nháp như bước build sẽ kiểm tra. Trả về lỗi (rỗng = xuất bản được). */
export function kiemTraNhap(dl: DuLieuApp, files: Record<string, string>): string[] {
  let bo: BoNoiDung
  try { bo = docBo(files, dl) } catch (e) { return [(e as Error).message] }
  const loTrinh = { ...dl.loTrinh, ...bo.loTrinh }
  const nc = { tra: taoTraCuu(dl.tieng), lop: { ...dl.baMe, ...bo.baMe }, goc: {} }
  const loiBaMe = CAC_BO.flatMap((b) => (bo.baMe[b.id] ? kiemTraLop(b, bo.baMe[b.id], nc) : []))
  return [...loiBaMe, ...kiemTraNoiDung(dl, dl.tieng, loTrinh, bo.tuCoHinh ?? dl.tuCoHinh, { tuNgu: bo.tuNgu ?? dl.tuNgu, cau: bo.cau ?? dl.cau })
    // Lỗi ở bảng âm/vần/chữ cái không do khu Quản trị gây ra: bỏ qua ở đây (build vẫn bắt).
    .filter((l) => [FILE_TU_NGU, FILE_CAU, FILE_TRANH, ...Object.keys(loTrinh)].some((dau) => l.startsWith(dau)))]
}

/** Đếm số dòng (bảng CSV) hoặc số mục (nội dung ba mẹ) khác nhau giữa bản gốc và bản nháp. */
export function demThayDoi(goc: string, nhap: string, file = ''): { them: number; bo: number } {
  if (file.endsWith('.json')) {
    const [g, n] = [docLop(file, goc || '{}'), docLop(file, nhap)]
    const khac = [...new Set([...Object.keys(g), ...Object.keys(n)])].filter((id) => JSON.stringify(g[id]) !== JSON.stringify(n[id]))
    return { them: khac.filter((id) => n[id]).length, bo: khac.filter((id) => !n[id]).length }
  }
  const a = new Set(goc.split(/\r?\n/).filter(Boolean))
  const b = new Set(nhap.split(/\r?\n/).filter(Boolean))
  return { them: [...b].filter((x) => !a.has(x)).length, bo: [...a].filter((x) => !b.has(x)).length }
}

/** Đọc một bảng thành các dòng + tên cột để màn sửa dùng. */
export function docBang(noiDung: string): { cot: string[]; dong: Record<string, string>[] } {
  const dau = noiDung.normalize('NFC').replace(/^\uFEFF/, '').split(/\r?\n/)[0]
  return { cot: tachDong(dau).map((c) => c.trim()), dong: docCsv(noiDung) }
}

// ---------- Chép sang máy khác ----------

interface GoiNoiDung { loai: 'luyen-doc-noi-dung'; tep: Record<string, { nhap: string; goc: string }> }

/** Gói mọi chỗ ba mẹ đã sửa trên máy này thành một file. */
export async function goiNoiDung(dl: Pick<DuLieuApp, 'loTrinh'>): Promise<string> {
  const tep: GoiNoiDung['tep'] = {}
  for (const [f, nhap] of Object.entries(tatCaNhap(dl))) tep[f] = { nhap, goc: layGocNhap(f) ?? await taiGoc(f) }
  return JSON.stringify({ loai: 'luyen-doc-noi-dung', tep } satisfies GoiNoiDung)
}

/**
 * Nhận gói từ máy khác, ghép vào chỗ đã sửa trên máy này (cùng một mục thì lấy bản trong gói).
 * Kiểm tra cả gói trước, có lỗi thì không đổi gì. Trả về số bảng đã nhận.
 */
export async function nhanNoiDung(dl: DuLieuApp, chu: string): Promise<number> {
  let goi: GoiNoiDung
  try { goi = JSON.parse(chu) as GoiNoiDung } catch { throw new Error('File này không phải gói nội dung của app.') }
  if (goi?.loai !== 'luyen-doc-noi-dung' || !goi.tep || typeof goi.tep !== 'object') throw new Error('File này không phải gói nội dung của app.')
  const moi: { f: string; noiDung: string; web: string }[] = []
  for (const f of cacFileSuaDuoc(dl)) {
    const t = goi.tep[f]
    if (typeof t?.nhap !== 'string' || typeof t.goc !== 'string') continue
    const web = await taiGoc(f)
    moi.push({ f, web, noiDung: ghepNhap(f, t.goc, t.nhap, layNhap(f) ?? web).noiDung })
  }
  const loi = kiemTraNhap(dl, Object.fromEntries(moi.map((m) => [m.f, m.noiDung])))
  if (loi.length) throw new Error(`Gói còn lỗi, chưa nhận gì: ${loi.slice(0, 3).join('; ')}`)
  for (const m of moi) datNhap(m.f, m.noiDung, m.web)
  return moi.length
}
