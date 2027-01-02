# Luyện Đọc

App giúp bé 5–6 tuổi tập đọc tiếng Việt: nhận mặt chữ, ghép vần theo chương trình lớp 1, và trò chơi rèn trí nhớ. Chạy offline, không quảng cáo.

Plan sản phẩm: [Plan chuẩn hóa: App bé tập đọc](https://claude.ai/artifact/CSydztNkzka1i8kNGqUwy9).

## Trạng thái

- **Giai đoạn 0 (phần nền)**: bảng dữ liệu, engine ghép vần, script kiểm tra dữ liệu, khung web app (PWA).
- **Giai đoạn 1 (mặt chữ, ghép vần)**: màn hình chính cho bé; bảng chữ cái; Nghe và tìm; Phân biệt chữ; Dấu thanh (làm quen từng dấu, đổi dấu, tìm dấu, chọn dấu, đặt dấu đúng chỗ, viết dấu); Ghép vần (các trò chia màn từ dễ đến khó, máy ghép 12 màn, và ghép tự do có đánh vần); Bảng tiếng; cổng phụ huynh và khu người lớn. Âm thanh tạm dùng giọng đọc tiếng Việt của máy (cần máy có giọng vi-VN).
- **Tự chỉnh độ khó** (`src/logic/do-kho.ts`): khi bé nghe rồi chọn chữ, app bắt đầu 2 ô, thêm ô khi bé tự làm đúng từ 8 trên 10 lượt, bớt ô khi sai nhiều; nhớ cặp chữ bé hay lẫn để hỏi lại và báo trong Bảng tuần. Ba mẹ chọn Tự động hoặc cố định 2, 4, 6 ô.
- **Hỏi chuyện khi đọc truyện** (mặc định tắt): đọc xong vài trang, nhân vật hỏi bé một câu; cuối truyện nhường ba mẹ hỏi, có câu gợi ý. Câu hỏi nằm ở `hoi` của từng trang truyện, ba mẹ sửa được trong Quản trị. Không chấm đúng sai.
- **Đọc rồi làm** (`src/logic/doc-roi-lam.ts`): mỗi lần 3 câu lệnh ngắn chỉ dùng chữ đã học ("Bé vỗ tay."), bé đọc rồi làm theo, ba mẹ chạm 👍. Vài trang trong Đọc truyện có nút mời bé làm theo nhân vật.
- **Tập phát âm**: khuôn mặt 3D nói từng âm (nhìn thẳng thấy môi, nhìn nghiêng thấy lưỡi và đường hơi), 4 bài lấy hơi, soi gương bằng camera (không ghi, không gửi đi), đánh vần theo khẩu hình. Khuôn mặt cũng nói theo lời đọc ở Chữ cái, Bảng tiếng, Bài học, Ghép vần, Đọc truyện (ba mẹ tắt được). Khẩu hình theo giọng miền Nam, cần giáo viên hoặc chuyên viên âm ngữ duyệt.
- **Học hát** (`src/logic/bai-hat.ts`): 50 bài xếp ba nhóm, ba cách hát (nghe hát có lời chạy theo nhạc, từng câu một, karaoke), tốc độ chậm hoặc vừa. App tự hát bằng cách đổi cao độ các bản thu giọng đọc có trên máy (`src/lib/giong-hat.ts`) và tự đệm đàn (`src/lib/phoi-nhac.ts`), không có file nhạc nào trong repo; máy chưa có gói giọng thì đàn chơi giai điệu. Chỉ dùng đồng dao và giai điệu hết hạn bảo hộ với lời tự viết. Ba mẹ viết lời mới theo giai điệu có sẵn trong Quản trị, hoặc thêm bài bằng tệp nhạc hay giọng mình ở khu người lớn → Bài hát của nhà mình (chỉ nằm trên máy, không đồng bộ).
- **Giọng tự tải trên máy mới** (`src/logic/giong-kem.ts`): nhập mã gia đình một lần (trang chủ hoặc khu người lớn → Giọng đọc, nơi xem và sao chép lại mã), app tự tải bộ giọng ở nền, đứt mạng thì tải tiếp, có bản mới thì chỉ tải phần đổi. File giọng đã khoá (AES-GCM) bằng `scripts/goi-giong-kem.ts`, nằm ở nhánh `giong-kem`; chưa có nhánh này thì app không hiện phần này. Mã không nằm trong repo.
- **Người thân nói mẫu** (`src/logic/nguoi-than.ts`): ba mẹ quay video tối đa 5 giây nói một âm hay tiếng ở khu người lớn, bé xem trong Tập phát âm. Chỉ lưu trên máy, tối đa 50 đoạn.
- **Bản thử nghe bé đọc cả câu** (`src/logic/nghe-cau.ts`, khu người lớn): đo xem máy nhận giọng nói nghe trẻ đọc có đủ tin không, 10 câu, cần đúng từ 8. Tiếng có thể gửi lên dịch vụ của Google hoặc Apple. Chưa dùng trong bài học.
- **Học không cần mạng** (`src/logic/tai-san.ts`): khu người lớn có nút tải hết kho ảnh về máy, kèm dung lượng và vạch tiến độ.
- **Giai đoạn 2 (bài học, ôn tập)**: bài học theo lộ trình (nay là 76 bài theo Tiếng Việt 1 Chân trời sáng tạo), mỗi bài 5 bước (làm quen, tìm hình có âm, nối chữ với hình, đọc câu có tô sáng và gạch chân, ghi âm rồi nghe lại); Ghép vần có chế độ "Nghe rồi ghép" và chỉ hiện âm, vần, dấu đã học; ôn tập Leitner 5 hộp; báo cáo phụ huynh. Tiến độ chỉ lưu trên máy. Âm thanh ưu tiên file thu âm thật trong `public/am-thanh/` ([cách đặt tên](public/am-thanh/README.md)).
- **Giai đoạn 3 (trò chơi trí nhớ)**: Lật thẻ (3 lên 6 cặp, ưu tiên từ đến hạn ôn), Nhớ chuỗi (2 đến 5 âm), Xếp câu, Sao băng chữ (nhanh dần, không đếm giờ); giới hạn phiên học (mặc định 10 phút, phụ huynh chỉnh) rồi nghỉ 60 phút, chỉ người lớn mở được.

- **Sách của con**: 22 cuốn sách nhỏ bé tự đọc, mỗi trang một câu chỉ dùng chữ đã học, mở dần từ bài 4 tới bài 45 (`src/logic/sach-nho.ts`; bài cần học tính tự động, test kiểm).
- **Sách nói của con** (`src/logic/sach-noi.ts`): bé đọc từng trang sách nhỏ, app thu lại thành một cuốn có giọng bé, nghe lại và thu lại từng trang được. Giọng chỉ nằm trên máy; ba mẹ nghe, gửi, xoá từng cuốn trong khu người lớn.

## Chạy thử

Cần Node.js 22.18 trở lên.

```bash
npm install
npm run dev      # dựng dữ liệu rồi mở http://localhost:5173
npm test         # chạy test engine và kiểm tra dữ liệu
npm run build    # bản build offline trong dist/
```

## Xem online (GitHub Pages)

Mỗi lần có thay đổi được đẩy lên nhánh `main`, workflow `.github/workflows/deploy.yml` sẽ tự động build và đưa app lên GitHub Pages:

- **Địa chỉ app online**: https://dh06dt2006-wq.github.io/luyen-doc/

Bật Pages một lần duy nhất:

1. Vào repo → **Settings → Pages**.
2. Mục **Build and deployment → Source** chọn **GitHub Actions**.

Deploy thủ công từ máy (không bắt buộc, workflow ở trên thường là đủ):

```bash
npm run deploy   # build rồi đẩy thư mục dist/ lên nhánh gh-pages
```

> Lưu ý: chỉ chọn **một** trong hai cách. Nếu dùng `npm run deploy` (nhánh `gh-pages`) thì ở Settings → Pages chọn Source là **Deploy from a branch** → `gh-pages`, và nên tắt workflow deploy để hai bên không giành nhau.

Lưu ý: project site có base path là `/luyen-doc/` — workflow tự đặt qua biến `BASE`. Nếu build cục bộ để xem qua Pages, hãy đặt `BASE=/luyen-doc/` trước lệnh build (với PowerShell: `$env:BASE="/luyen-doc/"; npm run build`).

## Cấu trúc

| Đường dẫn | Nội dung |
| --- | --- |
| `content/chu-cai.csv` | 29 chữ cái: chữ hoa, tên chữ, tên âm |
| `content/am-dau.csv` | 26 âm đầu dùng để ghép (và "không có âm đầu") |
| `content/van.csv` | Vần theo nhóm, học kỳ, kèm một tiếng ví dụ |
| `content/thanh.csv` | 6 thanh |
| `content/tu-khoa.csv` | Từ có hình (tạm dùng emoji cho tới khi có tranh vẽ) |
| `content/tu-ngu.csv` | Kho từ ngữ thông dụng cho bé, xếp theo chủ đề. Mọi tiếng có trong đây được máy ghép coi là **có nghĩa**; từ đứng đầu (theo thứ tự file) được dùng làm ví dụ ("gà → con gà") |
| `content/tieng-it-gap.csv` | Tiếng có thật nhưng ít gặp với bé: máy ghép không chê, nhưng cũng không khen như tiếng thông dụng |
| `content/cau.csv` | Câu ngắn để đọc; app tự tính bé đọc được câu nào theo bài đã học |
| `content/hinh-tu.csv`, `hinh-chu-de.csv` | Kho Nhìn hình đoán chữ: từ, chủ đề, câu kiến thức, từ dễ nhầm (không đặt cạnh nhau trong một câu hỏi). Từ chưa có ảnh thì chưa hiện trong app |
| `content/nguon-anh.csv`, `public/anh/` | Ảnh chụp thật từ Wikimedia Commons, kèm tác giả và giấy phép (bắt buộc có). Thêm ảnh bằng `scripts/tai-anh.py` |
| `content/lo-trinh/` | Thứ tự bài học, mỗi file một bộ sách ([hướng dẫn](content/lo-trinh/README.md)) |
| `content/ba-me/` | Nội dung ba mẹ thêm, sửa, ẩn từ khu Quản trị (truyện, kỹ năng, nhìn hình…), mỗi loại một file JSON đè lên nội dung có sẵn. Khi thêm chức năng mới có nội dung, khai báo loại mới ở `src/logic/kho-noi-dung.ts` (hướng dẫn ở đầu file) là có ngay màn thêm/sửa, nháp và đồng bộ. Khu Quản trị → Đồng bộ GitHub ghi thẳng vào `main` bằng token của ba mẹ (`src/logic/dong-bo.ts`), web tự cập nhật |
| `src/engine/` | Engine ghép vần, đặt dấu thanh, dựng và kiểm tra dữ liệu |
| `public/mieng/` | Ảnh và lưới khuôn mặt nói, dựng từ mô hình MakeHuman (CC0), không phải người thật. Cách dựng lại: `scripts/mieng/README.md` |
| `scripts/build-data.ts` | Sinh `public/data/noi-dung.json` từ `content/`, dừng nếu dữ liệu sai |
| `src/App.tsx`, `src/man-hinh/` | Các màn hình |
| `src/logic/` | Logic trò chơi, máy ghép |
| `src/am-thanh.ts` | Đọc to (một âm tại một thời điểm) |

Nội dung (âm, vần, ví dụ, bài học) sửa trong file CSV, không sửa trong code. Mở bằng Excel hoặc Google Sheets được; ô có dấu phẩy thì bọc trong ngoặc kép ("Bài 1, ôn tập") — Excel và Google Sheets tự làm việc này khi lưu CSV.

## Quy tắc chính tả engine áp dụng

1. k, gh, ngh đứng trước i, e, ê; c, g, ng đứng trước các nguyên âm còn lại.
2. qu là một âm đầu: qu + a = qua, qu + y = quy, qu + iên = quyên. Vần có âm đệm (oa, uy…) không đi với qu hay c.
3. gi gộp chữ i của vần: gi + i = gì, gi + in = gìn, gi + iêng = giếng.
4. Vần tận cùng p, t, c, ch chỉ có thanh sắc và nặng.
5. Không có âm đầu: iê viết thành yê (yên, yêu).
6. Dấu thanh đặt theo một kiểu thống nhất (mặc định kiểu mới: hoà, khoẻ, thuỷ), mọi chuỗi ở dạng Unicode NFC.
7. Sau phụ âm viết i, không viết y (kĩ, lí).

Engine chỉ trả lời "viết như vậy có đúng chính tả không" (15.210 tiếng). Tiếng nào là tiếng có thật, thông dụng sẽ cần thêm một danh sách âm tiết có giấy phép phù hợp.

## Việc còn mở

- Nhờ giáo viên đối chiếu `lo-trinh/chan-troi-sang-tao.csv` với sách Tiếng Việt 1 Chân trời sáng tạo.
- Đối chiếu kiểu đặt dấu (hoà/hòa) và tên đọc gh, ngh với SGK.
- Giáo viên tiểu học duyệt `am-dau.csv`, `van.csv`.
- Danh sách âm tiết có thật để phân biệt tiếng thông dụng.
- Thu âm thật (đặt file vào `public/am-thanh/`) và tranh vẽ thay emoji.

Học liệu (hình, âm thanh, câu mẫu) phải tự làm; không sao chép từ sách có bản quyền.
