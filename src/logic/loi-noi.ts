import { apLop, theoLop } from './lop-de.ts'

/** Các câu app tự nói với bé — để Phòng thu biết cần thu những câu nào. */
/**
 * Lời khen nói về VIỆC bé làm (nghe kỹ, tự làm, cố gắng), không khen chung chung "giỏi quá"
 * (Montessori PR 6). Thu âm cũ của các câu đã bỏ vẫn nằm trong máy, chỉ không dùng nữa.
 */
export const LOI_KHEN = ['Con làm đúng rồi!', 'Con tự làm được rồi!', 'Con nghe kỹ lắm!', 'Đúng rồi!', 'Con cố gắng lắm!']

/** Lời khen đang dùng, tính cả phần ba mẹ thêm, sửa, ẩn. Ẩn hết thì dùng lại bộ gốc. */
export const cacLoiKhen = theoLop(['loi-khen'], (lop): string[] => {
  const ds = apLop(LOI_KHEN, (x) => x, lop('loi-khen'), (o) => String(o.cau))
  return ds.length ? ds : LOI_KHEN
})

/** Lời dẫn cố định trong các màn (đoạn sau, như tên chữ/tiếng, ghép từ bản thu khác). */
export const LOI_DAN = [
  'Con giỏi lắm!', 'Hôm nay mình học', 'Đây là', 'Tranh này là', 'Chữ này là', 'Con bắt chữ', 'Con tìm chữ',
  'Con nghe đánh vần nhé', 'Con chạm vào tiếng có', 'Con tìm tranh có vần', 'Con xếp thành câu',
  'Con đọc câu này nhé', 'Con đọc to câu này nhé', 'Con đọc rồi chọn tranh nhé', 'Con tìm hai thẻ giống nhau nhé',
  // Trong bài học
  'Xong bài', 'Hôm nay con học', 'Con chạm vào hình có', 'Con nối chữ với hình nhé', 'Nghe rồi chỉ', 'Đây là gì?',
  'Con lật thẻ, tìm hai thẻ giống nhau nhé', 'Con tìm được hết các cặp rồi', 'Câu chuyện muốn nói với con rằng',
  'Con kể lại chuyện cho ba mẹ nghe nhé', 'Con đọc hết truyện rồi', 'Tới lượt ba mẹ hỏi con nhé', 'Con đọc lại nhé', 'Con đọc to hơn nhé',
  'Ba mẹ nghe con đọc nhé', 'Con nghe lại nhé', 'Gần được rồi', 'Mình làm lại nhé', 'Con viết thêm lần nữa nhé',
  'Con đọc to chữ vừa viết nhé', 'Mình tập tô', 'Con xem mẫu nhé', 'Con xem lại nhé', 'Con đặt bút vào chấm màu cam nhé',
  'Con đi theo từng chấm màu cam nhé', 'Con giỏi lắm', 'Giỏi quá', 'Đúng rồi', 'Chưa đúng',
  // Trò chơi, ghép vần, trang chủ
  'Con ghép tiếng', 'Con ghép tiếng đó nhé', 'Con ghép chữ', 'Con ghép được', 'Con xếp chữ thành tiếng nhé', 'Con tìm',
  'Con tìm âm đầu', 'Con tìm vần', 'Con thắng rồi!', 'Ôi, hết điểm rồi', 'Mình chơi lại nhé', 'Con chọn một chữ để tô nhé',
  'Con lấy hai ngón tay', 'tô theo chữ nhé', 'Con nói theo nhé', 'Mình tô lần nữa', 'Con được một sao', 'Hôm nay con ôn xong rồi',
  'Hôm nay con học đủ rồi', 'Con được một nhãn dán', 'Con bấm nút tam giác để học nhé', 'Đến giờ học rồi', 'Lịch của con',
  'Đây là gì nhỉ?', 'Đây không phải là', 'Con thử lại nhé',
  'Tất cả', 'Ôn tập hôm nay', 'Con chạm vào số đúng nhé',
  'Mình nghe lại nhé', 'Mình thử lại nhé', 'Sắp hết giờ nhé', 'Hết giờ rồi! Con về nhà nhé', 'Hết giờ rồi! Con gọi ba mẹ nhé',
]

/** Lời dẫn chưa hết câu, luôn có chữ/tiếng đọc nối ngay sau. */
export const LOI_NOI_TIEP: ReadonlySet<string> = new Set([
  'Hôm nay mình học', 'Hôm nay con học', 'Đây là', 'Đây không phải là', 'Tranh này là', 'Chữ này là', 'Con bắt chữ', 'Con tìm chữ', 'Con tìm',
  'Con chạm vào tiếng có', 'Con chạm vào hình có', 'Con tìm tranh có vần', 'Xong bài', 'Mình tập tô',
  'Con ghép tiếng', 'Con ghép chữ', 'Con ghép được', 'đổi thành', 'Tiếng nào cùng vần với', 'Như là', 'Bé bắt đầu từ bài',
])
