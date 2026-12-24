/**
 * Kho "Nhìn hình đoán chữ": ảnh chụp thật theo chủ đề, mỗi từ kèm một câu kiến thức.
 *   content/hinh-chu-de.csv  chủ đề
 *   content/hinh-tu.csv      từ, tên mục Wikipedia để tìm ảnh, từ dễ nhầm, câu kiến thức
 *   content/nguon-anh.csv    tác giả, giấy phép từng ảnh (scripts/tai-anh.ts ghi ra)
 * Không đọc file: nhận nội dung CSV dạng chuỗi, có test.
 */
import { docCsv, tachNhieu } from './csv.ts'
import { tachTieng, TIENG_CAM } from './noi-dung.ts'

export interface ChuDeHinh { id: string; ten: string; bieuTuong: string }
export interface TuHinh {
  /** Tên không dấu (kiểu VNI), cũng là tên file ảnh: anh/<chuDe>/<id>.webp */
  id: string
  chuDe: string
  tu: string
  /** Từ không được đưa ra làm đáp án sai vì nhìn ảnh dễ nhầm (cam/quýt, trâu/bò). */
  deNham: string[]
  kienThuc: string
  /** Thư mục ảnh có sẵn, khi ba mẹ đã chuyển từ sang chủ đề khác. */
  thuMuc?: string
  /** Emoji cho từ ba mẹ tự thêm, hiện khi máy này không có ảnh. */
  hinh?: string
  /** Ba mẹ có chọn ảnh riêng (chỉ nằm trong máy của ba mẹ). */
  coAnh?: boolean
}
export interface NguonAnh { chuDe: string; id: string; file: string; tacGia: string; giayPhep: string; trang: string }
export interface KhoHinh { chuDe: ChuDeHinh[]; tu: TuHinh[] }

/** Số của kiểu gõ VNI cho từng dấu: giữ được dê/dế, dừa/dứa khác nhau. */
const SO_DAU: Record<string, string> = {
  '\u0301': '1', '\u0300': '2', '\u0309': '3', '\u0303': '4', '\u0323': '5', '\u0302': '6', '\u031b': '7', '\u0306': '8',
}

/** Tên chỉ gồm chữ không dấu và số, theo kiểu gõ VNI: "con dế" → "con-de61". */
export function tenKhongDau(s: string): string {
  return s.toLowerCase().normalize('NFD').replace(/\p{M}/gu, (d) => SO_DAU[d] ?? '').replace(/đ/g, 'd9')
    .replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')
}

/** Âm đầu p chỉ có trong từ mượn nên máy ghép vần không sinh ra. */
const TIENG_MUON = new Set(['pa', 'pi', 'pét', 'pít'])

export function docKhoHinh(csvChuDe: string, csvTu: string): KhoHinh {
  return {
    chuDe: docCsv(csvChuDe).map((d) => ({ id: d.id, ten: d.ten, bieuTuong: d.bieu_tuong })),
    tu: docCsv(csvTu).map((d) => ({
      id: tenKhongDau(d.tu), chuDe: d.chu_de, tu: d.tu, deNham: tachNhieu(d.de_nham), kienThuc: d.kien_thuc,
    })),
  }
}

export function docNguonAnh(csv: string): NguonAnh[] {
  return docCsv(csv).map((d) => ({ chuDe: d.chu_de, id: d.id, file: d.file, tacGia: d.tac_gia, giayPhep: d.giay_phep, trang: d.trang }))
}

/** Giấy phép cho phép phát hành lại trong app công khai (không nhận NC, ND, GFDL đơn lẻ). */
export function giayPhepDuoc(gp: string): boolean {
  return /^(public domain|pd\b|cc0|cc[ -]by([ -]sa)?[ -][1-4]\.\d)/i.test(gp.trim()) && !/\b(nc|nd)\b/i.test(gp)
}

/** Kiểm tra kho; trả về danh sách lỗi (rỗng = ổn). `tiengCo`: mọi tiếng viết đúng chính tả. */
export function kiemTraKhoHinh(kho: KhoHinh, tiengCo: { has(t: string): boolean }): string[] {
  const loi: string[] = []
  const chuDe = new Set(kho.chuDe.map((c) => c.id))
  const tatCaTu = new Set(kho.tu.map((t) => t.tu))
  const daCo = new Set<string>()
  for (const t of kho.tu) {
    if (!chuDe.has(t.chuDe)) loi.push(`hinh-tu.csv: "${t.tu}" có chủ đề lạ "${t.chuDe}"`)
    if (!t.kienThuc) loi.push(`hinh-tu.csv: "${t.tu}" thiếu câu kiến thức`)
    if (daCo.has(t.id)) loi.push(`hinh-tu.csv: "${t.tu}" trùng tên ảnh "${t.id}"`)
    daCo.add(t.id)
    for (const x of t.deNham) if (!tatCaTu.has(x)) loi.push(`hinh-tu.csv: từ dễ nhầm "${x}" (của "${t.tu}") không có trong kho`)
    for (const x of tachTieng(t.tu)) if (!tiengCo.has(x) && !TIENG_MUON.has(x)) loi.push(`hinh-tu.csv: tiếng "${x}" (trong "${t.tu}") không ghép được`)
    for (const x of tachTieng(`${t.tu} ${t.kienThuc}`)) if (TIENG_CAM.has(x)) loi.push(`hinh-tu.csv: "${t.tu}" có tiếng không hợp với bé`)
  }
  return loi
}
