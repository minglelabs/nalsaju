"""펠트 인형 공통 몸통: 얼굴 부품(눈·눈꺼풀·눈썹·입)을 머리 표면에 붙이고 pose()로 연기시킨다."""
from kit import *; from kit import _mats, _font
INK = '#1B1210'

def onface(f, pts, off=0., y0=-1.2):
    P = np.array([(x, y0, z) for x, z in pts], float); Q = march(f, P, (0, 1, 0)); return Q + normal(f, Q) * off
def arc(x0, x1, z0, dz, n=14): t = np.linspace(0, 1, n); return [(lerp(x0, x1, q), z0 + dz * math.sin(math.pi * q)) for q in t]
def patch(name, f, outline, mat, parent, off=.004, rings=5):
    """펠트 조각을 얼굴에 붙인 듯한 면"""
    O = np.array(outline, float); c = O.mean(0); n = len(O); pts = [c] + [c + (p - c) * (k / rings) for k in range(1, rings + 1) for p in O]; V = onface(f, pts, off); F = [[0, 1 + (k + 1) % n, 1 + k] for k in range(n)] + [[1 + (i - 1) * n + k, 1 + (i - 1) * n + (k + 1) % n, 1 + i * n + (k + 1) % n, 1 + i * n + k] for i in range(1, rings) for k in range(n)]
    o = mesh(name, V, F, mat, None, parent); m = o.modifiers.new('s', 'SOLIDIFY'); m.thickness = .006; m.offset = 0; return o
def dshape(w, h, z, n=26):
    """윗변이 평평한 벌린 입"""
    P = [(w * math.cos(a), z - h * abs(math.sin(a)) ** .8) for a in np.linspace(0, -math.pi, n)]; return P + [(lerp(-w, w, q), z + h * .10 * math.sin(math.pi * q)) for q in np.linspace(.1, .9, 7)]
def disc(cx, cz, rx, rz, n=28): return [(cx + rx * math.cos(a), cz + rz * math.sin(a)) for a in np.linspace(0, 2 * math.pi, n, endpoint=False)]

def base_head(P, r=(.36, .31, .30), ck=(.17, -.11, -.10), cr=(.18, .16, .15)): return U(ell(P, (0, 0, 0), r), (ell(ax(P), ck, cr), .09))
def base_body(P, r=(.235, .20, .27), z=.255): return smax(ell(P, (0, 0, z), r), -(P[..., 2] - .01), .05)

class Critter:
    def __init__(s, key, parent=None, loc=(0, 0, 0), scale=1.): s.key = key; s.root = node(key, parent, loc, scale=scale); s.bod = node('bod', s.root); s.neck = node('neck', s.bod, (0, 0, .49)); s.head = node('head', s.neck, (0, 0, .25)); s.eyes = {}; s.lids = {}; s.brows = {}; s.mouths = {}; s.arms = {}; s.hands = {}; s.feet = {}; s.ears = {}; s.x = {}; s.eyesets = {}
    # ---- 만들기
    def add_head(s, f, col, ops=(), lo=(-.55, -.55, -.42), hi=(.55, .5, .62), h=.016, fz=(.026, 74000), lean=.45, flow=(0, .15, -1), lenf=None):
        s.hfz = (fz, lean, flow, lenf); s.clear = []; s.hf, s.hcol, s.hops = f, C_(col), [(g, C_(c), w) for g, c, w in ops]; V, F = solid(f, lo, hi, h); o = mesh('headm', V, F, felt(), paint(V, s.hcol, s.hops), s.head); s.hm = o; return o
    def finish(s):
        """눈과 입 둘레는 짧게 깎고 머리털을 심는다"""
        fz, lean, flow, lenf = s.hfz
        if fz:
            def L(P):
                k = np.ones(len(P)) if lenf is None else lenf(P)
                for c, r, m in s.clear: k = k * (m + (1 - m) * nss(.75, 1.25, np.linalg.norm((P - A(*c)) / A(*r), axis=-1)))
                return k
            fuzz(s.hm, fz[1], fz[0], r=.00095, lean=lean, flow=flow, lenf=L)
        return s
    def add_body(s, f, col, ops=(), lo=(-.45, -.45, -.02), hi=(.45, .45, .62), fz=(.027, 34000), h=.016, lenf=None):
        V, F = solid(f, lo, hi, h); o = mesh('bodym', V, F, felt(), paint(V, C_(col), [(g, C_(c), w) for g, c, w in ops]), s.bod); s.bm = o; s.bf = f; s.bcol = C_(col)
        if fz: fuzz(o, fz[1], fz[0], r=.00095, seed=3, lenf=lenf)
        return o
    def part(s, name, f, col, lo, hi, parent, loc=(0, 0, 0), ops=(), fz=(.024, 7000), h=.012, rot_=(0, 0, 0), lenf=None, flow=(0, 0, -1)):
        V, F = solid(f, lo, hi, h); o = mesh(name, V, F, felt(), paint(V, C_(col), [(g, C_(c), w) for g, c, w in ops]), parent, loc=loc); o.rotation_euler = [rad(r) for r in rot_]
        if fz: fuzz(o, fz[1], fz[0], r=.00095, seed=7, lenf=lenf, flow=flow)
        return o
    def add_arms(s, col, tip=None, r=.062, L=.20, at=(.205, -.03, .42), fz=(.024, 7500)):
        for q in (-1, 1):
            p = node('arm', s.bod, (q * at[0], at[1], at[2])); s.arms[q] = p; f = lambda P: U(cap(P, (0, 0, 0), (0, 0, -L), r * .92, r * 1.02), (ball(P, (0, -.004, -L), r * 1.12), .03)); s.part('armm', f, col, (-.12, -.12, -L - .13), (.12, .12, .12), p, ops=[(lambda P: P[..., 2] + L - .02, tip, .012)] if tip else (), fz=fz); s.hands[q] = node('hand', p, (0, 0, -L - .02))
        s.arm(-1); s.arm(1)
    def add_feet(s, col, at=(.115, -.09, .045), r=(.082, .118, .056), ops=(), fz=(.022, 3500)):
        for q in (-1, 1): s.feet[q] = s.part('foot', lambda P: ell(P, (0, 0, 0), r), col, (-.16, -.18, -.1), (.16, .18, .1), s.bod, (q * at[0], at[1], at[2]), ops, fz)
    def add_eyes(s, x=.145, z=.0, r=.050, sink=.35, white=None, iris=None, lid=None, look=(0, 0)):
        """검은 유리구슬 눈. white를 주면 흰자위 + 눈동자"""
        s.er = r; s.ex, s.ez = x, z
        for q in (-1, 1):
            c = onface(s.hf, [(q * x, z)])[0]; n = normal(s.hf, c[None])[0]; p = node('eye', s.head, c - n * r * sink); s.eyes[q] = p; s.clear.append((c, (r * 1.55,) * 3, .30)); g = node('open', p); s.eyesets.setdefault('open', []).append(g)
            if white: orb('wh', r, gloss('#FBF7EF', .2, .5), g); k = r * .62; d = A(look[0], -1, look[1]); d /= np.linalg.norm(d); s.x.setdefault('pupil', []).append(orb('pu', k, gloss(iris or INK, .1, 1.), g, tuple(d * r * .52)))
            else: orb('bead', (r, r, r * 1.08), gloss(INK, .08, 1.), g)
            orb('hl', r * .24, glow('#FFFFFF', 2.2), g, (-r * .34, -r * .83, r * .42), 12); orb('hl2', r * .11, glow('#FFFFFF', 1.4), g, (r * .30, -r * .90, -r * .28), 10)
            lp = node('lid', p); s.lids[q] = lp; n_ = 24; V = [(math.cos(a) * math.cos(b), math.sin(a) * math.cos(b), math.sin(b)) for b in np.linspace(0, math.pi / 2, 9) for a in np.linspace(0, 2 * math.pi, n_, endpoint=False)]; F = [[i * n_ + k, i * n_ + (k + 1) % n_, (i + 1) * n_ + (k + 1) % n_, (i + 1) * n_ + k] for i in range(8) for k in range(n_)]
            m = mesh('lidm', np.array(V) * r * 1.14, F, felt(), A(*(C_(lid) if lid else paint(c[None], s.hcol, s.hops)[0])) * .93, lp); lp.hide_render = m.hide_render = True
            for nm, dz in (('happy', .045), ('shut', -.030)):
                P = onface(s.hf, [(q * x + (t - .5) * r * 2.3, z + (dz * 1.0 if nm == 'happy' else dz) * math.sin(math.pi * t) - (.012 if nm == 'happy' else -.004)) for t in np.linspace(0, 1, 13)], .006); o = tube(nm, P, [.0045] + [.0095] * 11 + [.0045], clay(INK, .5, 0., 0.), s.head); s.eyesets.setdefault(nm, []).append(o)
        s.eye('open')
    def add_brows(s, x=.145, z=.105, w=.055, r=.0135, col=INK):
        s.bz = z
        for q in (-1, 1):
            c = onface(s.hf, [(q * x, z)], .010)[0]; p = node('brow', s.head, c); P = onface(s.hf, [(q * x + (t - .5) * 2 * w, z + .012 * math.sin(math.pi * t)) for t in np.linspace(0, 1, 9)], .010) - c; tube('browm', P, [r * .6] + [r] * 7 + [r * .6], clay(col, .8, 1., 0.), p); s.brows[q] = p; p['z0'] = c[2]
        s.brow(None)
    def add_nose(s, z=-.055, r=(.038, .026, .027), col=INK, off=.006): c = onface(s.hf, [(0, z)], off)[0]; s.nose = orb('nose', r, gloss(col, .28, .5), s.head, tuple(c)); s.nz = z; return s.nose
    def add_mouths(s, z=-.105, w=.062, col=INK, big=1., r=.0105, line=True, tongue='#E8788A', inside='#5A1420', fang=False):
        f, h = s.hf, s.head; ink = clay(col, .55, 0., 0.); T = lambda nm, pts: tube(nm, onface(f, pts, .008), [r * .55] + [r] * (len(pts) - 2) + [r * .55], ink, h); s.mz = z; s.clear.append((onface(f, [(0, z - .035 * big)])[0], (w * 2.1 * big, .14, .125 * big), .34))
        up = [T('ln', [(0, z + .030), (0, z + .015), (0, z)])] if line else []
        s.mouths['w'] = up + [T('w', arc(0, q * w, z, -.026)) for q in (-1, 1)]; s.mouths['smile'] = [T('sm', arc(-w, w, z + .004, -.034))]; s.mouths['flat'] = [T('fl', arc(-w * .8, w * .8, z - .012, .001))]; s.mouths['frown'] = [T('fr', arc(-w * .85, w * .85, z - .032, .028))]
        s.mouths['wavy'] = [T('wv', [(lerp(-w, w, q), z - .012 + .010 * math.sin(q * 4 * math.pi)) for q in np.linspace(0, 1, 25)])]; s.mouths['smirk'] = [T('sk', [(lerp(-w * .5, w, q), z - .015 + .030 * q * q) for q in np.linspace(0, 1, 13)])]
        def op(nm, w_, h_, z_, tg=True, fg=False):
            L = [patch(nm, f, dshape(w_, h_, z_), clay(inside, .7, 0., 0.), h, .011)]
            if tg: L.append(patch(nm + 't', f, disc(0, z_ - h_ * .72, w_ * .52, h_ * .24), clay(tongue, .6, .3), h, .017))
            if fg:
                for q in (-1, 1):
                    c = onface(f, [(q * w_ * .60, z_ - .002)], .012)[0]; o = lathe('fang', [(.0, -.052), (.007, -.036), (.014, -.012), (.016, 0), (0, .002)], gloss('#FFF8EA', .3, .4), h, 14, tuple(c)); L.append(o)
            return L
        s.mouths['open'] = op('open', w * 1.05 * big, .082 * big, z + .008); s.mouths['roar'] = op('roar', w * 1.9 * big, .150 * big, z + .022, fg=True); s.mouths['o'] = [patch('o', f, disc(0, z - .022, .026, .032), clay(inside, .7, 0., 0.), h, .011)]; s.mouths['big'] = op('big', w * 1.55 * big, .125 * big, z + .012); s.mouth('w')
    def add_blush(s, x=.225, z=-.075, r=.050, col='#F08A84'):
        for q in (-1, 1): patch('blush', s.hf, disc(q * x, z, r, r * .72), s._bl(col), s.head, .020)
    def _bl(s, col):
        k = ('bl', col)
        if k not in _mats:
            t = Sh('blush'); g = t('TexCoord').outputs['Generated']; v = t('VectorMath', {0: g, 1: (.5, .5, .5)}, operation='SUBTRACT').outputs[0]; d = t('VectorMath', {0: v}, operation='LENGTH').outputs['Value']; a = t.ramp(d, (.12, .62), (.5, 0.)); _mats[k] = t.done(t('MixShader', {0: a, 1: t('BsdfTransparent'), 2: t('BsdfDiffuse', {0: C_(col)})}))
        return _mats[k]
    # ---- 연기
    def show(s, objs, on):
        for o in objs:
            o.hide_render = not on
            for c in o.children_recursive: c.hide_render = not on
    def eye(s, kind='open', lid=None, slant=0.):
        """open·happy·shut, lid: 0(다 뜸)~1(감음), slant: +면 화난 눈 / -면 처진 눈"""
        for k, L in s.eyesets.items(): s.show(L, k == kind)
        for q, p in s.lids.items():
            on = kind == 'open' and lid is not None; s.show([p], on); p.rotation_euler = (rad(lerp(-62, 78, lid or 0)), rad(q * slant), 0)
    def mouth(s, kind): [s.show(L, k == kind) for k, L in s.mouths.items()]
    def brow(s, ang=0., dz=0.):
        """ang: +면 화난 눈썹(안쪽이 내려감). None이면 숨김"""
        for q, p in s.brows.items(): s.show([p], ang is not None); p.rotation_euler = (0, rad(q * (ang or 0)) * 1., 0); p.location.z = p['z0'] + dz
    def arm(s, q, fwd=18., out=24., tw=0.): s.arms[q].rotation_euler = (rad(-fwd), rad(-q * out), rad(tw))
    def look(s, pitch=0., yaw=0., roll=0.): s.neck.rotation_euler = (rad(pitch), rad(roll), rad(yaw))
    def lean(s, x=0., y=0., z=0.): s.bod.rotation_euler = (rad(x), rad(y), rad(z))
    def squash(s, k=0.): s.bod.scale = (1 + k * .5, 1 + k * .5, 1 - k)
