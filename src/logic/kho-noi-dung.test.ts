import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type { DuLieuApp } from '../du-lieu.ts'
import { taoTraCuu } from '../engine/noi-dung.ts'
import { hopNhat } from './cai-dat.ts'
import { cacTroTuChu } from './choi-cung.ts'
import { ghepNhap } from './ghep-nhap.ts'
import { CAC_BO, chuanHoaMuc, deLenDuLieu, fileBaMe, kiemTraLop, kiemTraMuc, locLop, luuYMuc, timBo, vietLop, type NguCanh } from './kho-noi-dung.ts'
import { chuanHoaKyNang, cacKyNang, KY_NANG, kyNangTuO, tienDoCua } from './ky-nang.ts'
import { cacLoiKhen, LOI_KHEN } from './loi-noi.ts'
import { datLop, laIdRieng, taoIdRieng, type MucDe } from './lop-de.ts'
import { duLieuChoBe, goiNoiDung, layNhap, luuNhap, nhanNoiDung } from './noi-dung-nhap.ts'
import { apKhoHinh, duongAnh, taiKhoHinhGoc } from './nhin-hinh.ts'
import { cacAm, nhomAm } from './phat-am.ts'
import { cacKe, cacTruyen, hinhTrongCanh, KE_TRUYEN, tachCau, TRUYEN, truyenTuO } from './truyen.ts'

const docFile = (p: string) => readFileSync(new URL(`../../${p}`, import.meta.url), 'utf8')
const dl = JSON.parse(docFile('public/data/noi-dung.json')) as DuLieuApp
const tra = taoTraCuu(dl.tieng)
const nc: NguCanh = { tra, lop: {}, goc: {} }

const TRUYEN_MOI: MucDe = {
  ten: 'Bé và khủng long', ke: 'cua-be', bia: '🦖', yNghia: ['Bạn bè thương nhau.'], hoi: 'Con thích bạn nào',
  trang: [{ canh: '🦖👧', cau: ['Bé gặp [khủng long].'] }], tranh: { 'khủng long': '🦖' }, tenCanh: {},
}

beforeEach(() => {
  const kho = new Map<string, string>()
  vi.stubGlobal('localStorage', { getItem: (k: string) => kho.get(k) ?? null, setItem: (k: string, v: string) => kho.set(k, v), removeItem: (k: string) => kho.delete(k) })
  vi.stubGlobal('fetch', async (u: string) => new Response(docFile(u.includes('/csv/') ? `content/${u.split('/csv/')[1]}` : `public/data/${u.split('/data/')[1]}`)))
})
afterEach(() => { datLop({}); vi.unstubAllGlobals() })

describe('khai báo các loại nội dung', () => {
  it('mỗi loại có file trong content/ba-me và ngược lại', () => {
    for (const b of CAC_BO) expect(existsSync(new URL(`../../content/${fileBaMe(b.id)}`, import.meta.url)), b.id).toBe(true)
    expect(readdirSync(new URL('../../content/ba-me', import.meta.url)).length).toBe(CAC_BO.length)
  })
  it('mục có sẵn nào mở ra sửa rồi lưu lại cũng hợp lệ, id không trùng', async () => {
    const goc = Object.fromEntries(await Promise.all(CAC_BO.map(async (b) => [b.id, await b.goc(dl)] as const)))
    for (const b of CAC_BO) {
      expect(goc[b.id].length, b.id).toBeGreaterThan(0)
      expect(new Set(goc[b.id].map((m) => m.id)).size, b.id).toBe(goc[b.id].length)
      for (const m of goc[b.id]) {
        expect(laIdRieng(m.id)).toBe(false)
        expect(kiemTraMuc(b, chuanHoaMuc(b.o, m.o), m.id, { ...nc, goc }), `${b.id}/${m.id}`).toEqual([])
      }
    }
  })
  it('đổi truyện, kỹ năng ra ô rồi đổi lại thì y như cũ', () => {
    for (const m of timBo('truyen')!.goc(dl) as { id: string; o: MucDe }[]) {
      const t = TRUYEN.find((x) => x.id === m.id)!
      expect(truyenTuO(chuanHoaMuc(timBo('truyen')!.o, m.o), m.id)).toEqual({ ...t, tenCanh: t.tenCanh ?? {} })
    }
    const kn = (timBo('ky-nang')!.goc(dl) as { id: string; o: MucDe }[]).map((m) => kyNangTuO(m.o, m.id))
    expect(kn).toEqual(KY_NANG.map((k) => (k.cach === 'ca-chuoi' && !k.lamThat ? { ...k, lamThat: k.buoc.map((_, i) => i) } : k)))
  })
})

describe('kiểm tra khi ba mẹ nhập', () => {
  const bo = timBo('truyen')!
  const kiem = (x: MucDe) => kiemTraMuc(bo, chuanHoaMuc(bo.o, { ...TRUYEN_MOI, ...x }), 'rieng-1', nc)
  it('truyện đủ thì lưu được; thiếu tranh, thiếu câu, thiếu ngoặc thì báo', () => {
    expect(kiem({})).toEqual([])
    expect(kiem({ tranh: {} }).join()).toMatch(/khủng long/)
    expect(kiem({ trang: [] }).join()).toMatch(/ít nhất một trang/)
    expect(kiem({ trang: [{ canh: '👧', cau: ['Bé gặp [mèo.'] }] }).join()).toMatch(/ngoặc vuông/)
    expect(kiem({ trang: [{ canh: 'mèo', cau: ['Bé đi.'] }] }).join()).toMatch(/emoji/)
    expect(kiem({ trang: [{ canh: '🛸', cau: ['Bé đi.'] }] }).join()).toMatch(/🛸/)
  })
  it('sai chính tả hoặc tên riêng chỉ nhắc, không chặn', () => {
    const m = chuanHoaMuc(bo.o, { ...TRUYEN_MOI, hoi: 'Elsa có vui khônk?' })
    expect(kiemTraMuc(bo, m, 'rieng-1', nc)).toEqual([])
    expect(luuYMuc(bo, m, nc).join()).toMatch(/elsa, khônk/)
  })
  it('ví dụ của chữ, âm, vần phải đúng chữ, âm, vần đó', () => {
    const k = (b: string, id: string, o: MucDe) => kiemTraMuc(timBo(b)!, o, id, nc)
    expect(k('chu-cai', 'b', { viDu: 'bóng', hinh: '⚽' })).toEqual([])
    expect(k('chu-cai', 'b', { viDu: 'cá', hinh: '🐟' })).toHaveLength(1)
    expect(k('am-dau', 'ch', { tuViDu: 'cá', hinh: '🐟' })).toHaveLength(1)
    expect(k('van', 'an', { viDu: 'bàn' })).toEqual([])
    expect(k('van', 'an', { viDu: 'bà' })).toHaveLength(1)
  })
  it('bảng cố định không cho thêm, không cho ẩn', () => {
    expect(kiemTraLop(timBo('van')!, { 'rieng-1': { viDu: 'bàn' }, an: null }, nc)).toHaveLength(2)
  })
  it('mục hỏng thì bỏ qua, mục tốt vẫn dùng', () => {
    const l = locLop({ truyen: { 'rieng-1': TRUYEN_MOI, 'rieng-2': { ...TRUYEN_MOI, trang: [] }, 'di-bo': null } }, tra)
    expect(Object.keys(l.truyen)).toEqual(['rieng-1', 'di-bo'])
  })
})

describe('bé thấy nội dung ba mẹ thêm, sửa, ẩn', () => {
  it('chưa sửa gì thì y như bản gốc', () => {
    expect(cacKe()).toBe(KE_TRUYEN)
    expect(cacTruyen()).toEqual(TRUYEN)
    expect(cacKyNang()).toEqual(KY_NANG)
  })
  it('truyện: thêm vào kệ, sửa tên, ẩn; tranh mới hiện đúng và có tên', () => {
    const goc = (timBo('truyen')!.goc(dl) as { id: string; o: MucDe }[]).find((m) => m.id === 'nha-ba')!
    datLop({ truyen: { 'rieng-1': TRUYEN_MOI, 'nha-ba': { ...goc.o, ten: 'Nhà ngoại' }, 'di-bo': null } })
    expect(cacKe()[0].ds.map((t) => t.ten)).toEqual(['Nhà ngoại', 'Cây bí của bé', 'Mèo con đi học', 'Bé và khủng long'])
    const t = cacTruyen().find((x) => x.id === 'rieng-1')!
    expect(t.hoi).toBe('Con thích bạn nào?')
    expect(tachCau(t.trang[0].cau[0])[2]).toEqual({ loai: 'hinh', tu: 'khủng long', hinh: '🦖' })
    expect(hinhTrongCanh(t, t.trang[0]).map((h) => h.ten)).toEqual(['khủng long', 'bé'])
  })
  it('kệ mới chỉ hiện khi có truyện', () => {
    const ke = { 'rieng-k': { ten: 'Truyện nhà mình', hinh: '🏠' } }
    datLop({ 'ke-truyen': ke })
    expect(cacKe()).toHaveLength(KE_TRUYEN.length)
    datLop({ 'ke-truyen': ke, truyen: { 'rieng-1': { ...TRUYEN_MOI, ke: 'rieng-k' } } })
    expect(cacKe().at(-1)).toMatchObject({ ten: 'Truyện nhà mình', ds: [{ id: 'rieng-1' }] })
  })
  it('kỹ năng: việc mới giữ được trong cài đặt và tiến độ dù nội dung chưa nạp; bớt bước thì không vỡ', () => {
    expect(hopNhat({ kyNangBat: ['rieng-a', 'la', 'rua-tay'] }).kyNangBat).toEqual(['rua-tay', 'rieng-a'])
    const td = chuanHoaKyNang({ 'rieng-a': { buoc: 3 }, la: { buoc: 1 } })
    expect(Object.keys(td)).toEqual(['rieng-a'])
    const o = { ten: 'Tưới cây', nhom: 'viec-nha', cach: 'tu-cuoi', buoc: [{ id: '🚿', ten: 'Lấy nước', lam: true }, { id: '🪴', ten: 'Tưới cây', lam: true }], khen: 'Cây vui rồi', meo: '' }
    expect(kiemTraMuc(timBo('ky-nang')!, o, 'rieng-a', nc)).toEqual([])
    datLop({ 'ky-nang': { 'rieng-a': o } })
    const kn = cacKyNang().at(-1)!
    expect(kn.lamThat).toBeUndefined()
    expect(tienDoCua(kn, td['rieng-a']).buoc).toBe(1)
  })
  it('nhìn hình: sửa chủ đề vẫn dùng ảnh có sẵn, ẩn chủ đề là ẩn từ trong đó', async () => {
    const kho = await taiKhoHinhGoc()
    const t = kho.tu.find((x) => x.chuDe === 'vat-nuoi')!
    const sua = apKhoHinh(kho, undefined, { [t.id]: { ...t, chuDe: 'hoa' } }).tu.find((x) => x.id === t.id)!
    expect(duongAnh(sua)).toBe(duongAnh(t))
    expect(apKhoHinh(kho, { 'vat-nuoi': null }, undefined).tu.some((x) => x.chuDe === 'vat-nuoi')).toBe(false)
  })
  it('chữ cái, âm, trò chơi, lời khen; ẩn hết lời khen thì dùng lại bộ gốc', () => {
    expect(deLenDuLieu(dl, { 'chu-cai': { b: { viDu: 'bóng', hinh: '⚽' } } }).chuCai.find((c) => c.chu === 'b')).toMatchObject({ viDu: 'bóng', hoa: 'B' })
    const [a, b] = cacAm()
    datLop({
      'phat-am': { [a.chu]: null, [b.chu]: { loi: 'Tròn môi nào', moi: '', luoi: '', hoi: '', meo: '' } },
      'choi-cung': { 'rieng-1': { ten: 'Đập bong bóng', cach: 'Thổi rồi đập.' } },
      'loi-khen': Object.fromEntries(LOI_KHEN.map((x) => [x, null])),
    })
    expect(nhomAm()[0].am[0]).toMatchObject({ chu: b.chu, loi: 'Tròn môi nào', dang: b.dang })
    expect(cacTroTuChu().at(-1)!.ten).toBe('Đập bong bóng')
    expect(cacLoiKhen()).toBe(LOI_KHEN)
  })
})

describe('nháp, ghép, chép máy', () => {
  const f = fileBaMe('loi-khen')
  it('ghép theo từng mục với bản web mới, cùng sửa một mục thì giữ bản ba mẹ và báo', () => {
    const l = (o: Record<string, string | null>) => vietLop(Object.fromEntries(Object.entries(o).map(([k, v]) => [k, v === null ? null : { cau: v }])))
    const kq = ghepNhap(f, l({ a: '1', b: '1' }), l({ a: '2', c: '3' }), l({ a: '9', b: '1', d: '4' }))
    expect(kq.noiDung).toBe(l({ a: '2', d: '4', c: '3' }))
    expect(kq.luuY).toHaveLength(1)
  })
  it('lưu xong bé dùng ngay; tắt thì về bản web; bảng CSV đang lỗi thì chưa dùng', () => {
    luuNhap(fileBaMe('truyen'), vietLop({ 'rieng-1': TRUYEN_MOI }), '{}\n')
    luuNhap('cau.csv', 'cau,da_duyet\nbà bế bée,\n', 'x')
    expect(Object.keys(duLieuChoBe(dl).baMe!.truyen)).toEqual(['rieng-1'])
    expect(duLieuChoBe(dl).cau).toEqual(dl.cau)
    localStorage.setItem('luyen-doc:dung-nhap', '0')
    expect(duLieuChoBe(dl).baMe).toEqual({})
  })
  it('chép sang máy khác: gộp với chỗ máy kia đã sửa; gói lạ hoặc còn lỗi thì không đổi gì', async () => {
    luuNhap(fileBaMe('truyen'), vietLop({ 'rieng-1': TRUYEN_MOI }), '{}\n')
    const goi = await goiNoiDung(dl)
    luuNhap(fileBaMe('truyen'), vietLop({ 'rieng-2': TRUYEN_MOI }), '{}\n')
    expect(await nhanNoiDung(dl, goi)).toBe(1)
    expect(Object.keys(JSON.parse(layNhap(fileBaMe('truyen'))!)).sort()).toEqual(['rieng-1', 'rieng-2'])
    await expect(nhanNoiDung(dl, '{"a":1}')).rejects.toThrow(/không phải gói/)
    const hong = JSON.stringify({ loai: 'luyen-doc-noi-dung', tep: { [f]: { goc: '{}', nhap: '{"rieng-3":{"cau":""}}' } } })
    await expect(nhanNoiDung(dl, hong)).rejects.toThrow(/còn lỗi/)
    expect(layNhap(f)).toBeUndefined()
  })
  it('id mục mới luôn nhận ra được', () => expect(laIdRieng(taoIdRieng())).toBe(true))
})
