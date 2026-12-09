/**
 * Đặt dấu thanh cho một vần đã viết đúng chính tả.
 *
 * Dấu luôn đặt trong phần vần (âm đầu không bao giờ mang dấu), nên hàm chỉ
 * cần biết vần. Kết quả luôn ở dạng Unicode NFC.
 */

export type ThanhId = 'ngang' | 'huyen' | 'sac' | 'hoi' | 'nga' | 'nang'

/** "moi": hoà, khoẻ, thuỷ (dấu trên âm chính). "cu": hòa, khỏe, thủy. */
export type KieuDatDau = 'moi' | 'cu'

export const CAC_THANH: readonly ThanhId[] = ['ngang', 'huyen', 'sac', 'hoi', 'nga', 'nang']

const DAU_KET_HOP: Record<ThanhId, string> = {
  ngang: '',
  huyen: '̀',
  sac: '́',
  hoi: '̉',
  nga: '̃',
  nang: '̣',
}

const NGUYEN_AM = new Set([...'aăâeêioôơuưy'])
const NGUYEN_AM_CO_MU = new Set([...'ăâêôơư'])
const CAP_AM_DEM = new Set(['oa', 'oe', 'uy'])

/** Vị trí (chỉ số ký tự) của nguyên âm sẽ mang dấu trong vần. */
export function viTriDatDau(van: string, kieu: KieuDatDau = 'moi'): number {
  const chu = [...van.normalize('NFC')]
  let hetNguyenAm = 0
  while (hetNguyenAm < chu.length && NGUYEN_AM.has(chu[hetNguyenAm])) hetNguyenAm++
  if (hetNguyenAm === 0) throw new Error(`Vần "${van}" không bắt đầu bằng nguyên âm`)

  const cum = chu.slice(0, hetNguyenAm)
  const coAmCuoi = hetNguyenAm < chu.length

  // 1. Có nguyên âm mang mũ/móc (ă â ê ô ơ ư): dấu đặt lên chữ cuối cùng loại đó (ươ → ơ).
  for (let i = cum.length - 1; i >= 0; i--) {
    if (NGUYEN_AM_CO_MU.has(cum[i])) return i
  }
  // 2. Có âm cuối: dấu đặt lên nguyên âm cuối của cụm (hoàn, toán, quýt).
  if (coAmCuoi) return cum.length - 1
  // 3. Một nguyên âm.
  if (cum.length === 1) return 0
  // 4. Ba nguyên âm (oai, oay, uya, uyu): nguyên âm giữa.
  if (cum.length >= 3) return 1
  // 5. Hai nguyên âm: oa, oe, uy theo kiểu đặt dấu; còn lại (ai, ao, ia, ua, ...) nguyên âm đầu.
  if (CAP_AM_DEM.has(cum.join(''))) return kieu === 'moi' ? 1 : 0
  return 0
}

export function datDauThanh(van: string, thanh: ThanhId, kieu: KieuDatDau = 'moi'): string {
  const goc = van.normalize('NFC')
  if (thanh === 'ngang') return goc
  const chu = [...goc]
  const i = viTriDatDau(goc, kieu)
  chu[i] = (chu[i] + DAU_KET_HOP[thanh]).normalize('NFC')
  return chu.join('').normalize('NFC')
}

/** Vần tận cùng bằng p, t, c, ch chỉ đi với thanh sắc và nặng. */
export function laVanTac(van: string): boolean {
  return /(p|t|c|ch)$/.test(van)
}
