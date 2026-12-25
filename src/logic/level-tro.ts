/**
 * Màn chơi (level) của các trò luyện khác: Tách tiếng, Thang chữ, Tìm vần, Đọc từ và câu,
 * Trò chơi âm, Nghe và tìm, Phân biệt chữ, Bảng chữ di động.
 * Mỗi trò 9 màn, 3 xưởng, khó dần. Các trò "chạm để chọn" cùng ra một kiểu câu (CauMan)
 * nên dùng chung một màn chơi (man-hinh/ChoiChon.tsx). Hàm thuần, có test.
 */
import type { DuLieuApp } from '../du-lieu.ts'
import { tachTieng, taoTraCuu, type Tieng } from '../engine/noi-dung.ts'
import { laVanTac, type ThanhId } from '../engine/thanh.ts'
import { TEN_THANH } from '../engine/danh-van.ts'
import { boDauThanh } from './bang-chu.ts'
import { CAC_MAN_GHEP, khoaNgheVan, ngheGiong, type ManGhep } from './level-ghep.ts'
import { coVan, phanKhac, toVanTrongTu, vanTimDuoc, type MauChu, type Phan } from './luyen-van.ts'
import { chayMayGhep } from './may-ghep.ts'
import { khoHinhAm, loiHoi, nhipTranh, taoCauAm, toChuTranh, type HinhAm, type LoaiCau } from './tro-am.ts'
import { tron, type Rng } from './tro-choi.ts'

export type TroChon = 'tach-tieng' | 'thang-chu' | 'tim-van' | 'doc-tu' | 'tro-am' | 'nghe-tim' | 'phan-biet'

/** Dữ liệu tính một lần cho mọi màn. */
export interface Kho { dl: DuLieuApp; tra: Map<string, Tieng>; hinhAm: HinhAm[] }
export const taoKho = (dl: DuLieuApp): Kho => ({ dl, tra: taoTraCuu(dl.tieng), hinhAm: khoHinhAm(dl) })

export interface LuaChon {
  id: string
  hinh?: string
  chu?: string
  thanh?: ThanhId
  /** Chữ hiện dưới tranh sau khi bé đã chạm, phần đang học được tô. */
  to?: MauChu[]
  /** App đọc khi bé chạm nhầm. */
  loiNham: string[]
}

export interface Buoc {
  /** Có `phan` thì lựa chọn là khối màu (âm đầu, vần, dấu) lắp vào mô hình tiếng. */
  phan?: Phan
  luaChon: LuaChon[]
  /** Các lựa chọn đúng; phải chạm đủ hết mới xong bước. */
  dung: string[]
  loiHoi: string[]
  /** Từ nhịp này của loiHoi trở đi là tên các tranh theo thứ tự: tranh đang đọc sẽ sáng lên. */
  tenTu?: number
  loiDung: string[]
}

export interface CauMan {
  /** Hiện trên màn hình của bạn máy: tranh, chữ; không có cả hai thì hiện sóng âm. */
  hinh?: string
  chu?: string
  /** App đọc khi bé chạm màn hình của bạn máy (không có thì đọc lại câu hỏi). */
  loiMan?: string[]
  buoc: Buoc[]
  /** Thang chữ: các bậc đã leo tới câu này. */
  thang?: string[]
  /** Tìm vần: các tranh tìm được lên tàu. */
  tau?: boolean
  /** Đọc câu: bé tự đọc, không có lựa chọn. */
  cau?: string
  /** Trò chơi âm: chờ bé đọc lại từ này rồi mới sang câu sau. */
  docLai?: string
  /** Thẻ ôn tập được ghi khi xong câu. */
  the?: `chu:${string}` | `tieng:${string}`
  /** Hiện trên kệ khi xong màn. */
  sanPham: { hinh?: string; chu: string; loi: string }[]
}

export interface ManTro {
  id: number
  ten: string
  nhan: { phan?: Phan; chu: string[] }
  tao: (kho: Kho, rng?: Rng) => CauMan[]
}
export interface XuongTro { id: string; ten: string; hinh: string; mau: string; man: ManTro[] }

const poolMay = (...id: number[]) => [...new Set(CAC_MAN_GHEP.filter((m: ManGhep) => id.includes(m.id)).flatMap((m) => m.tieng))]
const VAN_1 = ['a', 'e', 'ê', 'i', 'o', 'ô', 'ơ', 'u', 'ư']

/** Lấy tới khi đủ `so` phần tử đôi một không "trùng" nhau; phần tử đầu luôn được giữ. */
function layKhac<T>(dau: T, kho: T[], so: number, trung: (a: T, b: T) => boolean): T[] {
  const ra = [dau]
  for (const x of kho) if (ra.length < so && !ra.some((r) => trung(r, x))) ra.push(x)
  return ra
}

function danhVan(kho: Kho, t: Tieng): string[] {
  const kq = chayMayGhep(kho.dl, t.amDau, t.van, t.thanh)
  return kq?.hopLe ? [...kq.nhipVan, ...kq.nhip] : [t.tieng]
}
const tenAmDau = (kho: Kho, am: string) => kho.dl.amDau.find((a) => a.am === am)?.tenDoc || am
const tenDau = (t: string) => (t === 'ngang' ? 'không dấu' : `dấu ${TEN_THANH[t as ThanhId]}`)

// ---------- Tách tiếng ----------

const LOI_TIM: Record<Phan, string> = { amDau: 'Con tìm âm đầu', van: 'Con tìm vần', thanh: 'Con tìm dấu' }

function manTach(pool: string[], phan: Phan[], so: number, soCau = 5) {
  return (kho: Kho, rng: Rng = Math.random): CauMan[] => {
    const ds = pool.map((x) => kho.tra.get(x)!).filter((t) => t && t.amDau !== '')
    return tron(ds, rng).slice(0, soCau).map((t): CauMan => ({
      hinh: t.hinh, chu: t.tieng, loiMan: [t.tieng, t.viDu ?? ''],
      the: `tieng:${t.tieng}`,
      sanPham: [{ hinh: t.hinh, chu: t.tieng, loi: t.tieng }],
      buoc: phan.map((p, i): Buoc => {
        const nguon = p === 'thanh'
          ? (laVanTac(t.van) ? ['sac', 'nang'] : ['ngang', 'huyen', 'sac', 'hoi', 'nga', 'nang'])
          : ds.map((x) => x[p])
        const ten = (x: string) => (p === 'amDau' ? tenAmDau(kho, x) : p === 'van' ? x : tenDau(x))
        const chon = tron(layKhac(t[p] as string, tron(nguon, rng), so, (a, b) => ngheGiong(p, a, b)), rng)
        return {
          phan: p, dung: [t[p]],
          luaChon: chon.map((x) => ({ id: x, ...(p === 'thanh' ? { thanh: x as ThanhId } : { chu: x }), loiNham: [ten(x), 'Chưa đúng'] })),
          loiHoi: i === 0 ? ['Tiếng', t.tieng, LOI_TIM[p]] : [LOI_TIM[p]],
          loiDung: i === phan.length - 1 ? [ten(t[p]), ...danhVan(kho, t)] : [ten(t[p])],
        }
      }),
    }))
  }
}

// ---------- Thang chữ ----------

const LOI_DOI: Record<Phan, string> = { amDau: 'Đổi âm đầu', van: 'Đổi vần', thanh: 'Đổi dấu' }

/** Hai tiếng nghe giống nhau (theo giọng Nam/Bắc): không đặt cạnh nhau. */
export function tiengNgheGiong(a: Tieng, b: Tieng): boolean {
  return (['amDau', 'van', 'thanh'] as Phan[]).every((p) => ngheGiong(p, a[p], b[p]))
}

function manThang(loc: (t: Tieng) => boolean, phan: Phan[], soBac: number, so: number) {
  return (kho: Kho, rng: Rng = Math.random): CauMan[] => {
    const ds = kho.dl.tieng.filter((t) => t.muc === 'thong_dung' && loc(t))
    const ke = (a: Tieng, b: Tieng) => {
      const p = phanKhac(a, b)
      return p !== undefined && phan.includes(p) && !tiengNgheGiong(a, b)
    }
    let tot: Tieng[] = []
    for (let lan = 0; lan < 80 && tot.length < soBac + 1; lan++) {
      const thang = [ds[Math.floor(rng() * ds.length)]]
      while (thang.length < soBac + 1) {
        const cuoi = thang[thang.length - 1]
        const truoc = thang.length > 1 ? phanKhac(thang[thang.length - 2], cuoi) : undefined
        const xom = tron(ds.filter((x) => !thang.includes(x) && ke(cuoi, x)), rng)
        // Ưu tiên đổi phần khác với lần trước cho thang đa dạng.
        const tiep = xom.find((x) => phanKhac(cuoi, x) !== truoc) ?? xom[0]
        if (!tiep) break
        thang.push(tiep)
      }
      if (thang.length > tot.length) tot = thang
    }
    return tot.slice(1).map((dich, i): CauMan => {
      const cu = tot[i]
      const p = phanKhac(cu, dich)!
      const xom = tron(ds.filter((x) => x !== cu && ke(cu, x)), rng)
      const xa = tron(ds.filter((x) => x !== cu), rng)
      const chon = tron(layKhac(dich, [...xom, ...xa], so, tiengNgheGiong), rng)
      const san = { hinh: dich.hinh, chu: dich.tieng, loi: dich.tieng }
      return {
        thang: tot.slice(0, i + 1).map((t) => t.tieng),
        sanPham: i === 0 ? [{ hinh: cu.hinh, chu: cu.tieng, loi: cu.tieng }, san] : [san],
        buoc: [{
          dung: [dich.tieng],
          luaChon: chon.map((t) => ({ id: t.tieng, chu: t.tieng, loiNham: ['Đây là', t.tieng, 'Con tìm', dich.tieng] })),
          loiHoi: [LOI_DOI[p], cu.tieng, 'đổi thành', dich.tieng],
          loiDung: [dich.tieng],
        }],
      }
    })
  }
}

const motChu = (t: Tieng) => VAN_1.includes(t.van)
const duoiVan = (r: RegExp) => (t: Tieng) => r.test(t.van) && !/^(iê|yê|uô|ươ|o[aăe]|uy|uâ|uê)/.test(t.van)

// ---------- Tìm vần ----------

function manTimVan(cacVan: string[], soO: number, soCau = 4) {
  return (kho: Kho, rng: Rng = Math.random): CauMan[] => {
    const { tuCoHinh } = kho.dl
    const ngan = tuCoHinh.filter((t) => tachTieng(t.tu).length <= 2)
    return tron(vanTimDuoc(cacVan, tuCoHinh, kho.tra), rng).slice(0, soCau).map((van): CauMan => {
      const khacHinh = (ds: typeof ngan) => ds.filter((t, i) => ds.findIndex((x) => x.hinh === t.hinh) === i)
      const dung = khacHinh(tron(ngan.filter((t) => coVan(t.tu, van, kho.tra) === true), rng)).slice(0, soO >= 6 ? 3 : 2)
      // Tranh nhiễu không được có tiếng nào nghe gần giống vần đang tìm.
      const nhieu = khacHinh(tron(ngan.filter((t) => tachTieng(t.tu).every((x) => khoaNgheVan(kho.tra.get(x)?.van ?? '') !== khoaNgheVan(van))
        && !dung.some((d) => d.hinh === t.hinh)), rng)).slice(0, soO - dung.length)
      return {
        chu: van, loiMan: ['Con tìm tranh có vần', van], tau: true,
        sanPham: dung.map((t) => ({ hinh: t.hinh, chu: t.tu, loi: t.tu })),
        buoc: [{
          dung: dung.map((t) => t.tu),
          luaChon: tron([...dung, ...nhieu], rng).map((t) => ({
            id: t.tu, hinh: t.hinh, to: toVanTrongTu(t.tu, van, kho.tra), loiNham: [t.tu, 'không có vần', van],
          })),
          loiHoi: ['Con tìm tranh có vần', van],
          loiDung: ['có vần', van],
        }],
      }
    })
  }
}

// ---------- Đọc từ và câu ----------

function manDocTu(chonTu: (kho: Kho) => { tu: string; hinh: string }[], so: number, soCau = 5) {
  return (kho: Kho, rng: Rng = Math.random): CauMan[] => {
    const ds = chonTu(kho)
    return tron(ds, rng).slice(0, soCau).map((t): CauMan => ({
      chu: t.tu, loiMan: tachTieng(t.tu).length > 1 ? [...tachTieng(t.tu), t.tu] : [t.tu],
      sanPham: [{ hinh: t.hinh, chu: t.tu, loi: t.tu }],
      the: t.tu.includes(' ') ? undefined : `tieng:${t.tu}`,
      buoc: [{
        dung: [t.tu],
        luaChon: tron(layKhac(t, tron(ds, rng), so, (a, b) => a.hinh === b.hinh), rng)
          .map((x) => ({ id: x.tu, hinh: x.hinh, loiNham: ['Tranh này là', x.tu, 'Con đọc lại nhé'] })),
        loiHoi: ['Con đọc rồi chọn tranh nhé'],
        loiDung: [t.tu],
      }],
    }))
  }
}
const tuMay = (...id: number[]) => (kho: Kho) => poolMay(...id).map((tu) => ({ tu, hinh: kho.tra.get(tu)!.hinh! }))
const tuHaiTieng = (kho: Kho) => kho.dl.tuCoHinh.filter((t) => tachTieng(t.tu).length === 2)

function manDocCau(min: number, max: number, soCau = 4) {
  return (kho: Kho, rng: Rng = Math.random): CauMan[] =>
    tron(kho.dl.cau.filter((c) => { const n = tachTieng(c).length; return n >= min && n <= max }), rng).slice(0, soCau)
      .map((cau) => ({ cau, buoc: [], sanPham: [{ chu: cau, loi: cau }] }))
}

// ---------- Trò chơi âm ----------

function manAm(cacLoai: LoaiCau[], so: number, amDe?: string[]) {
  return (kho: Kho, rng: Rng = Math.random): CauMan[] => {
    const ten = (am: string) => tenAmDau(kho, am)
    const dem = (a: string) => kho.hinhAm.filter((h) => h.am === a).length
    const cacAm = (amDe ?? [...new Set(kho.hinhAm.map((h) => h.am))]).filter((a) => dem(a) >= 2)
    const daHoi = new Set<string>()
    const ra: CauMan[] = []
    for (let i = 0; i < 6; i++) {
      const c = taoCauAm(kho.hinhAm, cacAm, cacLoai[i % cacLoai.length], so, rng, { daHoi })
      if (!c) continue
      daHoi.add(c.dapAn)
      const dung = c.luaChon.find((h) => h.tu === c.dapAn)!
      const giai = (h: HinhAm) => (c.loai === 'cung-van' ? [h.tu] : [h.tu, `âm ${ten(h.am)}`])
      ra.push({
        hinh: c.mau?.hinh, loiMan: c.mau && [c.mau.tu], docLai: dung.tu,
        sanPham: [{ hinh: dung.hinh, chu: dung.tu, loi: dung.tu }],
        buoc: [{
          dung: [dung.tu], loiHoi: loiHoi(c, ten), tenTu: nhipTranh(c.loai),
          luaChon: c.luaChon.map((h) => ({ id: h.tu, hinh: h.hinh, to: toChuTranh(h, c.loai), loiNham: giai(h) })),
          loiDung: c.mau ? [c.mau.tu, dung.tu] : giai(dung),
        }],
      })
    }
    return ra
  }
}

// ---------- Nghe và tìm, Phân biệt chữ ----------

/** `dich`: các chữ được hỏi. `nhieu`: chữ để trộn thêm (mặc định chỉ trong nhóm). */
function manChu(dich: string[], so: number, nhieu: string[] = [], soCau = 6) {
  return (kho: Kho, rng: Rng = Math.random): CauMan[] => {
    const ten = (c: string) => kho.dl.chuCai.find((x) => x.chu === c)?.tenAm ?? tenAmDau(kho, c)
    // Không để hai chữ đọc giống nhau (c/k, s/x theo giọng Nam) trong cùng một câu.
    const trung = (a: string, b: string) => ten(a) === ten(b) || ngheGiong('amDau', a, b)
    const hoi: string[] = []
    while (hoi.length < soCau) {
      const vong = tron(dich, rng)
      if (vong[0] === hoi[hoi.length - 1]) vong.reverse()
      hoi.push(...vong)
    }
    return hoi.slice(0, soCau).map((d): CauMan => ({
      the: `chu:${d}`,
      sanPham: [{ chu: d, loi: ten(d) }],
      buoc: [{
        dung: [d], loiHoi: ['Con tìm chữ', ten(d)], loiDung: [ten(d)],
        luaChon: tron(layKhac(d, [...tron(dich, rng), ...tron(nhieu, rng)], so, trung), rng)
          .map((c) => ({ id: c, chu: c, loiNham: ['Chữ này là', ten(c), 'Con tìm chữ', ten(d)] })),
      }],
    }))
  }
}

const CHU_DON = ['a', 'ă', 'â', 'b', 'c', 'd', 'đ', 'e', 'ê', 'g', 'h', 'i', 'k', 'l', 'm', 'n', 'o', 'ô', 'ơ', 'p', 'r', 's', 't', 'u', 'ư', 'v', 'x', 'y']
const CHU_GHEP = ['ch', 'nh', 'th', 'kh', 'ph', 'tr', 'ng', 'gh', 'ngh', 'gi', 'qu']

// ---------- Danh sách màn ----------

const KIEU_XUONG = [
  { id: 'dau', ten: 'Xưởng khởi động', hinh: '🧸', mau: 'var(--o-la)' },
  { id: 'giua', ten: 'Xưởng luyện tập', hinh: '🚂', mau: 'var(--o-troi)' },
  { id: 'kho', ten: 'Xưởng thợ giỏi', hinh: '🚀', mau: 'var(--o-cam)' },
]
type Khai = [ten: string, nhan: ManTro['nhan'], tao: ManTro['tao']]
/** Chín màn khai lần lượt → 3 xưởng, mỗi xưởng 3 màn. */
function xep(ds: Khai[]): XuongTro[] {
  return KIEU_XUONG.map((x, i) => ({
    ...x, man: ds.slice(i * 3, i * 3 + 3).map(([ten, nhan, tao], k) => ({ id: i * 3 + k + 1, ten, nhan, tao })),
  }))
}
const am = (...chu: string[]) => ({ phan: 'amDau' as const, chu })
const vn = (...chu: string[]) => ({ phan: 'van' as const, chu })
const da = (...chu: ThanhId[]) => ({ phan: 'thanh' as const, chu })
const hi = (...chu: string[]) => ({ chu })

const A: Phan[] = ['amDau'], AV: Phan[] = ['amDau', 'van'], AVT: Phan[] = ['amDau', 'van', 'thanh']

export const XUONG_TRO: Record<TroChon, XuongTro[]> = {
  'tach-tieng': xep([
    ['Tìm âm đầu', am('b', 'x'), manTach(poolMay(1), A, 2)],
    ['Tìm âm đầu và vần', vn('ê', 'ơ'), manTach(poolMay(1), AV, 3)],
    ['Âm đầu hai chữ', am('nh', 'th'), manTach(poolMay(6), AV, 3)],
    ['Vần ao, eo, ai, oi', vn('ao', 'ai'), manTach(poolMay(7), AV, 3)],
    ['Vần có m, n', vn('am', 'on'), manTach(poolMay(8), AV, 3)],
    ['Vần có ng, nh', vn('ong'), manTach(poolMay(9), AV, 3)],
    ['Tìm cả dấu', da('huyen', 'sac'), manTach(poolMay(4, 5), AVT, 3)],
    ['Vần có p, t, c, ch', vn('it', 'oc'), manTach(poolMay(10), AVT, 4)],
    ['Vần khó', vn('oai'), manTach(poolMay(11, 12), AVT, 4)],
  ]),
  'thang-chu': xep([
    ['Đổi âm đầu', am('b', 'c'), manThang((t) => motChu(t) && ['ngang', 'huyen', 'sac'].includes(t.thanh) && [...t.amDau].length === 1, A, 4, 2)],
    ['Đổi dấu', da('huyen', 'sac'), manThang((t) => motChu(t) && t.amDau !== '', ['thanh'], 3, 3)],
    ['Đổi âm đầu và dấu', am('m', 'l'), manThang((t) => motChu(t) && [...t.amDau].length === 1, ['amDau', 'thanh'], 5, 3)],
    ['Đổi cả vần', vn('a', 'o'), manThang((t) => motChu(t) && [...t.amDau].length === 1, AVT, 5, 3)],
    ['Âm đầu hai chữ', am('nh', 'th'), manThang((t) => motChu(t) && t.amDau !== '', AVT, 5, 3)],
    ['Vần ao, eo, ai, oi', vn('ao', 'ai'), manThang(duoiVan(/.[iyou]$/), AVT, 5, 3)],
    ['Vần có m, n', vn('am', 'on'), manThang(duoiVan(/[mn]$/), AVT, 6, 3)],
    ['Vần có ng, nh', vn('ong'), manThang(duoiVan(/(ng|nh)$/), AVT, 6, 3)],
    ['Vần có p, t, c, ch', vn('it', 'oc'), manThang(duoiVan(/([ptc]|ch)$/), AVT, 6, 4)],
  ]),
  'tim-van': xep([
    ['Vần a, o, ô', vn('a', 'o'), manTimVan(['a', 'o', 'ô'], 4, 3)],
    ['Vần e, ê, i, ơ', vn('e', 'ê'), manTimVan(['e', 'ê', 'i', 'ơ'], 4)],
    ['Vần ai, ao, eo', vn('ai', 'ao'), manTimVan(['ai', 'ao', 'eo', 'ay', 'oi', 'ui'], 4)],
    ['Vần âu, ây, ưa, ua', vn('âu', 'ưa'), manTimVan(['âu', 'ây', 'ua', 'ưa', 'au'], 6)],
    ['Vần có m, n', vn('an', 'im'), manTimVan(['am', 'an', 'en', 'em', 'im', 'on', 'ên', 'ăn', 'ân', 'ơm'], 6)],
    ['Vần có ng, nh', vn('ong', 'anh'), manTimVan(['ong', 'ông', 'ang', 'ăng', 'anh', 'inh'], 6)],
    ['Vần có p, t, c, ch', vn('it', 'oc'), manTimVan(['ac', 'ach', 'at', 'ăt', 'ât', 'êp', 'it', 'oc', 'uc', 'up', 'ut'], 6)],
    ['Vần iên, ương, uôi', vn('iên', 'uôi'), manTimVan(['iên', 'ương', 'uôi', 'uôt', 'ươc', 'ươi'], 6)],
    ['Vần oa, oai, uy', vn('oa', 'uy'), manTimVan(['oa', 'oai', 'uy', 'uyêt'], 6)],
  ]),
  'doc-tu': xep([
    ['Tiếng không dấu', hi('ba', 'xe'), manDocTu(tuMay(1), 2)],
    ['Tiếng có dấu', hi('cá', 'hổ'), manDocTu(tuMay(4, 5), 3)],
    ['Âm đầu hai chữ', hi('nhà'), manDocTu(tuMay(6), 3)],
    ['Vần ao, có m, n', hi('mèo', 'cam'), manDocTu(tuMay(7, 8), 3)],
    ['Vần có ng, t, c', hi('bóng', 'vịt'), manDocTu(tuMay(9, 10), 4)],
    ['Vần khó', hi('bướm'), manDocTu(tuMay(11, 12), 4)],
    ['Từ hai tiếng', hi('hoa sen'), manDocTu(tuHaiTieng, 4)],
    ['Câu ngắn', hi('bà bế bé'), manDocCau(2, 3)],
    ['Câu dài', hi('…'), manDocCau(4, 6)],
  ]),
  'tro-am': xep([
    ['Âm đầu, hai tranh', hi('👂', '2'), manAm(['am-dau'], 2, ['b', 'c', 'm', 'h', 'l', 'đ'])],
    ['Âm đầu, ba tranh', hi('👂', '3'), manAm(['am-dau'], 3)],
    ['Âm đầu, bốn tranh', hi('👂', '4'), manAm(['am-dau'], 4)],
    ['Tranh khác âm đầu', hi('🧐', '3'), manAm(['khac-am'], 3)],
    ['Khác âm đầu, bốn tranh', hi('🧐', '4'), manAm(['khac-am'], 4)],
    ['Trộn âm đầu và khác âm', hi('👂', '🧐'), manAm(['am-dau', 'khac-am'], 4)],
    ['Cùng vần, hai tranh', hi('🎵', '2'), manAm(['cung-van'], 2)],
    ['Cùng vần, bốn tranh', hi('🎵', '4'), manAm(['cung-van'], 4)],
    ['Trộn tất cả', hi('👂', '🧐', '🎵'), manAm(['am-dau', 'khac-am', 'cung-van'], 4)],
  ]),
  'nghe-tim': xep([
    ['Chữ a, b, c, o', hi('a', 'b', 'c'), manChu(['a', 'b', 'c', 'o'], 2)],
    ['Chữ e, ê, i, m, l', hi('e', 'm', 'l'), manChu(['e', 'ê', 'i', 'm', 'l'], 3, ['a', 'b', 'c', 'o'])],
    ['Chữ ô, ơ, h, n, t', hi('ô', 'h', 't'), manChu(['ô', 'ơ', 'h', 'n', 't'], 3, ['a', 'b', 'c', 'e', 'i', 'm'])],
    ['Chữ u, ư, d, đ, v', hi('u', 'ư', 'đ'), manChu(['u', 'ư', 'd', 'đ', 'v'], 3, ['a', 'b', 'e', 'm', 't', 'o'])],
    ['Chữ g, r, s, k, p', hi('g', 'r', 's'), manChu(['g', 'r', 's', 'k', 'p'], 3, ['b', 'h', 'n', 'm', 'u'])],
    ['Chữ ă, â, y, x', hi('ă', 'â', 'x'), manChu(['ă', 'â', 'y', 'x'], 3, ['a', 'e', 'o', 'b', 'm'])],
    ['Chữ ch, nh, th, kh', hi('ch', 'nh'), manChu(['ch', 'nh', 'th', 'kh'], 4)],
    ['Chữ ph, tr, ng, gi, qu', hi('ph', 'tr'), manChu(['ph', 'tr', 'ng', 'gi', 'qu', 'gh', 'ngh'], 4)],
    ['Tất cả các chữ', hi('a', 'g', 'th'), manChu([...CHU_DON, ...CHU_GHEP], 4, [], 10)],
  ]),
  'phan-biet': xep([
    ['Chữ o, ô, ơ', hi('o', 'ô', 'ơ'), manChu(['o', 'ô', 'ơ'], 3)],
    ['Chữ e, ê và c', hi('e', 'ê', 'c'), manChu(['e', 'ê', 'c'], 3)],
    ['Chữ a, ă, â', hi('a', 'ă', 'â'), manChu(['a', 'ă', 'â'], 3)],
    ['Chữ u, ư, n', hi('u', 'ư', 'n'), manChu(['u', 'ư', 'n'], 3)],
    ['Chữ i, l, t', hi('i', 'l', 't'), manChu(['i', 'l', 't'], 3)],
    ['Chữ n, m, h', hi('n', 'm', 'h'), manChu(['n', 'm', 'h'], 3)],
    ['Chữ b, d, đ, p', hi('b', 'd', 'đ'), manChu(['b', 'd', 'đ', 'p'], 4)],
    ['Chữ nh, ng, th, ch', hi('nh', 'ng'), manChu(['nh', 'ng', 'th', 'ch'], 4)],
    ['Trộn các chữ dễ lẫn', hi('b', 'đ', 'ơ'), manChu(['b', 'd', 'đ', 'p', 'g', 'n', 'm', 'h', 'u', 'o', 'ô', 'ơ', 'a', 'ă', 'â'], 4, [], 10)],
  ]),
}

// ---------- Bảng chữ di động ----------

export interface ManBangChu {
  id: number; ten: string; nhan: ManTro['nhan']
  tieng: string[]
  /** Số chữ cái trong hộp chữ (đủ chữ của tiếng + chữ thêm); 0 = cả bảng chữ cái. */
  soChu: number
  coDau: boolean
}
export const SO_CAU_BANG_CHU = 5

const soChuCua = (t: string) => [...boDauThanh(t)].length
const locChu = (n: number, ...id: number[]) => poolMay(...id).filter((t) => soChuCua(t) === n)

const KHAI_BANG: Omit<ManBangChu, 'id'>[] = [
  { ten: 'Hai chữ, hộp bốn chữ', nhan: hi('b', 'a'), tieng: poolMay(1), soChu: 4, coDau: false },
  { ten: 'Hai chữ, hộp sáu chữ', nhan: hi('x', 'e'), tieng: poolMay(1), soChu: 6, coDau: false },
  { ten: 'Hai chữ và dấu', nhan: hi('c', 'á'), tieng: poolMay(4, 5).filter((t) => boDauThanh(t) !== t), soChu: 5, coDau: true },
  { ten: 'Âm đầu hai chữ', nhan: hi('nh', 'à'), tieng: locChu(3, 6), soChu: 6, coDau: true },
  { ten: 'Ba chữ, vần ao, ai', nhan: hi('t', 'áo'), tieng: locChu(3, 7), soChu: 6, coDau: true },
  { ten: 'Ba chữ, vần có âm cuối', nhan: hi('c', 'am'), tieng: locChu(3, 8, 10), soChu: 7, coDau: true },
  { ten: 'Bốn chữ', nhan: hi('b', 'óng'), tieng: locChu(4, 8, 9, 10, 11), soChu: 8, coDau: true },
  { ten: 'Năm chữ', nhan: hi('ch', 'uối'), tieng: poolMay(9, 11, 12).filter((t) => soChuCua(t) >= 5), soChu: 9, coDau: true },
  { ten: 'Cả bảng chữ cái', nhan: hi('a', '…', 'y'), tieng: poolMay(7, 8, 9, 10, 11, 12), soChu: 0, coDau: true },
]
export const XUONG_BANG_CHU = KIEU_XUONG.map((x, i) => ({
  ...x, man: KHAI_BANG.slice(i * 3, i * 3 + 3).map((m, k): ManBangChu => ({ ...m, id: i * 3 + k + 1 })),
}))

/** Hộp chữ cho một tiếng: đủ chữ của tiếng, thêm chữ khác cho đủ `soChu`, xếp theo bảng chữ cái. */
export function hopChu(tieng: string, soChu: number, rng: Rng = Math.random): Set<string> | undefined {
  if (!soChu) return undefined
  const ra = new Set(boDauThanh(tieng))
  for (const c of tron(CHU_DON, rng)) { if (ra.size >= soChu) break; ra.add(c) }
  return ra
}

/** Tên màn, tên xưởng và câu dẫn mới, cho Phòng thu và màn Tạo giọng đọc. */
export function loiLevelTro(): string[] {
  return [
    'Con chọn một màn để chơi nhé', 'Theo bài đang học', 'Chơi trộn', 'Tự ghép', 'Con tìm dấu',
    ...KIEU_XUONG.map((x) => x.ten),
    ...Object.values(XUONG_TRO).flatMap((ds) => ds.flatMap((x) => x.man.map((m) => m.ten))),
    ...KHAI_BANG.map((m) => m.ten),
  ]
}
