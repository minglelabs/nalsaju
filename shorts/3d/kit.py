"""3D 릴스 공용 도구(Blender 5.3): 부피 함수(SDF)로 빚기, 펠트 털, 재질, 글자, 조명, 카메라."""
import bpy, math, os, sys, numpy as np
from mathutils import Vector, Matrix, Euler
HERE = os.path.dirname(os.path.abspath(__file__))
JUA = '/System/Library/AssetsV2/com_apple_MobileAsset_Font8/b37171b0cb7d2044e39dd8001c23a0e540f91207.asset/AssetData/BMJua-Regular.otf'
BLACK = os.path.expanduser('~/Library/Fonts/Pretendard-Black.otf')
FPS = 24
A = lambda *v: np.array(v, float)
rad = math.radians

def hx(h):
    """'#rrggbb' -> 렌더용 선형 색"""
    h = h.lstrip('#'); c = [int(h[i:i + 2], 16) / 255 for i in (0, 2, 4)]
    return tuple(x / 12.92 if x <= .04045 else ((x + .055) / 1.055) ** 2.4 for x in c)
lerp = lambda a, b, t: a + (b - a) * t
clamp = lambda x, a=0., b=1.: max(a, min(b, x))
def sstep(a, b, x): t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t)
def nss(a, b, x): t = np.clip((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)

# ------------------------------------------------------------------ 부피 함수
def ax(P): Q = np.array(P); Q[..., 0] = np.abs(Q[..., 0]); return Q            # 좌우 대칭: +x 쪽만 정의하면 된다
def ball(P, c, r): return np.linalg.norm(P - A(*c), axis=-1) - r
def ell(P, c, r, R=None):
    q = P - A(*c); r = A(*r)
    if R is not None: q = q @ np.array(R)
    a = np.linalg.norm(q / r, axis=-1); b = np.linalg.norm(q / r ** 2, axis=-1); return a * (a - 1) / np.maximum(b, 1e-6)
def cap(P, a, b, ra, rb=None):
    a, b = A(*a), A(*b); rb = ra if rb is None else rb; d = b - a; h = np.clip((P - a) @ d / (d @ d), 0, 1)
    return np.linalg.norm(P - a - h[..., None] * d, axis=-1) - (ra + (rb - ra) * h)
def rbox(P, c, b, r): q = np.abs(P - A(*c)) - (A(*b) - r); return np.linalg.norm(np.maximum(q, 0), axis=-1) + np.minimum(q.max(-1), 0) - r
def tor(P, c, R, r, axis=2):
    q = P - A(*c); q = np.moveaxis(q, -1, 0); o = [k for k in range(3) if k != axis]; return np.hypot(np.hypot(q[o[0]], q[o[1]]) - R, q[axis]) - r
def smin(a, b, k): h = np.clip(.5 + .5 * (b - a) / k, 0, 1); return b + (a - b) * h - k * h * (1 - h)
def smax(a, b, k): return -smin(-a, -b, k)
def U(a, *bs):
    for b, k in bs: a = smin(a, b, k)
    return a
def rot(axis, deg): return np.array(Matrix.Rotation(rad(deg), 3, axis))

def solid(f, lo, hi, h=.016):
    """부피 함수 -> 사각형 메시"""
    import openvdb
    lo, hi = A(*lo), A(*hi); n = np.ceil((hi - lo) / h).astype(int) + 1
    g = np.stack(np.meshgrid(*[lo[k] + np.arange(n[k]) * h for k in range(3)], indexing='ij'), -1)
    D = f(g).astype(np.float32); G = openvdb.FloatGrid(background=float(4 * h)); G.copyFromArray(np.clip(D, -4 * h, 4 * h))
    V, F = G.convertToQuads(isovalue=0.); V = np.asarray(V, float) * h + lo; F = np.asarray(F, np.int64); e = h * .35
    for _ in range(3):
        d = f(V); N = np.stack([f(V + e * np.eye(3)[k]) - f(V - e * np.eye(3)[k]) for k in range(3)], -1) / (2 * e)
        V = V - np.clip(d[:, None] * N / np.maximum((N * N).sum(-1, keepdims=True), .05), -h, h)
    fn = np.cross(V[F[:, 2]] - V[F[:, 0]], V[F[:, 3]] - V[F[:, 1]]); fn /= np.maximum(np.linalg.norm(fn, axis=1, keepdims=True), 1e-9); c = V[F].mean(1)
    if np.median(f(c + fn * h) - f(c - fn * h)) < 0: F = F[:, ::-1]
    return V, F
def march(f, o, d, far=2., steps=160):
    """o에서 d 방향으로 쏘아 처음 닿는 표면까지의 점(여러 개 한꺼번에)"""
    o = np.atleast_2d(np.asarray(o, float)); d = np.asarray(d, float); d = d / np.linalg.norm(d, axis=-1, keepdims=True); t = np.zeros(len(o))
    for _ in range(steps): t = t + np.clip(f(o + d * t[:, None]), -.02, .05) * .8
    return o + d * t[:, None]
def normal(f, P, e=1e-3): N = np.stack([f(P + e * np.eye(3)[k]) - f(P - e * np.eye(3)[k]) for k in range(3)], -1); return N / np.maximum(np.linalg.norm(N, axis=-1, keepdims=True), 1e-9)
def paint(P, base, ops):
    """바탕색 위에 (부피 함수, 색, 번짐) 순서로 칠한다"""
    C = np.broadcast_to(A(*base), P.shape).copy()
    for f, c, s in ops: w = nss(s, -s, f(P))[..., None]; C = C * (1 - w) + A(*c) * w
    return C

# ------------------------------------------------------------------ 물체
def link(o, parent=None):
    bpy.context.scene.collection.objects.link(o)
    if parent is not None: o.parent = parent
    return o
def node(name='n', parent=None, loc=(0, 0, 0), rot_=(0, 0, 0), scale=1.):
    o = bpy.data.objects.new(name, None); o.empty_display_size = .05; link(o, parent); o.location = loc; o.rotation_euler = [rad(r) for r in rot_]; o.scale = (scale,) * 3 if isinstance(scale, (int, float)) else scale; return o
def mesh(name, V, F, mat=None, col=None, parent=None, smooth=True, loc=(0, 0, 0)):
    me = bpy.data.meshes.new(name); me.from_pydata(np.asarray(V).tolist(), [], [list(map(int, f)) for f in F]); me.polygons.foreach_set('use_smooth', [smooth] * len(me.polygons))
    if col is not None:
        c = np.ones((len(V), 4), np.float32); c[:, :3] = col; me.attributes.new('Col', 'FLOAT_COLOR', 'POINT').data.foreach_set('color', c.ravel())
    if mat: me.materials.append(mat)
    o = link(bpy.data.objects.new(name, me), parent); o.location = loc; return o
def fuzz(ob, n, L=.028, r=.0011, lean=.45, flow=(0, 0, -1), messy=.55, seed=1, K=4, lenf=None):
    """펠트·털: 표면에 짧은 섬유를 심는다. 색은 표면의 Col을 따른다. lenf(P)로 부위별 길이를 바꾼다"""
    me = ob.data; rng = np.random.default_rng(seed); V = np.empty(len(me.vertices) * 3, np.float32); me.vertices.foreach_get('co', V); V = V.reshape(-1, 3).astype(float)
    C = np.empty(len(V) * 4, np.float32); me.attributes['Col'].data.foreach_get('color', C); C = C.reshape(-1, 4)[:, :3]
    N = np.empty(len(V) * 3, np.float32); me.vertices.foreach_get('normal', N); N = N.reshape(-1, 3).astype(float)
    me.calc_loop_triangles(); T = np.empty(len(me.loop_triangles) * 3, np.int32); me.loop_triangles.foreach_get('vertices', T); T = T.reshape(-1, 3)
    a, b, c = V[T[:, 0]], V[T[:, 1]], V[T[:, 2]]; w = np.linalg.norm(np.cross(b - a, c - a), axis=1)
    if lenf is not None: w = w * (lenf((a + b + c) / 3) > .02)
    cd = np.cumsum(w); t = np.clip(np.searchsorted(cd / cd[-1], (np.arange(n) + rng.random(n)) / n), 0, len(w) - 1); u = np.sqrt(rng.random(n)); s = rng.random(n); B = np.stack([1 - u, u * (1 - s), u * s], -1)[..., None]
    P, Nn, Cc = ((X[T[t]] * B).sum(1) for X in (V, N, C)); Nn /= np.linalg.norm(Nn, axis=1, keepdims=True)
    fl = np.broadcast_to(A(*flow), P.shape); fl = fl - (fl * Nn).sum(1, keepdims=True) * Nn; j = rng.normal(size=(n, 3)) * messy; j -= .6 * (j * Nn).sum(1, keepdims=True) * Nn
    d0 = Nn * (1 - .5 * lean) + fl * lean * .5 + j * .5; d1 = Nn * (1 - lean) + fl * lean + j; ln = L * (.55 + .6 * rng.random(n))
    if lenf is not None: ln = ln * lenf(P)
    X = np.empty((n, K, 3)); X[:, 0] = P - Nn * .002; cur = X[:, 0]
    for k in range(1, K):
        q = (k - .5) / (K - 1); d = d0 * (1 - q) + d1 * q; d /= np.linalg.norm(d, axis=1, keepdims=True); cur = cur + d * (ln / (K - 1))[:, None]; X[:, k] = cur
    h = bpy.data.hair_curves.new(ob.name + '_fz'); h.add_curves([K] * n); h.attributes['position'].data.foreach_set('vector', X.astype(np.float32).ravel())
    rr = (r * np.array([1., .85, .6, .3])[np.linspace(0, 3, K).round().astype(int)])[None] * (.7 + .6 * rng.random(n))[:, None]
    (h.attributes.get('radius') or h.attributes.new('radius', 'FLOAT', 'POINT')).data.foreach_set('value', rr.astype(np.float32).ravel())
    cc = np.ones((n, 4), np.float32); cc[:, :3] = Cc * (.86 + .3 * rng.random((n, 1))); h.attributes.new('Col', 'FLOAT_COLOR', 'CURVE').data.foreach_set('color', cc.ravel()); h.materials.append(fiber())
    return link(bpy.data.objects.new(ob.name + '_fz', h), ob)
def tube(name, path, r, mat, parent=None, n=10, col=None):
    """굵기가 있는 선(입, 눈썹, 줄)"""
    P = np.asarray(path, float); m = len(P); T = np.gradient(P, axis=0); T /= np.linalg.norm(T, axis=1, keepdims=True); u = np.cross(T[0], A(.2, .9, .35)); u /= np.linalg.norm(u); r = np.broadcast_to(np.asarray(r, float), (m,)); V = []; a = np.linspace(0, 2 * math.pi, n, endpoint=False)
    for i in range(m): u = u - T[i] * (u @ T[i]); u /= np.linalg.norm(u); w = np.cross(T[i], u); V.append(P[i] + r[i] * (np.cos(a)[:, None] * u + np.sin(a)[:, None] * w))
    V = np.concatenate(V + [P[:1] - T[:1] * r[0] * .6, P[-1:] + T[-1:] * r[-1] * .6]); F = [[i * n + k, i * n + (k + 1) % n, (i + 1) * n + (k + 1) % n, (i + 1) * n + k] for i in range(m - 1) for k in range(n)]
    F += [[(k + 1) % n, k, m * n] for k in range(n)] + [[(m - 1) * n + k, (m - 1) * n + (k + 1) % n, m * n + 1] for k in range(n)]; return mesh(name, V, F, mat, col, parent)
def lathe(name, prof, mat, parent=None, n=48, loc=(0, 0, 0)):
    """(반지름, 높이) 윤곽을 돌려 만든 그릇·컵"""
    p = np.asarray(prof, float); a = np.linspace(0, 2 * math.pi, n, endpoint=False); V = np.concatenate([np.stack([r * np.cos(a), r * np.sin(a), np.full(n, z)], -1) for r, z in p]); m = len(p)
    return mesh(name, V, [[i * n + k, i * n + (k + 1) % n, (i + 1) * n + (k + 1) % n, (i + 1) * n + k] for i in range(m - 1) for k in range(n)], mat, None, parent, loc=loc)
def box(name, size, mat, parent=None, loc=(0, 0, 0), bev=.02, seg=4, rot_=(0, 0, 0)):
    x, y, z = [s / 2 for s in size]; V = [(i * x, j * y, k * z) for i in (-1, 1) for j in (-1, 1) for k in (-1, 1)]; F = [(0, 1, 3, 2), (4, 6, 7, 5), (0, 4, 5, 1), (2, 3, 7, 6), (0, 2, 6, 4), (1, 5, 7, 3)]
    o = mesh(name, A(*V).reshape(-1, 3), F, mat, None, parent, loc=loc); o.rotation_euler = [rad(r) for r in rot_]
    if bev: b = o.modifiers.new('b', 'BEVEL'); b.width = min(bev, min(size) * .49); b.segments = seg; b.limit_method = 'NONE'
    return o
def orb(name, r, mat, parent=None, loc=(0, 0, 0), seg=32, rot_=(0, 0, 0)):
    """공·타원체. r은 숫자나 (x,y,z)"""
    r = (r,) * 3 if isinstance(r, (int, float)) else r; n, m = seg, seg // 2; V = [(0, 0, 1)] + [(math.sin(math.pi * i / m) * math.cos(2 * math.pi * k / n), math.sin(math.pi * i / m) * math.sin(2 * math.pi * k / n), math.cos(math.pi * i / m)) for i in range(1, m) for k in range(n)] + [(0, 0, -1)]
    F = [[0, 1 + k, 1 + (k + 1) % n] for k in range(n)] + [[1 + i * n + k, 1 + (i + 1) * n + k, 1 + (i + 1) * n + (k + 1) % n, 1 + i * n + (k + 1) % n] for i in range(m - 2) for k in range(n)] + [[1 + (m - 2) * n + k, len(V) - 1, 1 + (m - 2) * n + (k + 1) % n] for k in range(n)]
    o = mesh(name, np.array(V) * A(*r), F, mat, None, parent, loc=loc); o.rotation_euler = [rad(q) for q in rot_]; return o
def rrect(w, h, r, n=8):
    """모서리 둥근 사각형 윤곽(반시계)"""
    r = min(r, w / 2, h / 2); P = []
    for cx, cy, a0 in ((w / 2 - r, h / 2 - r, 0), (-w / 2 + r, h / 2 - r, 90), (-w / 2 + r, -h / 2 + r, 180), (w / 2 - r, -h / 2 + r, 270)): P += [(cx + r * math.cos(rad(a0 + 90 * k / n)), cy + r * math.sin(rad(a0 + 90 * k / n))) for k in range(n + 1)]
    return P
def plate(name, outlines, depth, mat, parent=None, loc=(0, 0, 0), bev=.01, rot_=(90, 0, 0), seg=3):
    """2D 윤곽(여러 개면 안쪽은 구멍)을 두께 있는 판으로. 기본은 정면(-y)을 본다"""
    c = bpy.data.curves.new(name, 'CURVE'); c.dimensions = '2D'; c.fill_mode = 'BOTH'; c.extrude = max(depth / 2 - bev, .0005); c.bevel_depth = bev; c.bevel_resolution = seg; c.offset = -bev
    for P in outlines: s = c.splines.new('POLY'); s.points.add(len(P) - 1); s.points.foreach_set('co', np.array([(x, y, 0, 1) for x, y in P], np.float32).ravel()); s.use_cyclic_u = True
    if mat: c.materials.append(mat)
    o = link(bpy.data.objects.new(name, c), parent); o.location = loc; o.rotation_euler = [rad(r) for r in rot_]; return o
_font = {}
def text(body, size, mat, parent=None, loc=(0, 0, 0), depth=.02, bev=.004, font=JUA, align='CENTER', maxw=None, rot_=(90, 0, 0), space=1., line=.95, off=0.):
    """입체 글자. 세로 가운데 정렬, maxw를 넘으면 줄인다"""
    c = bpy.data.curves.new('tx', 'FONT'); f = _font.get(font) or bpy.data.fonts.load(font); _font[font] = f; c.font = f; c.body = body; c.size = size; c.align_x = align; c.align_y = 'CENTER'; c.space_character = space; c.space_line = line; c.extrude = depth / 2; c.bevel_depth = bev; c.bevel_resolution = 2; c.offset = off - bev
    if mat: c.materials.append(mat)
    o = link(bpy.data.objects.new('tx_' + body[:8], c), parent); o.location = loc; o.rotation_euler = [rad(r) for r in rot_]
    if maxw: bpy.context.view_layer.update(); w = o.dimensions.x; k = min(1, maxw / w) if w else 1; c.size *= k; o['fit'] = k
    return o
def width(o): bpy.context.view_layer.update(); return o.dimensions.x

# ------------------------------------------------------------------ 재질
class Sh:
    """재질 노드를 짧게 쓰기"""
    def __init__(s, name): s.m = bpy.data.materials.new(name); s.m.use_nodes = True; s.t = s.m.node_tree; s.t.nodes.clear()
    def __call__(s, typ, inp=None, **pr):
        n = s.t.nodes.new('ShaderNode' + typ)
        for k, v in pr.items(): setattr(n, k, v)
        for k, v in (inp or {}).items(): s.put(n.inputs[k], v)
        return n
    def put(s, sock, v):
        if isinstance(v, bpy.types.Node): v = next(o for o in v.outputs if o.enabled)
        if isinstance(v, bpy.types.NodeSocket): s.t.links.new(v, sock)
        else: sock.default_value = (*v, 1) if sock.type == 'RGBA' and len(v) == 3 else v
    def math(s, op, a, b=0.): return s('Math', {0: a, 1: b}, operation=op).outputs[0]
    def mix(s, f, a, b, mode='MIX'): n = s('Mix', {0: f}, data_type='RGBA', blend_type=mode); s.put(n.inputs[6], a); s.put(n.inputs[7], b); return n.outputs[2]
    def noise(s, vec, scale, detail=3., rough=.5): return s('TexNoise', {'Vector': vec, 'Scale': scale, 'Detail': detail, 'Roughness': rough}).outputs[0]
    def ramp(s, f, *st):
        n = s('ValToRGB', {0: f}); e = n.color_ramp.elements
        while len(e) < len(st): e.new(.5)
        for q, (p, c) in zip(e, st): q.position = p; q.color = (*c[:3], 1) if hasattr(c, '__len__') else (c, c, c, 1)
        return n.outputs[0]
    def obj(s): return s('TexCoord').outputs['Object']
    def bump(s, h, k, d, nrm=None): n = s('Bump', {'Strength': k, 'Distance': d, 'Height': h}); (nrm is not None) and s.put(n.inputs['Normal'], nrm); return n.outputs[0]
    def done(s, surf): s('OutputMaterial', {0: surf}); return s.m
_mats = {}
def memo(fn):
    def g(*a, **k):
        key = (fn.__name__, a, tuple(sorted(k.items())))
        if key not in _mats: _mats[key] = fn(*a, **k)
        return _mats[key]
    return g
C_ = lambda c: hx(c) if isinstance(c, str) else c
@memo
def felt():
    s = Sh('felt'); p = s.obj(); c = s('Attribute', attribute_name='Col').outputs['Color']; v = s.noise(p, 26., 4.); c = s.mix(1., c, s.ramp(v, (.3, .80), (.72, 1.12)), 'MULTIPLY')
    b = s.bump(s.noise(p, 150., 2.), .5, .006, s.bump(s.noise(p, 22., 3.), .35, .012)); return s.done(s('BsdfPrincipled', {'Base Color': c, 'Roughness': .95, 'Normal': b, 'Sheen Weight': .5, 'Sheen Roughness': .45, 'Specular IOR Level': .12}))
@memo
def fiber():
    s = Sh('fiber'); c = s('Attribute', attribute_name='Col').outputs['Color']; d = s('BsdfDiffuse', {0: c}); t = s('BsdfTranslucent', {0: c}); return s.done(s('MixShader', {0: .28, 1: d, 2: t}))
@memo
def clay(c, rough=.55, bump=1., sss=.06, coat=0.):
    s = Sh('clay'); p = s.obj(); c = C_(c); v = s.mix(1., c, s.ramp(s.noise(p, 5., 3.), (.3, .90), (.7, 1.06)), 'MULTIPLY')
    b = s.bump(s.noise(p, 70., 3.), .18 * bump, .004, s.bump(s.noise(p, 7., 2.), .30 * bump, .02))
    return s.done(s('BsdfPrincipled', {'Base Color': v, 'Roughness': rough, 'Normal': b, 'Subsurface Weight': sss, 'Subsurface Scale': .05, 'Coat Weight': coat, 'Coat Roughness': .15, 'Specular IOR Level': .4}))
@memo
def cloth(c, scale=90.):
    """천: 씨실·날실 무늬"""
    s = Sh('cloth'); p = s.obj(); c = C_(c); w1 = s('TexWave', {'Vector': p, 'Scale': scale}, bands_direction='X').outputs[1]; w2 = s('TexWave', {'Vector': p, 'Scale': scale}, bands_direction='Z').outputs[1]; h = s.math('MAXIMUM', w1, w2)
    v = s.mix(1., c, s.ramp(h, (0., .78), (1., 1.08)), 'MULTIPLY'); return s.done(s('BsdfPrincipled', {'Base Color': v, 'Roughness': .9, 'Normal': s.bump(h, .35, .004, s.bump(s.noise(p, 9.), .2, .02)), 'Sheen Weight': .4, 'Specular IOR Level': .15}))
@memo
def gloss(c, rough=.18, coat=.6, metal=0., sss=0.):
    s = Sh('gloss'); return s.done(s('BsdfPrincipled', {'Base Color': C_(c), 'Roughness': rough, 'Coat Weight': coat, 'Coat Roughness': .05, 'Metallic': metal, 'Subsurface Weight': sss, 'Subsurface Scale': .05}))
@memo
def gold(c='#E8B04A', rough=.28): return gloss(c, rough, 0., 1.)
@memo
def wood(a='#A86F43', b='#6E4022', scale=1., rough=.5, coat=.12, axis='X'):
    s = Sh('wood'); p = s('Mapping', {0: s.obj(), 3: {'X': (.35, 3., 3.), 'Y': (3., .35, 3.), 'Z': (3., 3., .35)}[axis]}).outputs[0]; n = s.noise(p, 4. * scale, 5., .6); w = s('TexWave', {'Vector': p, 'Scale': 1.6 * scale, 'Distortion': 7., 'Detail': 3., 'Detail Scale': 1.6}, bands_direction={'X': 'Z', 'Y': 'Z', 'Z': 'X'}[axis]).outputs[1]
    g = s.math('ADD', s.math('MULTIPLY', n, .5), s.math('MULTIPLY', w, .5)); return s.done(s('BsdfPrincipled', {'Base Color': s.ramp(g, (.2, C_(b)), (.75, C_(a))), 'Roughness': rough, 'Coat Weight': coat, 'Coat Roughness': .2, 'Normal': s.bump(g, .15, .01)}))
@memo
def paper(c, rough=.85):
    s = Sh('paper'); p = s.obj(); return s.done(s('BsdfPrincipled', {'Base Color': C_(c), 'Roughness': rough, 'Normal': s.bump(s.noise(p, 60., 4.), .12, .004), 'Specular IOR Level': .25}))
@memo
def glow(c, k=4.): s = Sh('glow'); return s.done(s('Emission', {0: C_(c), 1: k}))
@memo
def glass(c='#ffffff', rough=.02, ior=1.2):
    s = Sh('glass'); return s.done(s('BsdfPrincipled', {'Base Color': C_(c), 'Roughness': rough, 'Transmission Weight': 1., 'IOR': ior}))

# ------------------------------------------------------------------ 조명·카메라·출력
def aim(o, loc, tgt, roll=0.): o.location = loc; o.rotation_euler = ((Vector(tgt) - Vector(loc)).to_track_quat('-Z', 'Y') @ Euler((0, 0, rad(roll))).to_quaternion()).to_euler()
def area(loc, tgt, size, power, col=(1, 1, 1), parent=None, size_y=None, spread=180):
    l = bpy.data.lights.new('area', 'AREA'); l.shape = 'DISK' if size_y is None else 'RECTANGLE'; l.size = size; l.energy = power; l.color = C_(col)[:3]; l.spread = rad(spread)
    if size_y: l.size_y = size_y
    o = link(bpy.data.objects.new('area', l), parent); aim(o, loc, tgt); o.visible_camera = False; return o
def world(top, bottom=None, k=.6):
    """위아래로 색이 바뀌는 은은한 환경광"""
    w = bpy.data.worlds.new('w'); bpy.context.scene.world = w; w.use_nodes = True; t = w.node_tree; bg = t.nodes['Background']; bg.inputs[1].default_value = k
    if bottom is None: bg.inputs[0].default_value = (*C_(top), 1); return
    g = t.nodes.new('ShaderNodeTexCoord'); x = t.nodes.new('ShaderNodeSeparateXYZ'); r = t.nodes.new('ShaderNodeValToRGB'); m = t.nodes.new('ShaderNodeMapRange'); m.inputs[1].default_value = -1; t.links.new(g.outputs['Generated'], x.inputs[0]); t.links.new(x.outputs[2], m.inputs[0]); t.links.new(m.outputs[0], r.inputs[0]); r.color_ramp.elements[0].color = (*C_(bottom), 1); r.color_ramp.elements[1].color = (*C_(top), 1); t.links.new(r.outputs[0], bg.inputs[0])
def camera(lens=70., fstop=None):
    c = bpy.data.cameras.new('cam'); c.sensor_fit = 'HORIZONTAL'; c.sensor_width = 24.; c.lens = lens; c.clip_end = 200; o = link(bpy.data.objects.new('cam', c)); bpy.context.scene.camera = o
    if fstop: c.dof.use_dof = True; c.dof.aperture_fstop = fstop
    return o
def setup(spp=32, pct=100, look='AgX - Medium High Contrast', view='AgX', exposure=0.):
    bpy.ops.preferences.addon_enable(module='cycles'); sc = bpy.context.scene; r, c = sc.render, sc.cycles; p = bpy.context.preferences.addons['cycles'].preferences; p.compute_device_type = 'METAL'; p.get_devices()
    for d in p.devices: d.use = d.type == 'METAL'
    r.engine = 'CYCLES'; c.device = 'GPU'; c.samples = spp; c.use_adaptive_sampling = True; c.adaptive_threshold = .03; c.adaptive_min_samples = max(8, spp // 3); c.use_denoising = True; c.denoiser = 'OPENIMAGEDENOISE'; c.denoising_use_gpu = True; c.denoising_input_passes = 'RGB_ALBEDO_NORMAL'
    c.max_bounces = 5; c.diffuse_bounces = 3; c.glossy_bounces = 3; c.transmission_bounces = 5; c.transparent_max_bounces = 12; c.caustics_reflective = c.caustics_refractive = False; c.sample_clamp_indirect = 4; c.blur_glossy = .5; c.use_light_tree = True; sc.cycles_curves.shape = 'RIBBONS'; sc.cycles_curves.subdivisions = 2
    r.use_persistent_data = True; r.resolution_x, r.resolution_y, r.resolution_percentage = 1080, 1920, pct; r.fps = FPS; r.image_settings.file_format = 'JPEG'; r.image_settings.quality = 95; sc.view_settings.view_transform = view; sc.view_settings.exposure = exposure
    if look: sc.view_settings.look = look
def shot(path): r = bpy.context.scene.render; r.filepath = path; bpy.ops.render.render(write_still=True)
def fresh(): bpy.ops.wm.read_factory_settings(use_empty=True); _mats.clear(); _font.clear()
