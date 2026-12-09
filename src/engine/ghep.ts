/**
 * Máy ghép vần: âm đầu + vần + thanh → tiếng viết đúng chính tả.
 *
 * Engine làm việc trên CHỮ VIẾT, giống cách SGK lớp 1 dạy ("qu + a = qua").
 * Nó chỉ trả lời "viết như thế có đúng quy tắc chính tả không". Việc tiếng đó
 * có thật/thông dụng hay không là thông tin của bảng dữ liệu `tieng`.
 */
import { datDauThanh, laVanTac, type KieuDatDau, type ThanhId } from './thanh.ts'

export type NhomVan = 'nguyen_am' | 'am_cuoi' | 'nguyen_am_doi' | 'am_dem'

export interface VanVao {
  van: string
  nhom: NhomVan
}

export type LyDo =
  | 'c_truoc_i_e_ee' // c/g/ng đứng trước i, e, ê → phải dùng k/gh/ngh
  | 'k_chi_truoc_i_e_ee' // k/gh/ngh chỉ đứng trước i, e, ê
  | 'c_truoc_am_dem' // c + oa/oe/uy... → phải dùng qu
  | 'qu_van_khong_hop' // qu không đi với vần này
  | 'gi_ia' // gi + ia / iu / ê… trùng chữ viết với gi + a / u / iê…
  | 'thanh_van_tac' // vần tận cùng p/t/c/ch chỉ có thanh sắc, nặng
  | 'y_sau_phu_am' // quy ước: sau phụ âm viết i, không viết y (trừ qu)

export type KetQuaGhep =
  | { hopLe: true; tieng: string; viet: string }
  | { hopLe: false; lyDo: LyDo; goiY: GoiY }

/** Gợi ý cách sửa: đổi làn nào, sang lựa chọn nào (nếu biết). */
export interface GoiY {
  lan: 'amDau' | 'van' | 'thanh'
  thanh?: ThanhId[]
  amDau?: string
  van?: string
}

const TRUOC_I_E_EE = /^(i|e|ê)/
const CAP_THAY_THE: Record<string, string> = { c: 'k', g: 'gh', ng: 'ngh', k: 'c', gh: 'g', ngh: 'ng' }

export interface TuyChonGhep {
  kieuDatDau?: KieuDatDau
}

/**
 * Ghép âm đầu (chuỗi rỗng = không có âm đầu), vần và thanh.
 * `viet` là dạng không dấu sau khi áp quy tắc chính tả (vd "gi" + "in" → "gin").
 */
export function ghep(amDau: string, van: VanVao, thanh: ThanhId, tuyChon: TuyChonGhep = {}): KetQuaGhep {
  const kieu = tuyChon.kieuDatDau ?? 'moi'
  const v = van.van.normalize('NFC')

  // Quy tắc thanh: vần tắc chỉ có sắc, nặng (bác, bạc; không có "bàc").
  if (laVanTac(v) && thanh !== 'sac' && thanh !== 'nang') {
    return { hopLe: false, lyDo: 'thanh_van_tac', goiY: { lan: 'thanh', thanh: ['sac', 'nang'] } }
  }

  const truocIEE = TRUOC_I_E_EE.test(v)

  switch (amDau) {
    case 'c':
    case 'g':
    case 'ng':
      if (truocIEE) {
        return { hopLe: false, lyDo: 'c_truoc_i_e_ee', goiY: { lan: 'amDau', amDau: CAP_THAY_THE[amDau] } }
      }
      if (amDau === 'c' && van.nhom === 'am_dem') {
        return { hopLe: false, lyDo: 'c_truoc_am_dem', goiY: { lan: 'amDau', amDau: 'qu' } }
      }
      break
    case 'k':
    case 'gh':
    case 'ngh':
      if (!truocIEE) {
        return { hopLe: false, lyDo: 'k_chi_truoc_i_e_ee', goiY: { lan: 'amDau', amDau: CAP_THAY_THE[amDau] } }
      }
      break
  }

  // Quy ước i/y: sau phụ âm viết i (kĩ, lí); y đứng một mình hoặc sau qu.
  if (v === 'y' && amDau !== '' && amDau !== 'qu') {
    return { hopLe: false, lyDo: 'y_sau_phu_am', goiY: { lan: 'van', van: 'i' } }
  }

  let phanDau = amDau
  let phanVan = v

  if (amDau === 'qu') {
    // qu đã chứa âm đệm: qu + a = qua, qu + ê = quê, qu + y = quy, qu + iên → quyên.
    if (van.nhom === 'am_dem') {
      return { hopLe: false, lyDo: 'qu_van_khong_hop', goiY: { lan: 'van', van: v.slice(1) } }
    }
    if (/^(u|o(?!o)|ư)/.test(v) || v === 'i' || v === 'ia' || v === 'iu') {
      return { hopLe: false, lyDo: 'qu_van_khong_hop', goiY: { lan: 'van', van: 'a' } }
    }
    if (v.startsWith('i')) phanVan = 'y' + v.slice(1)
  } else if (amDau === 'gi') {
    // gi gộp chữ i của vần: gi + i = gi (gì), gi + in = gin, gi + iêng = giêng.
    // gi + ia, gi + iu sẽ trùng với gi + a, gi + u nên không dùng.
    if (v === 'ia' || v === 'iu') {
      return { hopLe: false, lyDo: 'gi_ia', goiY: { lan: 'van', van: v.slice(1) } }
    }
    // gi + ê… trùng chữ viết với gi + iê… (giêng, giếng, giết): chỉ dùng dạng iê.
    if (v.startsWith('ê')) {
      return { hopLe: false, lyDo: 'gi_ia', goiY: { lan: 'van', van: 'i' + v } }
    }
    if (v.startsWith('i')) phanDau = 'g'
  } else if (amDau === '') {
    // Không có âm đầu: iê viết thành yê (yên, yêu, yếm).
    if (v.startsWith('iê')) phanVan = 'y' + v.slice(1)
  }

  // Với gi + vần bắt đầu bằng i, chữ i của "gi" là nguyên âm mang dấu (gì, gìn).
  const tieng = phanDau + datDauThanh(phanVan, thanh, kieu)
  return { hopLe: true, tieng: tieng.normalize('NFC'), viet: phanDau + phanVan }
}
