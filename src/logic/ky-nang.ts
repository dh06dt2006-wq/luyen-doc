/**
 * Kỹ năng sống: bé xem một bước trên máy, rồi làm thật ngoài đời cùng ba mẹ.
 * Cách dạy: chia việc thành bước nhỏ và tập từ bước CUỐI (ba mẹ làm các bước đầu, bé làm
 * bước cuối và là người hoàn thành việc); vững một bước thì bé nhận thêm bước ngay trước đó.
 * Nguồn: HSE Ireland (tập từ bước cuối), Vanderbilt Kennedy Center (chia nhỏ việc, hình từng bước),
 * chương trình cho người chăm sóc của WHO (tập trong sinh hoạt hằng ngày).
 * Hàm thuần, test được.
 */
import { ngayKhoa } from './chuyen-can.ts'
import { apLop, laIdRieng, theoLop, type MucDe } from './lop-de.ts'

/** Ba mẹ đã giúp bé tới đâu trong một lượt làm thật. */
export type MucGiup = 'tu-lam' | 'nhac' | 'cam-tay' | 'chua-lam'

export const CAC_MUC_GIUP: readonly { id: MucGiup; hinh: string; ten: string }[] = [
  { id: 'tu-lam', hinh: '⭐', ten: 'Bé tự làm' },
  { id: 'nhac', hinh: '👉', ten: 'Nhắc lời hoặc chỉ tay' },
  { id: 'cam-tay', hinh: '🤝', ten: 'Cầm tay giúp' },
  { id: 'chua-lam', hinh: '🌙', ten: 'Hôm nay chưa làm' },
]

export type NhomKyNang = 'cham-soc' | 'an-uong' | 'viec-nha' | 'giao-tiep' | 'cam-xuc' | 'an-toan'

export const CAC_NHOM: readonly { id: NhomKyNang; ten: string; mau: string }[] = [
  { id: 'cham-soc', ten: 'Tự chăm sóc', mau: 'var(--o-troi)' },
  { id: 'an-uong', ten: 'Ăn uống', mau: 'var(--o-cam)' },
  { id: 'viec-nha', ten: 'Việc nhà', mau: 'var(--o-la)' },
  { id: 'giao-tiep', ten: 'Giao tiếp', mau: 'var(--o-vang)' },
  { id: 'cam-xuc', ten: 'Cảm xúc', mau: 'var(--o-hong)' },
  { id: 'an-toan', ten: 'An toàn', mau: 'var(--o-do)' },
]

export interface BuocKyNang {
  /** Cũng là tên hình trong HinhKyNang.tsx, hoặc một emoji ở bước ba mẹ tự thêm. Hai kỹ năng dùng chung một hình được. */
  id: string
  /** Câu ngắn app đọc cho bé. */
  ten: string
}

export interface KyNang {
  id: string
  ten: string
  nhom: NhomKyNang
  /**
   * `tu-cuoi`: nhận dần từ bước cuối. `ca-chuoi`: chuỗi ngắn, tập trọn mỗi khi gặp dịp.
   * `bang`: không có thứ tự, lúc làm thật bày hết hình để bé chạm một hình thay lời nói.
   */
  cach: 'tu-cuoi' | 'ca-chuoi' | 'bang'
  buoc: BuocKyNang[]
  /** Các bước hiện khi làm thật, cho kỹ năng `ca-chuoi` (mặc định: cả chuỗi). */
  lamThat?: number[]
  /** Lời khen nói đúng việc bé vừa làm. */
  khen: string
  /** Mẹo cho ba mẹ lúc làm thật. */
  meo: string
}

/** "id|câu" cho gọn: mỗi dòng một bước. */
const b = (...ds: string[]): BuocKyNang[] => ds.map((d) => { const [id, ten] = d.split('|'); return { id, ten } })

export const KY_NANG: readonly KyNang[] = [
  // Tự chăm sóc
  {
    id: 'rua-tay', ten: 'Rửa tay', nhom: 'cham-soc', cach: 'tu-cuoi',
    buoc: b('xan-tay|Xắn tay áo', 'uot-tay|Mở nước, làm ướt tay', 'xa-phong|Lấy xà phòng', 'xoa-tay|Xoa hai bàn tay', 'xa-sach|Xả nước cho sạch', 'tat-nuoc|Tắt nước', 'lau-tay|Lau khô tay'),
    khen: 'Tay con sạch rồi',
    meo: 'Bé đứng trên bục vững. Để khăn vừa tầm tay, chờ khoảng 5 giây rồi mới nhắc.',
  },
  {
    id: 'danh-rang', ten: 'Đánh răng', nhom: 'cham-soc', cach: 'tu-cuoi',
    buoc: b('lay-kem|Lấy kem đánh răng', 'chai-rang|Chải răng', 'nho-kem|Nhổ kem ra', 'suc-mieng|Súc miệng'),
    khen: 'Răng con sạch rồi',
    meo: 'Bàn chải cán to dễ cầm hơn. Bé chải xong, ba mẹ chải lại cho sạch.',
  },
  {
    id: 'di-ve-sinh', ten: 'Đi vệ sinh', nhom: 'cham-soc', cach: 'tu-cuoi',
    buoc: b('bao-di|Con báo muốn đi', 'tut-quan|Kéo quần xuống', 'ngoi-bon-cau|Ngồi lên bồn cầu', 'lau-sach|Lau sạch', 'keo-quan|Kéo quần lên', 'giat-nuoc|Giật nước', 'xa-sach|Rửa tay'),
    khen: 'Con đi vệ sinh xong rồi',
    meo: 'Kê bục cho bé đặt chân. Cho bé ngồi vào giờ cố định, như sau bữa ăn, vài phút thôi. Bé lỡ ra quần thì thay đồ nhẹ nhàng, không la.',
  },
  {
    id: 'mac-ao', ten: 'Mặc áo', nhom: 'cham-soc', cach: 'tu-cuoi',
    buoc: b('cam-ao|Cầm áo lên', 'chui-dau|Chui đầu qua cổ áo', 'xo-tay|Xỏ hai tay vào', 'keo-ao|Kéo áo xuống'),
    khen: 'Con mặc áo xong rồi',
    meo: 'Chọn áo thun rộng, cổ co giãn, không nút. Bé ngồi trên ghế vững cho khỏi ngã.',
  },
  {
    id: 'mac-quan', ten: 'Mặc quần', nhom: 'cham-soc', cach: 'tu-cuoi',
    buoc: b('ngoi-ghe|Con ngồi xuống ghế', 'xo-chan|Xỏ hai chân vào quần', 'keo-quan|Đứng lên, kéo quần lên'),
    khen: 'Con mặc quần xong rồi',
    meo: 'Chọn quần lưng thun, rộng. Lúc bé đứng lên, cho bé vịn vào ba mẹ hoặc thành ghế.',
  },
  {
    id: 'mang-dep', ten: 'Mang giày', nhom: 'cham-soc', cach: 'tu-cuoi',
    buoc: b('dat-giay|Đặt giày ngay ngắn', 'xo-giay|Xỏ chân vào giày', 'dan-quai|Dán quai lại'),
    khen: 'Con mang giày xong rồi',
    meo: 'Giày quai dán dễ hơn giày buộc dây. Dán một hình nhỏ bên trong mỗi chiếc để bé biết trái phải.',
  },
  {
    id: 'xi-mui', ten: 'Xì mũi', nhom: 'cham-soc', cach: 'tu-cuoi',
    buoc: b('lay-giay|Lấy khăn giấy', 'xi-mui|Xì mũi vào khăn', 'lau-mui|Lau mũi', 'bo-giay|Bỏ khăn vào thùng rác'),
    khen: 'Mũi con sạch rồi',
    meo: 'Tập thổi trước bằng cách thổi bong bóng xà phòng hoặc thổi giấy vụn trên bàn.',
  },
  // Ăn uống
  {
    id: 'xuc-an', ten: 'Tự xúc ăn', nhom: 'an-uong', cach: 'tu-cuoi',
    buoc: b('cam-muong|Cầm muỗng', 'xuc-com|Xúc cơm', 'dua-mieng|Đưa muỗng vào miệng'),
    khen: 'Con tự xúc ăn rồi',
    meo: 'Bé ngồi thẳng, chân có chỗ đặt. Dùng muỗng cán to, chén có đế chống trượt, miếng nhỏ mềm. Luôn ngồi cạnh bé. Bé hay sặc hoặc khó nuốt thì hỏi bác sĩ trước khi tập.',
  },
  {
    id: 'uong-nuoc', ten: 'Uống nước bằng ly', nhom: 'an-uong', cach: 'tu-cuoi',
    buoc: b('cam-ly|Cầm ly bằng hai tay', 'uong-nuoc|Uống một ngụm nhỏ', 'dat-ly|Đặt ly xuống bàn'),
    khen: 'Con uống nước giỏi lắm',
    meo: 'Dùng ly nhựa nhỏ có hai quai, chỉ rót một ít nước. Bé hay sặc thì hỏi bác sĩ trước khi tập.',
  },
  {
    id: 'don-chen', ten: 'Dọn chén', nhom: 'an-uong', cach: 'tu-cuoi',
    buoc: b('cam-chen|Cầm chén bằng hai tay', 'mang-chen|Mang chén tới bồn rửa', 'dat-chen|Đặt chén vào bồn'),
    khen: 'Con dọn chén xong rồi',
    meo: 'Dùng chén nhựa, đã đổ hết đồ ăn. Dọn đường đi cho trống.',
  },
  // Việc nhà
  {
    id: 'cat-do-choi', ten: 'Cất đồ chơi', nhom: 'viec-nha', cach: 'tu-cuoi',
    buoc: b('dung-choi|Con dừng chơi', 'mang-thung|Mang thùng tới', 'bo-vao|Bỏ đồ chơi vào thùng', 'day-thung|Đẩy thùng về chỗ cũ'),
    khen: 'Con cất đồ chơi gọn rồi',
    meo: 'Dùng thùng nhẹ, miệng rộng, đồ chơi to và ít món.',
  },
  {
    id: 'bo-rac', ten: 'Bỏ rác', nhom: 'viec-nha', cach: 'tu-cuoi',
    buoc: b('nhat-rac|Nhặt rác lên', 'mang-rac|Đi tới thùng rác', 'bo-giay|Bỏ rác vào thùng'),
    khen: 'Nhà mình sạch rồi',
    meo: 'Bắt đầu với giấy vo tròn, dễ cầm. Dặn bé không nhặt đồ nhọn, thuỷ tinh vỡ. Xong thì rửa tay.',
  },
  // Giao tiếp
  {
    id: 'xin-giup', ten: 'Xin giúp đỡ', nhom: 'giao-tiep', cach: 'ca-chuoi', lamThat: [2],
    buoc: b('dung-lai|Con dừng lại', 'den-gan|Con đến gần ba mẹ', 'giup-con|Giúp con', 'cho-giup|Con chờ một chút'),
    khen: 'Con biết xin giúp rồi',
    meo: 'Đưa bé một hộp bánh khó mở rồi chờ. Bé nói, ra dấu, chỉ tay hay chạm vào hình này đều được. Bé xin là ba mẹ giúp ngay.',
  },
  {
    id: 'chao-hoi', ten: 'Chào hỏi', nhom: 'giao-tiep', cach: 'ca-chuoi', lamThat: [1],
    buoc: b('nhin-nguoi|Con nhìn người đó', 'vay-tay|Con vẫy tay', 'con-chao|Con chào ạ'),
    khen: 'Con chào rồi',
    meo: 'Vẫy tay hoặc khoanh tay đều tính là chào, bé chưa cần nói. Ba mẹ chào trước cho bé làm theo.',
  },
  {
    id: 'cho-luot', ten: 'Chờ đến lượt', nhom: 'giao-tiep', cach: 'ca-chuoi', lamThat: [1, 2],
    buoc: b('ban-choi|Bạn chơi trước', 'cho-giup|Con chờ một chút', 'toi-luot|Tới lượt con'),
    khen: 'Con biết chờ rồi',
    meo: 'Chuyền bóng qua lại, mỗi lượt vài giây. Bé chờ được thì mới kéo dài thêm một chút.',
  },
  {
    id: 'noi-khong', ten: 'Nói không', nhom: 'giao-tiep', cach: 'ca-chuoi', lamThat: [1],
    buoc: b('dung-tay|Con giơ tay ra', 'noi-khong|Con nói không', 'den-gan|Con đi tới ba mẹ', 'ke-me|Con kể cho ba mẹ nghe'),
    khen: 'Con biết nói không rồi',
    meo: 'Dùng khi ai chạm vào người làm bé khó chịu, hoặc rủ bé đi. Đóng vai với ba mẹ. Khi bé nói không lúc bị cù lét, ba mẹ dừng ngay để bé thấy lời mình có tác dụng.',
  },
  // Cảm xúc
  {
    id: 'cam-xuc', ten: 'Con thấy thế nào', nhom: 'cam-xuc', cach: 'bang',
    buoc: b('mat-vui|Con vui', 'mat-buon|Con buồn', 'mat-gian|Con giận', 'mat-so|Con sợ', 'mat-dau|Con đau', 'mat-met|Con mệt'),
    khen: 'Con nói cho ba mẹ biết rồi',
    meo: 'Lúc bé đang vui hoặc buồn thật, ba mẹ gọi tên giúp bé: “Con buồn vì hết giờ chơi.” Bé chạm hình nào cũng được, không có hình sai.',
  },
  {
    id: 'binh-tinh', ten: 'Bình tĩnh lại', nhom: 'cam-xuc', cach: 'ca-chuoi', lamThat: [1, 2, 3],
    buoc: b('dung-tay|Con dừng lại', 'hit-vao|Hít vào', 'tho-ra|Thở ra', 'om-gau|Ôm gấu, ngồi nghỉ'),
    khen: 'Con bình tĩnh lại rồi',
    meo: 'Tập lúc bé đang vui, đừng đợi tới lúc bé khóc. Khi bé đang rất giận, chỉ cần ở bên và giữ bé an toàn, chưa dạy lúc đó.',
  },
  // An toàn
  {
    id: 'di-duong', ten: 'Đi đường nắm tay', nhom: 'an-toan', cach: 'ca-chuoi', lamThat: [0, 1],
    buoc: b('mep-duong|Dừng ở mép đường', 'nam-tay|Con nắm tay ba mẹ', 'nhin-xe|Nhìn xe hai bên', 'qua-duong|Đi qua cùng ba mẹ'),
    khen: 'Con nắm tay đi đường rồi',
    meo: 'Xem hình ở nhà, cất máy rồi mới ra đường. Ba mẹ luôn nắm chắc tay bé.',
  },
  {
    id: 'mu-bao-hiem', ten: 'Đội mũ bảo hiểm', nhom: 'an-toan', cach: 'tu-cuoi',
    buoc: b('lay-mu|Lấy mũ bảo hiểm', 'doi-mu|Đội mũ lên đầu', 'cai-quai|Đứng yên cho ba mẹ cài quai'),
    khen: 'Con đội mũ xong rồi',
    meo: 'Ba mẹ luôn là người cài và kiểm tra quai. Bé khó chịu thì cho đội vài giây ở nhà trước, rồi lâu dần.',
  },
  {
    id: 'bi-lac', ten: 'Khi bị lạc', nhom: 'an-toan', cach: 'ca-chuoi', lamThat: [0, 1, 2],
    buoc: b('dung-yen|Con đứng yên', 'goi-to|Gọi to ba ơi, mẹ ơi', 'dua-the|Đưa thẻ cho cô chú bảo vệ'),
    khen: 'Con biết làm gì khi bị lạc rồi',
    meo: 'Cho bé đeo thẻ có số điện thoại ba mẹ. Tập trong nhà, rồi ở siêu thị với một người lớn đứng sát bé.',
  },
  {
    id: 'do-nguy-hiem', ten: 'Tránh đồ nguy hiểm', nhom: 'an-toan', cach: 'ca-chuoi', lamThat: [1, 2],
    buoc: b('do-nong|Đồ nóng, ổ điện, dao', 'lui-lai|Con lùi lại', 'goi-ba-me|Con gọi ba mẹ'),
    khen: 'Con biết tránh xa rồi',
    meo: 'Tập với bếp đã tắt và nguội. Vẫn bịt ổ điện, cất dao và đồ nóng ngoài tầm tay bé.',
  },
]

/** Kỹ năng bật sẵn cho hồ sơ mới; ba mẹ đổi trong khu người lớn. */
export const KY_NANG_BAT_SAN: readonly string[] = ['rua-tay', 'xin-giup', 'cat-do-choi']

/** Kỹ năng ba mẹ soạn hoặc sửa. Mỗi bước có thêm ô `lam`: bước đó có hiện lúc làm thật không. */
export function kyNangTuO(o: MucDe, id: string): KyNang {
  const k = o as unknown as Omit<KyNang, 'buoc'> & { buoc: (BuocKyNang & { lam: boolean })[] }
  const lamThat = k.buoc.flatMap((b, i) => (b.lam ? [i] : []))
  return {
    id, ten: k.ten, nhom: k.nhom, cach: k.cach, buoc: k.buoc.map((b) => ({ id: b.id, ten: b.ten })), khen: k.khen, meo: k.meo,
    ...(k.cach === 'ca-chuoi' && lamThat.length ? { lamThat } : {}),
  }
}

/** Các kỹ năng đang dùng, tính cả phần ba mẹ thêm, sửa, ẩn. */
export const cacKyNang = theoLop(['ky-nang'], (lop): readonly KyNang[] => apLop(KY_NANG, (k) => k.id, lop('ky-nang'), kyNangTuO))

/** Lọc danh sách ba mẹ bật: bỏ id lạ, giữ đúng thứ tự, việc ba mẹ tự thêm xếp cuối; trống thì về mặc định. */
export function locKyNangBat(x: unknown): string[] {
  const ds = Array.isArray(x) ? [...KY_NANG.filter((k) => x.includes(k.id)).map((k) => k.id), ...new Set(x.filter((id) => typeof id === 'string' && laIdRieng(id)))] : []
  return ds.length ? ds : [...KY_NANG_BAT_SAN]
}

export const mauKyNang = (kn: KyNang): string => CAC_NHOM.find((n) => n.id === kn.nhom)!.mau

/** Bé tự làm ở bao nhiêu ngày khác nhau thì nhận thêm bước (hoặc coi như đã làm được). */
export const NGAY_TU_LAM = 3
const TOI_DA_LUU = 30
/** Một kỹ năng có nhiều nhất bấy nhiêu bước. */
export const BUOC_TOI_DA = 12

export interface LuotTap { luc: number; buoc: number; muc: MucGiup }

export interface TienDoKyNang {
  /** Bước đầu tiên bé phụ trách: bé làm từ bước này tới bước cuối. */
  buoc: number
  /** Các ngày bé tự làm trọn phần đang tập. */
  ngayTuLam: string[]
  /** Bé đã tự làm được cả kỹ năng. */
  xong: boolean
  /** Các lượt gần nhất, cũ nhất trước. */
  luot: LuotTap[]
}

export function kyNangMoi(kn: KyNang): TienDoKyNang {
  return { buoc: kn.cach === 'tu-cuoi' ? kn.buoc.length - 1 : 0, ngayTuLam: [], xong: false, luot: [] }
}

/** Tiến độ của một kỹ năng. Ba mẹ bớt bước hoặc đổi cách tập thì bước đang lưu có thể không còn: kéo về bước có thật. */
export function tienDoCua(kn: KyNang, t: TienDoKyNang | undefined): TienDoKyNang {
  if (!t) return kyNangMoi(kn)
  const buoc = kn.cach === 'tu-cuoi' ? Math.min(t.buoc, kn.buoc.length - 1) : 0
  return buoc === t.buoc ? t : { ...t, buoc }
}

const laMuc = (x: unknown): x is MucGiup => CAC_MUC_GIUP.some((m) => m.id === x)

/** Sửa dữ liệu lưu bị thiếu/hỏng. */
export function chuanHoaKyNang(goc: unknown): Record<string, TienDoKyNang> {
  const kq: Record<string, TienDoKyNang> = {}
  if (!goc || typeof goc !== 'object') return kq
  // Lúc nạp chưa chắc đã có nội dung của ba mẹ, nên giữ cả việc ba mẹ tự thêm và bước vượt số bước gốc
  // (tienDoCua chỉnh lại khi dùng).
  for (const [id, d] of Object.entries(goc as Record<string, Partial<TienDoKyNang> | undefined>)) {
    const kn = KY_NANG.find((k) => k.id === id)
    if ((!kn && !laIdRieng(id)) || !d || typeof d !== 'object') continue
    const b = d.buoc
    kq[id] = {
      buoc: typeof b === 'number' && Number.isInteger(b) && b >= 0 && b < BUOC_TOI_DA ? b : kn ? kyNangMoi(kn).buoc : 0,
      ngayTuLam: Array.isArray(d.ngayTuLam) ? d.ngayTuLam.filter((n) => typeof n === 'string') : [],
      xong: d.xong === true,
      luot: Array.isArray(d.luot) ? d.luot.filter((l) => !!l && Number.isFinite(l.luc) && Number.isInteger(l.buoc) && laMuc(l.muc)).slice(-TOI_DA_LUU) : [],
    }
  }
  return kq
}

/** Ghi một lượt làm thật. Chưa làm hay cần giúp không bao giờ làm mất phần bé đã đạt. */
export function ghiLuot(kn: KyNang, cu: TienDoKyNang | undefined, muc: MucGiup, bayGio: number): TienDoKyNang {
  const t = tienDoCua(kn, cu)
  const luot = [...t.luot, { luc: bayGio, buoc: t.buoc, muc }].slice(-TOI_DA_LUU)
  if (muc !== 'tu-lam' || t.xong) return { ...t, luot }
  const ngayTuLam = [...new Set([...t.ngayTuLam, ngayKhoa(new Date(bayGio))])]
  if (ngayTuLam.length < NGAY_TU_LAM) return { ...t, luot, ngayTuLam }
  if (t.buoc > 0) return { buoc: t.buoc - 1, ngayTuLam: [], xong: false, luot }
  return { ...t, luot, ngayTuLam, xong: true }
}

/** Hình đại diện của kỹ năng ở màn Chọn việc. */
export function buocBia(kn: KyNang): BuocKyNang {
  return kn.buoc[kn.lamThat?.[0] ?? (kn.cach === 'tu-cuoi' ? kn.buoc.length - 1 : 0)]
}

/** Ba mẹ đổi bước bé đang tập (bé đã biết sẵn, hoặc cần lùi lại). Lịch sử các lượt giữ nguyên. */
export function datBuoc(kn: KyNang, cu: TienDoKyNang | undefined, buoc: number): TienDoKyNang {
  const t = tienDoCua(kn, cu)
  return kn.cach === 'tu-cuoi' && kn.buoc[buoc] ? { ...t, buoc, ngayTuLam: [], xong: false } : t
}

/** Các bước bé xem trên máy: bước mới nhất, hoặc cả chuỗi ngắn. */
export function buocXem(kn: KyNang, t: TienDoKyNang): BuocKyNang[] {
  return kn.cach === 'tu-cuoi' ? [kn.buoc[t.buoc]] : kn.buoc
}

/** Các bước hiện lần lượt lúc làm thật: từ bước đang tập tới bước cuối. */
export function buocLam(kn: KyNang, t: TienDoKyNang): BuocKyNang[] {
  if (kn.cach === 'tu-cuoi') return kn.buoc.slice(t.buoc)
  return kn.lamThat ? kn.lamThat.map((i) => kn.buoc[i]) : kn.buoc
}

/** Các bước ba mẹ làm giúp trước khi tới phần của bé. */
export function buocBaMe(kn: KyNang, t: TienDoKyNang): BuocKyNang[] {
  return kn.cach === 'tu-cuoi' ? kn.buoc.slice(0, t.buoc) : []
}

/** Lời app nói sau khi ba mẹ ghi. */
export function loiSauLuot(kn: KyNang, muc: MucGiup): string[] {
  if (muc === 'chua-lam') return ['Mình tập lúc khác nhé']
  return muc === 'tu-lam' ? ['Con tự làm được rồi!', kn.khen] : [kn.khen]
}

/** Lời dẫn ở bảng hình chạm để nói (Con thấy thế nào). */
export const LOI_BANG = 'Con chạm vào hình giống con nhé'

/** Các câu cố định của khu này, cho Phòng thu và Tạo giọng đọc. */
export function loiKyNang(): string[] {
  return ['Con xem mẫu nhé', 'Mình làm thật nhé', LOI_BANG, 'Mình tập lúc khác nhé', ...cacKyNang().flatMap((k) => [k.ten, k.khen, ...k.buoc.map((b) => b.ten)])]
}
