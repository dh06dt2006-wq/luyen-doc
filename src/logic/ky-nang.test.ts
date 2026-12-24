import { describe, expect, it } from 'vitest'
import { CO_HINH } from '../man-hinh/HinhKyNang.tsx'
import { gopTienDo } from './gop-tien-do.ts'
import { hopNhat } from './cai-dat.ts'
import { buocBaMe, buocBia, buocLam, buocXem, CAC_NHOM, chuanHoaKyNang, datBuoc, ghiLuot, KY_NANG, KY_NANG_BAT_SAN, kyNangMoi, loiSauLuot, type TienDoKyNang } from './ky-nang.ts'
import { dangLamThat, datLamThat, TOI_DA_LAM_THAT } from './lam-that.ts'

const kn = (id: string) => KY_NANG.find((k) => k.id === id)!
const ngay = (n: number, gio = 9) => new Date(2026, 0, n, gio).getTime()
const ten = (ds: { id: string }[]) => ds.map((b) => b.id)

describe('kỹ năng sống', () => {
  it('mọi bước đều có hình vẽ', () => {
    for (const b of KY_NANG.flatMap((k) => k.buoc)) expect(CO_HINH.has(b.id), b.id).toBe(true)
  })

  it('dữ liệu hợp lệ: id không trùng, đủ nhóm, bước làm thật có thật, bước không trùng trong một việc', () => {
    expect(new Set(KY_NANG.map((k) => k.id)).size).toBe(KY_NANG.length)
    for (const n of CAC_NHOM) expect(KY_NANG.some((k) => k.nhom === n.id), n.id).toBe(true)
    for (const k of KY_NANG) {
      expect(new Set(ten(k.buoc)).size, k.id).toBe(k.buoc.length)
      expect(k.buoc.every((b) => b.ten), k.id).toBe(true)
      expect(buocLam(k, kyNangMoi(k)).every(Boolean), k.id).toBe(true)
      expect(buocBia(k), k.id).toBeDefined()
    }
  })

  it('mọi việc tập đủ ngày thì tới được đích', () => {
    for (const k of KY_NANG) {
      let t: TienDoKyNang | undefined
      for (let n = 1; n <= 3 * k.buoc.length; n++) t = ghiLuot(k, t, 'tu-lam', ngay(n))
      expect(t!.xong, k.id).toBe(true)
    }
  })

  it('ba mẹ bật kỹ năng: bỏ id lạ, trống hoặc dữ liệu cũ thì về ba việc đầu', () => {
    expect(hopNhat({}).kyNangBat).toEqual(KY_NANG_BAT_SAN)
    expect(hopNhat({ kyNangBat: [] }).kyNangBat).toEqual(KY_NANG_BAT_SAN)
    expect(hopNhat({ kyNangBat: ['cam-xuc', 'la', 'rua-tay'] }).kyNangBat).toEqual(['rua-tay', 'cam-xuc'])
  })

  it('ba mẹ đổi bước đang tập: đếm lại ngày, giữ lịch sử; việc tập cả chuỗi thì không đổi', () => {
    const k = kn('rua-tay')
    const t = datBuoc(k, ghiLuot(k, undefined, 'tu-lam', ngay(1)), 4)
    expect(t).toMatchObject({ buoc: 4, ngayTuLam: [], xong: false })
    expect(t.luot).toHaveLength(1)
    expect(datBuoc(k, t, 99)).toBe(t)
    expect(datBuoc(kn('xin-giup'), undefined, 2).buoc).toBe(0)
  })

  it('rửa tay bắt đầu từ bước cuối, ba mẹ làm các bước trước', () => {
    const t = kyNangMoi(kn('rua-tay'))
    expect(ten(buocXem(kn('rua-tay'), t))).toEqual(['lau-tay'])
    expect(ten(buocLam(kn('rua-tay'), t))).toEqual(['lau-tay'])
    expect(buocBaMe(kn('rua-tay'), t)).toHaveLength(6)
  })

  it('tự làm đủ 3 ngày khác nhau thì thêm bước ngay trước đó', () => {
    const k = kn('rua-tay')
    let t: TienDoKyNang | undefined
    for (const luc of [ngay(1), ngay(1, 18), ngay(2)]) t = ghiLuot(k, t, 'tu-lam', luc)
    expect(t!.buoc).toBe(6) // hai lần cùng ngày chỉ tính một
    t = ghiLuot(k, t, 'tu-lam', ngay(3))
    expect(t).toMatchObject({ buoc: 5, ngayTuLam: [], xong: false })
    expect(ten(buocXem(k, t))).toEqual(['tat-nuoc'])
    expect(ten(buocLam(k, t))).toEqual(['tat-nuoc', 'lau-tay'])
  })

  it('cần giúp hoặc chưa làm không làm mất ngày đã đạt', () => {
    const k = kn('cat-do-choi')
    let t = ghiLuot(k, undefined, 'tu-lam', ngay(1))
    for (const m of ['cam-tay', 'nhac', 'chua-lam'] as const) t = ghiLuot(k, t, m, ngay(2))
    expect(t).toMatchObject({ buoc: 3, ngayTuLam: ['2026-01-01'] })
    expect(t.luot).toHaveLength(4)
  })

  it('xin giúp tập cả chuỗi, làm thật hiện hình "Giúp con", đủ 3 ngày là làm được', () => {
    const k = kn('xin-giup')
    let t = kyNangMoi(k)
    expect(buocXem(k, t)).toHaveLength(4)
    expect(ten(buocLam(k, t))).toEqual(['giup-con'])
    for (const n of [1, 2, 3]) t = ghiLuot(k, t, 'tu-lam', ngay(n))
    expect(t.xong).toBe(true)
    expect(ghiLuot(k, t, 'cam-tay', ngay(4)).xong).toBe(true)
  })

  it('sửa dữ liệu lưu hỏng, bỏ kỹ năng lạ', () => {
    expect(chuanHoaKyNang(undefined)).toEqual({})
    expect(chuanHoaKyNang({ la: {}, 'rua-tay': { buoc: 99, luot: [null, { luc: 1, buoc: 6, muc: 'x' }] } }))
      .toEqual({ 'rua-tay': { buoc: 6, ngayTuLam: [], xong: false, luot: [] } })
  })

  it('gộp hai máy: giữ bản tập gần nhất của từng kỹ năng', () => {
    const cu = ghiLuot(kn('rua-tay'), undefined, 'nhac', ngay(1))
    const moi = ghiLuot(kn('rua-tay'), undefined, 'tu-lam', ngay(5))
    expect(gopTienDo({ kyNang: { 'rua-tay': cu } }, { kyNang: { 'rua-tay': moi } }).tienDo.kyNang).toEqual({ 'rua-tay': moi })
    expect(gopTienDo({ kyNang: { 'rua-tay': moi } }, { kyNang: { 'rua-tay': cu } }).tienDo.kyNang).toEqual({ 'rua-tay': moi })
  })

  it('chưa làm thì không khen sai việc', () => {
    expect(loiSauLuot(kn('rua-tay'), 'chua-lam')).toEqual(['Mình tập lúc khác nhé'])
  })

  it('làm thật không tính giờ, nhưng để quên quá lâu thì tính lại', () => {
    datLamThat(true, 1000)
    expect(dangLamThat(1000 + TOI_DA_LAM_THAT - 1)).toBe(true)
    expect(dangLamThat(1000 + TOI_DA_LAM_THAT)).toBe(false)
    datLamThat(false)
    expect(dangLamThat(2000)).toBe(false)
  })
})
