# Plan cải thiện app cho trẻ chậm phát triển

Trạng thái đầu plan: đã có bài học 5 bước (HocBai), Leitner 5 hộp, 1 hồ sơ duy nhất,
khu người lớn chỉ xem số liệu thô. Plan này biến app từ "dạy chữ cho bé thường"
thành "công cụ dạy đặc biệt" mà giáo viên/phụ huynh dùng được thật.

Quy ước: mỗi mục có **[file chạm]** và **tiêu chí xong (Xong khi…)**.
Làm theo thứ tự giai đoạn; trong giai đoạn làm theo số mục.

---

## GĐ1 — Học không sai + mức nhắc (điểm mấu chốt)

### 1.1 Mở rộng thẻ Leitner với mức nhắc
**[src/logic/leitner.ts, tests trong src/logic/leitner.test.ts]**
- Thêm kiểu `MucNhac = 'doc-lap' | 'co-nhac' | 'theo-mau'`.
- `capNhatThe(the, dung, bayGio, mucNhac?)`:
  - `doc-lap` đúng → lên hộp như cũ.
  - `co-nhac` / `theo-mau` → đúng nhưng chỉ giữ nguyên hộp (hoặc +0.5 qua đếm);
    sai → về hộp 1 như cũ.
- Thêm field `lienTiep` (số lần đúng độc lập liên tiếp, reset khi sai hoặc có nhắc).
- Xong khi: test cũ vẫn xanh + test mới phủ 3 mức nhắc và reset `lienTiep`.

### 1.2 Ghi mức nhắc vào tiến độ
**[src/logic/tien-do.ts]**
- `ghiTraLoi(khoa, dung, bayGio?, mucNhac?)` — giữ tương thích gọi cũ (mặc định `doc-lap`).
- Thêm helper `daThanhThao(the)` = đúng độc lập liên tiếp ≥ 8 trong 2 buổi khác nhau
  (hằng số đặt ở một chỗ để chỉnh theo IEP).
- Xong khi: gọi `ghiTraLoi('tieng:bà', true)` không truyền mức nhắc vẫn chạy đúng.

### 1.3 Sửa lỗi kiểu "không sai" trong TimHinh & NoiTuHinh
**[src/man-hinh/HocBai.tsx]**
- Lần 1 chạm sai: **không** rung, **không** đọc "không có". App tự đọc mẫu
  ("Đây là bà") + **tô sáng đúng đáp án** 2 giây (class mới `.goi-y`), rồi chờ bé chạm lại.
- Lần 2 vẫn sai: giữ tô sáng, bé chạm theo → tính `theo-mau`.
- Lần đúng ngay → `doc-lap`; đúng sau khi được tô sáng → `co-nhac`.
- Bỏ class `.lac` (hiệu ứng sai) ở 2 màn này; giữ rung chỉ ở DocCau (xem 1.4).
- Xong khi: chơi thử TimHinh — sai 2 lần không bao giờ thấy thông điệp "không có";
  log trong NguoiLon hiện đúng 3 mức.

### 1.4 DocCau & LamQuen dùng cùng quy tắc
**[src/man-hinh/HocBai.tsx]**
- DocCau: chạm nhầm → đọc nhịp đó to + gạch nhạt tạm thời, không rung.
- Rung chỉ dùng khi tắt được (GĐ2): mọi chỗ gọi `rung()` phải đi qua cài đặt.

---

## GĐ2 — Cá nhân hoá: bộ cài đặt cho từng bé

### 2.1 Store cài đặt mới
**[src/logic/cai-dat.ts (mới)]**
- Theo mẫu `tien-do.ts` (useSyncExternalStore + localStorage, khoá `luyen-doc:cai-dat`).
- Fields: `soLuaChon` (2|4|6), `choGiay` (0–10 giây trước khi nhắc), `tocDoDoc`
  (0.5–1.2), `nghiMs`, `batRung` (bool), `giamHoatAnh` (bool), `khongTuNhayBuoc` (bool),
  `phutBuoiHoc` (5|10|15|0=tắt), `coHinhNguoiDung` (bool, GĐ4).
- Xong khi: đổi setting → mọi màn đọc được ngay qua hook `useCaiDat()`.

### 2.2 Màn hình cài đặt trong khu người lớn
**[src/man-hinh/NguoiLon.tsx, styles.css]**
- Thêm mục "Cài đặt cho bé" với các control trên; mô tả ngắn kiểu giáo viên
  ("Số lựa chọn: bắt đầu 2, tăng dần khi bé thuần").
- `giamHoatAnh` → gắn class `.yen-tinh` lên root: styles.css tắt transition/animation,
  giảm màu nền về trắng–xám, chữ to hơn.
- Xong khi: đặt `soLuaChon: 2` → TimHinh hiện đúng 2 ô.

### 2.3 Áp cài đặt vào mọi nơi
**[HocBai.tsx, NgheTim.tsx, GhepVan.tsx, ThanhDieu.tsx, am-thanh.ts]**
- TimHinh/NoiTuHinh: số hình = `soLuaChon`; trước khi nhắc đợi `choGiay` rồi mới tô sáng.
- `doc()`: nhận `tocDo`/`nghi` từ store (không hardcode 0.8/250 nữa — giữ tham số để override).
- `rung()`: tự kiểm tra `batRung` (di chuyển check vào `am-thanh.ts` để không màn nào quên).
- Xong khi: tìm grep `navigator.vibrate` chỉ còn 1 chỗ duy nhất trong `am-thanh.ts`.

---

## GĐ3 — Nhịp buổi học và chuyển tiếp

### 3.1 Không tự nhảy bước
**[HocBai.tsx]**
- Bỏ `.then(props.xong)` tự động; khi xong bước hiện nút ▶️ to + lời khen phát xong.
- Nút 🔊 "nghe lại" ở mọi bước (đọc lại câu hỏi).
- Lời khen: thêm nút 👍 để nghe lại lời khen, và dùng giọng phụ huynh nếu có (GĐ4).
- Mặc định `khongTuNhayBuoc = true` cho hồ sơ mới.
- Xong khi: xong bước TimHinh, màn đứng yên chờ bé/bố mẹ bấm.

### 3.2 Đồng hồ buổi học
**[App.tsx, styles.css]** — cần `phutBuoiHoc > 0`.
- Chỉ chạy khi đang ở màn hình bài học (không đếm ở trang chủ).
- Hiển thị thanh thời gian trực quan (màu cạn dần). Còn 1 phút: đọc "Sắp hết giờ".
- Hết giờ: về trang chủ kèm phần thưởng (GĐ4), không cắt đột ngột giữa bước —
  chờ bước hiện tại xong.
- Xong khi: đặt 5 phút, học 5 phút → bị đưa về trang chủ một cách êm.

### 3.3 Biểu tượng tiến độ bước
**[HocBai.tsx, chung.tsx]**
- `cham-buoc` hiện là chấm; đổi thành dãy icon bước (👂 🔍 🧩 📖 🎙️ ⭐) sáng dần,
  icon bước đang làm to hơn. Bé không cần đọc chữ vẫn biết còn mấy bước.
- Xong khi: mỗi bước có icon riêng, bước hiện tại nổi bật.

### 3.4 First–then ở trang chủ
**[TrangChu.tsx, cai-dat.ts]**
- Thanh ngang trên lưới ô: "Đầu tiên: [📖 Bài học] → Sau đó: [ảnh phần thưởng]".
- Ảnh phần thưởng: phụ huynh chọn 1 ô từ bảng phần thưởng (GĐ4) hoặc nhập chữ.
- Xong khi: trang chủ hiện first–then, bấm ô đầu → vào bài học.

---

## GĐ4 — Củng cố: sao, giọng bố mẹ, ảnh thật

### 4.1 Bảng sao + phần thưởng
**[src/logic/tien-do.ts, src/man-hinh/TrangChu.tsx (thêm mục Kho báu), styles.css]**
- TienDo thêm `sao` (số sao). Xong bài +1 sao; mỗi 5 sao mở một "quà".
- Màn "Kho báu": lưới quà; quà mặc định = emoji (🎈 🍪 🚗…), phụ huynh sửa được.
- Mở quà → hiện to + khen, trừ 5 sao (bé "mua" quà bằng sao — tự chọn lúc nào).
- Xong khi: xong bài được 1 sao nhìn thấy ngay ở bước "xong".

### 4.2 Giọng phụ huynh (ghi âm lời khen)
**[src/logic/giong-phu-huynh.ts (mới), am-thanh.ts, NguoiLon.tsx]**
- Trong khu người lớn: nút ghi 4 lời khen ngắn (giữ `LOI_KHEN` làm fallback + gợi ý câu).
- Lưu file ghi âm vào **IndexedDB** (localStorage không đủ chỗ cho audio).
- `am-thanh.ts`: hàm `doc()` ưu tiên: file thu âm sẵn (như cũ) → giọng phụ huynh
  (nếu câu khớp) → giọng máy. MediaRecorder đã có sẵn code mẫu trong `GhiAm`.
- Xong khi: ghi "Giỏi quá!" bằng giọng bố → bé nghe giọng bố thay TTS.

### 4.3 Ảnh thật của bé
**[src/logic/anh-nguoi-dung.ts (mới), HocBai.tsx, du-lieu.ts]**
- Phụ huynh chụp/tải ảnh cho 1 từ bất kỳ (vd "bà" = ảnh bà ngoại). Lưu IndexedDB.
- `TuCoHinh` hiển thị: ảnh người dùng đè lên emoji khi có.
- Dùng trong TimHinh/NoiTuHinh/LamQuen — tăng hứng thú + tổng quát hoá.
- Xong khi: từ có ảnh người dùng hiển thị ảnh thật ở cả 3 màn.

---

## GĐ5 — Dữ liệu cho giáo viên

### 5.1 Nhiều hồ sơ trên một máy
**[src/logic/ho-so.ts (mới), App.tsx]**
- Khoá mới `luyen-doc:ho-so-hien-tai` + mỗi hồ sơ một khoá `luyen-doc:ho-so:<id>`
  chứa {tienDo, caiDat}. Migration: khoá cũ `luyen-doc:tien-do` → hồ sơ đầu tiên.
- Trang chọn hồ sơ (avatar emoji + tên) hiện khi mở app nếu có ≥2 hồ sơ.
- NguoiLon: thêm/xoá/đổi tên hồ sơ.
- Xong khi: 2 bé học trên 1 máy, tiến độ không lẫn; máy cũ không mất dữ liệu.

### 5.2 Báo cáo theo kỹ năng
**[NguoiLon.tsx]**
- Thay mục "Tiến độ của bé" bằng bảng từng khoá thẻ: tên, hộp, hạn ôn,
  % đúng độc lập, chuỗi `lienTiep`, 10 lần gần nhất (●●●○○…).
- Lọc theo đơn vị (bài nào). Sắp: đang quên trước.
- Xong khi: giáo viên đọc được "chữ b: 8/10 độc lập, đang lên hộp 4" ngay.

### 5.3 Xuất / nhập dữ liệu
**[NguoiLon.tsx, ho-so.ts]**
- Xuất JSON (tất cả hồ sơ) tải về máy; nhập lại từ file (hộp thoại chọn file).
- Xuất CSV của bảng 5.2 (mở được trong Excel để mang họp IEP).
- Xong khi: xuất → xoá dữ liệu trình duyệt → nhập lại → tiến độ về đúng như cũ.

### 5.4 Kiểm tra xếp lớp
**[src/man-hinh/XepLop.tsx (mới), NguoiLon.tsx]**
- Luật đơn giản: lật lần lượt từng bài trong lộ trình — hiện chữ/tiếng mới của bài,
  giáo viên bấm Biết/Chưa biết; gặp bài có đơn vị "Chưa biết" → gợi ý
  `datBaiDaXong(bài trước đó)`.
- Xong khi: kiểm tra 5 phút → app đặt đúng bài bắt đầu, giáo viên có thể chỉnh tay.

---

## GĐ6 — Tiếp cận: bé chưa nói, tổng quát hoá chữ

### 6.1 Hồ sơ "chưa nói được"
**[ho-so.ts (cai-dat), HocBai.tsx]**
- Cài đặt `chuaNoi` trong hồ sơ. Khi bật:
  - Bỏ bước `ghi-am`; thay bằng mini NgheTim dùng `taoCauHoi()` với từ khoá của bài
    (nghe → chạm đúng hình).
  - Bước `noi` đổi lời dẫn: "Nghe rồi chỉ" thay vì "Con đọc to".
- Xong khi: hồ sơ chuaNoi không bao giờ hỏi micro.

### 6.2 Tổng quát hoá chữ
**[cai-dat.ts, styles.css, HocBai.tsx]**
- Cài đặt "Thách thức chữ": Tắt / Nhẹ (đổi cỡ chữ ± ngẫu nhiên) / Vừa (hoa–thường
  xen kẽ) / Khó (đổi font hệ thống cho từ đã thành thạo).
- Chỉ áp cho từ bé đã thành thạo (dùng `daThanhThao` từ 1.2) — không làm khó bé mới.
- Xong khi: chế độ Vừa → từ thành thạo hiện lúc hoa lúc thường, từ mới vẫn cố định.

### 6.3 Nội dung (việc của giáo viên, app chỉ hỗ trợ)
- Thêm cột `mucDo` vào tu-khoa.csv (de|vua|kho) để lọc theo hồ sơ — không bắt buộc.
- Đề xuất bộ từ đời sống đầu tiên: bố, mẹ, bà, bánh, nước, bóng, cá, gà, mèo, chó.
- Không code trong GĐ này; ghi lại thành issue khi chốt với giáo viên.

---

## Thứ tự & dependency

```
GĐ1 (1.1→1.2→1.3→1.4)  ← nền cho mọi thứ sau, làm trước hết
GĐ2 (2.1 trước, 2.2→2.3)
GĐ3 cần 2.1 (đọc cài đặt), nhưng không phụ thuộc 2.3
GĐ4 cần 2.1 (IndexedDB + cài đặt), 4.2/4.3 độc lập nhau
GĐ5 cần 1.2 (mức nhắc để báo cáo có nghĩa)
GĐ6 cần 1.2 (daThanhThao) và 5.1 (hồ sơ)
```

## Rủi ro & quyết định đã chốt
- **Không thêm dependency nào**: IndexedDB bọc bằng ~40 dòng tự viết.
- **Tương thích dữ liệu cũ**: mọi store thêm field đều qua `{...MAC_DINH, ...d}`
  + phienBan, máy của bé đang dùng không mất tiến độ.
- **Không làm**: kéo–thả (vẫn chạm–chạm), tài khoản online, đồng bộ đám mây
  (dữ liệu luôn ở máy, đúng cam kết riêng tư trong README).
- Test: mỗi thay đổi logic (leitner, tien-do, cai-dat, ho-so) đi kèm test cùng thư mục,
  theo mẫu `leitner.test.ts` có sẵn; UI tự chơi tay theo "Xong khi".

## Ước lượng cảm tính
GĐ1 ≈ 1 buổi; GĐ2 ≈ 1 buổi; GĐ3 ≈ 1 buổi; GĐ4 ≈ 2 buổi; GĐ5 ≈ 1–2 buổi; GĐ6 ≈ 1 buổi.
