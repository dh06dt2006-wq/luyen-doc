# Dựng khuôn mặt nói (Tập phát âm)

Ảnh trong `public/mieng/` là khuôn mặt 3D dựng bằng máy, không phải người thật. Mô hình, da, răng, lưỡi, tóc lấy từ
[MakeHuman](https://github.com/makehumancommunity/makehuman) (tài nguyên phát hành theo CC0). Các file script ở đây chỉ đọc
tài nguyên đó, không chép mã của MakeHuman.

Chuẩn bị (thư mục `$MAKEHUMAN`, mặc định `/tmp/mh/`):

- `base.obj`: `makehuman/data/3dobjs/base.obj` trong repo MakeHuman.
- `tg/w/makehuman/data/targets.npz`: giải nén từ gói `makehuman` trên PyPI (`pip download makehuman --no-deps`).
- `npm/x/package/`: giải nén gói `makehuman-data` trên npm (da, mắt, răng, lưỡi, tóc).
- Python có `bpy` (Blender) và `pillow`.

Các bước:

```bash
python mat_na_moi.py                        # chỉ khi đổi khuôn mặt: tính lại moi-son.json
python dung.py ra front 720 40              # 19 khẩu hình nhìn thẳng (khẩu hình đầu là "nghi")
python dung.py ra side 720 32               # nhìn nghiêng
python ghep_anh.py ra ../../public/mieng    # ghép và nén webp
python xuat.py xuat                         # mieng.bin → public/mieng/, mieng.json → src/
```

Khẩu hình chỉnh trong `khau_hinh.py`. Đổi khẩu hình thì chạy lại cả ba bước cuối để ảnh và lưới khớp nhau.
