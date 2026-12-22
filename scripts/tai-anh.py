"""Tải ảnh cho trò Nhìn hình đoán chữ từ Wikimedia Commons.

    pip install pillow
    LIEN_HE="địa chỉ web hoặc email của bạn" python scripts/tai-anh.py "con mèo=Cat03.jpg"

Mỗi tham số: <từ trong content/hinh-tu.csv>=<tên file trên Commons>; `npm run data` in ra các từ chưa có ảnh.
Ghi public/anh/<chủ đề>/<id>.webp và dòng nguồn, giấy phép trong content/nguon-anh.csv.
Wikimedia yêu cầu ghi địa chỉ liên hệ (LIEN_HE) và giới hạn tốc độ, nên script tải từng ảnh một.
"""
import csv, html, io, json, os, re, sys, time, unicodedata, urllib.error, urllib.parse, urllib.request
from pathlib import Path
from PIL import Image, ImageOps

GOC = Path(__file__).resolve().parent.parent
NGUON = GOC / 'content/nguon-anh.csv'
COT = ['chu_de', 'id', 'file', 'tac_gia', 'giay_phep', 'trang']
SO_DAU = {'\u0301': '1', '\u0300': '2', '\u0309': '3', '\u0303': '4', '\u0323': '5', '\u0302': '6', '\u031b': '7', '\u0306': '8'}
# Cùng quy tắc với giayPhepDuoc trong src/engine/nhin-hinh.ts.
DUOC = re.compile(r'^(public domain|pd\b|cc0|cc[ -]by([ -]sa)?[ -][1-4]\.\d)', re.I)


def ten_khong_dau(s):
    """Cùng cách đặt tên với tenKhongDau trong src/engine/nhin-hinh.ts."""
    s = ''.join(SO_DAU.get(c, '' if unicodedata.combining(c) else c) for c in unicodedata.normalize('NFD', s.lower()))
    return re.sub(r'[^a-z0-9]+', '-', s.replace('đ', 'd9')).strip('-')


def tai(url, lien_he):
    for _ in range(20):
        try:
            return urllib.request.urlopen(urllib.request.Request(url, headers={'User-Agent': f'LuyenDocPhotoFetcher/1.0 ({lien_he})'}), timeout=60).read()
        except urllib.error.HTTPError as e:
            if e.code not in (429, 503):
                raise
            time.sleep(int(e.headers.get('Retry-After') or 10) + 1)
    raise SystemExit('Wikimedia đang giới hạn, thử lại sau.')


def main():
    lien_he = os.environ.get('LIEN_HE')
    if not lien_he or len(sys.argv) < 2:
        raise SystemExit(__doc__)
    chu_de = {ten_khong_dau(d['tu']): d['chu_de'] for d in csv.DictReader(open(GOC / 'content/hinh-tu.csv', encoding='utf8'))}
    nguon = {d['id']: d for d in csv.DictReader(open(NGUON, encoding='utf8'))}
    for viec in sys.argv[1:]:
        tu, file = viec.split('=', 1)
        ma = ten_khong_dau(tu)
        if ma not in chu_de:
            raise SystemExit(f'"{tu}" không có trong content/hinh-tu.csv')
        q = dict(action='query', format='json', titles='File:' + file, prop='imageinfo', iiprop='url|extmetadata', iiurlwidth=960)
        trang = next(iter(json.loads(tai('https://commons.wikimedia.org/w/api.php?' + urllib.parse.urlencode(q), lien_he))['query']['pages'].values()))
        if 'imageinfo' not in trang:
            raise SystemExit(f'Commons không có file "{file}"')
        tin = trang['imageinfo'][0]
        meta = {k: v['value'] for k, v in tin['extmetadata'].items()}
        phep = meta.get('LicenseShortName', '')
        if not DUOC.match(phep):
            raise SystemExit(f'"{file}" có giấy phép "{phep}", không dùng được')
        anh = ImageOps.exif_transpose(Image.open(io.BytesIO(tai(tin['thumburl'], lien_he)))).convert('RGB')
        anh.thumbnail((800, 700))
        dich = GOC / 'public/anh' / chu_de[ma] / f'{ma}.webp'
        dich.parent.mkdir(parents=True, exist_ok=True)
        anh.save(dich, 'WEBP', quality=70, method=4)
        tac_gia = re.sub(r'\s+', ' ', html.unescape(re.sub(r'<[^>]+>', ' ', meta.get('Artist', '')))).strip()[:120]
        nguon[ma] = dict(zip(COT, [chu_de[ma], ma, file, tac_gia or 'Không rõ tác giả', phep, tin['descriptionurl']]))
        with open(NGUON, 'w', encoding='utf8', newline='') as o:
            w = csv.DictWriter(o, COT, lineterminator='\n')
            w.writeheader()
            w.writerows(nguon.values())
        print(dich.relative_to(GOC))


main()
