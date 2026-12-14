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

`chan-troi-sang-tao.csv` là lộ trình mặc định: thứ tự âm, vần, dấu thanh theo **Tiếng Việt 1, bộ Chân trời sáng tạo** (chủ đề 1 đến 17 ở tập 1, chủ đề 19 và 20 ở tập 2). Mỗi bài của sách giới thiệu âm/vần nào thì bài tương ứng ở đây mở khoá đúng các âm/vần đó. Bỏ qua các bài ôn tập, kể chuyện, và các bài đọc hiểu từ chủ đề 21 trở đi.

Chỉ lấy **thứ tự bài**. Từ khoá và câu đọc do mình tự đặt, không chép từ sách. Hình minh hoạ cũng không lấy từ sách.

Muốn thêm bộ sách khác: tạo file mới cùng cột (ví dụ `ket-noi-tri-thuc.csv`).

`npm run data` kiểm tra mọi file ở đây: mã phải có thật, và từ khoá, câu đọc của bài nào cũng chỉ dùng âm, vần, thanh đã mở khoá tới bài đó.

Lưu ý: ô có dấu phẩy phải bọc trong dấu ngoặc kép (Excel/Google Sheets tự làm khi lưu CSV); một ô không được xuống dòng.
