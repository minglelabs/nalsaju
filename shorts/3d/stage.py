"""무대: 12칸 진열장(달마다 한 칸), 뒤집히는 간판, 시간표, 키프레임 굽기."""
from kit import *; from kit import _mats
import cast
W12 = ['bear', 'cat', 'dog', 'squirrel', 'turtle', 'parrot', 'lion', 'elephant', 'hedgehog', 'snake', 'wolf', 'penguin']
BEAT = 17 / FPS                                                # 한 칸에 머무는 시간
ease = lambda x: 1 - (1 - clamp(x)) ** 3
def back(x, s=1.9): x = clamp(x) - 1; return 1 + (s + 1) * x ** 3 + s * x * x      # 살짝 넘쳤다 돌아오는 움직임
def pulse(p, up=.10, hold=.5, down=.25): return ease(p / up) if p < up else 1. if p < up + hold else 1 - sstep(0, down, p - up - hold)
def shake(t, hz=9., seed=0): return math.sin(t * hz * 6.283 + seed * 1.7) * .6 + math.sin(t * hz * 1.7 * 6.283 + seed * 3.1) * .4

@memo
def ink_(c):
    """글자용: 번들거림 없이 색이 또렷한 재질"""
    s = Sh('ink'); return s.done(s('BsdfPrincipled', {'Base Color': C_(c), 'Roughness': .75, 'Specular IOR Level': .15}))
@memo
def dots(c, d, scale=1.6, r=.17):
    """물방울 벽지"""
    s = Sh('dots'); p = s('Mapping', {0: s.obj(), 3: (scale,) * 3}, vector_type='POINT').outputs[0]; q = s('SeparateXYZ', {0: p}); f = lambda k, o: s.math('SUBTRACT', s.math('FRACT', s.math('ADD', q.outputs[k], o)), .5); e = lambda o: s.math('SQRT', s.math('ADD', s.math('MULTIPLY', f(0, o), f(0, o)), s.math('MULTIPLY', f(2, o), f(2, o)))); m = s.math('MINIMUM', e(0.), e(.5)); return s.done(s('BsdfPrincipled', {'Base Color': s.mix(s.ramp(m, (r - .01, 1.), (r + .01, 0.)), C_(c), C_(d)), 'Roughness': .9, 'Specular IOR Level': .1}))

class Sign:
    """앞면은 제목, 뒤집으면 안내 문구. *별표* 안은 강조색"""
    def __init__(s, front, backs, w, h, board, ink, hot, loc, parent=None, depth=.09, size=.30, bsize=None, mat=clay, rim=None):
        s.n = node('sign', parent, loc); plate('board', [rrect(w, h, h * .22)], depth, mat(board), s.n, bev=.028)
        if rim: plate('rim', [rrect(w + .07, h + .07, h * .22 + .035), rrect(w - .012, h - .012, h * .22 - .006)], depth + .035, mat(rim), s.n, bev=.018)
        for side, lines, sz in ((1, front, size), (-1, backs, bsize or size * .82)):
            f = node('face', s.n, (0, -side * depth / 2, 0), (0, 0, 0 if side == 1 else 180))
            if side == -1: f.rotation_euler = (rad(180), 0, 0)
            z = {1: [0], 2: [.245 * h, -.225 * h]}[len(lines)]
            for ln, zz in zip(lines, z): s.rich(ln, sz, ink, hot, f, zz, w * .925)
    def rich(s, ln, size, ink, hot, parent, z, maxw):
        parts = [(q, i % 2) for i, q in enumerate(ln.split('*')) if q]; objs = []; x = 0
        for q, h in parts:
            lead = len(q) - len(q.lstrip()); trail = len(q) - len(q.rstrip()); o = text(q.strip(), size, ink_(hot if h else ink), parent, (0, -.012, z), .050, .008, align='LEFT'); x += lead * size * .27; o.location.x = x; x += width(o) + trail * size * .27 + size * .035; objs.append(o)
        k = min(1., maxw / x)
        for o in objs: o.location.x = (o.location.x - x / 2) * k; o.scale = (k, k, k)
    def flip(s, deg): s.n.rotation_euler.x = rad(deg)

class Cabinet:
    """3칸×4줄 진열장. cell(i)는 i번째 칸의 바닥 가운데 좌표"""
    cw, ch, ph, dp = 1.12, 1.0, .245, .80
    def __init__(s, frame, insides, labels, ink, badge=None, bink='#FFFFFF', plate_c='#FFFFFF', mat=clay, imat=clay, tags=None, light='#FFE9CF', lk=1., cols=3, rows=4, lsize=.158, pmat=None):
        s.cols, s.rows = cols, rows; s.root = node('cab'); W, H = cols * s.cw, rows * s.ch; s.W, s.H = W, H; holes = []; s.lights = []; s.plates = []
        for i in range(cols * rows): x, z = s.cell(i); holes.append([(x + a, z + s.ph + (s.ch - s.ph - .035) / 2 + b) for a, b in rrect(s.cw - .07, s.ch - s.ph - .035, .10)])
        fr = mat(frame); plate('front', [[(a, b + H / 2) for a, b in rrect(W + .14, H + .16, .16)]] + holes, .09, fr, s.root, (0, -s.dp / 2, 0), bev=.018, seg=4); box('back', (W + .12, .04, H + .14), fr, s.root, (0, s.dp / 2 + .03, H / 2), 0); plate('shell', [[(a, b + H / 2) for a, b in rrect(W + .14, H + .16, .16)], [(a, b + H / 2) for a, b in rrect(W + .06, H + .08, .12)]], s.dp, fr, s.root, (0, 0, 0), bev=.01)
        for i in range(cols * rows):
            x, z = s.cell(i); c = insides[i % len(insides)]; m = imat(c); hz = z + s.ph + (s.ch - s.ph - .035) / 2; o = rrect(s.cw - .03, s.ch - s.ph, .115); n = rrect(s.cw - .066, s.ch - s.ph - .036, .10); plate('liner', [[(a + x, b + hz) for a, b in o], [(a + x, b + hz) for a, b in n]], s.dp - .05, m, s.root, (0, .01, 0), bev=.004); plate('wall', [[(a + x, b + hz) for a, b in o]], .03, m, s.root, (0, s.dp / 2 - .01, 0), bev=.004)
            L = area((x, -s.dp / 2 + .10, z + s.ch - .055), (x, .12, z + .30), .62, 5.2 * lk, light, s.root, size_y=.12); s.lights.append((L.data, 5.2 * lk))
            if labels:
                p = node('plate', s.root, (x, -s.dp / 2 - .055, z + .128)); s.plates.append(p); plate('pl', [rrect(s.cw - .10, s.ph - .035, .060)], .045, (pmat or paper)(plate_c), p, bev=.012); text(labels[i], lsize, ink_(ink), p, (0, -.030, -.004), .014, .0015, maxw=s.cw - .17)
            if badge:
                b = node('badge', s.root, (x - s.cw / 2 + .165, -s.dp / 2 - .060, z + s.ch - .140)); r_ = .132; plate('bg', [[(r_ * math.cos(a), r_ * math.sin(a)) for a in np.linspace(0, 2 * math.pi, 40, endpoint=False)]], .04, clay(badge, .5, .3), b, bev=.012); text(tags[i] if tags else '%d월' % (i + 1), .142, ink_(bink), b, (0, -.026, -.003), .012, .0012, maxw=.215)
    def cell(s, i): c, r = i % s.cols, i // s.cols; return (c - (s.cols - 1) / 2) * s.cw, (s.rows - 1 - r) * s.ch
    def light(s, active=None, k=1.):
        """active 칸만 밝게(k: 0이면 모두 같은 밝기)"""
        for i, (d, e) in enumerate(s.lights): d.energy = e * (lerp(1., 1.75 if i == active else .30, k) if active is not None else 1.)

# ------------------------------------------------------------------ 굽기: 매 프레임 update(t) 결과를 키프레임으로(움직임 흐림을 위해)
def bake(update, n):
    objs = list(bpy.data.objects); lights = list(bpy.data.lights); cams = list(bpy.data.cameras); no = len(objs); T = np.empty((n + 2, no, 9), np.float32); Hd = np.empty((n + 2, no), bool); E = np.empty((n + 2, len(lights)), np.float32); C = np.empty((n + 2, len(cams), 3), np.float32)
    for f in range(-1, n + 1):
        update(max(0, f) / FPS if f < n else (n - 1) / FPS)
        for j, o in enumerate(objs): T[f + 1, j, :3] = o.location; T[f + 1, j, 3:6] = o.rotation_euler; T[f + 1, j, 6:] = o.scale; Hd[f + 1, j] = o.hide_render
        for j, l in enumerate(lights): E[f + 1, j] = l.energy
        for j, c in enumerate(cams): C[f + 1, j] = (c.lens, c.dof.focus_distance, c.dof.aperture_fstop)
    fr = np.arange(-1, n + 1, dtype=np.float32) + 1
    def put(db, path, idx, v, const=False):
        a = db.animation_data_create().action
        if a is None: a = bpy.data.actions.new(db.name); db.animation_data.action = a
        fc = a.fcurve_ensure_for_datablock(db, path, index=idx) if idx is not None else a.fcurve_ensure_for_datablock(db, path); ch = np.flatnonzero(np.r_[True, np.abs(np.diff(v)) > 1e-7]); keep = np.unique(np.clip(np.concatenate([ch - 1, ch]), 0, len(v) - 1)); keep = keep[keep >= 0]
        fc.keyframe_points.add(len(keep)); co = np.stack([fr[keep], v[keep]], -1).astype(np.float32); fc.keyframe_points.foreach_set('co', co.ravel()); fc.keyframe_points.foreach_set('interpolation', np.full(len(keep), 0 if const else 1, np.int32)); fc.update()
    cnt = 0; P = ('location', 'rotation_euler', 'scale')
    for j, o in enumerate(objs):
        for k in range(9):
            if np.ptp(T[:, j, k]) > 1e-6: put(o, P[k // 3], k % 3, T[:, j, k]); cnt += 1
        if Hd[:, j].any() and not Hd[:, j].all(): put(o, 'hide_render', None, Hd[:, j].astype(np.float32), True); cnt += 1
    for j, l in enumerate(lights):
        if np.ptp(E[:, j]) > 1e-5: put(l, 'energy', None, E[:, j]); cnt += 1
    for j, c in enumerate(cams):
        for k, path in enumerate(('lens', 'dof.focus_distance', 'dof.aperture_fstop')):
            if np.ptp(C[:, j, k]) > 1e-5: put(c, path, None, C[:, j, k]); cnt += 1
    sc = bpy.context.scene; sc.frame_start, sc.frame_end = 1, n; return cnt
