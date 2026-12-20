import { describe, expect, it } from 'vitest'
import d from '../../public/data/noi-dung.json'
import type { DuLieuApp } from '../du-lieu.ts'
import { taoTraCuu, tachTieng } from '../engine/noi-dung.ts'
import { CHANG_BAI, changCua, chonOnBaiCu, chonTruyenChoBai, docDuocToiBai, nhomTheoChang, tuChoTroChoi, xepBuoc, type BuocBai } from './khung-bai.ts'
import { chuaDonVi } from './mo-khoa.ts'
import { theMoi } from './leitner.ts'

const dl = d as unknown as DuLieuApp
const loTrinh = Object.values(dl.loTrinh)[0]
const traCuu = taoTraCuu(dl.tieng)
const coDonViCua = (bai: number) => {
  const b = loTrinh[bai - 1]
  const dv = { amDau: b.amDauMoi, van: b.vanMoi, chu: b.chuMoi }
  return (tu: string) => tachTieng(tu).some((x) => { const t = traCuu.get(x); return !!t && chuaDonVi(t, x, dv) })
}

describe('Khung bài học theo chặng', () => {
  it('mỗi bước thuộc đúng một chặng, chặng theo thứ tự ôn → học → đọc → viết → chơi → kể → tổng kết', () => {
    expect(CHANG_BAI.map((c) => c.id)).toEqual(['on-tap', 'hoc-moi', 'doc', 'viet', 'tro-choi', 'ke-chuyen', 'tong-ket'])
    const tatCa = CHANG_BAI.flatMap((c) => c.buoc)
    expect(new Set(tatCa).size).toBe(tatCa.length)
    expect(changCua('doc-cau')).toBe('doc')
  })

  it('xếp bước theo chặng dù thêm vào lộn xộn, bỏ chặng không có bước', () => {
    const co = new Set<BuocBai>(['xong', 'ke-chuyen', 'tap-to', 'lam-quen', 'ghi-am', 'doc-cau'])
    const ds = xepBuoc(co)
    expect(ds).toEqual(['lam-quen', 'doc-cau', 'ghi-am', 'tap-to', 'ke-chuyen', 'xong'])
    expect(nhomTheoChang(ds).map((x) => [x.chang.id, x.buoc])).toEqual([
      ['hoc-moi', [0]], ['doc', [1, 2]], ['viet', [3]], ['ke-chuyen', [4]], ['tong-ket', [5]],
    ])
  })

  it('bài 1 không có gì để ôn; bài sau ôn chữ bài trước, thẻ đến hạn ôn trước', () => {
    expect(chonOnBaiCu(loTrinh, 1, {}, 0).on).toEqual([])
    // Bài 2: mới học mỗi chữ a, không có chữ khác để chọn → chưa ôn.
    expect(chonOnBaiCu(loTrinh, 2, {}, 0).on).toEqual([])
    expect(chonOnBaiCu(loTrinh, 3, {}, 0).on.map((m) => m.chu)).toEqual(['b', 'a'])
    const bai6 = chonOnBaiCu(loTrinh, 6, {}, 0)
    expect(bai6.on).toHaveLength(2)
    expect(bai6.on[0].chu).toBe(loTrinh[4].chuMoi[0]) // bài gần nhất trước
    // Thẻ "a" (bài 1 tính là vần a) đến hạn → được ôn trước
    const the = { 'van:a': { ...theMoi(0), han: 0, hop: 0 } }
    expect(chonOnBaiCu(loTrinh, 6, the, 1000).on[0].chu).toBe('a')
  })

  it('trò chơi: từ có chữ mới của bài trước, không trùng hình, ít nhất 2 cặp', () => {
    for (const bai of [3, 10, 30, 50]) {
      const ds = tuChoTroChoi(dl.tuCoHinh, coDonViCua(bai), docDuocToiBai(loTrinh, bai, traCuu), 3, () => 0.3)
      expect(ds.length, `bài ${bai}`).toBeGreaterThanOrEqual(2)
      expect(new Set(ds.map((t) => t.hinh)).size).toBe(ds.length)
      expect(coDonViCua(bai)(ds[0].tu), `bài ${bai}`).toBe(true)
    }
    expect(tuChoTroChoi([{ tu: 'cá', hinh: '🐟' }], () => true, () => true)).toEqual([])
  })

  it('kể chuyện: truyện chọn ra có tiếng chứa chữ mới của bài', () => {
    let co = 0
    for (const b of loTrinh) {
      const tc = chonTruyenChoBai(b, loTrinh, traCuu)
      if (!tc) continue
      co++
      const dv = { amDau: b.amDauMoi, van: b.vanMoi, chu: b.chuMoi }
      for (const x of tc.tiengMoi) expect(chuaDonVi(traCuu.get(x)!, x, dv), `bài ${b.bai} ${x}`).toBe(true)
    }
    expect(co).toBeGreaterThan(loTrinh.length * 0.8)
  })

  it('kể chuyện: truyện đã đọc nhường cho truyện khác cùng hợp', () => {
    const b = loTrinh[3]
    const dau = chonTruyenChoBai(b, loTrinh, traCuu)!
    const sau = chonTruyenChoBai(b, loTrinh, traCuu, new Set([dau.truyen.id]))!
    expect(sau.truyen.id).not.toBe(dau.truyen.id)
  })
})
