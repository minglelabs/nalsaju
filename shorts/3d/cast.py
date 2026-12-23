"""출연진: 1~12월 동물 12마리 + 나머지 띠 9마리 + 진행자 양."""
from critter import *

def fib(n): i = np.arange(n) + .5; ph = np.arccos(1 - 2 * i / n); th = math.pi * (1 + 5 ** .5) * i; return np.stack([np.cos(th) * np.sin(ph), np.sin(th) * np.sin(ph), np.cos(ph)], -1)   # 공 표면에 고르게 뿌린 점
def blobs(P, C, r, k=.02):
    """공 여러 개를 부드럽게 합친 덩어리(양털, 갈기)"""
    out = np.empty(P.shape[:-1]); Q = P.reshape(-1, 3); o = out.reshape(-1); r = np.broadcast_to(np.asarray(r, float), (len(C),))
    for i in range(0, len(Q), 60000): d = np.linalg.norm(Q[i:i + 60000, None] - C[None], axis=-1) - r; m = d.min(1); o[i:i + 60000] = m - k * np.log(np.exp(-(d - m[:, None]) / k).sum(1))
    return o.reshape(P.shape[:-1])

def bear(parent=None, **k):
    s = Critter('bear', parent, **k); B, M = '#8C5735', '#EBCDA6'
    f = lambda P: U(base_head(P), (ball(ax(P), (.245, .03, .225), .108), .035), (ell(P, (0, -.27, -.085), (.125, .085, .085)), .05))
    s.add_head(f, B, [(lambda P: ell(P, (0, -.33, -.09), (.140, .13, .098)), M, .012), (lambda P: ell(ax(P), (.250, -.075, .228), (.066, .06, .066)), '#D79A78', .012)]); s.add_body(base_body, B, [(lambda P: ell(P, (0, -.20, .24), (.165, .10, .185)), M, .016)]); s.add_arms(B); s.add_feet(B)
    s.add_eyes(.142, .015, .047); s.add_nose(-.045, (.045, .030, .031)); s.add_mouths(-.108); s.add_brows(z=.115, col='#4A2814'); s.add_blush(); return s.finish()
def cat(parent=None, **k):
    s = Critter('cat', parent, **k); G, W = '#F2E9DC', '#FFFFFF'; ST = '#C98B57'
    ear = lambda P: np.maximum(ell(ax(P), (.215, .02, .245), (.105, .062, .19), rot('Y', 20)), -(P[..., 2] - .10))
    f = lambda P: U(base_head(P, (.365, .30, .285)), (ear(P), .03), (ell(ax(P), (.045, -.275, -.085), (.062, .05, .052)), .035))
    stripe = lambda P: np.minimum(ell(ax(P), (.0, -.10, .285), (.022, .22, .10)), ell(ax(P), (.085, -.10, .275), (.020, .22, .085), rot('Y', 14)))
    s.add_head(f, G, [(lambda P: ell(ax(P), (.20, .06, .22), (.21, .24, .17)), ST, .05), (stripe, '#9C6236', .010), (lambda P: ell(ax(P), (.222, -.06, .265), (.056, .05, .115), rot('Y', 20)), '#F3A9A0', .010), (lambda P: ell(P, (0, -.33, -.09), (.12, .14, .085)), W, .02)]); s.add_body(base_body, G, [(lambda P: ell(P, (0, .20, .32), (.30, .16, .26)), ST, .05)]); s.add_arms(G, W); s.add_feet(W)
    s.add_eyes(.150, .005, .052, white=None); s.add_nose(-.055, (.024, .018, .017), '#E8808A'); s.add_mouths(-.090, .055); s.add_brows(z=.112, col='#7A4A28'); s.add_blush(.235, -.070)
    for q in (-1, 1):
        for a in (-10, 6): c = onface(s.hf, [(q * .125, -.075)], .004)[0]; tube('wk', [c, c + A(q * .10, -.045, .10 * math.sin(rad(a))), c + A(q * .20, -.035, .22 * math.sin(rad(a)) - .012)], [.0030, .0024, .0008], gloss('#FFFFFF', .4, .2), s.head, 6)
    tl = node('tail', s.bod, (0, .16, .12)); s.x['tail'] = tl; s.part('tailm', lambda P: U(cap(P, (0, 0, 0), (0, .17, .06), .052, .046), (cap(P, (0, .17, .06), (0, .20, .30), .046, .042), .05)), G, (-.1, -.1, -.1), (.1, .32, .40), tl, ops=[(lambda P: -(P[..., 2] - .14), ST, .03)]); return s.finish()
def dog(parent=None, **k):
    s = Critter('dog', parent, **k); D, W = '#DDA35C', '#FFF6E8'
    ear = lambda P: ell(ax(P), (.315, -.02, .02), (.062, .095, .195), rot('Y', -16))
    f = lambda P: U(base_head(P, (.345, .31, .295)), (ell(P, (0, -.285, -.075), (.120, .10, .082)), .05))
    s.add_head(f, D, [(lambda P: ell(P, (0, -.30, -.10), (.155, .16, .125)), W, .016), (lambda P: ell(P, (0, -.25, .16), (.045, .20, .19)), W, .020)]); s.add_body(base_body, D, [(lambda P: ell(P, (0, -.20, .25), (.16, .11, .20)), W, .018)]); s.add_arms(D, W); s.add_feet(W)
    for q in (-1, 1): e = node('ear', s.head, (q * .265, .0, .205)); s.ears[q] = e; s.part('earm', lambda P, q=q: ell(P, (q * .045, 0, -.150), (.050, .090, .185), rot('Y', -q * 16)), '#9A6230', (-.2, -.15, -.38), (.2, .15, .08), e, fz=(.030, 9000))
    s.add_eyes(.138, .015, .049); s.add_nose(-.030, (.046, .032, .033)); s.add_mouths(-.100); s.add_brows(z=.112, col='#7A4A1E'); s.add_blush(.215, -.080)
    tl = node('tail', s.bod, (0, .17, .16)); s.x['tail'] = tl; s.part('tailm', lambda P: cap(P, (0, 0, 0), (0, .10, .16), .045, .032), D, (-.1, -.1, -.1), (.1, .2, .26), tl); return s.finish()

def squirrel(parent=None, **k):
    s = Critter('squirrel', parent, **k); O, W, K = '#C4713A', '#FFF1DC', '#5E3218'
    f = lambda P: U(base_head(P, (.345, .30, .29), (.185, -.12, -.115), (.185, .165, .155)), (ell(ax(P), (.215, .02, .255), (.066, .05, .092)), .03), (ell(P, (0, -.27, -.08), (.095, .07, .066)), .05))
    st = lambda x, w: (lambda P: ell(ax(P), (x, -.05, .24), (w, .30, .20)))
    s.add_head(f, O, [(lambda P: ell(ax(P), (.13, -.26, -.10), (.165, .16, .125)), W, .025), (st(.060, .024), W, .010), (st(0, .026), K, .010), (st(.118, .024), K, .010), (lambda P: ell(ax(P), (.215, -.045, .262), (.038, .04, .060)), '#F0B49A', .01)]); s.add_body(base_body, O, [(lambda P: ell(P, (0, -.20, .24), (.165, .10, .20)), W, .016)]); s.add_arms(O); s.add_feet(O)
    s.add_eyes(.140, .02, .050); s.add_nose(-.050, (.024, .019, .018)); s.add_mouths(-.090, .045); s.add_brows(z=.118, col=K); s.add_blush(.225, -.085); th = node('teeth', s.head); s.x['teeth'] = th
    for q in (-1, 1): c = onface(f, [(q * .012, -.112)], .012)[0]; box('t', (.021, .010, .030), gloss('#FFFDF4', .3, .3), th, tuple(c), .004)
    tl = node('tail', s.bod, (0, .17, .10)); s.x['tail'] = tl; g = lambda P: U(cap(P, (0, 0, 0), (0, .12, .20), .09, .15), (cap(P, (0, .12, .20), (0, .10, .52), .15, .17), .08), (cap(P, (0, .10, .52), (0, .26, .72), .16, .085), .08)); s.part('tailm', g, O, (-.26, -.16, -.14), (.26, .42, .92), tl, ops=[(lambda P: ell(P, (0, .10, .42), (.05, .5, .55)), K, .03)], fz=(.060, 30000), h=.02, flow=(0, .1, 1)); return s.finish()

def turtle(parent=None, **k):
    s = Critter('turtle', parent, **k); G, L, B = '#7DBB6A', '#CFE8A6', '#9A6A3C'
    f = lambda P: base_head(P, (.325, .30, .285), (.15, -.12, -.09), (.18, .16, .15)); s.add_head(f, G, [(lambda P: ell(P, (0, -.30, -.16), (.21, .16, .12)), L, .03), (lambda P: ball(ax(P), (.16, .06, .27), .055), '#5F9E52', .012), (lambda P: ball(P, (0, .02, .31), .060), '#5F9E52', .012)], fz=(.013, 60000)); s.add_body(base_body, L, fz=(.013, 26000))
    c = fib(46); c = c[c[:, 1] > -.25]; sh = lambda P: U(ell(P, (0, .10, .33), (.36, .22, .35)), (tor((P - A(0, 0, .33)) * A(1, 1, .98), (0, -.03, 0), .325, .042, 1), .03)); hexd = lambda P: np.partition(np.linalg.norm((P[:, None] - A(0, .10, .33)) / A(.36, .22, .35) - c[None], axis=-1), 1, axis=1)
    def seam(P): d = hexd(P); return d[:, 1] - d[:, 0] - .075
    s.part('shell', lambda P: sh(P), B, (-.44, -.16, -.10), (.44, .36, .74), s.bod, ops=[(lambda P: -seam(P), '#C99A5B', .03), (lambda P: tor(P - A(0, 0, .33), (0, -.03, 0), .325, .050, 1), '#E6C78E', .012)], fz=(.012, 60000), h=.018); s.add_arms(G, fz=(.012, 7000)); s.add_feet(G, fz=(.012, 3500))
    s.add_eyes(.155, .035, .050); s.add_mouths(-.075, .070, line=False); s.add_brows(z=.130, col='#3F6B36'); s.add_blush(.215, -.055); s.mouth('smile')
    for q in (-1, 1): orb('nos', .008, clay('#3F6B36'), s.head, tuple(onface(f, [(q * .022, -.025)], .012)[0]), 10)
    return s.finish()

def parrot(parent=None, **k):
    s = Critter('parrot', parent, **k); G, R, Y = '#3FAE5A', '#E5463C', '#F7B733'
    f = lambda P: base_head(P, (.330, .30, .305), (.15, -.12, -.10), (.17, .15, .15)); s.add_head(f, G, [(lambda P: ell(P, (0, -.16, .25), (.26, .26, .15)), R, .03), (lambda P: ell(ax(P), (.150, -.28, .0), (.098, .10, .098)), '#FFFDF5', .010)], fz=(.024, 70000), flow=(0, .5, -.9)); s.add_body(base_body, G, [(lambda P: ell(P, (0, -.20, .26), (.165, .11, .20)), Y, .03)])
    s.add_arms('#2F7FD6', '#1E57A8', r=.060, L=.215); s.add_feet('#8A8078', fz=None); s.add_eyes(.150, .0, .043); s.add_brows(z=.125, col='#7A1E18'); s.add_blush(.245, -.105)
    bk = gloss(Y, .3, .5); up = lambda P: smax(ell(P, (0, -.035, -.005), (.074, .125, .088)), -ell(P, (0, -.070, -.110), (.12, .13, .075)), .012); V, F = solid(up, (-.12, -.22, -.14), (.12, .12, .12), .008); b = node('beak', s.head, tuple(onface(f, [(0, -.055)])[0])); mesh('up', V, F, bk, None, b); j = node('jaw', b, (0, .02, -.045)); V, F = solid(lambda P: ell(P, (0, -.045, -.012), (.048, .070, .030)), (-.09, -.15, -.07), (.09, .06, .05), .007); mesh('lo', V, F, gloss('#D9922A', .35, .4), None, j); orb('tg', (.026, .045, .012), clay('#D9596A'), j, (0, -.040, .012)); s.x['jaw'] = j; s.x['beak'] = b
    for i, (x, h_, t_) in enumerate(((0, .20, 0), (-.055, .16, -18), (.055, .16, 18))): s.part('crest', lambda P: ell(P, (0, 0, h_ / 2), (.034, .030, h_ / 2)), (R, Y, Y)[i], (-.08, -.08, -.05), (.08, .08, h_ + .05), s.head, (x, -.02, .27), fz=(.018, 2500), rot_=(16, t_, 0))
    tl = node('tail', s.bod, (0, .16, .10)); s.x['tail'] = tl; s.part('tailm', lambda P: ell(P, (0, .14, -.02), (.09, .20, .035)), R, (-.14, -.1, -.1), (.14, .40, .08), tl, fz=(.018, 5000)); return s.finish()

def lion(parent=None, **k):
    s = Critter('lion', parent, **k); Y, M, W = '#E9AF4E', '#A5521F', '#FFF0D6'
    f = lambda P: U(base_head(P, (.315, .30, .280), (.150, -.12, -.095), (.165, .15, .14)), (ball(ax(P), (.235, .0, .235), .078), .02), (ell(ax(P), (.050, -.275, -.090), (.072, .066, .062)), .035))
    s.add_head(f, Y, [(lambda P: ell(ax(P), (.05, -.31, -.105), (.095, .09, .080)), W, .015), (lambda P: ell(ax(P), (.235, -.06, .240), (.046, .05, .046)), '#8A4A22', .012)]); s.add_body(base_body, Y, [(lambda P: ell(P, (0, -.20, .24), (.16, .10, .18)), W, .018)]); s.add_arms(Y); s.add_feet(Y)
    n = 15; an = np.linspace(0, 2 * math.pi, n, endpoint=False) + .1; C = np.stack([.315 * np.cos(an), .07 + .02 * np.cos(an * 3), .295 * np.sin(an) + .005], -1); s.x['mane'] = s.part('mane', lambda P: smax(blobs(P, C, .122, .030), -ell(P, (0, -.22, 0), (.262, .24, .238)), .03), M, (-.52, -.12, -.50), (.52, .30, .50), s.head, fz=(.070, 60000), h=.02, flow=(0, .4, -.5), ops=[(lambda P: np.hypot(P[..., 0], P[..., 2]) - .335, '#C06A2A', .04)])
    s.add_eyes(.130, .030, .046); s.add_nose(-.040, (.043, .028, .027), '#6A2E1C'); s.add_mouths(-.092, big=1.12); s.add_brows(x=.130, z=.122, col='#8A4216'); s.add_blush(.200, -.060); tl = node('tail', s.bod, (.10, .17, .14)); s.x['tail'] = tl; s.part('tailm', lambda P: cap(P, (0, 0, 0), (.12, .06, .22), .024, .022), Y, (-.1, -.1, -.1), (.3, .2, .42), tl); s.part('tuft', lambda P: ell(P, (.13, .065, .27), (.050, .05, .075)), M, (0, -.05, .14), (.26, .18, .40), tl, fz=(.045, 5000), flow=(0, 0, 1)); return s.finish()

def elephant(parent=None, **k):
    s = Critter('elephant', parent, **k); G, P_ = '#9FB3C8', '#F2B8BC'
    f = lambda P: U(base_head(P, (.335, .30, .30), (.15, -.10, -.10), (.18, .16, .15)), (ell(P, (0, -.27, -.05), (.090, .08, .090)), .06)); s.add_head(f, G, [(lambda P: ell(P, (0, -.05, .30), (.12, .14, .06)), '#B4C6D8', .05)], fz=(.014, 66000)); s.add_body(base_body, G, [(lambda P: ell(P, (0, -.20, .24), (.165, .10, .19)), '#C6D4E2', .03)], fz=(.014, 28000)); s.add_arms(G, r=.070, fz=(.013, 7000)); s.add_feet(G, r=(.090, .115, .06), fz=(.013, 3500))
    for q in (-1, 1): e = node('ear', s.head, (q * .285, .06, .06)); s.ears[q] = e; s.part('earm', lambda P, q=q: smax(ell(P, (q * .165, .0, -.01), (.205, .045, .235)), -ell(P, (q * .165, -.090, -.01), (.170, .060, .195)), .02), G, (-.45, -.12, -.32), (.45, .12, .30), e, ops=[(lambda P, q=q: ell(P, (q * .165, -.05, -.01), (.158, .06, .185)), P_, .014)], fz=(.012, 14000), rot_=(0, 0, q * -14))
    t = node('trunk', s.head, tuple(onface(f, [(0, -.055)])[0] + A(0, .03, 0))); s.x['trunk'] = t; pts = [(0, 0, 0), (0, -.085, -.050), (0, -.125, -.130), (0, -.145, -.205), (0, -.195, -.245), (0, -.250, -.225)]; rr = [.078, .068, .058, .050, .046, .043]
    def tr(P):
        d = cap(P, pts[0], pts[1], rr[0], rr[1])
        for i in range(1, 5): d = smin(d, cap(P, pts[i], pts[i + 1], rr[i], rr[i + 1]), .02)
        return d
    s.part('trunkm', tr, G, (-.12, -.34, -.34), (.12, .12, .12), t, ops=[(lambda P: np.sin(P[..., 2] * 95 + P[..., 1] * 40) * .010 + .012 + np.maximum(0, P[..., 2] + .03), '#8CA1B8', .012), (lambda P: ball(P, (0, -.292, -.215), .028), P_, .008)], fz=(.010, 9000), h=.010)
    for q in (-1, 1): lathe('tusk', [(.0, -.10), (.014, -.085), (.021, -.03), (.022, .02)], gloss('#FFF8E8', .3, .4), s.head, 16, tuple(onface(f, [(q * .115, -.115)], .0)[0])).rotation_euler = (rad(-38), rad(q * -10), 0)
    s.add_eyes(.160, .045, .044); s.add_brows(x=.160, z=.135, col='#5B6E86'); s.add_blush(.235, -.040); s.add_mouths(-.185, .050, line=False); s.mouth('smile'); return s.finish()

def hedgehog(parent=None, **k):
    s = Critter('hedgehog', parent, **k); W, B = '#F6DDBB', '#7A5234'
    f = lambda P: U(base_head(P, (.325, .29, .275), (.15, -.12, -.09), (.17, .15, .14)), (ell(P, (0, -.29, -.055), (.080, .115, .068)), .06), (ball(ax(P), (.245, -.06, .165), .060), .02)); s.add_head(f, W, [(lambda P: ell(ax(P), (.245, -.12, .168), (.036, .04, .036)), '#E9A08C', .01)], fz=(.020, 60000)); s.add_body(base_body, W); s.add_arms(W); s.add_feet(W)
    c = fib(330); hd = lambda c: (c[:, 1] > -.42 + .55 * (1 - np.clip((c[:, 2] + .35) / .9, 0, 1))) & (c[:, 2] > -.75); sp = node('spikes', s.head); s.x['spikes'] = sp; tops = clay(B, .6, .4); cc = c[hd(c)]; V, F, C, k0 = [], [], [], 0; rng = np.random.default_rng(4)
    for d in cc:
        d = d + rng.normal(size=3) * .05; d /= np.linalg.norm(d); b = d * A(.315, .285, .268); d2 = d + A(0, .25, .12); d2 /= np.linalg.norm(d2); u = np.cross(d2, A(.3, .1, .9)); u /= np.linalg.norm(u); w = np.cross(d2, u); L_ = .150 + .035 * rng.random()
        for rr_, t_ in ((.024, 0.), (.021, .35), (.012, .75), (.002, 1.)): V += [b + d2 * L_ * t_ + rr_ * (u * math.cos(a) + w * math.sin(a)) for a in np.linspace(0, 2 * math.pi, 7, endpoint=False)]; C += [lerp(A(*hx('#5A3820')), A(*hx('#E8C79A')), nss(.45, .95, t_))] * 7
        F += [[k0 + r_ * 7 + q, k0 + r_ * 7 + (q + 1) % 7, k0 + (r_ + 1) * 7 + (q + 1) % 7, k0 + (r_ + 1) * 7 + q] for r_ in range(3) for q in range(7)]; k0 += 28
    mesh('spk', np.array(V), F, felt(), np.array(C), sp); s.add_eyes(.130, .025, .048); s.nose = orb('nose', (.036, .030, .030), gloss(INK, .28, .5), s.head, tuple(onface(f, [(0, -.045)], .010)[0])); s.add_mouths(-.105, .050, line=False); s.mouth('smile'); s.add_brows(x=.130, z=.118, col='#5A3820'); s.add_blush(.200, -.055); return s.finish()

def snake(parent=None, **k):
    s = Critter('snake', parent, **k); G, L, D = '#8E6BC9', '#F4DB8B', '#6A48A6'
    f = lambda P: U(ell(P, (0, 0, .01), (.325, .30, .245)), (ell(ax(P), (.13, -.13, -.055), (.19, .18, .145)), .09)); s.add_head(f, G, [(lambda P: ell(P, (0, -.30, -.17), (.26, .22, .105)), L, .02), (lambda P: ell(P, (0, -.04, .27), (.075, .11, .06)), D, .012), (lambda P: ell(ax(P), (.185, .06, .215), (.065, .09, .06)), D, .012)], fz=(.012, 60000))
    co = [((0, .0, .085), .205, .092), ((0, .01, .235), .155, .086), ((0, .02, .370), .100, .080)]; g = lambda P: U(tor(P, *co[0]), (tor(P, *co[1]), .015), (tor(P, *co[2]), .015), (cap(P, (0, .02, .36), (0, 0, .56), .100, .095), .04), (cap(P, (.20, .02, .085), (.40, -.10, .10), .070, .026), .03)); s.add_body(g, G, [(lambda P: np.sin(np.arctan2(P[..., 1], P[..., 0]) * 9) * .03 + .006 + np.maximum(0, .30 - P[..., 2]) * 0, D, .012), (lambda P: ell(P, (0, -.10, .52), (.075, .08, .14)), L, .015)], hi=(.50, .45, .70), fz=(.012, 36000))
    s.arms = {}; s.add_eyes(.165, .040, .050, white=True, iris='#231436'); s.add_mouths(-.085, .120, line=False, r=.0095); s.mouth('smile'); s.add_brows(x=.165, z=.128, col=D); s.add_blush(.250, -.045)
    t = node('tongue', s.head, tuple(onface(f, [(0, -.105)], .0)[0])); s.x['tongue'] = t; m = clay('#E5485A', .5, 0.); tube('tg', [(0, .02, 0), (0, -.06, -.006), (0, -.105, -.014)], .010, m, t); [tube('tg', [(0, -.100, -.013), (q * .022, -.140, -.008), (q * .034, -.170, .002)], [.009, .007, .004], m, t) for q in (-1, 1)]
    for q in (-1, 1): orb('nos', .008, clay('#3B2562'), s.head, tuple(onface(f, [(q * .030, -.028)], .010)[0]), 10)
    return s.finish()

def wolf(parent=None, **k):
    s = Critter('wolf', parent, **k); G, W, D = '#6D7C93', '#F1F4F8', '#46536A'
    ear = lambda P: np.maximum(ell(ax(P), (.205, .02, .235), (.098, .060, .215), rot('Y', 12)), -(P[..., 2] - .08)); tuft = lambda P: U(ell(ax(P), (.300, -.02, -.085), (.105, .07, .055), rot('Y', 32)), (ell(ax(P), (.275, -.02, -.160), (.090, .06, .045), rot('Y', 48)), .02))
    f = lambda P: U(base_head(P, (.330, .29, .28), (.14, -.13, -.10), (.165, .15, .14)), (ear(P), .03), (ell(P, (0, -.300, -.080), (.088, .135, .070)), .05), (tuft(P), .03)); s.add_head(f, G, [(lambda P: ell(ax(P), (.150, -.24, -.115), (.200, .20, .110)), W, .025), (lambda P: ell(ax(P), (.105, -.27, .105), (.036, .08, .026)), W, .010), (lambda P: ell(P, (0, -.20, .24), (.040, .20, .13)), D, .02), (lambda P: ell(ax(P), (.212, -.055, .270), (.050, .05, .125), rot('Y', 12)), '#C9A9B0', .012)], fz=(.034, 78000)); s.add_body(base_body, G, [(lambda P: ell(P, (0, -.20, .30), (.165, .12, .20)), W, .025)], fz=(.036, 34000)); s.add_arms(G, W); s.add_feet(G)
    s.add_eyes(.138, .025, .048, white=True, iris='#2E3A52'); s.add_nose(-.050, (.040, .028, .028)); s.add_mouths(-.115, .055, big=1.12); s.add_brows(x=.138, z=.125, col=D)
    for q in (-1, 1): g = node('glow', s.eyes[q]); r = s.er; orb('gw', r, gloss('#FFE9A0', .2, .5), g); orb('gi', r * .64, glow('#FFB400', 2.6), g, (0, -r * .50, 0)); orb('gp', (r * .16, r * .2, r * .46), gloss(INK, .1, 1.), g, (0, -r * 1.02, 0)); s.eyesets.setdefault('glow', []).append(g)
    s.eye('open'); tl = node('tail', s.bod, (0, .17, .16)); s.x['tail'] = tl; s.part('tailm', lambda P: U(cap(P, (0, 0, 0), (.14, .14, .04), .05, .09), (cap(P, (.14, .14, .04), (.30, .18, .16), .09, .03), .05)), G, (-.12, -.12, -.14), (.42, .34, .30), tl, ops=[(lambda P: -(P[..., 0] - .21), W, .02)], fz=(.045, 14000), h=.016, flow=(1, 0, .4)); return s.finish()

def penguin(parent=None, **k):
    s = Critter('penguin', parent, **k); N, W, O = '#2B3A5C', '#FBFDFF', '#F59A2C'
    f = lambda P: base_head(P, (.335, .30, .30), (.15, -.11, -.10), (.18, .16, .15)); s.add_head(f, N, [(lambda P: U(ell(ax(P), (.120, -.26, .015), (.135, .17, .135)), (ell(P, (0, -.26, -.10), (.22, .18, .12)), .03)), W, .012)], fz=(.016, 70000)); s.add_body(lambda P: base_body(P, (.26, .22, .28), .26), N, [(lambda P: ell(P, (0, -.20, .25), (.195, .13, .225)), W, .014)], fz=(.016, 34000)); s.add_arms(N, r=.050, L=.225, at=(.225, -.01, .43), fz=(.014, 7000)); s.add_feet(O, at=(.105, -.12, .03), r=(.085, .115, .035), fz=None)
    for q in (-1, 1): s.arms[q].scale = (.62, 1.35, 1.)
    s.add_eyes(.140, .025, .046); s.add_brows(x=.140, z=.120, col=N); s.add_blush(.215, -.055); c = onface(f, [(0, -.045)], -.01)[0]; b = node('beak', s.head, tuple(c)); s.x['beak'] = b; V, F = solid(lambda P: ell(P, (0, -.030, 0), (.060, .072, .030)), (-.1, -.14, -.06), (.1, .06, .06), .008); mesh('bk', V, F, gloss(O, .35, .4), None, b); j = node('jaw', b, (0, .01, -.012)); V, F = solid(lambda P: ell(P, (0, -.026, -.010), (.044, .052, .018)), (-.1, -.12, -.05), (.1, .05, .04), .007); mesh('bk2', V, F, gloss('#D67A18', .35, .4), None, j); s.x['jaw'] = j; return s.finish()

def sheep(parent=None, scarf='#D8322E', **k):
    """진행자 양(2027년은 양의 해)"""
    s = Critter('sheep', parent, **k); W, F_, H = '#FFF6E6', '#F6D3B4', '#B98A5A'
    f = lambda P: U(ell(P, (0, -.045, -.030), (.285, .265, .250)), (ell(ax(P), (.13, -.17, -.115), (.140, .12, .115)), .08), (ell(P, (0, -.285, -.095), (.080, .06, .055)), .05)); s.add_head(f, F_, fz=(.012, 52000)); wool = dict(h=.018, flow=(0, 0, -.2))
    c = fib(74); c = c[(c[:, 2] > -.62) & ~((c[:, 1] < -.30) & (c[:, 2] < .50)) & ~((np.abs(c[:, 0]) > .62) & (c[:, 1] < -.05) & (c[:, 2] < .30))]; C = c * A(.300, .268, .285) + A(0, .035, .035); r = .092 + .014 * np.sin(np.arange(len(C)) * 2.4); s.part('wool', lambda P: blobs(P, C, r, .012), W, (-.50, -.42, -.40), (.50, .48, .50), s.head, fz=(.020, 60000), **wool)
    b = fib(52); b = b[b[:, 2] > -.80]; B = b * A(.215, .185, .225) + A(0, 0, .265); s.add_body(lambda P: smax(blobs(P, B, .078, .012), -(P[..., 2] - .035), .02), W, fz=(.020, 46000), h=.018); s.add_arms(W, F_, r=.060, fz=(.020, 8000)); s.add_feet(F_, at=(.105, -.075, .040), r=(.070, .095, .046), fz=(.010, 2500))
    for q in (-1, 1):
        e = node('ear', s.head, (q * .285, -.03, .055)); s.ears[q] = e; s.part('earm', lambda P, q=q: smax(ell(P, (q * .115, 0, -.030), (.140, .045, .072), rot('Y', q * 16)), -ell(P, (q * .125, -.060, -.034), (.100, .036, .046), rot('Y', q * 16)), .012), F_, (-.30, -.10, -.18), (.30, .10, .12), e, ops=[(lambda P, q=q: ell(P, (q * .125, -.045, -.034), (.095, .03, .042), rot('Y', q * 16)), '#F0A097', .010)], fz=(.010, 6000))
        t = np.linspace(0, 1, 26); a = 1.9 + t * 5.0; R_ = .078 * (1 - .55 * t); P = np.stack([q * (.265 + .045 * t + 0 * a), .015 + R_ * np.cos(a), .185 + R_ * np.sin(a)], -1); tube('horn', P, .040 * (1 - .72 * t) * (1 + .10 * np.sin(t * 60)), clay(H, .5, .6), s.head, 14)
    s.add_eyes(.128, -.030, .049); s.add_nose(-.085, (.026, .018, .017), '#E8808A'); s.add_mouths(-.120, .048); s.add_brows(x=.128, z=.068, col='#A9784A', w=.045); s.add_blush(.205, -.105, .046)
    if scarf: g = node('scarf', s.bod, (0, 0, .455)); s.x['scarf'] = g; V, F = solid(lambda P: U(tor(P * A(1, 1.12, 1), (0, 0, 0), .165, .048), (cap(P, (.085, -.175, -.01), (.115, -.215, -.150), .040, .046), .02)), (-.28, -.30, -.24), (.28, .26, .10), .013); mesh('scm', V, F, cloth(scarf, 60.), None, g); orb('bell', .034, gold(), g, (0, -.205, -.030)); orb('bs', (.020, .006, .006), gloss(INK), g, (0, -.236, -.042), 10)
    tl = node('tail', s.bod, (0, .20, .20)); s.x['tail'] = tl; s.part('tailm', lambda P: ball(P, (0, .03, 0), .060), W, (-.1, -.08, -.1), (.1, .14, .1), tl, fz=(.018, 3000)); return s.finish()
