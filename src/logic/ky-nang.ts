/**
 * Kỹ năng sống: bé xem một bước trên máy, rồi làm thật ngoài đời cùng ba mẹ.
 * Cách dạy: chia việc thành bước nhỏ và tập từ bước CUỐI (ba mẹ làm các bước đầu, bé làm
 * bước cuối và là người hoàn thành việc); vững một bước thì bé nhận thêm bước ngay trước đó.
 * Nguồn: HSE Ireland (tập từ bước cuối), Vanderbilt Kennedy Center (chia nhỏ việc, hình từng bước),
 * chương trình cho người chăm sóc của WHO (tập trong sinh hoạt hằng ngày).
 * Hàm thuần, test được.
 */
import { ngayKhoa } from './chuyen-can.ts'

/** Ba mẹ đã giúp bé tới đâu trong một lượt làm thật. */
export type MucGiup = 'tu-lam' | 'nhac' | 'cam-tay' | 'chua-lam'

export const CAC_MUC_GIUP: readonly { id: MucGiup; hinh: string; ten: string }[] = [
  { id: 'tu-lam', hinh: '⭐', ten: 'Bé tự làm' },
  { id: 'nhac', hinh: '👉', ten: 'Nhắc lời hoặc chỉ tay' },
  { id: 'cam-tay', hinh: '🤝', ten: 'Cầm tay giúp' },
  { id: 'chua-lam', hinh: '🌙', ten: 'Hôm nay chưa làm' },
]

export interface BuocKyNang {
  /** Cũng là tên hình trong HinhKyNang.tsx. */
  id: string
  /** Câu ngắn app đọc cho bé. */
  ten: string
}

export interface KyNang {
  id: string
  ten: string
  mau: string
  /** `tu-cuoi`: nhận dần từ bước cuối. `ca-chuoi`: chuỗi ngắn, tập trọn mỗi khi gặp dịp. */
  cach: 'tu-cuoi' | 'ca-chuoi'
  buoc: BuocKyNang[]
  /** Bước hiện khi làm thật, cho kỹ năng `ca-chuoi`. */
  buocChinh?: number
  /** Lời khen nói đúng việc bé vừa làm. */
  khen: string
  /** Mẹo cho ba mẹ lúc làm thật. */
  meo: string
}

export const KY_NANG: readonly KyNang[] = [
  {
    id: 'rua-tay', ten: 'Rửa tay', mau: 'var(--o-troi)', cach: 'tu-cuoi',
    buoc: [
      { id: 'xan-tay', ten: 'Xắn tay áo' },
      { id: 'uot-tay', ten: 'Mở nước, làm ướt tay' },
      { id: 'xa-phong', ten: 'Lấy xà phòng' },
      { id: 'xoa-tay', ten: 'Xoa hai bàn tay' },
      { id: 'xa-sach', ten: 'Xả nước cho sạch' },
      { id: 'tat-nuoc', ten: 'Tắt nước' },
      { id: 'lau-tay', ten: 'Lau khô tay' },
    ],
    khen: 'Tay con sạch rồi',
    meo: 'Bé đứng trên bục vững. Để khăn vừa tầm tay, chờ khoảng 5 giây rồi mới nhắc.',
  },
  {
    id: 'xin-giup', ten: 'Xin giúp đỡ', mau: 'var(--o-vang)', cach: 'ca-chuoi', buocChinh: 2,
    buoc: [
      { id: 'dung-lai', ten: 'Con dừng lại' },
      { id: 'den-gan', ten: 'Con đến gần ba mẹ' },
      { id: 'giup-con', ten: 'Giúp con' },
      { id: 'cho-giup', ten: 'Con chờ một chút' },
    ],
    khen: 'Con biết xin giúp rồi',
    meo: 'Đưa bé một hộp bánh khó mở rồi chờ. Bé nói, ra dấu, chỉ tay hay chạm vào hình này đều được. Bé xin là ba mẹ giúp ngay.',
  },
  {
    id: 'cat-do-choi', ten: 'Cất đồ chơi', mau: 'var(--o-la)', cach: 'tu-cuoi',
    buoc: [
      { id: 'dung-choi', ten: 'Con dừng chơi' },
      { id: 'mang-thung', ten: 'Mang thùng tới' },
      { id: 'bo-vao', ten: 'Bỏ đồ chơi vào thùng' },
      { id: 'day-thung', ten: 'Đẩy thùng về chỗ cũ' },
    ],
    khen: 'Con cất đồ chơi gọn rồi',
    meo: 'Dùng thùng nhẹ, miệng rộng, đồ chơi to và ít món.',
  },
]

/** Bé tự làm ở bao nhiêu ngày khác nhau thì nhận thêm bước (hoặc coi như đã làm được). */
export const NGAY_TU_LAM = 3
const TOI_DA_LUU = 30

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

const laMuc = (x: unknown): x is MucGiup => CAC_MUC_GIUP.some((m) => m.id === x)

/** Sửa dữ liệu lưu bị thiếu/hỏng. */
export function chuanHoaKyNang(goc: unknown): Record<string, TienDoKyNang> {
  const kq: Record<string, TienDoKyNang> = {}
  if (!goc || typeof goc !== 'object') return kq
  for (const kn of KY_NANG) {
    const d = (goc as Record<string, Partial<TienDoKyNang> | undefined>)[kn.id]
    if (!d || typeof d !== 'object') continue
    const moi = kyNangMoi(kn)
    const b = d.buoc
    kq[kn.id] = {
      buoc: typeof b === 'number' && Number.isInteger(b) && b >= 0 && b < kn.buoc.length ? b : moi.buoc,
      ngayTuLam: Array.isArray(d.ngayTuLam) ? d.ngayTuLam.filter((n) => typeof n === 'string') : [],
      xong: d.xong === true,
      luot: Array.isArray(d.luot) ? d.luot.filter((l) => !!l && Number.isFinite(l.luc) && Number.isInteger(l.buoc) && laMuc(l.muc)).slice(-TOI_DA_LUU) : [],
    }
  }
  return kq
}

/** Ghi một lượt làm thật. Chưa làm hay cần giúp không bao giờ làm mất phần bé đã đạt. */
export function ghiLuot(kn: KyNang, cu: TienDoKyNang | undefined, muc: MucGiup, bayGio: number): TienDoKyNang {
  const t = cu ?? kyNangMoi(kn)
  const luot = [...t.luot, { luc: bayGio, buoc: t.buoc, muc }].slice(-TOI_DA_LUU)
  if (muc !== 'tu-lam' || t.xong) return { ...t, luot }
  const ngayTuLam = [...new Set([...t.ngayTuLam, ngayKhoa(new Date(bayGio))])]
  if (ngayTuLam.length < NGAY_TU_LAM) return { ...t, luot, ngayTuLam }
  if (t.buoc > 0) return { buoc: t.buoc - 1, ngayTuLam: [], xong: false, luot }
  return { ...t, luot, ngayTuLam, xong: true }
}

/** Các bước bé xem trên máy: bước mới nhất, hoặc cả chuỗi ngắn. */
export function buocXem(kn: KyNang, t: TienDoKyNang): BuocKyNang[] {
  return kn.cach === 'ca-chuoi' ? kn.buoc : [kn.buoc[t.buoc]]
}

/** Các bước hiện lần lượt lúc làm thật: từ bước đang tập tới bước cuối. */
export function buocLam(kn: KyNang, t: TienDoKyNang): BuocKyNang[] {
  return kn.cach === 'ca-chuoi' ? [kn.buoc[kn.buocChinh ?? 0]] : kn.buoc.slice(t.buoc)
}

/** Các bước ba mẹ làm giúp trước khi tới phần của bé. */
export function buocBaMe(kn: KyNang, t: TienDoKyNang): BuocKyNang[] {
  return kn.cach === 'ca-chuoi' ? [] : kn.buoc.slice(0, t.buoc)
}

/** Lời app nói sau khi ba mẹ ghi. */
export function loiSauLuot(kn: KyNang, muc: MucGiup): string[] {
  if (muc === 'chua-lam') return ['Mình tập lúc khác nhé']
  return muc === 'tu-lam' ? ['Con tự làm được rồi!', kn.khen] : [kn.khen]
}

/** Các câu cố định của khu này, cho Phòng thu và Tạo giọng đọc. */
export function loiKyNang(): string[] {
  return ['Mình làm thật nhé', 'Mình tập lúc khác nhé', ...KY_NANG.flatMap((k) => [k.ten, k.khen, ...k.buoc.map((b) => b.ten)])]
}
