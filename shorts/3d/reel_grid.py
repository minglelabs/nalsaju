"""'태어난 달 = ○○' 형식: 진열장 12칸을 박자마다 하나씩 훑는다."""
from stage import *
CTA = ['진짜 *내 성격 순위*는?', '*프로필 링크*에서 무료 확인']
INS = ['#8FD9BD', '#F48E84', '#84C4F0', '#62C4BC', '#FFBE80', '#FFDF82', '#98A9F4', '#F79FBF', '#A2D572', '#FFD050', '#FFA05A', '#A2DBF6']

def timeline(v, n=12, beat=BEAT, lead=None):
    """목소리 길이(v: say, close)에 맞춘 시간표"""
    T0 = round(max(v['say'] + .22, 2.0) * FPS) / FPS; T1 = T0 + n * beat; close = T1 + .42; total = close + v['close'] + 1.0; return dict(T0=T0, T1=T1, beat=beat, close=close, total=total, n=n)

def grid(v, title, labels, acts, names=W12, frame='#F6EEFF', wall='#C9AEF2', dot='#D6C1F7', ink='#1C0F33', hot='#6A14D1', insides=INS, tags=None, cta=CTA, look=None, dress=None, scale=.88, sink=-.02, sign=None, cab=None, lights=None, wide=None, badge=None):
    T = timeline(v); cb = Cabinet(frame, insides, labels, ink, badge or hot, tags=tags, **(cab or {})); C = []
    for i, nm in enumerate(names): x, z = cb.cell(i); c = getattr(cast, nm)(parent=cb.root, loc=(x, .04, z + sink), scale=scale); c.home = (x, .04, z + sink); c.i = i; C.append(c); [c.show([o], False) for o in c.feet.values()]
    if dress: dress(C, cb)
    sg = Sign(title, cta, 3.40, .98, **{**dict(board='#FFFFFF', ink=ink, hot=hot, loc=(0, -.42, cb.H + .64), size=.46, bsize=.40), **(sign or {})}); top = cb.H + .64 + .49; sh = cast.sheep(loc=(0, -.16, top - .50), scale=.80); sh.i = 0; hoof = [orb('hoof', (.075, .060, .050), clay('#F6D3B4'), None, (q * .30, -.47, top + .012)) for q in (-1, 1)]
    for q in (-1, 1): box('post', (.07, .07, .36), clay(hot), cb.root, (q * 1.25, -.36, cb.H + .12), .02)
    box('wall', (40, .2, 40), dots(wall, dot), None, (0, 2.6, 8), 0); box('floor', (40, 30, .2), clay(wall, .45, .3), None, (0, -9., -.20), 0); box('plinth', (cb.W + .34, 1.1, .14), clay(hot), cb.root, (0, 0, -.13), .03)
    (lights or std_lights)(cb); cam = camera(70, 2.2); ws = wide or dict(w=3.84, tz=2.52, up=.55)
    def view(w, x, z, up): d = (w / 2) / math.tan(math.atan(12 / 70)); return A(x, -d - .40, z + up), A(x, -.35, z), d
    def camat(t):
        """넓은 화면 ↔ 칸별 근접"""
        wl, wt, wd = view(ws['w'], 0, ws['tz'], ws['up'])
        def cell(i): x, z = cb.cell(i); return view(1.20, x, z + .50, .10)
        u = (t - T['T0']) / T['beat']
        if u < 0: a, b, k = (wl, wt, wd), (wl, wt, wd), 0
        elif u >= T['n']: a, b, k = cell(T['n'] - 1), (wl, wt, wd), sstep(0, .62, (u - T['n']) * T['beat'])
        else: i = int(u); a = cell(i - 1) if i else (wl, wt, wd); b = cell(i); k = ease((u - i) * T['beat'] / (.42 if i == 0 else .27))
        l, g, d = (p + (q - p) * k for p, q in zip(a, b)); br = .5 - .5 * math.cos(t * 1.1); return l + A(.05 * math.sin(t * .9), -.10 * br if u < 0 else 0, .03 * math.sin(t * .7)), g, d
    def update(t):
        u = (t - T['T0']) / T['beat']; wideness = 1. if u < 0 else sstep(0, .5, (u - T['n']) * T['beat']) if u >= T['n'] else 0.; ai = int(clamp(u, 0, T['n'] - 1)); jolt = 0
        for i, c in enumerate(C):
            ti = T['T0'] + i * T['beat']
            if t < T['T0']: p = (t + .30 + .13 * (i * 5 % 4)) % 1.9
            elif t >= T['T1']: p = (t - T['T1'] + .13 * (i * 5 % 4)) % 1.9
            else: p = (t - ti + .04) if t >= ti - .04 else 99.
            c.active = u >= 0 and u < T['n'] and i == ai; r = acts[i](c, t, p); jolt += r if r and c.active else 0
        cb.light(ai, 1 - wideness); l, g, d = camat(t)
        if jolt: l = l + A(shake(t, 11, 1), 0, shake(t, 13, 2)) * jolt; g = g + A(shake(t, 11, 3), 0, shake(t, 13, 4)) * jolt
        aim(cam, l, g); cam.data.dof.focus_distance = d + .28; cam.data.dof.aperture_fstop = lerp(1.6, 5.0, wideness); f = back((t - T['T1'] - .18) / .55, 1.2) if t > T['T1'] + .18 else 0.; sg.flip(-180 * f); host(sh, hoof, t, top, (t - T['T1'] - .10) / .75)
    ev = [(T['T0'] + i * T['beat'], 'hit%d' % i) for i in range(T['n'])] + [(T['T1'], 'whoosh'), (T['T1'] + .20, 'flip')]
    return dict(T=T, look=look or dict(exposure=.30, view='Khronos PBR Neutral', look=None), update=update, events=ev, cab=cb, cast=C, cam=cam, sign=sg)
def host(s, hoof, t, top, u):
    """간판 위로 고개를 내민 양. 간판이 뒤집힐 때는 폴짝 뛴다"""
    j = math.sin(math.pi * clamp(u)) if 0 < u < 1 else 0.; s.root.location.z = top - .50 + .012 * math.sin(t * 2.4) + .42 * j; s.look(6 - 14 * j, 12 * math.sin(t * .9), 6 * math.sin(t * 1.3)); s.eye('happy' if u > .2 or (t * .9) % 2.7 < .10 else 'open'); s.mouth('open' if u > .1 else 'w')
    for q in (-1, 1): s.ears[q].rotation_euler.y = rad(q * (8 * math.sin(t * 3.1) - 34 * j)); s.arm(q, 150, 10)
    for o in hoof: o.location.z = top + .012 + .42 * j
def std_lights(cb):
    area((-3.6, -7.5, 7.2), (0, 0, 2.3), 3.6, 900, '#FFF0DC'); area((4.6, -6.0, 3.0), (0, 0, 2.), 3.4, 260, '#DDE6FF'); area((0, 1.6, 7.6), (0, .6, 3.6), 2.6, 260, '#FFE3D0'); world('#EFE6FF', '#BFA8E8', .55)
