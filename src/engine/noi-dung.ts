/**
 * Mô hình dữ liệu nội dung và các bước dựng bảng `tieng`, kiểm tra lộ trình.
 * Không đọc file: nhận nội dung CSV dạng chuỗi để chạy được cả ở Node lẫn trình duyệt.
 */
import { docCsv, tachNhieu } from './csv.ts'
import { ghep, type NhomVan, type VanVao } from './ghep.ts'
import { CAC_THANH, type KieuDatDau, type ThanhId } from './thanh.ts'
import { viTriChu } from './vi-tri-chu.ts'

export interface ChuCai {
  chu: string; hoa: string; tenChu: string; tenAm: string; loai: 'nguyen_am' | 'phu_am'
  /** Từ ví dụ có chữ này (vd a → "anh trai") và hình minh hoạ, hiện khi bé chạm chữ. */
  viDu: string; hinh: string
}
export interface AmDau {
  am: string; tenDoc: string; loai: 'khong_am_dau' | 'don' | 'ghep'; tuViDu: string
  /** Hình cho từ ví dụ (bắt buộc với chữ ghép, hiện ở Bảng chữ cái). */
  hinh: string
}
export interface Van extends VanVao { hocKy: 1 | 2; viDu: string }
export interface Thanh { id: ThanhId; ten: string; kyHieu: string }
export interface BaiHoc {
  bai: number
  ten: string
  chuMoi: string[]
  amDauMoi: string[]
  vanMoi: string[]
  thanhMoi: ThanhId[]
  tuKhoa: string[]
  cauDoc: string[]
}

/** Từ có hình (hình tạm là emoji cho tới khi có tranh vẽ). */
export interface TuCoHinh { tu: string; hinh: string }

export interface NoiDung {
  chuCai: ChuCai[]
  amDau: AmDau[]
  van: Van[]
  thanh: Thanh[]
}

/**
 * Mức "có nghĩa" của một tiếng:
 * - thong_dung: có trong kho từ ngữ cho bé (content/tu-ngu.csv, từ có hình, câu, lộ trình).
 * - it_gap: tiếng có thật nhưng ít gặp với bé (content/tieng-it-gap.csv).
 * - khong: chỉ viết đúng chính tả, tiếng Việt không dùng (cã, gững).
 */
export type MucTieng = 'thong_dung' | 'it_gap' | 'khong'

export interface Tieng {
  tieng: string
  amDau: string
  van: string
  thanh: ThanhId
  muc: MucTieng
  /** Từ ví dụ có chứa tiếng này ("gà" → "con gà"). */
  viDu?: string
  /** Hình (emoji tạm) của tiếng hoặc của từ ví dụ. */
  hinh?: string
}

/** Một nhóm trong content/tu-ngu.csv. */
export interface NhomTu { nhom: string; tu: string[] }

export interface NguonCsv { chuCai: string; amDau: string; van: string; thanh: string }

const NHOM_VAN: NhomVan[] = ['nguyen_am', 'am_cuoi', 'nguyen_am_doi', 'am_dem']

export function docNoiDung(nguon: NguonCsv): NoiDung {
  const chuCai = docCsv(nguon.chuCai).map((d) => ({
    chu: d.chu, hoa: d.hoa, tenChu: d.ten_chu, tenAm: d.ten_am, loai: d.loai as ChuCai['loai'], viDu: d.vi_du, hinh: d.hinh,
  }))
  const amDau = docCsv(nguon.amDau).map((d) => ({
    am: d.am, tenDoc: d.ten_doc, loai: d.loai as AmDau['loai'], tuViDu: d.tu_vi_du, hinh: d.hinh,
  }))
  const van = docCsv(nguon.van).map((d, i) => {
    if (!NHOM_VAN.includes(d.nhom as NhomVan)) throw new Error(`van.csv dòng ${i + 2}: nhóm "${d.nhom}" không hợp lệ`)
    return { van: d.van, nhom: d.nhom as NhomVan, hocKy: Number(d.hoc_ky) as 1 | 2, viDu: d.vi_du }
  })
  const thanh = docCsv(nguon.thanh).map((d) => ({ id: d.id as ThanhId, ten: d.ten, kyHieu: d.ky_hieu }))
  return { chuCai, amDau, van, thanh }
}

export function docLoTrinh(csv: string): BaiHoc[] {
  return docCsv(csv).map((d) => ({
    bai: Number(d.bai),
    ten: d.ten,
    chuMoi: tachNhieu(d.chu_moi),
    amDauMoi: tachNhieu(d.am_dau_moi),
    vanMoi: tachNhieu(d.van_moi),
    thanhMoi: tachNhieu(d.thanh_moi) as ThanhId[],
    tuKhoa: tachNhieu(d.tu_khoa),
    cauDoc: tachNhieu(d.cau_doc),
  }))
}

export function docTuCoHinh(csv: string): TuCoHinh[] {
  return docCsv(csv).map((d) => ({ tu: d.tu, hinh: d.hinh }))
}

export function docTuNgu(csv: string): NhomTu[] {
  return docCsv(csv).map((d) => ({ nhom: d.nhom, tu: tachNhieu(d.tu) }))
}

/** content/tieng-it-gap.csv: cột `nhom`, `tieng` (nhiều tiếng nối bằng |). */
export function docTiengItGap(csv: string): string[] {
  return docCsv(csv).flatMap((d) => tachNhieu(d.tieng))
}

export function docCau(csv: string): string[] {
  return docCsv(csv).map((d) => d.cau).filter(Boolean)
}

/** Tách câu/từ thành các tiếng (chữ thường, bỏ dấu câu). */
export function tachTieng(cau: string): string[] {
  return cau.normalize('NFC').toLowerCase().replace(/[.,!?;:"“”]/g, ' ').split(/\s+/).filter(Boolean)
}

/** Sinh mọi tiếng viết đúng chính tả từ âm đầu × vần × thanh. */
export function dungBangTieng(nd: NoiDung, kieu: KieuDatDau = 'moi'): Tieng[] {
  const ketQua: Tieng[] = []
  const daCo = new Map<string, string>()
  for (const a of nd.amDau) {
    for (const v of nd.van) {
      for (const t of CAC_THANH) {
        const kq = ghep(a.am, v, t, { kieuDatDau: kieu })
        if (!kq.hopLe) continue
        const khoa = `${a.am}+${v.van}+${t}`
        const trung = daCo.get(kq.tieng)
        if (trung) throw new Error(`Tiếng "${kq.tieng}" sinh ra hai lần: ${trung} và ${khoa}`)
        daCo.set(kq.tieng, khoa)
        ketQua.push({ tieng: kq.tieng, amDau: a.am, van: v.van, thanh: t, muc: 'khong' })
      }
    }
  }
  return ketQua
}

/** Từ chỉ loại đứng trước, để ví dụ đọc tự nhiên: "gà" → "con gà", "cam" → "quả cam". */
const LOAI_TU = ['con', 'cái', 'quả', 'cây', 'hoa', 'củ', 'bông', 'chiếc', 'ngôi', 'màu', 'số']

export interface NguonNghia {
  /** Từ ngữ thông dụng (mỗi từ một hay nhiều tiếng), theo thứ tự ưu tiên làm ví dụ. */
  tuThongDung: string[]
  /** Tiếng có thật nhưng ít gặp. */
  tiengItGap: string[]
  tuCoHinh: TuCoHinh[]
}

/**
 * Gắn mức có nghĩa, từ ví dụ và hình cho bảng tiếng (sửa tại chỗ).
 * Ví dụ ưu tiên dạng "con gà"/"quả cam", rồi từ hai tiếng gặp đầu tiên trong kho từ (xếp theo chủ đề).
 */
export function ganNghia(bang: Tieng[], nguon: NguonNghia): void {
  const chuan = (s: string) => s.normalize('NFC').toLowerCase().trim()
  const hinhCua = new Map(nguon.tuCoHinh.map((t) => [chuan(t.tu), t.hinh]))
  const tatCaTu = [...nguon.tuThongDung.map(chuan), ...nguon.tuCoHinh.map((t) => chuan(t.tu))]
  const thongDung = new Set(tatCaTu.flatMap(tachTieng))
  const itGap = new Set(nguon.tiengItGap.map(chuan))
  const tuNhieuTieng = new Map<string, string[]>()
  for (const tu of tatCaTu) {
    const ds = tachTieng(tu)
    if (ds.length < 2) continue
    for (const t of new Set(ds)) {
      if (!tuNhieuTieng.has(t)) tuNhieuTieng.set(t, [])
      tuNhieuTieng.get(t)!.push(tu)
    }
  }
  for (const t of bang) {
    t.muc = thongDung.has(t.tieng) ? 'thong_dung' : itGap.has(t.tieng) ? 'it_gap' : 'khong'
    if (t.muc !== 'thong_dung') continue
    const ds = tuNhieuTieng.get(t.tieng) ?? []
    const loai = ds.find((tu) => { const x = tachTieng(tu); return x.length === 2 && x[1] === t.tieng && LOAI_TU.includes(x[0]) })
    const hai = ds.find((tu) => tachTieng(tu).length === 2)
    const viDu = loai ?? hai ?? ds[0]
    if (viDu) t.viDu = viDu
    const hinh = hinhCua.get(t.tieng) ?? (viDu && hinhCua.get(viDu))
    if (hinh) t.hinh = hinh
  }
}

/** Tách một tiếng đã viết thành (âm đầu, vần, thanh) bằng cách tra bảng. */
export function taoTraCuu(bang: Tieng[]): Map<string, Tieng> {
  return new Map(bang.map((t) => [t.tieng, t]))
}

/** Tiếng không được có trong nội dung cho bé (thô tục). */
export const TIENG_CAM = new Set(['địt', 'đít', 'buồi', 'đái', 'ỉa', 'ị', 'dái', 'lồn', 'cặc', 'đéo', 'đụ', 'đĩ'])

export interface NoiDungThem { tuNgu?: string[]; tiengItGap?: string[]; cau?: string[] }

/** Kiểm tra dữ liệu; trả về danh sách lỗi (rỗng = ổn). */
export function kiemTraNoiDung(
  nd: NoiDung, bang: Tieng[], loTrinh: Record<string, BaiHoc[]>, tuCoHinh: TuCoHinh[] = [], them: NoiDungThem = {},
): string[] {
  const loi: string[] = []
  const traCuu = taoTraCuu(bang)
  const kiemTu = (file: string, ds: string[]) => {
    for (const tu of ds) {
      for (const tieng of tachTieng(tu)) {
        if (!traCuu.has(tieng)) loi.push(`${file}: tiếng "${tieng}" (trong "${tu}") không ghép được`)
        if (TIENG_CAM.has(tieng)) loi.push(`${file}: "${tu}" không hợp với bé`)
      }
    }
  }
  const trung = (ten: string, ds: string[]) => {
    const s = new Set<string>()
    for (const x of ds) { if (s.has(x)) loi.push(`${ten}: "${x}" bị lặp`); s.add(x) }
  }
  kiemTu('tu-ngu.csv', them.tuNgu ?? [])
  kiemTu('tieng-it-gap.csv', them.tiengItGap ?? [])
  kiemTu('cau.csv', them.cau ?? [])
  trung('tu-ngu.csv', them.tuNgu ?? [])
  const chuCai = new Set(nd.chuCai.map((c) => c.chu))
  const amDau = new Set(nd.amDau.map((a) => a.am))
  const van = new Set(nd.van.map((v) => v.van))
  const thanh = new Set(nd.thanh.map((t) => t.id))

  trung('chu-cai.csv', nd.chuCai.map((c) => c.chu))
  trung('am-dau.csv', nd.amDau.map((a) => a.am))
  trung('van.csv', nd.van.map((v) => v.van))

  if (nd.chuCai.length !== 29) loi.push(`chu-cai.csv: cần 29 chữ cái, đang có ${nd.chuCai.length}`)
  for (const t of CAC_THANH) if (!thanh.has(t)) loi.push(`thanh.csv: thiếu thanh "${t}"`)

  for (const v of nd.van) {
    const t = traCuu.get(v.viDu)
    if (!t) loi.push(`van.csv: ví dụ "${v.viDu}" của vần "${v.van}" không ghép được từ bảng âm đầu/vần/thanh`)
    else if (t.van !== v.van) loi.push(`van.csv: ví dụ "${v.viDu}" thuộc vần "${t.van}", không phải "${v.van}"`)
  }
  for (const a of nd.amDau) {
    const t = traCuu.get(a.tuViDu)
    if (!t) loi.push(`am-dau.csv: ví dụ "${a.tuViDu}" của âm "${a.am}" không ghép được`)
    else if (t.amDau !== a.am) loi.push(`am-dau.csv: ví dụ "${a.tuViDu}" có âm đầu "${t.amDau}", không phải "${a.am}"`)
    if (a.loai === 'ghep' && !a.hinh) loi.push(`am-dau.csv: chữ ghép "${a.am}" chưa có hình`)
  }
  for (const c of nd.chuCai) {
    if (!c.viDu || !c.hinh) { loi.push(`chu-cai.csv: chữ "${c.chu}" thiếu từ ví dụ hoặc hình`); continue }
    for (const tieng of tachTieng(c.viDu)) if (!traCuu.has(tieng)) loi.push(`chu-cai.csv: tiếng "${tieng}" trong "${c.viDu}" không ghép được`)
    if (!viTriChu(c.viDu, c.chu)) loi.push(`chu-cai.csv: ví dụ "${c.viDu}" không có chữ "${c.chu}"`)
  }

  for (const t of tuCoHinh) {
    for (const tieng of tachTieng(t.tu)) if (!traCuu.has(tieng)) loi.push(`tu-khoa.csv: tiếng "${tieng}" không ghép được`)
    if (!t.hinh) loi.push(`tu-khoa.csv: "${t.tu}" chưa có hình`)
  }
  trung('tu-khoa.csv', tuCoHinh.map((t) => t.tu))

  for (const [tenFile, bai] of Object.entries(loTrinh)) {
    const moA = new Set<string>([''])
    const moV = new Set<string>()
    const moT = new Set<string>(['ngang'])
    bai.forEach((b, i) => {
      const o = `${tenFile} bài ${b.bai}`
      if (b.bai !== i + 1) loi.push(`${o}: số bài phải là ${i + 1}`)
      for (const c of b.chuMoi) if (!chuCai.has(c)) loi.push(`${o}: chữ "${c}" không có trong chu-cai.csv`)
      for (const a of b.amDauMoi) { if (!amDau.has(a)) loi.push(`${o}: âm đầu "${a}" không có trong am-dau.csv`); moA.add(a) }
      for (const v of b.vanMoi) { if (!van.has(v)) loi.push(`${o}: vần "${v}" không có trong van.csv`); moV.add(v) }
      for (const t of b.thanhMoi) { if (!thanh.has(t)) loi.push(`${o}: thanh "${t}" không hợp lệ`); moT.add(t) }
      for (const tu of [...b.tuKhoa, ...b.cauDoc]) {
        for (const tieng of tachTieng(tu)) {
          const t = traCuu.get(tieng)
          if (!t) { loi.push(`${o}: tiếng "${tieng}" không ghép được`); continue }
          const thieu = [
            !moA.has(t.amDau) && `âm đầu "${t.amDau}"`,
            !moV.has(t.van) && `vần "${t.van}"`,
            !moT.has(t.thanh) && `thanh "${t.thanh}"`,
          ].filter(Boolean)
          if (thieu.length) loi.push(`${o}: tiếng "${tieng}" dùng ${thieu.join(', ')} chưa học tới bài này`)
        }
      }
    })
  }
  return loi
}
