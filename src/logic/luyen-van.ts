/**
 * Logic các trò luyện ghép vần (thuần, có test):
 * tách tiếng, thang chữ, tìm vần, đọc từ và câu.
 */
import type { DuLieuApp } from '../du-lieu.ts'
import { tachTieng, type Tieng, type TuCoHinh } from '../engine/noi-dung.ts'
import { docDuoc, type DaMo } from './mo-khoa.ts'
import { tron, type Rng } from './tro-choi.ts'

export type Phan = 'amDau' | 'van' | 'thanh'
const CAC_PHAN: Phan[] = ['amDau', 'van', 'thanh']

const ngauNhien = <T,>(ds: readonly T[], rng: Rng): T | undefined => ds[Math.floor(rng() * ds.length)]

/** Tiếng thông dụng bé đọc được; ít quá (dưới `toiThieu`) thì nới ra tiếng thông dụng có vần đã học. */
export function tiengLuyen(tieng: Tieng[], mo: DaMo, toiThieu = 8): Tieng[] {
  const ds = tieng.filter((t) => t.muc === 'thong_dung' && docDuoc(t, mo))
  if (ds.length >= toiThieu) return ds
  return tieng.filter((t) => t.muc === 'thong_dung' && mo.van.has(t.van) && (mo.amDau.has(t.amDau) || mo.thanh.has(t.thanh)))
}

/** Hai tiếng khác nhau đúng một phần (âm đầu, vần hoặc thanh) thì trả về phần đó. */
export function phanKhac(a: Tieng, b: Tieng): Phan | undefined {
  const khac = CAC_PHAN.filter((p) => a[p] !== b[p])
  return khac.length === 1 ? khac[0] : undefined
}

// ---------- Tách tiếng: nghe "mèo" → chọn âm đầu m, vần eo ----------

export interface CauTach { dich: Tieng; amDau: string[]; van: string[] }

export function taoCauTach(ds: Tieng[], rng: Rng = Math.random, tru?: string, soLuaChon = 3): CauTach | undefined {
  const coAm = ds.filter((t) => t.amDau !== '' && t.tieng !== tru)
  const dich = ngauNhien(coAm, rng)
  if (!dich) return undefined
  const khac = (phan: 'amDau' | 'van') =>
    tron([...new Set(ds.map((t) => t[phan]).filter((x) => x !== '' && x !== dich[phan]))], rng).slice(0, soLuaChon - 1)
  return { dich, amDau: tron([dich.amDau, ...khac('amDau')], rng), van: tron([dich.van, ...khac('van')], rng) }
}

// ---------- Thang chữ: ba → bà → cà → cá ... mỗi bậc đổi một phần ----------

export function hangXom(t: Tieng, ds: Tieng[]): Tieng[] {
  return ds.filter((x) => x.tieng !== t.tieng && phanKhac(t, x) !== undefined)
}

/** Một thang `doDai` tiếng không lặp, bậc sau khác bậc trước đúng một phần. Thử vài lần, trả về thang dài nhất. */
export function taoThang(ds: Tieng[], doDai: number, rng: Rng = Math.random): Tieng[] {
  let tot: Tieng[] = []
  for (let lan = 0; lan < 30 && tot.length < doDai; lan++) {
    const dau = ngauNhien(ds, rng)
    if (!dau) break
    const thang = [dau]
    while (thang.length < doDai) {
      const cuoi = thang[thang.length - 1]
      // Ưu tiên đổi phần khác với lần đổi trước cho thang đỡ đơn điệu.
      const truoc = thang.length >= 2 ? phanKhac(thang[thang.length - 2], cuoi) : undefined
      const xom = hangXom(cuoi, ds).filter((x) => !thang.includes(x))
      const doiKhac = xom.filter((x) => phanKhac(cuoi, x) !== truoc)
      const tiep = ngauNhien(doiKhac.length ? doiKhac : xom, rng)
      if (!tiep) break
      thang.push(tiep)
    }
    if (thang.length > tot.length) tot = thang
  }
  return tot
}

/** Lựa chọn cho một bậc: tiếng đích và vài hàng xóm khác của tiếng hiện tại. */
export function luaChonBac(hienTai: Tieng, dich: Tieng, ds: Tieng[], rng: Rng = Math.random, so = 3): Tieng[] {
  const xom = tron(hangXom(hienTai, ds).filter((x) => x.tieng !== dich.tieng), rng)
  const them = tron(ds.filter((x) => x.tieng !== dich.tieng && x.tieng !== hienTai.tieng && !xom.includes(x)), rng)
  return tron([dich, ...[...xom, ...them].slice(0, so - 1)], rng)
}

// ---------- Tìm vần: chạm các tranh có vần "an" ----------

export interface OTranh { tu: string; hinh: string; dung: boolean }
export interface CauTimVan { van: string; o: OTranh[] }

/** Từ chỉ loại đứng đầu ("quả bóng", "cái ô"): bé gọi tên theo tiếng sau nên không tính vần của nó. */
const TU_CHI_LOAI = new Set(['con', 'cái', 'quả', 'cây', 'hoa', 'bông', 'chiếc', 'củ', 'xe', 'máy', 'bánh'])

/**
 * Từ có hình chứa vần `van` không. Trả về undefined khi mơ hồ (vần chỉ nằm ở từ chỉ loại,
 * như "a" trong "quả bóng"): những từ này không dùng cho câu hỏi về vần đó.
 */
export function coVan(tu: string, van: string, traCuu: Map<string, Tieng>): boolean | undefined {
  const ds = tachTieng(tu)
  const co = (x: string) => traCuu.get(x)?.van === van
  const chinh = ds.length > 1 && TU_CHI_LOAI.has(ds[0]) ? ds.slice(1) : ds
  if (chinh.some(co)) return true
  return ds.some(co) ? undefined : false
}

export function taoCauTimVan(
  van: string, tuCoHinh: TuCoHinh[], traCuu: Map<string, Tieng>, rng: Rng = Math.random, soO = 6,
): CauTimVan | undefined {
  const ngan = tuCoHinh.filter((t) => tachTieng(t.tu).length <= 2)
  const dung = tron(ngan.filter((t) => coVan(t.tu, van, traCuu) === true), rng)
  if (dung.length < 2) return undefined
  const soDung = Math.min(dung.length, 2 + Math.floor(rng() * 2))
  const sai = tron(ngan.filter((t) => coVan(t.tu, van, traCuu) === false), rng).slice(0, soO - soDung)
  return {
    van,
    o: tron([...dung.slice(0, soDung).map((t) => ({ ...t, dung: true })), ...sai.map((t) => ({ ...t, dung: false }))], rng),
  }
}

/** Các vần chơi được (có ít nhất 2 tranh), ưu tiên vần gần đây. */
export function vanTimDuoc(ungVien: string[], tuCoHinh: TuCoHinh[], traCuu: Map<string, Tieng>): string[] {
  return ungVien.filter((v) => tuCoHinh.filter((t) => tachTieng(t.tu).length <= 2 && coVan(t.tu, v, traCuu) === true).length >= 2)
}

// ---------- Đọc từ và câu ----------

export interface CauDocTu { dich: TuCoHinh; luaChon: TuCoHinh[] }

export function docDuocHet(cau: string, traCuu: Map<string, Tieng>, mo: DaMo): boolean {
  return tachTieng(cau).every((x) => docDuoc(traCuu.get(x), mo))
}

/** Đọc từ rồi chọn tranh đúng. Ưu tiên từ bé đọc được, từ hai tiếng. */
export function taoCauDocTu(tuDoc: TuCoHinh[], tatCa: TuCoHinh[], rng: Rng = Math.random, tru?: string, so = 3): CauDocTu | undefined {
  const ds = tuDoc.filter((t) => t.tu !== tru)
  const hai = ds.filter((t) => tachTieng(t.tu).length >= 2)
  const dich = ngauNhien(hai.length >= 3 && rng() < 0.6 ? hai : ds, rng)
  if (!dich) return undefined
  const nhieu = tron(tatCa.filter((t) => t.tu !== dich.tu && t.hinh !== dich.hinh), rng)
  const khacHinh: TuCoHinh[] = []
  for (const t of nhieu) if (khacHinh.length < so - 1 && !khacHinh.some((k) => k.hinh === t.hinh)) khacHinh.push(t)
  return { dich, luaChon: tron([dich, ...khacHinh], rng) }
}

/** Câu bé đọc được, câu ngắn trước. Chưa đọc được câu nào thì lấy vài câu ngắn nhất. */
export function cauDocDuoc(dl: Pick<DuLieuApp, 'cau'>, traCuu: Map<string, Tieng>, mo: DaMo, toiThieu = 3): string[] {
  const theoDoDai = [...dl.cau].sort((a, b) => tachTieng(a).length - tachTieng(b).length)
  const duoc = theoDoDai.filter((c) => docDuocHet(c, traCuu, mo))
  return duoc.length >= toiThieu ? duoc : theoDoDai.slice(0, Math.max(toiThieu, duoc.length))
}

// ---------- Tìm vần: tô vần trong chữ dưới tranh ----------

export interface MauChu { chu: string; dam: boolean }

/**
 * Chia từ dưới tranh thành các đoạn để tô: phần vần `van` (kèm dấu thanh) của tiếng chứa vần
 * thì `dam: true`. "con mèo" + "eo" → con ·m· **èo**. Từ chỉ loại đứng đầu không tô (như coVan).
 */
export function toVanTrongTu(tu: string, van: string, traCuu: Map<string, Tieng>): MauChu[] {
  const chu = tu.normalize('NFC').split(/(\s+)/)
  const tieng = chu.filter((x) => x.trim() !== '')
  const boDau = tieng.length > 1 && TU_CHI_LOAI.has(tieng[0].toLowerCase())
  const kq: MauChu[] = []
  const them = (s: string, dam: boolean) => {
    if (!s) return
    const cuoi = kq[kq.length - 1]
    if (cuoi && cuoi.dam === dam) cuoi.chu += s
    else kq.push({ chu: s, dam })
  }
  let thu = 0
  for (const x of chu) {
    if (x.trim() === '') { them(x, false); continue }
    const t = traCuu.get(x.toLowerCase())
    const laChiLoai = boDau && thu === 0
    thu++
    if (!t || t.van !== van || laChiLoai) { them(x, false); continue }
    // Phần vần là phần sau âm đầu; "gì" (gi + i) không tách được thì tô cả tiếng.
    const dau = x.slice(0, t.amDau.length).toLowerCase() === t.amDau ? t.amDau.length : 0
    const cat = dau < x.length ? dau : 0
    them(x.slice(0, cat), false)
    them(x.slice(cat), true)
  }
  return kq
}
