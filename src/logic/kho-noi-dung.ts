/**
 * Khai báo mọi loại nội dung ba mẹ thêm, sửa, ẩn được trong khu Quản trị.
 *
 * THÊM MỘT LOẠI MỚI (khi app có chức năng mới):
 *   1. Trong logic của chức năng, đọc danh sách qua `theoLop` + `apLop` (lop-de.ts) thay vì đọc hằng số.
 *   2. Thêm một mục vào CAC_BO ở dưới: tên, các ô cần nhập, cách kiểm tra.
 *   3. Tạo content/ba-me/<id>.json với nội dung `{}`.
 * Màn quản lý, bản nháp, xuất bản, chép sang máy khác và kiểm tra lúc build tự có theo.
 *
 * File này chạy cả trong trình duyệt lẫn lúc build (Node), nên không import file .tsx.
 */
import type { DuLieuApp } from '../du-lieu.ts'
import { TIENG_CAM, type Tieng } from '../engine/noi-dung.ts'
import { viTriChu } from '../engine/vi-tri-chu.ts'
import { TRO_TU_CHU } from './choi-cung.ts'
import { BAI_HAT, CAC_DIEU, docNot, kiemLoi } from './bai-hat.ts'
import { BUOC_TOI_DA, CAC_NHOM, KY_NANG } from './ky-nang.ts'
import { LOI_KHEN } from './loi-noi.ts'
import { apLop, laIdRieng, type CacLop, type LopDe, type MucDe } from './lop-de.ts'
import { CAU_LAM } from './doc-roi-lam.ts'
import { SACH_NHO, sachTuO } from './sach-nho.ts'
import { taiKhoHinhGoc } from './nhin-hinh.ts'
import { NHOM_AM, O_AM } from './phat-am.ts'
import { cauDeDoc, HINH, hinhTrongCanh, KE_TRUYEN, tachCau, type Truyen } from './truyen.ts'

export interface LuaChon { gt: string; nhan: string }

/** Một ô trong màn sửa. Giá trị trống mặc định suy ra từ `loai` (xem oTrong). */
export type O =
  /** Một dòng chữ, hoặc nhiều dòng (`dai`). `nghe`: có nút nghe thử. */
  | (OChung & { loai: 'chu'; dai?: boolean; nghe?: boolean })
  /** Hình emoji; `nhieu` thì ghép nhiều hình thành cảnh. */
  | (OChung & { loai: 'emoji'; nhieu?: boolean })
  /** Hình một bước Kỹ năng sống: hình vẽ có sẵn hoặc emoji. */
  | (OChung & { loai: 'hinh-ky-nang' })
  /** Ảnh ba mẹ chọn, chỉ lưu trên máy này; giá trị là "có ảnh hay không". */
  | (OChung & { loai: 'anh' })
  | (OChung & { loai: 'chon'; luaChon: (nc: NguCanh) => LuaChon[] })
  | (OChung & { loai: 'bat' })
  /** Danh sách chữ, mỗi dòng một mục. `tranh`: chữ trong [ngoặc] hiện thành tranh. */
  | (OChung & { loai: 'cac-dong'; nghe?: boolean; tranh?: boolean })
  /** Hỏi thêm cho từng khoá đang thiếu, ví dụ tranh của từ mới. Không thiếu gì thì không hiện. */
  | (OChung & { loai: 'thieu'; cua: 'emoji' | 'chu'; can: (m: MucDe) => string[] })
  /** Danh sách các mục con giống nhau (trang truyện, bước). */
  | (OChung & { loai: 'nhom'; mot: string; toiDa: number; o: O[] })
interface OChung {
  khoa: string
  nhan: string
  goiY?: string
  /** Có thể để trống. `tuy-muc`: có khi cần, do `kiem` quyết định, nên màn sửa không ghi "không bắt buộc". */
  tuyY?: true | 'tuy-muc'
  /** Chỉ hiện ô này khi… (`m` là cả mục đang sửa). */
  khi?: (m: MucDe) => boolean
}

/** Dữ liệu cần khi kiểm tra và khi dựng lựa chọn. */
export interface NguCanh {
  tra: Map<string, Tieng>
  /** Lớp đang có của các loại khác (ví dụ kệ truyện ba mẹ thêm). */
  lop: CacLop
  /** Danh sách gốc của các loại đã tải, theo id của bộ. */
  goc: Record<string, MucGoc[]>
}

export interface MucGoc { id: string; o: MucDe }

export interface BoNoiDung {
  id: string
  ten: string
  hinh: string
  mau: string
  /** Gọi một mục là gì: "truyện", "từ"… */
  mot: string
  moTa: string
  /** Ba mẹ thêm mục mới được không. Bảng cố định (29 chữ cái, vần) thì chỉ sửa. */
  them: boolean
  /** Ẩn mục có sẵn được không. */
  an: boolean
  o: O[]
  /** Các mục có sẵn trong app, đã đổi thành ô để sửa. */
  goc: (dl: DuLieuApp) => MucGoc[] | Promise<MucGoc[]>
  ten1: (o: MucDe, id: string) => string
  hinh1?: (o: MucDe, id: string) => string
  /** Ô dùng để lọc danh sách. */
  loc?: string
  /** Kiểm tra riêng, ngoài các ô bắt buộc. */
  kiem?: (o: MucDe, id: string, nc: NguCanh) => string[]
}

const chu = (o: MucDe, k: string) => String(o[k] ?? '')
const lay = <T>(o: MucDe, k: string) => (o[k] ?? []) as T[]
const O_AM_NHAN: Record<(typeof O_AM)[number], string> = { loi: 'Lời dặn bé (app đọc to)', moi: 'Môi', luoi: 'Lưỡi', hoi: 'Hơi', meo: 'Mẹo cho ba mẹ' }

type TrangO = { canh: string; cau: string[] }
const trangCua = (o: MucDe) => lay<TrangO>(o, 'trang')
/** Các từ trong [ngoặc] mà app chưa có tranh. */
export function tuThieuTranh(o: MucDe): string[] {
  return [...new Set(trangCua(o).flatMap((t) => t.cau.flatMap((c) => tachCau(c, {}))).flatMap((m) => (m.loai === 'hinh' && !HINH[m.tu.toLowerCase()] ? [m.tu.toLowerCase()] : [])))]
}
/** Các hình trong tranh lớn mà app chưa biết tên để đọc khi bé chạm. */
export function hinhThieuTen(o: MucDe): string[] {
  const t = { ...o, tenCanh: undefined } as unknown as Truyen
  return [...new Set(t.trang.flatMap((tr) => hinhTrongCanh(t, tr, (o.tranh ?? {}) as Record<string, string>).filter((h) => !h.ten).map((h) => h.hinh)))]
}

export const CAC_BO: readonly BoNoiDung[] = [
  {
    id: 'truyen', ten: 'Truyện', hinh: '📚', mau: 'tim', mot: 'truyện', them: true, an: true, loc: 'ke',
    moTa: 'Truyện tranh xen chữ trong Đọc truyện. Truyện ngắn từ 6 trang trở xuống còn được chọn vào chặng Kể chuyện của bài học.',
    goc: () => KE_TRUYEN.flatMap((k) => k.ds.map((t) => ({ id: t.id, o: { ten: t.ten, ke: k.id, bia: t.bia, trang: t.trang, yNghia: t.yNghia, hoi: t.hoi, tranh: {}, tenCanh: t.tenCanh ?? {} } }))),
    ten1: (o) => chu(o, 'ten'), hinh1: (o) => chu(o, 'bia'),
    o: [
      { khoa: 'ten', nhan: 'Tên truyện', loai: 'chu', nghe: true },
      { khoa: 'ke', nhan: 'Kệ', loai: 'chon', luaChon: (nc) => mucDangCo('ke-truyen', nc).map(({ id, o }) => ({ gt: id, nhan: `${chu(o, 'hinh')} ${chu(o, 'ten')}` })) },
      { khoa: 'bia', nhan: 'Hình bìa', loai: 'emoji', nhieu: true },
      {
        khoa: 'trang', nhan: 'Các trang', loai: 'nhom', mot: 'Trang', toiDa: 20, o: [
          { khoa: 'canh', nhan: 'Tranh lớn đầu trang', loai: 'emoji', nhieu: true },
          { khoa: 'cau', nhan: 'Các câu', loai: 'cac-dong', nghe: true, tranh: true, goiY: 'Mỗi dòng một câu, một trang 1 đến 3 câu. Từ nào muốn thay bằng tranh thì đặt trong ngoặc vuông: Bé cho [mèo] ăn.' },
          { khoa: 'lam', nhan: 'Lời mời làm theo nhân vật', loai: 'chu', nghe: true, tuyY: true, goiY: 'Hiện thành nút dưới các câu, bé chạm để nghe: Con vẫy tay bay như quạ nào! Vài trang mỗi truyện là đủ.' },
          { khoa: 'hoi', nhan: 'Câu hỏi sau trang này', loai: 'chu', nghe: true, tuyY: true, goiY: 'Chỉ hỏi khi bật "Hỏi chuyện" trong Đọc truyện. Mỗi truyện 2 đến 3 câu là vừa; câu ở trang cuối là gợi ý để ba mẹ hỏi.' },
        ],
      },
      { khoa: 'tranh', nhan: 'Chọn tranh cho các từ mới', loai: 'thieu', cua: 'emoji', can: tuThieuTranh },
      { khoa: 'tenCanh', nhan: 'Hình này gọi là gì? (app đọc khi bé chạm)', loai: 'thieu', cua: 'chu', can: hinhThieuTen },
      { khoa: 'yNghia', nhan: 'Ý nghĩa câu chuyện', loai: 'cac-dong', nghe: true, goiY: 'App đọc cho bé nghe ở cuối truyện, mỗi dòng một câu.' },
      { khoa: 'hoi', nhan: 'Câu hỏi để trò chuyện với bé', loai: 'chu', nghe: true },
    ],
    kiem: (o) => trangCua(o).flatMap((t, i) => [
      ...(t.cau.length > 3 ? [`Trang ${i + 1}: nhiều nhất 3 câu, bớt ra trang khác nhé.`] : []),
      ...t.cau.filter((c) => cauDeDoc(c).length > 95).map((c) => `Trang ${i + 1}: câu "${c.slice(0, 30)}…" dài quá, tách làm hai nhé.`),
      ...t.cau.filter((c) => (c.match(/\[/g)?.length ?? 0) !== (c.match(/\[[^[\]]+\]/g)?.length ?? 0) || (c.match(/\]/g)?.length ?? 0) !== (c.match(/\[/g)?.length ?? 0))
        .map((c) => `Trang ${i + 1}: câu "${c.slice(0, 30)}" thiếu một dấu ngoặc vuông.`),
      ...(t.canh && !coHinh(t.canh) ? [`Trang ${i + 1}: tranh lớn phải là hình (emoji), không phải chữ.`] : []),
    ]),
  },
  {
    id: 'ke-truyen', ten: 'Kệ truyện', hinh: '🗄️', mau: 'cam', mot: 'kệ', them: true, an: true,
    moTa: 'Các loại truyện ở màn đầu của Đọc truyện. Kệ chưa có truyện thì bé chưa thấy. Ẩn kệ là ẩn cả truyện trong kệ.',
    goc: () => KE_TRUYEN.map((k) => ({ id: k.id, o: { ten: k.ten, hinh: k.hinh } })),
    ten1: (o) => chu(o, 'ten'), hinh1: (o) => chu(o, 'hinh'),
    o: [{ khoa: 'ten', nhan: 'Tên kệ', loai: 'chu', nghe: true }, { khoa: 'hinh', nhan: 'Hình', loai: 'emoji', nhieu: true }],
  },
  {
    id: 'sach-nho', ten: 'Sách của con', hinh: '📗', mau: 'la', mot: 'cuốn', them: true, an: true,
    moTa: 'Sách ngắn để bé tự đọc. App tự tính bé học tới bài nào thì đọc được, nên cuốn càng dùng chữ đơn giản càng mở sớm.',
    goc: () => SACH_NHO.map((s) => ({ id: s.id, o: { ten: s.ten, bia: s.bia, trang: s.trang.map((t) => ({ canh: t.canh, cau: t.cau[0] })), tenCanh: s.tenCanh ?? {} } })),
    ten1: (o) => chu(o, 'ten'), hinh1: (o) => chu(o, 'bia'),
    o: [
      { khoa: 'ten', nhan: 'Tên sách', loai: 'chu', nghe: true },
      { khoa: 'bia', nhan: 'Hình bìa', loai: 'emoji', nhieu: true },
      {
        khoa: 'trang', nhan: 'Các trang', loai: 'nhom', mot: 'Trang', toiDa: 8, o: [
          { khoa: 'canh', nhan: 'Tranh', loai: 'emoji', nhieu: true },
          { khoa: 'cau', nhan: 'Câu bé tự đọc', loai: 'chu', nghe: true, goiY: 'Một câu 2 đến 5 tiếng, dùng chữ bé đã học.' },
        ],
      },
      { khoa: 'tenCanh', nhan: 'Hình này gọi là gì? (app đọc khi bé chạm)', loai: 'thieu', cua: 'chu', can: (o) => {
        const s = { ...sachTuO(o, ''), tenCanh: undefined }
        return [...new Set(s.trang.flatMap((t) => hinhTrongCanh(s, t).filter((h) => !h.ten).map((h) => h.hinh)))]
      } },
    ],
    kiem: (o) => lay<{ canh: string; cau: string }>(o, 'trang').flatMap((t, i) => [
      ...(t.cau.split(/\s+/).length > 8 ? [`Trang ${i + 1}: câu dài quá 8 tiếng, tách ra hai trang nhé.`] : []),
      ...(/[[\]]/.test(t.cau) ? [`Trang ${i + 1}: sách tự đọc không dùng ngoặc vuông.`] : []),
      ...(t.canh && !coHinh(t.canh) ? [`Trang ${i + 1}: tranh phải là hình (emoji), không phải chữ.`] : []),
    ]),
  },
  {
    id: 'doc-roi-lam', ten: 'Đọc rồi làm', hinh: '🤸', mau: 'vang', mot: 'câu', them: true, an: true,
    moTa: 'Câu lệnh ngắn bé tự đọc rồi làm theo. App tự tính bé học tới bài nào thì đọc được. Chọn việc làm ngay tại chỗ và an toàn.',
    goc: () => CAU_LAM.map((c) => ({ id: c.id, o: { cau: c.cau, hinh: c.hinh } })),
    ten1: (o) => chu(o, 'cau'), hinh1: (o) => chu(o, 'hinh'),
    o: [
      { khoa: 'cau', nhan: 'Câu lệnh', loai: 'chu', nghe: true, goiY: 'Một câu 2 đến 6 tiếng, dùng chữ bé đã học: Bé vỗ tay.' },
      { khoa: 'hinh', nhan: 'Hình hiện khi bé làm xong', loai: 'emoji' },
    ],
    kiem: (o) => (/[[\]]/.test(chu(o, 'cau')) ? ['Câu bé tự đọc không dùng ngoặc vuông.'] : chu(o, 'cau').split(/\s+/).length > 8 ? ['Câu dài quá 8 tiếng, viết ngắn lại nhé.'] : []),
  },
  {
    id: 'ky-nang', ten: 'Kỹ năng sống', hinh: '🧼', mau: 'troi', mot: 'việc', them: true, an: true, loc: 'nhom',
    moTa: 'Các việc bé tập ngoài đời cùng ba mẹ. Bật việc nào cho bé thì chọn ở khu người lớn, mục Kỹ năng sống.',
    goc: () => KY_NANG.map((k) => ({ id: k.id, o: { ten: k.ten, nhom: k.nhom, cach: k.cach, buoc: k.buoc.map((b, i) => ({ ...b, lam: k.lamThat?.includes(i) ?? true })), khen: k.khen, meo: k.meo } })),
    ten1: (o) => chu(o, 'ten'),
    o: [
      { khoa: 'ten', nhan: 'Tên việc', loai: 'chu', nghe: true },
      { khoa: 'nhom', nhan: 'Nhóm', loai: 'chon', luaChon: () => CAC_NHOM.map((n) => ({ gt: n.id, nhan: n.ten })) },
      {
        khoa: 'cach', nhan: 'Cách tập', loai: 'chon', luaChon: () => [
          { gt: 'tu-cuoi', nhan: 'Từ bước cuối, thêm dần' }, { gt: 'ca-chuoi', nhan: 'Cả chuỗi mỗi lần' }, { gt: 'bang', nhan: 'Bảng hình để bé chạm' },
        ],
      },
      {
        khoa: 'buoc', nhan: 'Các bước', loai: 'nhom', mot: 'Bước', toiDa: BUOC_TOI_DA, o: [
          { khoa: 'id', nhan: 'Hình', loai: 'hinh-ky-nang' },
          { khoa: 'ten', nhan: 'Câu ngắn app đọc cho bé', loai: 'chu', nghe: true },
          { khoa: 'lam', nhan: 'Hiện bước này lúc làm thật', loai: 'bat', khi: (m) => m.cach === 'ca-chuoi' },
        ],
      },
      { khoa: 'khen', nhan: 'Lời khen khi bé làm được', loai: 'chu', nghe: true },
      { khoa: 'meo', nhan: 'Mẹo cho ba mẹ', loai: 'chu', dai: true, tuyY: true },
    ],
    kiem: (o) => {
      const b = lay<{ id: string; lam: boolean }>(o, 'buoc')
      return [
        ...(new Set(b.map((x) => x.id)).size < b.length ? ['Có hai bước dùng cùng một hình, đổi một hình nhé.'] : []),
        ...(o.cach === 'ca-chuoi' && !b.some((x) => x.lam) ? ['Chọn ít nhất một bước hiện lúc làm thật.'] : []),
      ]
    },
  },
  {
    id: 'nhin-hinh', ten: 'Nhìn hình đoán chữ', hinh: '🖼️', mau: 'la', mot: 'từ', them: true, an: true, loc: 'chuDe',
    moTa: 'Từ và câu kiến thức trong trò Nhìn hình đoán chữ. Ba mẹ chụp đồ vật trong nhà làm hình cũng được.',
    goc: async () => (await taiKhoHinhGoc()).tu.map((t) => ({ id: t.id, o: { tu: t.tu, chuDe: t.chuDe, coAnh: false, hinh: '', kienThuc: t.kienThuc, deNham: t.deNham } })),
    ten1: (o) => chu(o, 'tu'),
    o: [
      { khoa: 'tu', nhan: 'Từ', loai: 'chu', nghe: true },
      { khoa: 'chuDe', nhan: 'Chủ đề', loai: 'chon', luaChon: (nc) => mucDangCo('hinh-chu-de', nc).map(({ id, o }) => ({ gt: id, nhan: `${chu(o, 'bieuTuong')} ${chu(o, 'ten')}` })) },
      { khoa: 'coAnh', nhan: 'Ảnh của ba mẹ', loai: 'anh', tuyY: true, goiY: 'Ảnh chỉ nằm trên máy này, không xuất bản và không chép sang máy khác.' },
      { khoa: 'hinh', nhan: 'Hình emoji', loai: 'emoji', tuyY: 'tuy-muc', goiY: 'Từ mới cần có: dùng khi chưa có ảnh, hoặc trên máy khác.' },
      { khoa: 'kienThuc', nhan: 'Một câu cho bé biết thêm', loai: 'chu', dai: true, nghe: true },
      { khoa: 'deNham', nhan: 'Từ nhìn hình dễ nhầm', loai: 'cac-dong', tuyY: true, goiY: 'Mỗi dòng một từ. App không đặt các từ này cạnh nhau trong một câu hỏi.' },
    ],
    kiem: (o, id) => (laIdRieng(id) && !chu(o, 'hinh') ? ['Từ mới cần một hình emoji (kể cả khi đã có ảnh).'] : []),
  },
  {
    id: 'hinh-chu-de', ten: 'Chủ đề hình', hinh: '🗂️', mau: 'vang', mot: 'chủ đề', them: true, an: true,
    moTa: 'Các chủ đề của trò Nhìn hình đoán chữ. Chủ đề chưa có từ thì bé chưa thấy. Ẩn chủ đề là ẩn cả từ trong đó.',
    goc: async () => (await taiKhoHinhGoc()).chuDe.map((c) => ({ id: c.id, o: { ten: c.ten, bieuTuong: c.bieuTuong } })),
    ten1: (o) => chu(o, 'ten'), hinh1: (o) => chu(o, 'bieuTuong'),
    o: [{ khoa: 'ten', nhan: 'Tên chủ đề', loai: 'chu', nghe: true }, { khoa: 'bieuTuong', nhan: 'Hình', loai: 'emoji' }],
  },
  {
    id: 'chu-cai', ten: 'Ví dụ chữ cái', hinh: '🔤', mau: 'hong', mot: 'chữ', them: false, an: false,
    moTa: 'Từ ví dụ và hình khi bé chạm một chữ ở Bảng chữ cái. Bảng luôn có đủ 29 chữ nên không thêm, không ẩn.',
    goc: (dl) => dl.chuCai.map((c) => ({ id: c.chu, o: { viDu: c.viDu, hinh: c.hinh } })),
    ten1: (o, id) => `${id}: ${chu(o, 'viDu')}`, hinh1: (o) => chu(o, 'hinh'),
    o: [{ khoa: 'viDu', nhan: 'Từ ví dụ', loai: 'chu', nghe: true }, { khoa: 'hinh', nhan: 'Hình', loai: 'emoji' }],
    kiem: (o, id, nc) => [...tiengLa([chu(o, 'viDu')], nc).map((t) => `Tiếng "${t}" viết chưa đúng.`), ...(viTriChu(chu(o, 'viDu'), id) ? [] : [`Từ ví dụ phải có chữ "${id}".`])],
  },
  {
    id: 'am-dau', ten: 'Ví dụ âm đầu', hinh: '🅰️', mau: 'do', mot: 'âm', them: false, an: false,
    moTa: 'Tiếng ví dụ của từng âm đầu (b, ch, ngh…).',
    goc: (dl) => dl.amDau.filter((a) => a.am).map((a) => ({ id: a.am, o: { tuViDu: a.tuViDu, hinh: a.hinh } })),
    ten1: (o, id) => `${id}: ${chu(o, 'tuViDu')}`, hinh1: (o) => chu(o, 'hinh'),
    o: [{ khoa: 'tuViDu', nhan: 'Tiếng ví dụ', loai: 'chu', nghe: true, goiY: 'Chỉ một tiếng.' }, { khoa: 'hinh', nhan: 'Hình', loai: 'emoji', tuyY: true }],
    kiem: (o, id, nc) => [
      ...(nc.tra.get(chu(o, 'tuViDu'))?.amDau === id ? [] : [`Phải là một tiếng viết đúng, có âm đầu "${id}".`]),
      ...(id.length > 1 && !chu(o, 'hinh') ? ['Chữ ghép cần có hình.'] : []),
    ],
  },
  {
    id: 'van', ten: 'Ví dụ vần', hinh: '🧩', mau: 'bac-ha', mot: 'vần', them: false, an: false,
    moTa: 'Tiếng ví dụ của từng vần.',
    goc: (dl) => dl.van.map((v) => ({ id: v.van, o: { viDu: v.viDu } })),
    ten1: (o, id) => `${id}: ${chu(o, 'viDu')}`,
    o: [{ khoa: 'viDu', nhan: 'Tiếng ví dụ', loai: 'chu', nghe: true, goiY: 'Chỉ một tiếng.' }],
    kiem: (o, id, nc) => (nc.tra.get(chu(o, 'viDu'))?.van === id ? [] : [`Phải là một tiếng viết đúng, có vần "${id}".`]),
  },
  {
    id: 'phat-am', ten: 'Tập phát âm', hinh: '👄', mau: 'hong', mot: 'âm', them: false, an: true,
    moTa: 'Lời dặn bé và mẹo cho ba mẹ ở từng âm. Khẩu hình và chỗ đặt lưỡi giữ theo app.',
    goc: () => NHOM_AM.flatMap((n) => n.am.map((a) => ({ id: a.chu, o: Object.fromEntries(O_AM.map((k) => [k, a[k]])) }))),
    ten1: (o, id) => `${id}: ${chu(o, 'loi')}`,
    o: O_AM.map((k): O => ({ khoa: k, nhan: O_AM_NHAN[k], loai: 'chu', dai: k !== 'loi', nghe: k === 'loi' })),
  },
  {
    id: 'choi-cung', ten: 'Chơi cùng ba mẹ', hinh: '👪', mau: 'troi', mot: 'trò', them: true, an: true,
    moTa: 'Các trò rèn tự chủ ngoài màn hình, hiện lần lượt ở cuối bài học.',
    goc: () => TRO_TU_CHU.map((t) => ({ id: t.id, o: { ten: t.ten, cach: t.cach } })),
    ten1: (o) => chu(o, 'ten'),
    o: [{ khoa: 'ten', nhan: 'Tên trò', loai: 'chu' }, { khoa: 'cach', nhan: 'Cách chơi', loai: 'chu', dai: true }],
  },
  {
    id: 'bai-hat', ten: 'Bài hát', hinh: '🎤', mau: 'tim', mot: 'bài', them: true, an: true,
    moTa: 'Bài trong Học hát: chọn một giai điệu có sẵn rồi viết lời mới, app tự hát và đệm đàn. Nội dung này xuất bản lên web công khai, nên đừng chép lời bài có tác giả; bài đó thêm ở khu người lớn, mục Bài hát của nhà mình.',
    goc: () => BAI_HAT.map((b) => ({ id: b.id, o: { ten: b.ten, hinh: b.hinh, dieu: b.dieu, loi: b.loi } })),
    ten1: (o) => chu(o, 'ten'), hinh1: (o) => chu(o, 'hinh'),
    o: [
      { khoa: 'ten', nhan: 'Tên bài', loai: 'chu', nghe: true },
      { khoa: 'hinh', nhan: 'Hình', loai: 'emoji' },
      { khoa: 'dieu', nhan: 'Giai điệu', loai: 'chon', luaChon: () => CAC_DIEU.map((d) => ({ gt: d.id, nhan: `${d.ten}: ${d.cau.length} câu, ${d.cau.map((c) => docNot(c).length).join('-')} tiếng` })) },
      { khoa: 'loi', nhan: 'Lời', loai: 'cac-dong', nghe: true, goiY: 'Mỗi dòng một câu, đúng số câu và số tiếng ghi ở giai điệu (mỗi nốt một tiếng). Hát hai lời thì viết nối tiếp.' },
    ],
    kiem: (o) => kiemLoi(chu(o, 'dieu'), lay<string>(o, 'loi')),
  },
  {
    id: 'loi-khen', ten: 'Lời khen', hinh: '👏', mau: 'vang', mot: 'lời khen', them: true, an: true,
    moTa: 'App chọn ngẫu nhiên một lời khi bé làm đúng. Nên khen việc bé vừa làm: nghe kỹ, tự làm, cố gắng.',
    goc: () => LOI_KHEN.map((cau) => ({ id: cau, o: { cau } })),
    ten1: (o) => chu(o, 'cau'),
    o: [{ khoa: 'cau', nhan: 'Lời khen', loai: 'chu', nghe: true }],
  },
]

export const timBo = (id: string): BoNoiDung | undefined => CAC_BO.find((b) => b.id === id)

const coHinh = (s: string) => /\p{Extended_Pictographic}/u.test(s)

/** Các mục của một loại ba mẹ đang thấy: gốc + lớp đè. */
function mucDangCo(bo: string, nc: NguCanh): MucGoc[] {
  return apLop(nc.goc[bo] ?? [], (m) => m.id, nc.lop[bo], (o, id) => ({ id, o }))
}

export function oTrong(o: O): unknown {
  if (o.loai === 'cac-dong' || o.loai === 'nhom') return []
  if (o.loai === 'thieu') return {}
  if (o.loai === 'bat') return true
  return o.loai === 'anh' ? false : ''
}

/** Đưa dữ liệu bất kỳ (file hỏng, thiếu ô) về đúng dạng các ô; gọn khoảng trắng, bỏ dòng trống. */
export function chuanHoaMuc(cacO: readonly O[], x: unknown): MucDe {
  const d = (x && typeof x === 'object' ? x : {}) as MucDe
  const gon = (s: unknown) => (typeof s === 'string' ? s.normalize('NFC').trim() : '')
  return Object.fromEntries(cacO.map((o) => {
    const v = d[o.khoa]
    if (o.loai === 'cac-dong') return [o.khoa, Array.isArray(v) ? v.map(gon).filter(Boolean) : []]
    if (o.loai === 'nhom') return [o.khoa, Array.isArray(v) ? v.map((y) => chuanHoaMuc(o.o, y)) : []]
    if (o.loai === 'thieu') return [o.khoa, Object.fromEntries(Object.entries(v && typeof v === 'object' ? v : {}).map(([k, y]) => [k, gon(y)]).filter(([, y]) => y))]
    if (o.loai === 'bat' || o.loai === 'anh') return [o.khoa, typeof v === 'boolean' ? v : oTrong(o)]
    return [o.khoa, gon(v)]
  }))
}

/** Lỗi phải sửa mới lưu được. `m` đã qua chuanHoaMuc. */
export function kiemTraMuc(bo: BoNoiDung, m: MucDe, id: string, nc: NguCanh): string[] {
  const thieu = (cacO: readonly O[], x: MucDe, dau: string): string[] => cacO.flatMap((o) => {
    if (o.khi && !o.khi(m)) return []
    const v = x[o.khoa]
    if (o.loai === 'thieu') return o.can(m).filter((k) => !(v as Record<string, string>)[k]).map((k) => `${dau}${o.nhan}: còn thiếu "${k}".`)
    if (o.loai === 'nhom') {
      const ds = v as MucDe[]
      if (!ds.length) return [`${dau}Cần ít nhất một ${o.mot.toLowerCase()}.`]
      return [...(ds.length > o.toiDa ? [`${dau}Nhiều nhất ${o.toiDa} ${o.mot.toLowerCase()}.`] : []), ...ds.flatMap((y, i) => thieu(o.o, y, `${o.mot} ${i + 1}: `))]
    }
    if (o.tuyY || o.loai === 'bat' || o.loai === 'anh') return []
    if (!(v as string | string[]).length) return [`${dau}${o.nhan}: chưa có.`]
    // Lúc build không có danh sách gốc nên không biết hết lựa chọn; mục trỏ vào chỗ không có thì màn của bé tự bỏ qua.
    if (o.loai === 'chon' && Object.keys(nc.goc).length && !o.luaChon(nc).some((l) => l.gt === v)) return [`${dau}${o.nhan}: chọn lại nhé.`]
    return []
  })
  return [...thieu(bo.o, m, ''), ...(bo.kiem?.(m, id, nc) ?? [])]
}

/** Các chữ ba mẹ gõ mà bé sẽ đọc hoặc nghe. */
function cacChu(cacO: readonly O[], m: MucDe): string[] {
  return cacO.flatMap((o): string[] => {
    const v = m[o.khoa]
    if (o.loai === 'chu') return [v as string]
    if (o.loai === 'cac-dong') return v as string[]
    return o.loai === 'nhom' ? (v as MucDe[]).flatMap((y) => cacChu(o.o, y)) : []
  })
}

function tiengLa(ds: string[], nc: Pick<NguCanh, 'tra'>): string[] {
  return [...new Set(ds.flatMap((s) => s.toLowerCase().normalize('NFC').match(/\p{L}+/gu) ?? []))].filter((t) => !nc.tra.has(t))
}

/** Điều nên xem lại nhưng vẫn cho lưu (tên riêng như "Bin" không có trong bảng tiếng). */
export function luuYMuc(bo: BoNoiDung, m: MucDe, nc: Pick<NguCanh, 'tra'>): string[] {
  const ds = cacChu(bo.o, m)
  const la = tiengLa(ds, nc)
  const cam = [...new Set(ds.flatMap((s) => s.toLowerCase().normalize('NFC').match(/\p{L}+/gu) ?? []))].filter((t) => TIENG_CAM.has(t))
  return [
    ...(la.length ? [`Xem lại chính tả: ${la.join(', ')}. Tên riêng thì cứ để.`] : []),
    ...(cam.length ? [`Có tiếng có thể không hợp với bé: ${cam.join(', ')}.`] : []),
  ]
}

// ---------- File của từng lớp ----------

export const fileBaMe = (bo: string): string => `ba-me/${bo}.json`
export const CAC_FILE_BA_ME: readonly string[] = CAC_BO.map((b) => fileBaMe(b.id))
const boCuaFile = (file: string) => timBo(file.replace(/^ba-me\/|\.json$/g, ''))

const TEN_FILE: Record<string, string> = { 'tu-ngu.csv': 'Từ ngữ', 'cau.csv': 'Câu', 'tu-khoa.csv': 'Tranh của từ' }
/** Tên ba mẹ hiểu được của một file nội dung. */
export const tenFile = (file: string): string => boCuaFile(file)?.ten ?? TEN_FILE[file] ?? (file.startsWith('lo-trinh/') ? 'Lộ trình bài học' : file)

export const vietLop = (lop: LopDe): string => `${JSON.stringify(lop, null, 1)}\n`

/** Đọc file một lớp. File không phải JSON dạng `{ id: … }` thì báo lỗi. */
export function docLop(file: string, noiDung: string): LopDe {
  let x: unknown
  try { x = JSON.parse(noiDung) } catch { throw new Error(`${file}: không đọc được`) }
  if (!x || typeof x !== 'object' || Array.isArray(x)) throw new Error(`${file}: sai dạng`)
  const bo = boCuaFile(file)
  return Object.fromEntries(Object.entries(x).map(([id, o]) => [id, o === null ? null : bo ? chuanHoaMuc(bo.o, o) : (o as MucDe)]))
}

/** Lỗi của một lớp, mỗi lỗi kèm tên mục. */
export function kiemTraLop(bo: BoNoiDung, lop: LopDe, nc: NguCanh): string[] {
  return Object.entries(lop).flatMap(([id, o]) => {
    if (o === null) return bo.an && !laIdRieng(id) ? [] : [`${bo.ten}: không ẩn được "${id}".`]
    if (!bo.them && laIdRieng(id)) return [`${bo.ten}: không thêm mục mới được.`]
    return kiemTraMuc(bo, o, id, nc).map((l) => `${bo.ten}, "${bo.ten1(o, id)}": ${l}`)
  })
}

/** Giữ lại những mục dùng được, để một mục hỏng không làm hỏng màn của bé. */
export function locLop(cacLop: CacLop, tra: Map<string, Tieng>): CacLop {
  const nc: NguCanh = { tra, lop: cacLop, goc: {} }
  return Object.fromEntries(CAC_BO.flatMap((bo) => {
    const lop = Object.fromEntries(Object.entries(cacLop[bo.id] ?? {}).filter(([id, o]) => !kiemTraLop(bo, { [id]: o }, nc).length))
    return Object.keys(lop).length ? [[bo.id, lop]] : []
  }))
}

/** Đè lên phần dữ liệu nằm trong noi-dung.json (các phần khác tự đọc lớp qua theoLop). */
export function deLenDuLieu(dl: DuLieuApp, lop: CacLop): DuLieuApp {
  return {
    ...dl,
    baMe: lop,
    chuCai: apLop(dl.chuCai, (c) => c.chu, lop['chu-cai'], (o, _i, g) => ({ ...g!, viDu: chu(o, 'viDu'), hinh: chu(o, 'hinh') })),
    amDau: apLop(dl.amDau, (a) => a.am, lop['am-dau'], (o, _i, g) => ({ ...g!, tuViDu: chu(o, 'tuViDu'), hinh: chu(o, 'hinh') })),
    van: apLop(dl.van, (v) => v.van, lop.van, (o, _i, g) => ({ ...g!, viDu: chu(o, 'viDu') })),
  }
}
