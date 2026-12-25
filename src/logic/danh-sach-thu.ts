/**
 * Danh sách cần thu cho Phòng thu, tính từ dữ liệu bài học. Mỗi mục là đúng
 * chuỗi app sẽ đọc (một "nhịp"), nên thu một lần là dùng được ở mọi màn.
 * Một chữ chỉ nằm ở nhóm đầu tiên có nó (thu "a" ở nhóm Vần thì bài 1 không hỏi lại).
 */
import type { DuLieuApp } from '../du-lieu.ts'
import type { KhoHinh } from '../engine/nhin-hinh.ts'
import { danhVanVan, TEN_AM_CUOI, TEN_THANH } from '../engine/danh-van.ts'
import { tachTieng } from '../engine/noi-dung.ts'
import { chayMayGhep } from './may-ghep.ts'
import { khoaAm } from './kho-thu-am.ts'
import { docSo } from './doc-so.ts'
import { BUOC_BAI, HUONG_DAN, MUC_VIET } from './huong-dan.ts'
import { CHANG_BAI } from './khung-bai.ts'
import { cacLoiKhen, LOI_DAN } from './loi-noi.ts'
import { loiTroChoi } from './loi-tro-choi.ts'
import { cacCauLam } from './doc-roi-lam.ts'
import { cacSachNho } from './sach-nho.ts'
import { cacKe, cacTruyen, cauDeDoc, hinhTrongCanh, luotHoiTruyen, nhipTungChu } from './truyen.ts'

export interface MucThu {
  chu: string
  /** Gợi ý cách đọc cho người thu. */
  goiY?: string
}

export interface NhomThu {
  id: string
  ten: string
  /** Đợt 1 = cốt lõi đánh vần, nên thu trước. */
  dot: 1 | 2 | 3 | 4
  /** Độ dài tối đa hợp lý (giây) của một bản thu trong nhóm. */
  toiDaGiay: number
  muc: MucThu[]
}

/** `khoHinh`: kho của trò Nhìn hình (file riêng, tải sau); chưa có thì bỏ nhóm đó. */
export function lapDanhSachThu(dl: DuLieuApp, loTrinh: string, khoHinh?: Pick<KhoHinh, 'chuDe' | 'tu'>): NhomThu[] {
  const daCo = new Set<string>()
  const nhom: NhomThu[] = []
  const them = (n: Omit<NhomThu, 'muc'>, ds: MucThu[]) => {
    const muc: MucThu[] = []
    for (const m of ds) {
      const k = khoaAm(m.chu)
      if (!k || daCo.has(k)) continue
      daCo.add(k)
      muc.push(m)
    }
    if (muc.length) nhom.push({ ...n, muc })
  }

  them({ id: 'thanh', ten: 'Tên dấu thanh', dot: 1, toiDaGiay: 1.5 },
    Object.values(TEN_THANH).filter(Boolean).map((chu) => ({ chu, goiY: 'Đọc tên dấu, như khi đánh vần' })))
  them({ id: 'am', ten: 'Âm đầu, âm cuối', dot: 1, toiDaGiay: 1.5 }, [
    ...dl.amDau.filter((a) => a.tenDoc).map((a) => ({ chu: a.tenDoc, goiY: `Âm "${a.am}"` })),
    ...Object.entries(TEN_AM_CUOI).map(([am, chu]) => ({ chu, goiY: `Âm cuối "${am}"` })),
  ])
  them({ id: 'van', ten: 'Vần', dot: 1, toiDaGiay: 1.5 }, dl.van.flatMap((v) => [
    ...danhVanVan(v).map((chu) => ({ chu, goiY: `Dùng khi đánh vần vần "${v.van}"` })),
    { chu: v.van, goiY: `Vần "${v.van}"` },
  ]).sort((a, b) => [...a.chu].length - [...b.chu].length))
  them({ id: 'chu-cai', ten: 'Tên chữ cái', dot: 1, toiDaGiay: 1.5 },
    dl.chuCai.map((c) => ({ chu: c.tenAm, goiY: `Chữ "${c.chu}"` })))

  const tra = new Map(dl.tieng.map((t) => [t.tieng, t]))
  for (const b of dl.loTrinh[loTrinh] ?? []) {
    const ds: MucThu[] = []
    for (const tu of [...b.tuKhoa, ...b.cauDoc]) {
      for (const tieng of tu.toLowerCase().split(/[\s,.!?]+/).filter(Boolean)) {
        const t = tra.get(tieng)
        const kq = t && chayMayGhep(dl, t.amDau, t.van, t.thanh)
        if (kq?.hopLe) for (const chu of [...kq.nhipVan, ...kq.nhip]) ds.push({ chu, goiY: chu === tieng ? undefined : `Nhịp đánh vần của "${tieng}"` })
        ds.push({ chu: tieng })
      }
      if (tu.includes(' ')) ds.push({ chu: tu, goiY: 'Đọc liền, tự nhiên' })
    }
    them({ id: `bai-${b.bai}`, ten: `Bài ${b.bai}: ${b.ten}`, dot: 2, toiDaGiay: 4 }, ds)
  }

  them({ id: 'tu-hinh', ten: 'Tên các tranh trong bài', dot: 2, toiDaGiay: 2.5 }, dl.tuCoHinh.map((t) => ({ chu: t.tu })))
  // Chặng Kể chuyện: từng câu trong truyện, từng chữ khi đọc chậm, ý nghĩa và câu hỏi cuối truyện.
  them({ id: 'truyen', ten: 'Truyện kể', dot: 3, toiDaGiay: 8 }, [...cacKe().map((k) => k.ten), 'Con chọn một truyện để đọc nhé', ...cacTruyen().flatMap((t) => [
    t.ten, ...t.trang.flatMap((p) => [...p.cau.flatMap((c) => [cauDeDoc(c), ...nhipTungChu(c)]), ...hinhTrongCanh(t, p).map((h) => h.ten), ...(p.lam ? [p.lam.trim()] : []), ...(luotHoiTruyen(t, t.trang.indexOf(p))?.ai === 'nhan-vat' ? [p.hoi!.trim()] : [])]), ...t.yNghia, t.hoi,
  ])].map((chu) => ({ chu, goiY: 'Giọng kể chuyện, rõ từng tiếng' })))

  them({ id: 'sach-nho', ten: 'Sách của con', dot: 3, toiDaGiay: 5 }, cacSachNho().flatMap((s) => [
    s.ten, ...nhipTungChu(s.ten), ...s.trang.flatMap((p) => [...p.cau.flatMap((c) => [cauDeDoc(c), ...nhipTungChu(c)]), ...hinhTrongCanh(s, p).map((h) => h.ten)]),
  ]).map((chu) => ({ chu, goiY: 'Đọc chậm, rõ từng tiếng' })))

  them({ id: 'doc-roi-lam', ten: 'Đọc rồi làm', dot: 3, toiDaGiay: 4 }, cacCauLam().flatMap((c) => [c.cau, ...nhipTungChu(c.cau)]).map((chu) => ({ chu })))

  them({ id: 'tu-ngu', ten: 'Từ ngữ', dot: 3, toiDaGiay: 2.5 }, dl.tuNgu.map((chu) => ({ chu })))
  them({ id: 'cau', ten: 'Câu', dot: 3, toiDaGiay: 6 }, dl.cau.map((chu) => ({ chu, goiY: 'Đọc chậm, rõ từng tiếng' })))
  // Các trò ghép và đọc câu đọc rời từng tiếng của từ, của câu khi bé chạm vào.
  them({ id: 'tieng-roi', ten: 'Tiếng rời trong từ và câu', dot: 3, toiDaGiay: 1.5 },
    [...dl.tuCoHinh.map((t) => t.tu), ...dl.cau].flatMap(tachTieng).map((chu) => ({ chu })))
  if (khoHinh) {
    them({ id: 'nhin-hinh', ten: 'Nhìn hình đoán chữ', dot: 3, toiDaGiay: 8 },
      [...khoHinh.chuDe.map((c) => c.ten), ...khoHinh.tu.flatMap((t) => [t.tu, t.kienThuc])].map((chu) => ({ chu })))
  }
  them({ id: 'loi-dan', ten: 'Lời khen, lời dẫn', dot: 4, toiDaGiay: 4 },
    [
      ...cacLoiKhen(), ...LOI_DAN,
      ...[...CHANG_BAI, ...Object.values(BUOC_BAI), ...MUC_VIET].flatMap((b) => [b.ten, b.loi]),
      ...Object.entries(HUONG_DAN).flatMap(([ten, h]) => [ten, ...h.loi]),
      ...(dl.loTrinh[loTrinh] ?? []).map((b) => `Bài ${b.bai}`),
      ...Object.values(TEN_THANH).filter(Boolean).map((t) => `dấu ${t}`),
      ...Array.from({ length: 101 }, (_, i) => docSo(i)),
    ].map((chu) => ({ chu, goiY: 'Giọng vui, ấm' })))
  them({ id: 'tro-choi', ten: 'Câu trong trò chơi', dot: 4, toiDaGiay: 6 }, loiTroChoi(dl, loTrinh).map((chu) => ({ chu, goiY: 'Giọng vui, ấm' })))
  them({ id: 'bang-tieng', ten: 'Tiếng thông dụng trong Bảng tiếng', dot: 4, toiDaGiay: 1.5 },
    dl.tieng.filter((t) => t.muc === 'thong_dung').flatMap((t) => [t.tieng, ...(t.viDu ? [t.viDu] : [])]).map((chu) => ({ chu })))
  // Tiếng ít gặp vẫn chọn được ở Bảng tiếng, Ghép vần; kèm nhịp đánh vần (tiếng chưa có dấu) của mọi tiếng.
  them({ id: 'it-gap', ten: 'Tiếng ít gặp và nhịp đánh vần', dot: 4, toiDaGiay: 1.5 },
    dl.tieng.filter((t) => t.muc !== 'khong').flatMap((t) => {
      const kq = chayMayGhep(dl, t.amDau, t.van, t.thanh)
      return [...(kq?.hopLe ? [...kq.nhipVan, ...kq.nhip] : []), t.tieng, ...(t.viDu ? [t.viDu] : [])]
    }).map((chu) => ({ chu })))
  return nhom
}
