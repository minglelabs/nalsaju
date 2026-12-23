"""릴스 목록: 이름 → 장면 만들기 함수(v: 목소리 길이)"""
from reel_grid import *; from props import *

def rest(c, t, p, breathe=.012):
    """가만히 있을 때의 기본 자세"""
    b = math.sin(t * 2.6 + c.i * 1.3); c.root.location = c.home; c.root.rotation_euler = (0, 0, 0); c.squash(breathe * b); c.lean(0, 1.2 * math.sin(t * 1.7 + c.i)); c.look(0, 0, 2.2 * math.sin(t * 1.9 + c.i * 2)); c.neck.location.z = .49; c.neck.scale = (1, 1, 1); c.eye('open')
    for q in c.arms: c.arm(q, 18, 24)
def blink(c, t):
    """가끔 눈 깜빡"""
    k = (t * 1.0 + c.i * .37) % 2.6
    if k < .09: c.eye('shut')

# ---------------------------------------------------------------- 화났을 때 나오는 동물
def a_bear(c, t, p):
    rest(c, t, p); k = pulse(p, .10, .75, .25); c.brow(20, -.012); c.eye('open', .18, 14); c.mouth('roar' if k > .4 else 'frown'); c.look(-14 * k, 0, 4 * shake(t, 6) * k); c.neck.scale = (1 + .07 * k,) * 3; c.root.location.z += .055 * k
    for q in (-1, 1): c.arm(q, lerp(22, 30, k), lerp(20, 148, k) + 6 * k * shake(t, 5, q))
    return .020 * k * (p < .5)
def a_cat(c, t, p):
    rest(c, t, p); k = back(p / .34, 1.2) if p < 50 else 1.; k = max(0., min(1.06, k)); c.root.rotation_euler.z = rad(152 * k); c.look(4, -62 * k - 4 * math.sin(t * 2), 0); c.eye('open', .40, 8); c.brow(8); c.mouth('flat'); c.x['tail'].rotation_euler = (0, rad(26 * math.sin(t * 5.2)), rad(16 * math.sin(t * 5.2)))
def a_dog(c, t, p):
    rest(c, t, p); b = p < .30; bark = abs(math.sin(p * 21)) if b else 0.; s_ = sstep(.32, .46, p); c.mouth('big' if b and bark > .35 else 'w'); c.brow(lerp(20, -20, s_), .006 * s_); c.eye('open', .14 if b else .20, lerp(14, -20, s_)); c.look(lerp(-10 * bark, 13, s_), 0, lerp(0, 9, s_)); c.root.location.y -= .10 * bark; c.squash(-.05 * bark + .03 * s_); c.root.location.z -= .02 * s_
    for q in (-1, 1): c.arm(q, lerp(26, 72, s_), lerp(26, -22, s_)); c.ears[q].rotation_euler = (0, rad(q * (-26 * bark + 10 * s_)), 0)
    c.x['tail'].rotation_euler.y = rad(20 * math.sin(t * 11) * (1 - s_)); return .012 * bark
def a_squirrel(c, t, p):
    rest(c, t, p); k = 1.; c.root.location.x += .013 * shake(t, 12, 1); c.root.location.z += .006 * shake(t, 13, 2); c.brow(24, -.014); c.eye('open', .22, 17); c.mouth('wavy'); c.look(5, 0, 2.5 * shake(t, 11, 4)); c.head.scale = (1.03 + .015 * math.sin(t * 40), 1.03, 1.); c.show([c.x['teeth']], False)
    for q in (-1, 1): c.arm(q, 84 + 5 * shake(t, 12, q), -14)
    c.x['tail'].rotation_euler = (rad(-6 + 3 * shake(t, 12)), rad(20), 0)
def a_turtle(c, t, p):
    rest(c, t, p); k = pulse(p, .12, .95, .55) if p < 50 else 0.; c.neck.location.z = lerp(.50, .265, k); c.neck.location.y = lerp(0, .06, k); c.neck.scale = (lerp(1, .80, k),) * 3; c.brow(6); c.eye('open', lerp(.12, .50, k), 6); c.mouth('flat'); c.look(lerp(0, 4, k), 14 * math.sin(t * 3.) * k, 0)
    for q in (-1, 1): c.arm(q, 20 + 40 * k, 30 - 40 * k); c.arms[q].scale = (lerp(1, .55, k),) * 3
def a_parrot(c, t, p):
    rest(c, t, p); c.x['jaw'].rotation_euler.x = rad(26 * abs(math.sin(t * 17))); c.look(5 * math.sin(t * 17), 9 * math.sin(t * 5.1), 9 * math.sin(t * 6.3)); c.eye('open', .16, 12); c.brow(15); c.squash(.022 * math.sin(t * 17))
    for q in (-1, 1): c.arm(q, 34 + 30 * math.sin(t * 9 + q), 46 + 22 * math.sin(t * 9 + q))
    for j, b in enumerate(c.words): u = (t * 1.9 + j / 3) % 1; b.scale = (max(.001, back(u / .25) * (1 - sstep(.75, 1, u))),) * 3; b.location = (b['x'] + .03 * math.sin(t * 5 + j), -.20, b['z'] + .13 * u)
def a_lion(c, t, p):
    rest(c, t, p); k = pulse(p, .09, .80, .30); c.mouth('roar' if k > .35 else 'flat'); c.eye('shut' if k < .35 else 'open', .20, 16); c.brow(22 * k + 6, -.010 * k); c.neck.scale = (1 + .13 * k,) * 3; c.x['mane'].scale = (1 + .10 * k + .012 * shake(t, 9) * k,) * 3; c.look(-9 * k, 0, 3 * shake(t, 8) * k); c.root.location.y -= .06 * k
    for q in (-1, 1): c.arm(q, 10 - 30 * k, 24 + 34 * k)
    return .042 * k * (p < .55)
def a_elephant(c, t, p):
    rest(c, t, p); c.eye('open', .42, 8); c.brow(9); c.mouth('flat'); k = min(1., back(p / .3)) if p < 50 else 1.; c.x['trunk'].rotation_euler = (rad(-34 - 34 * k + 3 * math.sin(t * 3)), 0, rad(5 * math.sin(t * 2.2))); c.look(2, -9, -3)
    for q in (-1, 1): c.ears[q].rotation_euler.z = rad(q * (12 * math.sin(t * 3.4))); c.arm(q, 34, 8)
def a_hedgehog(c, t, p):
    rest(c, t, p); k = pulse(p, .07, .85, .35); j = 1 + .10 * math.exp(-p * 9) * math.sin(p * 50) if p < 50 else 1; c.x['spikes'].scale = (lerp(.86, 1.24, k) * j,) * 3; c.brow(20, -.010); c.eye('open', .20, 15); c.mouth('frown'); c.squash(-.07 * k * math.exp(-p * 5)); c.look(3, 0, 3 * shake(t, 10) * k)
    for q in (-1, 1): c.arm(q, 44, -6)
    return .014 * k * (p < .25)
def a_snake(c, t, p):
    rest(c, t, p, 0.); k = sstep(0, .5, p) if p < 50 else 0.; c.eye('open', lerp(.26, .50, k), 13); c.brow(13, -.010); c.mouth('flat'); c.look(6 + 5 * k, 10 * math.sin(t * 1.3), 0); c.neck.location.y = -.10 * k; g = (t * 1.3) % 1; c.x['tongue'].scale = (1, max(.01, pulse(g, .05, .12, .05)) * (1 + .1 * shake(t, 14)), 1); c.show([c.x['tongue']], g < .24)
def a_wolf(c, t, p):
    rest(c, t, p); k = 1. if p < 1.25 else 0.; c.eye('glow' if k and p > .10 else 'shut' if p < .10 else 'open', None if k and p < .10 else .22, 16); c.brow(18, -.010); c.mouth('teeth' if 'teeth' in c.mouths else 'flat'); c.look(9, 0, 0); c.glowk = k * sstep(.06, .2, p) if p < 50 else 0.
    for q in (-1, 1): c.arm(q, 14, 18)
def a_penguin(c, t, p):
    rest(c, t, p); w = math.sin(t * 9.5); c.root.location.x += .10 * math.sin(t * 1.55); c.root.location.z += .022 * abs(math.cos(t * 9.5)); c.root.rotation_euler = (0, rad(9 * w), rad(24 * math.cos(t * 1.55))); c.brow(16); c.eye('open', .18, 10); c.look(0, -14 * math.cos(t * 1.55), -5 * w); c.arm(-1, 12, 34 + 14 * w); c.arm(1, 78, 6)
    for q in (-1, 1): c.feet[q].rotation_euler.x = rad(-16 * max(0, q * w))
A_ANGRY = [a_bear, a_cat, a_dog, a_squirrel, a_turtle, a_parrot, a_lion, a_elephant, a_hedgehog, a_snake, a_wolf, a_penguin]
def dress_angry(C, cb):
    P = C[5]; P.words = []
    for j, (w, x, z) in enumerate((('아니', -.40, .70), ('글쎄', .42, .62), ('내 말은', -.36, .40))): b = text(w, .105, clay('#E5463C', .6, .2, 0.), P.root, (x, -.2, z), .03, .006); b['x'] = x; b['z'] = z; P.words.append(b)
    m = memo(C[7].x['trunk'], ['3년 전', '그 일'], loc=(0, -.300, -.215), w=.27, h=.22, size=.074); m.rotation_euler = (rad(66), 0, 0); m.location = (0, -.29, -.19); bundle(C[11].hands[1], loc=(.02, -.03, .02)).rotation_euler = (rad(78), rad(-8), rad(8))
def grid_angry(v):
    R = grid(v, ['태어난 달로 보는', '*화났을 때* 나오는 동물'], ['건들면 곰', '말없이 등 돌림', '짖고 바로 미안', '혼자 부들부들', '등껍질로 쏙', '쉬지 않고 말함', '한 번에 포효', '평생 기억함', '온몸에 가시', '조용히 노려봄', '눈빛이 바뀜', '뒤뚱뒤뚱 가출'], A_ANGRY, dress=dress_angry); up = R['update']; W = R['cast'][10]; d, e = R['cab'].lights[10]; W.glowk = 0.
    def update(t): up(t); d.energy *= 1 - .88 * W.glowk; d.color = tuple(lerp(a, b, W.glowk) for a, b in zip(hx('#FFE9CF'), hx('#5B7BFF')))
    R['update'] = update; return R
REELS = {'grid-angry': grid_angry}
