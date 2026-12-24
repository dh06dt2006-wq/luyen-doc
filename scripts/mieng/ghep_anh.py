"""Ghép phần miệng, cằm dựng riêng vào ảnh lúc nghỉ (viền mềm) rồi lưu webp. Chạy: python ghep_anh.py <thư mục png> <ra>"""
import sys, os, glob
from PIL import Image, ImageDraw, ImageFilter
vao, ra = sys.argv[1:3]; os.makedirs(ra, exist_ok=True)
CAT = dict(front=(.13, .87, 0, .58), side=(.30, 1, 0, .64))
for goc, (x0, x1, y0, y1) in CAT.items():
    nen = Image.open(f'{vao}/{goc}-nghi.png').convert('RGBA'); n = nen.width
    h = [round(x0 * n), round((1 - y1) * n), round(x1 * n), round((1 - y0) * n)]
    mk = Image.new('L', nen.size, 0); vien = 16
    ImageDraw.Draw(mk).rectangle([h[0] + vien, h[1] + vien, h[2] - (vien if x1 < 1 else -40), h[3] + 40], fill=255); mk = mk.filter(ImageFilter.GaussianBlur(6))
    for f in sorted(glob.glob(f'{vao}/{goc}-*.png')):
        a = Image.open(f).convert('RGBA'); k = os.path.basename(f)[:-4]
        kq = nen if k.endswith('-nghi') else Image.composite(a, nen, mk)
        kq.save(f'{ra}/{k}.webp', quality=82, method=6)
