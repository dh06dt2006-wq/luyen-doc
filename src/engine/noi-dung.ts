/**
 * Mô hình dữ liệu nội dung và các bước dựng bảng `tieng`, kiểm tra lộ trình.
 * Không đọc file: nhận nội dung CSV dạng chuỗi để chạy được cả ở Node lẫn trình duyệt.
 */
import { docCsv, tachNhieu } from './csv.ts'
import { ghep, type NhomVan, type VanVao } from './ghep.ts'
import { CAC_THANH, type KieuDatDau, type ThanhId } from './thanh.ts'

export interface ChuCai { chu: string; hoa: string; tenChu: string; tenAm: string; loai: 'nguyen_am' | 'phu_am' }
export interface AmDau { am: string; tenDoc: string; loai: 'khong_am_dau' | 'don' | 'ghep'; tuViDu: string }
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

export interface Tieng {
  tieng: string
  amDau: string
  van: string
  thanh: ThanhId
  /** Có trong từ khoá/ví dụ do người soạn nội dung đưa vào (đã được duyệt). */
  coTrongNoiDung: boolean
}

export interface NguonCsv { chuCai: string; amDau: string; van: string; thanh: string }

const NHOM_VAN: NhomVan[] = ['nguyen_am', 'am_cuoi', 'nguyen_am_doi', 'am_dem']

export function docNoiDung(nguon: NguonCsv): NoiDung {
  const chuCai = docCsv(nguon.chuCai).map((d) => ({
    chu: d.chu, hoa: d.hoa, tenChu: d.ten_chu, tenAm: d.ten_am, loai: d.loai as ChuCai['loai'],
  }))
  const amDau = docCsv(nguon.amDau).map((d) => ({
    am: d.am, tenDoc: d.ten_doc, loai: d.loai as AmDau['loai'], tuViDu: d.tu_vi_du,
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

/** Tách câu/từ thành các tiếng (chữ thường, bỏ dấu câu). */
export function tachTieng(cau: string): string[] {
  return cau.normalize('NFC').toLowerCase().replace(/[.,!?;:"“”]/g, ' ').split(/\s+/).filter(Boolean)
}

/** Sinh mọi tiếng viết đúng chính tả từ âm đầu × vần × thanh. */
export function dungBangTieng(nd: NoiDung, kieu: KieuDatDau = 'moi', tuDaDuyet: Iterable<string> = []): Tieng[] {
  const daDuyet = new Set([...tuDaDuyet].map((t) => t.normalize('NFC').toLowerCase()))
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
        ketQua.push({ tieng: kq.tieng, amDau: a.am, van: v.van, thanh: t, coTrongNoiDung: daDuyet.has(kq.tieng) })
      }
    }
  }
  return ketQua
}

/** Tách một tiếng đã viết thành (âm đầu, vần, thanh) bằng cách tra bảng. */
export function taoTraCuu(bang: Tieng[]): Map<string, Tieng> {
  return new Map(bang.map((t) => [t.tieng, t]))
}

/** Kiểm tra dữ liệu; trả về danh sách lỗi (rỗng = ổn). */
export function kiemTraNoiDung(nd: NoiDung, bang: Tieng[], loTrinh: Record<string, BaiHoc[]>, tuCoHinh: TuCoHinh[] = []): string[] {
  const loi: string[] = []
  const traCuu = taoTraCuu(bang)
  const chuCai = new Set(nd.chuCai.map((c) => c.chu))
  const amDau = new Set(nd.amDau.map((a) => a.am))
  const van = new Set(nd.van.map((v) => v.van))
  const thanh = new Set(nd.thanh.map((t) => t.id))

  const trung = (ten: string, ds: string[]) => {
    const s = new Set<string>()
    for (const x of ds) { if (s.has(x)) loi.push(`${ten}: "${x}" bị lặp`); s.add(x) }
  }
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
