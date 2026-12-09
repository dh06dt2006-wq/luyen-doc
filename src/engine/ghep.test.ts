import { describe, expect, it } from 'vitest'
import { ghep, type NhomVan } from './ghep.ts'
import type { ThanhId } from './thanh.ts'

const nhomCua = (van: string): NhomVan =>
  /^(o[aăeo]|u[yêâ])/.test(van) ? 'am_dem' : /^(iê|ia|ua|uô|ưa|ươ)/.test(van) ? 'nguyen_am_doi' : /^.$/u.test(van) ? 'nguyen_am' : 'am_cuoi'
const g = (amDau: string, van: string, thanh: ThanhId = 'ngang') => ghep(amDau, { van, nhom: nhomCua(van) }, thanh)
const tieng = (amDau: string, van: string, thanh: ThanhId = 'ngang') => {
  const kq = g(amDau, van, thanh)
  return kq.hopLe ? kq.tieng : `SAI:${kq.lyDo}`
}

describe('ghép tiếng hợp lệ', () => {
  it.each([
    ['b', 'a', 'huyen', 'bà'],
    ['', 'a', 'huyen', 'à'],
    ['', 'ăn', 'ngang', 'ăn'],
    ['ngh', 'i', 'hoi', 'nghỉ'],
    ['k', 'e', 'ngang', 'ke'],
    ['gh', 'ê', 'sac', 'ghế'],
    ['qu', 'a', 'hoi', 'quả'],
    ['qu', 'y', 'sac', 'quý'],
    ['qu', 'ê', 'ngang', 'quê'],
    ['qu', 'ôc', 'sac', 'quốc'],
    ['qu', 'iên', 'ngang', 'quyên'],
    ['qu', 'it', 'sac', 'quýt'],
    ['gi', 'i', 'huyen', 'gì'],
    ['gi', 'in', 'huyen', 'gìn'],
    ['gi', 'iêng', 'sac', 'giếng'],
    ['gi', 'a', 'huyen', 'già'],
    ['gi', 'ưa', 'nga', 'giữa'],
    ['', 'iên', 'ngang', 'yên'],
    ['', 'iêu', 'ngang', 'yêu'],
    ['ng', 'oan', 'ngang', 'ngoan'],
    ['h', 'oa', 'huyen', 'hoà'],
    ['th', 'uy', 'hoi', 'thuỷ'],
    ['ch', 'uyên', 'nang', 'chuyện'],
    ['tr', 'ươ' + 'ng', 'huyen', 'trường'],
    ['b', 'ac', 'sac', 'bác'],
    ['b', 'ac', 'nang', 'bạc'],
  ] as const)('%s + %s + %s = %s', (a, v, t, kq) => {
    expect(tieng(a, v, t)).toBe(kq)
  })
})

describe('ghép sai và gợi ý', () => {
  it('c, g, ng trước i, e, ê → gợi ý k, gh, ngh', () => {
    expect(g('c', 'i')).toMatchObject({ hopLe: false, lyDo: 'c_truoc_i_e_ee', goiY: { amDau: 'k' } })
    expect(g('g', 'e')).toMatchObject({ hopLe: false, goiY: { amDau: 'gh' } })
    expect(g('ng', 'ê')).toMatchObject({ hopLe: false, goiY: { amDau: 'ngh' } })
    expect(g('ng', 'iêng')).toMatchObject({ hopLe: false, goiY: { amDau: 'ngh' } })
  })

  it('k, gh, ngh trước nguyên âm khác → gợi ý c, g, ng', () => {
    expect(g('k', 'a')).toMatchObject({ hopLe: false, lyDo: 'k_chi_truoc_i_e_ee', goiY: { amDau: 'c' } })
    expect(g('gh', 'o')).toMatchObject({ hopLe: false, goiY: { amDau: 'g' } })
    expect(g('ngh', 'u')).toMatchObject({ hopLe: false, goiY: { amDau: 'ng' } })
  })

  it('c + vần có âm đệm → gợi ý qu', () => {
    expect(g('c', 'oa')).toMatchObject({ hopLe: false, lyDo: 'c_truoc_am_dem', goiY: { amDau: 'qu' } })
  })

  it('qu + vần có âm đệm → gợi ý bỏ âm đệm', () => {
    expect(g('qu', 'oa')).toMatchObject({ hopLe: false, lyDo: 'qu_van_khong_hop', goiY: { van: 'a' } })
    expect(g('qu', 'u').hopLe).toBe(false)
    expect(g('qu', 'i').hopLe).toBe(false)
  })

  it('vần tận cùng p, t, c, ch chỉ có thanh sắc, nặng', () => {
    for (const t of ['ngang', 'huyen', 'hoi', 'nga'] as const) {
      expect(g('b', 'ac', t)).toMatchObject({ hopLe: false, lyDo: 'thanh_van_tac', goiY: { thanh: ['sac', 'nang'] } })
    }
  })

  it('gi + ia, iu, ê… không dùng vì trùng chữ viết', () => {
    expect(g('gi', 'ia').hopLe).toBe(false)
    expect(g('gi', 'iu').hopLe).toBe(false)
    expect(g('gi', 'êng')).toMatchObject({ hopLe: false, goiY: { van: 'iêng' } })
  })

  it('sau phụ âm viết i thay vì y', () => {
    expect(g('l', 'y')).toMatchObject({ hopLe: false, lyDo: 'y_sau_phu_am', goiY: { van: 'i' } })
    expect(tieng('', 'y', 'sac')).toBe('ý')
  })
})
