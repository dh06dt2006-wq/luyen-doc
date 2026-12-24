"""Dựng khuôn mặt (MakeHuman CC0) và xuất ảnh từng khẩu hình. Chạy: python dung.py <ra> <front|side> <px> <mau> [khẩu hình...]"""
import bpy, json, sys, os, math
import numpy as np
from collections import defaultdict
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from khau_hinh import KHAU_HINH
DAY = os.path.dirname(os.path.abspath(__file__))
MH = os.environ.get('MAKEHUMAN', '/tmp/mh/')   # xem README.md
D = MH + 'npm/x/package/public/data/'
Z = np.load(MH + 'tg/w/makehuman/data/targets.npz')
def target(n):
    p = 'targets/' + n
    return Z[p + '.index'].astype(int), Z[p + '.vector'].astype(float) * 1e-3

V, UV, F, FU, G = [], [], [], [], []
g = None; nhom = defaultdict(set)
for l in open(MH + 'base.obj'):
    p = l.split()
    if not p: continue
    if p[0] == 'v': V.append([float(x) for x in p[1:4]])
    elif p[0] == 'vt': UV.append([float(x) for x in p[1:3]])
    elif p[0] == 'g': g = p[1]
    elif p[0] == 'f':
        a = [t.split('/') for t in p[1:]]
        vi = [int(t[0]) - 1 for t in a]
        nhom[g].update(vi)
        if g == 'body': F.append(vi); FU.append([int(t[1]) - 1 for t in a])
V = np.array(V)
def cong(v, n, w):
    i, d = target(n); v[i] += d * w
for n, w in [('macrodetails/asian-female-young', 1), ('macrodetails/universal-female-young-averagemuscle-averageweight', 1),
             ('macrodetails/proportions/female-young-averagemuscle-averageweight-idealproportions', .8),
             ('head/head-oval', .5), ('mouth/mouth-scale-horiz-incr', .15), ('eyes/l-eye-height2-incr', .25), ('eyes/r-eye-height2-incr', .25)]:
    try: cong(V, n, w)
    except KeyError: print('thiếu', n)
for n, w in [('eyebrows-left-inner-up', .9), ('eyebrows-right-inner-up', .9), ('eyebrows-left-up', .2), ('eyebrows-right-up', .2), ('eye-left-opened-up', .08), ('eye-right-opened-up', .08)]:
    cong(V, 'expression/units/asian/' + n, w)
HANG = set()   # đỉnh khoang miệng (theo ô UV của lòng miệng)
for f_, u_ in zip(F, FU):
    for a_, c_ in zip(f_, u_):
        if .75 < UV[c_][0] < .935 and UV[c_][1] < .15: HANG.add(a_)
HANG = np.array(sorted(HANG))
LUOI = np.array(sorted(nhom['helper-tongue']))
MIENG = 'expression/units/asian/mouth-'

RANG_TREN = np.arange(15060, 15128); RANG_DUOI = np.arange(14992, 15060)
def ham(v, ds, g):
    """Xoay răng dưới, lưỡi quanh khớp hàm."""
    y0, z0 = 5.62, .30; y, z = v[ds, 1] - y0, v[ds, 2] - z0; c, s = math.cos(g), math.sin(g)
    v[ds, 1] = y0 + y * c - z * s; v[ds, 2] = z0 + y * s + z * c
def tron(x, a, b): t = np.clip((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)

def nan(kh):
    """Vị trí đỉnh cho một khẩu hình."""
    v = V.copy()
    for n, w in kh.items():
        if n.startswith('_'): continue
        cong(v, MIENG + n, w)
    d = V[:13380]
    # vùng môi: thu/mở theo chiều dọc, ngang và chu ra trước
    k = np.exp(-(d[:, 0] / .30) ** 4) * np.exp(-((d[:, 1] - 5.22) / .22) ** 4) * tron(d[:, 2], 1.0, 1.2)
    ym = kh.get('_ym', 5.20)
    v[:13380, 1] = ym + (v[:13380, 1] - ym) * (1 - k * kh.get('_dep', 0))
    v[:13380, 0] *= 1 - k * kh.get('_hep', 0)
    v[:13380, 2] += k * kh.get('_chu', 0)
    v[HANG, 0] *= 1 - .30 * kh.get('open', 0)
    kp = kh.get('_khep', 0)
    if kp:   # ngậm kín: mép trong hai môi áp vào nhau
        q = np.exp(-(d[:, 0] / .30) ** 6) * tron(d[:, 2], 1.10, 1.2)
        v[:13380, 1] += kp * (.022 * q * np.exp(-((d[:, 1] - 5.225) / .025) ** 2) - .010 * q * np.exp(-((d[:, 1] - 5.262) / .02) ** 2))
    m = kh.get('_moi_duoi', 0)
    if m:   # môi dưới cuộn vào chạm răng cửa trên
        q = np.exp(-(d[:, 0] / .26) ** 4) * np.exp(-((d[:, 1] - 5.19) / .06) ** 2) * tron(d[:, 2], 1.15, 1.25)
        v[:13380, 1] += .06 * m * q; v[:13380, 2] -= .07 * m * q
    # hàm dưới, lưỡi
    v[RANG_TREN, 1] -= .035; v[RANG_TREN, 2] -= .03; v[RANG_DUOI] = V[RANG_DUOI]; v[LUOI] = V[LUOI]
    v[RANG_DUOI, 1] -= .055; v[RANG_DUOI, 2] -= .03; v[LUOI, 1] -= .05
    g = kh.get('_ham', kh.get('open', 0)) * .30
    ham(v, RANG_DUOI, g); ham(v, LUOI, g)
    tz = V[LUOI, 2]; s = (tz - tz.min()) / (tz.max() - tz.min())
    v[LUOI, 1] += kh.get('_dau', 0) * tron(s, .35, 1) + kh.get('_lung', 0) * np.exp(-((s - .45) / .28) ** 2)
    v[LUOI, 2] += kh.get('_ra', 0) * s
    v[LUOI, 0] *= 1 + kh.get('_be', 0) * s
    return v

def phu(ten):
    j = json.load(open(D + 'proxies/' + ten + '.json'))
    r = np.array([x if hasattr(x, '__len__') else [x] * 3 for x in j['ref_vIdxs']]); w = np.array(j['weights']); o = np.array(j['offsets'])
    fs, fu, a, i = [], [], j['faces'], 0
    while i < len(a):
        t = a[i]; i += 1; n = 4 if t & 1 else 3
        fs.append(a[i:i + n]); i += n
        if t & 2: i += 1
        fu.append(a[i:i + n]); i += n
        if t & ~11: raise SystemExit(f'bit la {t}')
    uv = np.array(j['uvs'][0]).reshape(-1, 2)
    return dict(ten=ten, r=r, w=w, o=o, f=fs, fu=fu, uv=uv)
def dat(p, v): return (v[p['r']] * p['w'][:, :, None]).sum(1) + p['o']
def B(v): return np.stack([v[:, 0], -v[:, 2], v[:, 1]], 1)

bpy.ops.wm.read_factory_settings(use_empty=True)
sc = bpy.context.scene
def luoi(ten, f, fu, uv, n):
    me = bpy.data.meshes.new(ten); me.from_pydata([(0, 0, 0)] * n, [], [tuple(x) for x in f]); 
    lay = me.uv_layers.new(name='uv')
    k = 0
    for q in fu:
        for t in q: lay.data[k].uv = uv[t]; k += 1
    for p in me.polygons: p.use_smooth = True
    ob = bpy.data.objects.new(ten, me); sc.collection.objects.link(ob); return ob
def viTri(ob, v):
    ob.data.vertices.foreach_set('co', B(v).astype('f').ravel()); ob.data.update()

def vat_lieu(ten, anh=None, **k):
    m = bpy.data.materials.new(ten); m.use_nodes = True
    nt = m.node_tree; b = nt.nodes['Principled BSDF']
    for a, x in k.items(): b.inputs[a.replace('_', ' ')].default_value = x
    t = None
    if anh:
        t = nt.nodes.new('ShaderNodeTexImage'); t.image = bpy.data.images.load(anh); t.interpolation = 'Cubic'
        nt.links.new(t.outputs['Color'], b.inputs['Base Color'])
    return m, nt, b, t
def toi(nt, src, dst, nhan):  # nhân màu
    x = nt.nodes.new('ShaderNodeMix'); x.data_type = 'RGBA'; x.blend_type = 'MULTIPLY'; x.inputs[0].default_value = 1
    nt.links.new(src, x.inputs[6]); x.inputs[7].default_value = (*nhan, 1); nt.links.new(x.outputs[2], dst); return x

# --- Da
da, nt, b, t = vat_lieu('da', D + 'skins/young_asian_female/textures/young_lightskinned_female_diffuse3.png', Roughness=.47, Subsurface_Weight=.22, Subsurface_Scale=.09)
b.inputs['Subsurface Radius'].default_value = (1, .35, .2)
b.inputs['Specular IOR Level'].default_value = .42
mau = nt.nodes.new('ShaderNodeVertexColor'); mau.layer_name = 'son'   # mặt nạ môi
hs = nt.nodes.new('ShaderNodeHueSaturation'); hs.inputs['Saturation'].default_value = .92; hs.inputs['Value'].default_value = .98
nt.links.new(t.outputs['Color'], hs.inputs['Color'])
mx = nt.nodes.new('ShaderNodeMix'); mx.data_type = 'RGBA'; mx.inputs[7].default_value = (.60, .17, .16, 1)
nt.links.new(mau.outputs['Color'], mx.inputs[0]); nt.links.new(hs.outputs[0], mx.inputs[6]); nt.links.new(mx.outputs[2], b.inputs['Base Color'])
rg = nt.nodes.new('ShaderNodeMapRange'); rg.inputs[3].default_value = .48; rg.inputs[4].default_value = .30
nt.links.new(mau.outputs['Color'], rg.inputs[0]); nt.links.new(rg.outputs[0], b.inputs['Roughness'])
tc = nt.nodes.new('ShaderNodeTexCoord')
no = nt.nodes.new('ShaderNodeTexNoise'); no.inputs['Scale'].default_value = 900; no.inputs['Detail'].default_value = 3
nt.links.new(tc.outputs['UV'], no.inputs['Vector'])
bu = nt.nodes.new('ShaderNodeBump'); bu.inputs['Strength'].default_value = .10; bu.inputs['Distance'].default_value = .01
nt.links.new(no.outputs[0], bu.inputs['Height']); nt.links.new(bu.outputs[0], b.inputs['Normal'])
ao, *_ = vat_lieu('ao', Base_Color=(.05, .30, .36, 1), Roughness=.85)
rang, nt, b, t = vat_lieu('rang', D + 'proxies/teeth/Teeth_Base/textures/teeth.png', Roughness=.18, Subsurface_Weight=.15, Subsurface_Scale=.03)
gm = nt.nodes.new('ShaderNodeGamma'); gm.inputs[1].default_value = .62; nt.links.new(t.outputs[0], gm.inputs[0]); nt.links.new(gm.outputs[0], b.inputs['Base Color'])
lu, nt, b, t = vat_lieu('luoi', D + 'proxies/tongue/tongue01/textures/tongue01_diffuse.png', Roughness=.32, Subsurface_Weight=.25, Subsurface_Scale=.05)
gm = nt.nodes.new('ShaderNodeGamma'); gm.inputs[1].default_value = .72; nt.links.new(t.outputs[0], gm.inputs[0]); toi(nt, gm.outputs[0], b.inputs['Base Color'], (1.5, 1.35, 1.35)); b.inputs['Emission Color'].default_value = (.8, .25, .25, 1); b.inputs['Emission Strength'].default_value = .10
mat, nt, b, t = vat_lieu('mat', D + 'proxies/eyes/HighPolyEyes/textures/brown_eye.png', Roughness=.4, Specular_IOR_Level=.08)
gm = nt.nodes.new('ShaderNodeGamma'); gm.inputs[1].default_value = 1.35; nt.links.new(t.outputs[0], gm.inputs[0]); hx = nt.nodes.new('ShaderNodeHueSaturation'); hx.inputs['Saturation'].default_value = .7; nt.links.new(gm.outputs[0], hx.inputs['Color']); nt.links.new(hx.outputs[0], b.inputs['Base Color'])
nt.links.new(t.outputs['Alpha'], b.inputs['Alpha'])
def co_alpha(ten, anh, mau, **k):
    m, nt, b, t = vat_lieu(ten, anh, **k); toi(nt, t.outputs['Color'], b.inputs['Base Color'], mau); nt.links.new(t.outputs['Alpha'], b.inputs['Alpha']); return m
toc = co_alpha('toc', D + 'proxies/hair/ponytail01/textures/ponytail01_diffuse.png', (.15, .12, .11), Roughness=.5)
may = co_alpha('may', D + 'proxies/eyebrows/eyebrow001/textures/eyebrow001.png', (.35, .28, .25), Roughness=.7)
mi = co_alpha('mi', D + 'proxies/eyelashes/Eyelashes01/textures/eyelashes01.png', (.1, .1, .1), Roughness=.6)

than = luoi('than', F, FU, UV, 13380)
than.data.materials.append(da); than.data.materials.append(ao)
PH = []
for ten, vl in [('teeth/Teeth_Base/Teeth_Base', rang), ('tongue/tongue01/tongue01', lu), ('eyes/HighPolyEyes/HighPolyEyes', mat),
                ('hair/ponytail01/ponytail01', toc), ('eyebrows/eyebrow001/eyebrow001', may), ('eyelashes/Eyelashes01/Eyelashes01', mi)]:
    p = phu(ten)
    if ten.startswith('eyes'):   # bỏ lớp giác mạc trong suốt (ô UV góc phải dưới)
        giu = [i for i, q in enumerate(p['fu']) if not (p['uv'][q][:, 0].mean() > .84 and p['uv'][q][:, 1].mean() < .16)]
        p['f'] = [p['f'][i] for i in giu]; p['fu'] = [p['fu'][i] for i in giu]
    ob = luoi(ten.split('/')[0], p['f'], p['fu'], p['uv'], len(p['r'])); ob.data.materials.append(vl); PH.append((p, ob))
for poly in than.data.polygons:
    y = np.mean([V[i, 1] for i in poly.vertices])
    if y < 4.55: poly.material_index = 1
son = than.data.color_attributes.new('son', 'FLOAT_COLOR', 'POINT')
for d in son.data: d.color = (0, 0, 0, 1)
SON = json.load(open(DAY + '/moi-son.json')) if os.path.exists(DAY + '/moi-son.json') else {}
for i, w in SON.items(): son.data[int(i)].color = (w, w, w, 1)
for ob in [than] + [o for _, o in PH if o.name in ('tongue', 'teeth', 'eyes')]:
    s = ob.modifiers.new('s', 'SUBSURF'); s.levels = 0; s.render_levels = 2 if ob is than else 1

def dung(kh):
    v = nan(kh); viTri(than, v[:13380])
    for p, ob in PH: viTri(ob, dat(p, v))
    return v

GOC = {'front': dict(tam=(0, 5.60), rong=1.75), 'side': dict(tam=(.90, 5.38), rong=1.35)}
def may_anh(goc):
    c = bpy.data.cameras.new('c'); o = bpy.data.objects.new('c', c); sc.collection.objects.link(o); sc.camera = o
    c.type = 'ORTHO'; c.ortho_scale = GOC[goc]['rong']; a, h = GOC[goc]['tam']
    if goc == 'front': o.location = (a, -20, h); o.rotation_euler = (math.pi / 2, 0, 0)
    else: o.location = (-20, -a, h); o.rotation_euler = (math.pi / 2, 0, -math.pi / 2)   # mặt quay sang phải ảnh
def den(ten, vt, nl, cn, mau=(1, 1, 1)):
    l = bpy.data.lights.new(ten, 'AREA'); l.energy = nl; l.size = cn; l.color = mau
    o = bpy.data.objects.new(ten, l); sc.collection.objects.link(o); o.location = vt
    from mathutils import Vector
    o.rotation_euler = (Vector((0, -1, 5.4)) - Vector(vt)).to_track_quat('-Z', 'Y').to_euler()

if __name__ == '__main__':
    ra, goc, px, mau_ = sys.argv[1], sys.argv[2], int(sys.argv[3]), int(sys.argv[4]); ds = sys.argv[5:] or list(KHAU_HINH)
    os.makedirs(ra, exist_ok=True)
    may_anh(goc)
    if goc == 'front':
        den('chinh', (-4, -7, 8.1), 350, 4, (1, .95, .9)); den('phu', (5, -7, 5.6), 170, 5, (.92, .96, 1)); den('duoi', (0, -7, 3.1), 90, 3); den('mieng', (0, -9, 5.35), 150, .8); den('vien', (3, 4, 8.6), 260, 3)
    else:
        den('chinh', (-7, -4, 7.6), 420, 4, (1, .95, .9)); den('phu', (-6, 3, 5.6), 140, 5); den('truoc', (0, -8, 5.1), 160, 4)
    w = bpy.data.worlds.new('w'); sc.world = w; w.use_nodes = True
    w.node_tree.nodes['Background'].inputs[0].default_value = (.80, .88, .92, 1); w.node_tree.nodes['Background'].inputs[1].default_value = .45
    sc.render.film_transparent = True
    r = sc.render; r.engine = 'CYCLES'; r.resolution_x = r.resolution_y = px; r.resolution_percentage = 100
    c = sc.cycles; c.samples = mau_; c.use_denoising = True; c.use_adaptive_sampling = True; c.max_bounces = 8; c.transparent_max_bounces = 16; r.use_persistent_data = True
    sc.view_settings.view_transform = 'Standard'
    r.image_settings.file_format = 'PNG'; r.image_settings.color_mode = 'RGBA'
    CAT = dict(front=(.13, .87, 0, .58), side=(.30, 1, 0, .64))[goc]
    for k in ds:
        if k != 'nghi':   # chỉ vùng miệng, cằm thay đổi: dựng phần đó rồi ghép vào ảnh lúc nghỉ (ghep_anh.py)
            r.use_border = True; r.border_min_x, r.border_max_x, r.border_min_y, r.border_max_y = CAT
        dung(KHAU_HINH[k]); r.filepath = f'{ra}/{goc}-{k}.png'; bpy.ops.render.render(write_still=True)
