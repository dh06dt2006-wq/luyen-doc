# Lộ trình bài học

Mỗi file CSV ở đây là **một thứ tự bài** (theo một bộ SGK hoặc một cuốn sách). App chọn file theo cài đặt của phụ huynh.

| Cột | Ý nghĩa |
| --- | --- |
| `bai` | Số thứ tự bài, bắt đầu từ 1, liên tục |
| `ten` | Tên bài hiển thị cho phụ huynh |
| `chu_moi` | Chữ cái mới (mã trong `chu-cai.csv`), nhiều chữ nối bằng `\|` |
| `am_dau_moi` | Âm đầu mới mở khoá cho máy ghép vần (mã trong `am-dau.csv`) |
| `van_moi` | Vần mới mở khoá (mã trong `van.csv`) |
| `thanh_moi` | Thanh mới mở khoá (`ngang`, `huyen`, `sac`, `hoi`, `nga`, `nang`) |
| `tu_khoa` | Tiếng/từ khoá của bài, nối bằng `\|` |
| `cau_doc` | Câu đọc cuối bài, nối bằng `\|` |

`tam-thoi.csv` chỉ là thứ tự **tạm** để dựng và thử app. Khi chốt bộ SGK bé học, thêm file mới (ví dụ `ket-noi-tri-thuc.csv`) và đối chiếu với sách.

`npm run data` kiểm tra mọi file ở đây: mã phải có thật, và từ khoá, câu đọc của bài nào cũng chỉ dùng âm, vần, thanh đã mở khoá tới bài đó.

`tam-thoi.csv` theo kiểu mở đầu của bộ Kết nối tri thức (a; b, dấu huyền; c, dấu sắc; ...) nhưng **chưa đối chiếu với sách**.
