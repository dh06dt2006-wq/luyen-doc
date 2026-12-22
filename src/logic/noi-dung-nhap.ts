/**
 * Bản nháp nội dung của khu Quản trị. Mỗi bảng CSV sửa được có một bản nháp là
 * TOÀN BỘ nội dung file (lưu localStorage, vài chục KB), nên xuất bản chỉ là ghi
 * đè file trong content/ và bước build vẫn kiểm tra như cũ.
 *
 * Bản gốc lấy từ public/data/csv/ (do `npm run data` chép ra). Nháp trùng bản gốc
 * (ví dụ sau khi PR xuất bản đã merge và web cập nhật) thì tự xoá.
 *
 * Kèm mỗi nháp là bản gốc lúc bắt đầu sửa, để biết ba mẹ đã sửa những chỗ nào và ghép
 * với nội dung mới hơn (ghep-nhap.ts) thay vì ghi đè.
 */
import type { DuLieuApp } from '../du-lieu.ts'
import { docCsv, tachDong } from '../engine/csv.ts'
import { ghepNhap } from './ghep-nhap.ts'
import { docCau, docLoTrinh, docTuCoHinh, docTuNgu, kiemTraNoiDung, tachTieng, type BaiHoc } from '../engine/noi-dung.ts'

const TIEN_TO = 'luyen-doc:nhap:'
const TIEN_TO_GOC = 'luyen-doc:nhap-goc:'
const TIEN_TO_LUU_Y = 'luyen-doc:nhap-luu-y:'
const KHOA_DUNG_NHAP = 'luyen-doc:dung-nhap'

export const FILE_TU_NGU = 'tu-ngu.csv'
export const FILE_CAU = 'cau.csv'
export const FILE_TRANH = 'tu-khoa.csv'
export const fileLoTrinh = (id: string) => `lo-trinh/${id}.csv`

export function cacFileSuaDuoc(dl: Pick<DuLieuApp, 'loTrinh'>): string[] {
  return [FILE_TU_NGU, FILE_CAU, FILE_TRANH, ...Object.keys(dl.loTrinh).map(fileLoTrinh)]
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
  for (const t of [TIEN_TO, TIEN_TO_GOC, TIEN_TO_LUU_Y]) localStorage.removeItem(t + file)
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

/** Bé có đang dùng bản nháp trên máy này không (để ba mẹ thử trước khi xuất bản). */
export function dangDungNhap(): boolean {
  return localStorage.getItem(KHOA_DUNG_NHAP) === '1'
}
export function datDungNhap(co: boolean): void {
  if (co) localStorage.setItem(KHOA_DUNG_NHAP, '1')
  else localStorage.removeItem(KHOA_DUNG_NHAP)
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
export async function donNhap(dl: Pick<DuLieuApp, 'loTrinh'>): Promise<string[]> {
  const con: string[] = []
  for (const [f, n] of Object.entries(tatCaNhap(dl))) {
    try {
      const web = await taiGoc(f)
      // Nháp từ trước khi app biết lưu bản gốc: coi bản web hiện tại là bản gốc.
      const goc = layGocNhap(f) ?? web
      const kq = ghepNhap(f, goc, n, web)
      if (giongNhau(kq.noiDung, web)) { xoaNhap(f); continue }
      localStorage.setItem(TIEN_TO + f, kq.noiDung)
      localStorage.setItem(TIEN_TO_GOC + f, web)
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
}

export function docBo(files: Record<string, string>, dl: Pick<DuLieuApp, 'loTrinh'>): BoNoiDung {
  const bo: BoNoiDung = { loTrinh: {} }
  if (files[FILE_TU_NGU] !== undefined) bo.tuNgu = docTuNgu(files[FILE_TU_NGU]).flatMap((n) => n.tu)
  if (files[FILE_CAU] !== undefined) bo.cau = docCau(files[FILE_CAU])
  if (files[FILE_TRANH] !== undefined) bo.tuCoHinh = docTuCoHinh(files[FILE_TRANH])
  for (const id of Object.keys(dl.loTrinh)) {
    const f = files[fileLoTrinh(id)]
    if (f !== undefined) bo.loTrinh[id] = docLoTrinh(f)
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
  return moi
}

/** Kiểm tra bộ nháp như bước build sẽ kiểm tra. Trả về lỗi (rỗng = xuất bản được). */
export function kiemTraNhap(dl: DuLieuApp, files: Record<string, string>): string[] {
  let bo: BoNoiDung
  try { bo = docBo(files, dl) } catch (e) { return [(e as Error).message] }
  const loTrinh = { ...dl.loTrinh, ...bo.loTrinh }
  return kiemTraNoiDung(dl, dl.tieng, loTrinh, bo.tuCoHinh ?? dl.tuCoHinh, { tuNgu: bo.tuNgu ?? dl.tuNgu, cau: bo.cau ?? dl.cau })
    // Lỗi ở bảng âm/vần/chữ cái không do khu Quản trị gây ra: bỏ qua ở đây (build vẫn bắt).
    .filter((l) => [FILE_TU_NGU, FILE_CAU, FILE_TRANH, ...Object.keys(loTrinh)].some((dau) => l.startsWith(dau)))
}

/** Đếm số dòng khác nhau giữa bản gốc và bản nháp (để hiện tóm tắt thay đổi). */
export function demThayDoi(goc: string, nhap: string): { them: number; bo: number } {
  const a = new Set(goc.split(/\r?\n/).filter(Boolean))
  const b = new Set(nhap.split(/\r?\n/).filter(Boolean))
  return { them: [...b].filter((x) => !a.has(x)).length, bo: [...a].filter((x) => !b.has(x)).length }
}

/** Đọc một bảng thành các dòng + tên cột để màn sửa dùng. */
export function docBang(noiDung: string): { cot: string[]; dong: Record<string, string>[] } {
  const dau = noiDung.normalize('NFC').replace(/^\uFEFF/, '').split(/\r?\n/)[0]
  return { cot: tachDong(dau).map((c) => c.trim()), dong: docCsv(noiDung) }
}
