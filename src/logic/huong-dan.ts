import { docSo } from './doc-so.ts'

/**
 * Hướng dẫn đọc to khi bé chạm vào hình/tiêu đề ở đầu màn (bé chưa đọc được chữ):
 * app đọc tên màn rồi việc bé cần làm, để bé tự hiểu và làm tiếp.
 * Khoá là đúng tiêu đề màn (KhungMan tieuDe). Màn có tiêu đề thay đổi (tên truyện,
 * "Bài 3", tên chữ…) thì tự truyền huongDan cho KhungMan.
 */
export type HuongDan = { hinh?: string; loi: string[] }

export const HUONG_DAN: Record<string, HuongDan> = {
  'Hành trình': { hinh: '🗺️', loi: ['Con chạm vào chỗ bạn nhỏ đang đứng để học tiếp nhé'] },
  'Đọc truyện': { hinh: '📚', loi: ['Con chọn một loại truyện nhé'] },
  'Sách của con': { hinh: '📗', loi: ['Con chọn một cuốn sách để tự đọc nhé'] },
  'Đọc rồi làm': { hinh: '🤸', loi: ['Con đọc câu này rồi làm theo nhé'] },
  'Học hát': { hinh: '🎤', loi: ['Con chọn một bài hát nhé'] },
  'Chữ cái': { hinh: '🔤', loi: ['Con chạm vào một chữ để nghe đọc nhé'] },
  'Số đếm': { hinh: '🔢', loi: ['Con chạm vào một số để nghe đọc nhé'] },
  'Đếm hình': { hinh: '🌸', loi: ['Con đếm từ trái qua phải', 'từ trên xuống dưới nhé'] },
  'Cộng trừ': { hinh: '➕', loi: ['Con đếm xong từng phần', 'rồi chọn số đúng nhé'] },
  'Trò chơi âm': { hinh: '🎧', loi: ['Con nghe rồi chạm vào tranh đúng nhé'] },
  'Nghe và tìm': { hinh: '👂', loi: ['Con nghe rồi chạm vào chữ đúng nhé'] },
  'Phân biệt chữ': { hinh: '🔍', loi: ['Các chữ nhìn giống nhau', 'Con nghe rồi chạm vào chữ đúng nhé'] },
  'Dấu thanh': { hinh: '🎵', loi: ['Con chạm vào một dấu để làm quen', 'rồi chơi với các dấu nhé'] },
  'Đổi dấu': { hinh: '🔄', loi: ['Con chạm vào từng dấu để nghe tiếng thay đổi nhé'] },
  'Tìm dấu': { hinh: '🔎', loi: ['Con nghe tên dấu', 'rồi chạm vào đúng dấu đó nhé'] },
  'Chọn dấu': { hinh: '👂', loi: ['Con nghe tiếng', 'rồi chọn dấu còn thiếu nhé'] },
  'Đặt dấu': { hinh: '📍', loi: ['Con chạm vào ô trống', 'để đặt dấu đúng chỗ nhé'] },
  'Viết dấu': { hinh: '✏️', loi: ['Con chọn một dấu để tập viết nhé'] },
  'Kỹ năng sống': { hinh: '🧼', loi: ['Con chọn một việc', 'rồi mình làm thật cùng ba mẹ nhé'] },
  'Tập phát âm': { hinh: '👄', loi: ['Con chọn một chữ', 'nhìn miệng rồi nói theo nhé'] },
  'Tập viết': { hinh: '✏️', loi: ['Con chọn một nét hay một chữ để tập viết nhé'] },
  'Ghép vần': { hinh: '🧩', loi: ['Con chọn một trò ghép vần nhé'] },
  'Bảng tiếng': { hinh: '📋', loi: ['Con chạm vào một tiếng để nghe đánh vần nhé'] },
  'Trò chơi': { hinh: '🎮', loi: ['Con chọn một trò chơi nhé'] },
  'Ôn tập': { hinh: '🔁', loi: ['Con nghe rồi chỉ vào tranh đúng nhé'] },
  'Lịch của con': { hinh: '📅', loi: ['Đây là những ngày con đã học', 'Học đủ một ngày, con được một nhãn dán'] },
  'Chữ nhám': { hinh: '✋', loi: ['Con chọn một chữ', 'rồi lấy hai ngón tay tô theo chữ nhé'] },
  'Xong rồi!': { hinh: '⭐', loi: ['Con giỏi lắm'] },
  // Trò chơi
  'Nhìn hình đoán chữ': { hinh: '📷', loi: ['Con chọn một chủ đề', 'xem hình rồi đoán tên nhé'] },
  'Lật thẻ': { hinh: '🃏', loi: ['Con lật thẻ, tìm hai thẻ giống nhau nhé'] },
  'Nhớ chuỗi': { hinh: '🔢', loi: ['Con nghe các âm', 'rồi chạm lại đúng thứ tự nhé'] },
  'Xếp câu': { hinh: '🧱', loi: ['Con chạm các tiếng theo đúng thứ tự để thành câu nhé'] },
  'Sao băng chữ': { hinh: '🌠', loi: ['Con nghe âm', 'rồi chạm vào chữ đang bay đúng âm đó nhé'] },
  'Tô màu': { hinh: '🎨', loi: ['Con chọn một bức tranh để tô màu nhé'] },
  'Hình học': { hinh: '🔺', loi: ['Con chạm vào từng hình để biết tên hình nhé'] },
  'Tìm hình': { hinh: '🔺', loi: ['Con nghe tên hình rồi chạm vào hình đúng nhé'] },
  'Bắn bong bóng': { hinh: '🎈', loi: ['Con nghe chữ', 'rồi chạm vào quả bóng có chữ đó cho nổ nhé'] },
  'Nối điểm': { hinh: '✏️', loi: ['Con chọn một bức tranh', 'rồi nối các chấm theo số nhé'] },
  // Ghép vần
  'Bảng chữ di động': { hinh: '🔠', loi: ['Con chạm các chữ để ghép thành tiếng', 'rồi chạm loa để nghe nhé'] },
  'Máy ghép vần': { hinh: '🧩', loi: ['Con chọn một màn để cho máy chạy nhé'] },
  'Ghép tự do': { hinh: '🧩', loi: ['Con chọn âm đầu, vần và dấu để ghép thành tiếng nhé'] },
  'Nghe rồi ghép': { hinh: '👂', loi: ['Con chọn một màn', 'nghe tiếng rồi ghép lại tiếng đó nhé'] },
  'Nhìn tranh ghép': { hinh: '🖼️', loi: ['Con chọn một màn', 'nhìn tranh rồi ghép tiếng gọi tên tranh nhé'] },
  'Tách tiếng': { hinh: '✂️', loi: ['Con nghe tiếng', 'rồi tìm âm đầu và vần của tiếng đó nhé'] },
  'Thang chữ': { hinh: '🪜', loi: ['Con đổi một chữ để leo lên bậc thang mới nhé'] },
  'Tìm vần': { hinh: '🔎', loi: ['Con chạm vào tranh có vần được đọc nhé'] },
  'Đọc từ và câu': { hinh: '📖', loi: ['Con đọc từ rồi chọn tranh đúng', 'sau đó đọc câu nhé'] },
}

/** Các bước trong một bài học: hình ở thanh bước và lời đọc khi bé chạm. */
export const BUOC_BAI: Record<string, { ten: string; loi: string }> = {
  'on-bai-cu': { ten: 'Ôn bài cũ', loi: 'Con nghe rồi chỉ vào tranh đúng nhé' },
  'tro-choi': { ten: 'Trò chơi', loi: 'Con lật thẻ, tìm hai thẻ giống nhau nhé' },
  'ke-chuyen': { ten: 'Kể chuyện', loi: 'Con nghe kể chuyện, chạm vào tiếng có chữ mới nhé' },
  'lam-quen': { ten: 'Làm quen', loi: 'Con nghe và nhìn chữ mới nhé' },
  'nhan-ra': { ten: 'Nhận ra', loi: 'Con nghe rồi chạm vào chữ đúng nhé' },
  'goi-ten': { ten: 'Gọi tên', loi: 'Con nhìn chữ và nói to tên chữ nhé' },
  'tim-hinh': { ten: 'Tìm hình', loi: 'Con chạm vào hình có âm mới nhé' },
  'noi': { ten: 'Nối', loi: 'Con nối chữ với tranh đúng nhé' },
  'doc-cau': { ten: 'Đọc câu', loi: 'Con đọc câu, chạm vào tiếng có âm mới nhé' },
  'tap-to': { ten: 'Tập tô', loi: 'Con tô chữ theo chấm nhé' },
  'ghi-am': { ten: 'Đọc to', loi: 'Con đọc to câu này cho ba mẹ nghe nhé' },
  'nghe-chi': { ten: 'Nghe và chỉ', loi: 'Con nghe rồi chỉ vào tranh đúng nhé' },
  'xong': { ten: 'Xong bài', loi: 'Con học xong bài rồi' },
}

/** Bốn mức tập viết. */
export const MUC_VIET: { ten: string; loi: string }[] = [
  { ten: 'Xem mẫu', loi: 'Con xem viết mẫu nhé' },
  { ten: 'Tô theo chấm', loi: 'Con tô theo các chấm nhé' },
  { ten: 'Tô chữ mờ', loi: 'Con tô theo chữ mờ nhé' },
  { ten: 'Viết theo mẫu', loi: 'Con tự viết giống chữ mẫu nhé' },
]

/** Lời đọc khi bé chạm tiêu đề màn. */
export function loiTieuDe(tieuDe: string, hd: HuongDan | undefined): string[] {
  // "Màn 5" đọc "Màn năm" để dùng chung bản thu với lời mở màn.
  return [tieuDe.replace(/^Màn (\d+)$/, (_, n) => `Màn ${docSo(Number(n))}`), ...(hd?.loi ?? [])]
}
