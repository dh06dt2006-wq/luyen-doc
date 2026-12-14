# File thu âm

Đặt file thu âm thật vào thư mục này. Tên file là **đúng nội dung được đọc**, chữ thường, rồi thêm đuôi `.mp3`, `.m4a` hoặc `.ogg`:

- `bờ.mp3` (tên âm), `an.mp3` (vần), `huyền.mp3` (tên thanh)
- `bà.mp3`, `bàn.mp3` (tiếng)
- `bà bế bé.mp3` (câu, nếu muốn thu cả câu)

Chạy `npm run data` để app nhận file mới. Nhịp nào chưa có file thì app dùng giọng đọc tiếng Việt của máy.
Âm lượng nên chuẩn hoá khoảng -16 LUFS, mỗi file dưới 1 giây với âm/vần/tiếng.

## Thu bằng Phòng thu trong app

Khu người lớn → **Quản trị nội dung** (có mã PIN) → **Phòng thu**. App tự lập danh sách cần thu
(dấu thanh, âm, vần, tên chữ, rồi tiếng theo từng bài, từ ngữ, câu, lời khen), tự cắt khoảng lặng và
cân âm lượng. Bản thu lưu trong trình duyệt của máy đó và được dùng ngay, ưu tiên hơn file trong thư mục này.
Nút **Xuất gói bản thu** tải về một file .zip (`am-thanh/*.wav` + `danh-muc.json`) để sao lưu hoặc
nhập sang máy khác. App cũng đọc được file `.wav` đặt trong thư mục này.
