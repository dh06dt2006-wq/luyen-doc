/**
 * Chơi cùng ba mẹ (Montessori PR 8): sau mỗi bài, ba thẻ gợi ý cho ba mẹ làm với bé
 * NGOÀI màn hình, mỗi việc khoảng 5 phút:
 *  1. Hộp đồ vật: đồ thật trong nhà có âm vừa học, chơi theo bài học 3 giai đoạn.
 *  2. Đọc sách cùng bé kiểu "hỏi – đáp" (đọc đối thoại).
 *  3. Một trò rèn tự chủ (chức năng điều hành) như đèn xanh đèn đỏ, tượng đá.
 * Nguồn: AMI (hộp đồ vật, bài học 3 giai đoạn); Diamond & Lee 2011 (trò rèn tự chủ,
 * vận động); Noble và cộng sự 2019 (đọc sách cùng trẻ: hiệu quả nhỏ nhưng có).
 */
import type { BaiHoc } from '../engine/noi-dung.ts'
import { apLop, theoLop } from './lop-de.ts'

export interface TheChoi {
  id: 'hop-do-vat' | 'doc-sach' | 'tu-chu'
  bieuTuong: string
  ten: string
  cach: string[]
}

export interface TroTuChu { id: string; ten: string; cach: string }

export const TRO_TU_CHU: readonly TroTuChu[] = [
  { id: 'den-xanh-den-do', ten: 'Đèn xanh đèn đỏ', cach: 'Ba mẹ nói "đèn xanh" thì bé đi, "đèn đỏ" thì bé đứng im. Khi bé quen, đổi luật: "đèn đỏ" là đi, "đèn xanh" là đứng.' },
  { id: 'lam-nguoc-loi', ten: 'Làm ngược lời', cach: 'Ba mẹ nói "chạm đầu" thì bé chạm chân, nói "chạm chân" thì bé chạm đầu. Thêm "chạm vai", "chạm gối" khi bé giỏi hơn.' },
  { id: 'tuong-da', ten: 'Tượng đá', cach: 'Mở nhạc, bé nhảy tự do. Tắt nhạc, bé đứng im như tượng cho tới khi nhạc mở lại.' },
  { id: 'di-tren-day', ten: 'Đi trên dây', cach: 'Dán một đường băng keo dài trên sàn. Bé đi chậm, đặt gót chân sát mũi chân, tay cầm một cái muỗng có quả bóng nhỏ.' },
  { id: 'rot-nuoc', ten: 'Rót nước', cach: 'Cho bé tự rót nước từ một bình nhỏ sang cốc, rồi lau chỗ đổ. Việc thật, chậm và cẩn thận giúp bé tập trung.' },
]

/** Các trò đang dùng, tính cả phần ba mẹ thêm, sửa, ẩn. Ẩn hết thì dùng lại bộ gốc. */
export const cacTroTuChu = theoLop(['choi-cung'], (lop): readonly TroTuChu[] => {
  const ds = apLop(TRO_TU_CHU, (t) => t.id, lop('choi-cung'), (o, id) => ({ id, ten: String(o.ten), cach: String(o.cach) }))
  return ds.length ? ds : TRO_TU_CHU
})

const AM_GHEP = ['ngh', 'ch', 'gh', 'gi', 'kh', 'ng', 'nh', 'ph', 'qu', 'th', 'tr']
/** Âm đầu theo cách viết của một từ ("chó" → "ch", "nghé" → "ngh", "ăn" → "ă"). */
function amDauViet(w: string): string {
  return AM_GHEP.find((g) => w.startsWith(g)) ?? w.charAt(0)
}

/** Ba thẻ chơi cho một bài. `tenAm` đổi chữ ra cách đọc ("m" → "mờ"). */
export function theChoiCung(b: BaiHoc, tenAm: (x: string) => string): TheChoi[] {
  const am = [...new Set([...b.amDauMoi, ...b.chuMoi, ...b.vanMoi])][0]
  const doc = am ? tenAm(am) : undefined
  // Chỉ lấy từ khoá bắt đầu đúng bằng âm đó ("c" không lấy "chó", "ch" không lấy "khế").
  const batDau = (w: string) => !!am && amDauViet(w) === am
  const tu = b.tuKhoa.filter(batDau).slice(0, 3)
  const viDu = tu.length ? ` (như ${tu.join(', ')})` : ''
  const ds: TheChoi[] = []
  if (doc) {
    ds.push({
      id: 'hop-do-vat', bieuTuong: '📦', ten: `Hộp đồ vật âm "${doc}"`,
      cach: [
        `Cùng bé tìm 3–4 đồ vật trong nhà có âm "${doc}"${viDu}, bỏ vào một cái hộp.`,
        'Bước 1: ba mẹ cầm từng món, nói chậm "Đây là …", nhấn rõ âm đầu.',
        'Bước 2: "Con đưa ba cái …", "Con để cái … lên ghế".',
        'Bước 3: chỉ một món, hỏi "Đây là gì?". Bé nhầm thì quay lại bước 1, không nói "sai".',
      ],
    })
  }
  const chu = b.chuMoi[0] ?? am
  ds.push({
    id: 'doc-sach', bieuTuong: '📚', ten: 'Đọc sách cùng bé',
    cach: [
      'Chọn một sách tranh. Chỉ vào một hình, hỏi "Đây là gì?" rồi chờ bé trả lời.',
      'Nhắc lại lời bé và nói thêm một chút: "Đúng rồi, con mèo đang ngủ trên ghế."',
      'Hỏi nối: "Nhà mình có gì giống vậy không?". Để bé nói nhiều hơn ba mẹ.',
      ...(chu ? [`Cuối buổi, cùng bé tìm chữ "${chu}" trong sách.`] : []),
    ],
  })
  const cacTro = cacTroTuChu()
  const tro = cacTro[(b.bai - 1 + cacTro.length) % cacTro.length]
  ds.push({ id: 'tu-chu', bieuTuong: '🚦', ten: tro.ten, cach: [tro.cach, 'Chơi 3–5 phút, dừng khi bé còn đang vui.'] })
  return ds
}
