"""릴스 소리: 음악·효과음을 직접 만들어 내레이션과 섞는다.  python3 audio.py <시간표.json> <출력.wav>"""
import sys, json, subprocess, numpy as np
from scipy.signal import lfilter, butter, sosfilt, fftconvolve
SR = 48000; R = np.random.default_rng(7); TAU = 2 * np.pi
tt = lambda d: np.arange(int(d * SR)) / SR
def bp(x, lo, hi, o=2): return sosfilt(butter(o, [lo, hi], 'band', fs=SR, output='sos'), x)
def lp(x, f, o=2): return sosfilt(butter(o, f, 'low', fs=SR, output='sos'), x)
def hp(x, f, o=2): return sosfilt(butter(o, f, 'high', fs=SR, output='sos'), x)
def ad(n, a=.004, k=8.): t = np.arange(n) / SR; return np.minimum(1, t / a) * np.exp(-k * np.maximum(0, t - a))
def sweep(f0, f1, d, c=1.): t = tt(d); f = f0 * (f1 / f0) ** ((t / d) ** c); return np.sin(TAU * np.cumsum(f) / SR)
def noise(d): return R.standard_normal(int(d * SR))
def saw(f, d): p = np.cumsum(np.broadcast_to(f, int(d * SR))) / SR; return 2 * (p % 1) - 1
N = {n: i for i, n in enumerate(['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'])}
hz = lambda s: 440 * 2 ** ((N[s[:-1]] + 12 * (int(s[-1]) + 1) - 69) / 12)
# ---------------------------------------------------------------- 악기
_C = {}
def memo(fn):
    def w(*a):
        k = (fn.__name__,) + a
        if k not in _C: _C[k] = fn(*a)
        return _C[k]
    return w
@memo
def uke(f, d=.42):
    n = int(SR / f); x = np.zeros(int(d * SR)); b = lp(R.standard_normal(n), 3800); x[:n] = b / np.abs(b).max(); a = np.zeros(n + 2); a[0] = 1; a[n] = a[n + 1] = -.4965; y = lfilter([1], a, x); return hp(y, 120) * np.minimum(1, (len(y) - np.arange(len(y))) / 900)
@memo
def mar(f, d=.55): t = tt(d); return (np.sin(TAU * f * t) * np.exp(-7.5 * t) + .32 * np.sin(TAU * 3.93 * f * t) * np.exp(-22 * t) + .10 * np.sin(TAU * 9.2 * f * t) * np.exp(-45 * t)) * np.minimum(1, t / .002)
@memo
def glo(f, d=1.3): t = tt(d); return (np.sin(TAU * f * t) * np.exp(-3.6 * t) + .4 * np.sin(TAU * 2.756 * f * t) * np.exp(-7 * t) + .2 * np.sin(TAU * 5.4 * f * t) * np.exp(-14 * t)) * np.minimum(1, t / .002)
@memo
def bass(f, d=.40): t = tt(d); return np.tanh(1.6 * (np.sin(TAU * f * t) + .35 * np.sin(TAU * 2 * f * t) * np.exp(-9 * t))) * np.exp(-4.5 * t) * np.minimum(1, t / .005) * np.minimum(1, (d - t) / .03)
@memo
def pizz(f, d=.30): t = tt(d); return (np.sin(TAU * f * t) + .5 * np.sin(TAU * 2 * f * t) * np.exp(-10 * t) + .25 * np.sin(TAU * 3 * f * t) * np.exp(-18 * t)) * np.exp(-11 * t) * np.minimum(1, t / .003)
@memo
def kick(): return sweep(130, 46, .22, .5) * ad(int(.22 * SR), .002, 14)
@memo
def snap(): return bp(noise(.10), 1500, 4200) * ad(int(.10 * SR), .001, 46) * 1.4
@memo
def clap(): x = np.zeros(int(.16 * SR)); [np.add.at(x, np.arange(int(o * SR), int(o * SR) + int(.1 * SR)), bp(noise(.1), 900, 3600) * ad(int(.1 * SR), .001, 40)) for o in (0, .011, .023)]; return x
@memo
def shk(): return hp(noise(.05), 6500) * ad(int(.05 * SR), .008, 60)
# ---------------------------------------------------------------- 효과음
def form(x, fs): return sum(bp(x, f * .86, f * 1.16, 1) * a for f, a in fs)
def boom(): d = .75; n = int(d * SR); return 1.3 * sweep(105, 36, d, .45) * ad(n, .002, 5.5) + .55 * lp(noise(d), 900) * ad(n, .001, 16) + .30 * hp(noise(d), 4200) * ad(n, .001, 7)
def growl(): d = .60; t = tt(d); f = 96 * (1 + .25 * np.exp(-9 * t)) * (1 + .03 * np.sin(TAU * 27 * t)); x = saw(f, d) + .5 * saw(f * 1.503, d) + .35 * noise(d); return 1.5 * form(np.tanh(x * 1.4), [(520, 1.), (1050, .8), (2500, .3)]) * (.62 + .38 * np.sin(TAU * 31 * t)) * np.minimum(1, t / .03) * np.exp(-3.2 * t)
def bark(): d = .17; t = tt(d); f = 520 * np.exp(-3.4 * t); x = saw(f, d) + .35 * noise(d); return 1.7 * form(x, [(780, 1.), (1350, .8), (2900, .3)]) * np.minimum(1, t / .008) * np.exp(-15 * np.maximum(0, t - .05))
def whimper(): d = .42; t = tt(d); f = (1250 - 900 * t) * (1 + .03 * np.sin(TAU * 11 * t)); return .5 * np.sin(TAU * np.cumsum(f) / SR) * np.sin(np.pi * np.minimum(1, t / d)) ** .7
def block(f=900, d=.07): t = tt(d); return (np.sin(TAU * f * t) + .5 * np.sin(TAU * f * 1.52 * t)) * np.exp(-60 * t)
def shiver(): x = np.zeros(int(1.0 * SR)); [np.add.at(x, np.arange(int(k * SR), int(k * SR) + int(.07 * SR)), block(760 + 260 * (i % 2)) * (.5 + .4 * R.random())) for i, k in enumerate(np.arange(.02, .90, .052))]; return x * .75
def talk():
    x = np.zeros(int(1.0 * SR)); V = [[(800, 1), (1250, .7)], [(480, 1), (1900, .5)], [(460, 1), (820, .8)], [(330, 1), (2300, .4)]]
    for i, k in enumerate(np.arange(0, .90, .078)): d = .075; t = tt(d); f = 330 * 2 ** (R.integers(0, 8) / 12) * (1 + .5 * t); y = form(saw(f, d), V[R.integers(4)] + [(3000, .2)]) * np.sin(np.pi * t / d) ** .6; j = int(k * SR); x[j:j + len(y)] += y
    return x * 1.7
def shing(): d = .7; t = tt(d); return .30 * sum(np.sin(TAU * f * t + i) * np.exp(-(4 + i * 1.6) * t) for i, f in enumerate((2093, 3410, 5130, 7290, 9100))) * np.minimum(1, t / .003) + .25 * hp(noise(d), 5000) * np.exp(-22 * t)
def cricket(): x = np.zeros(int(.34 * SR)); t = tt(.34); return .16 * np.sin(TAU * 4300 * t) * (np.sin(TAU * 27 * t) > 0) * ((t % .17) < .12)
def whoosh(): d = .30; n = noise(d); t = tt(d); k = np.sin(np.pi * t / d); return .9 * (bp(n, 350, 1200) * (1 - k) + bp(n, 1200, 4200) * k) * k ** 1.5
def ding(): x = np.zeros(int(1.6 * SR)); [np.add.at(x, np.arange(int(o * SR), int(o * SR) + len(glo(hz(k)))), glo(hz(k))) for k, o in (('C6', 0), ('E6', .07), ('G6', .14), ('C7', .21))]; return .42 * x
def sizzle(): d = .95; t = tt(d); return .55 * hp(noise(d), 3500) * (.55 + .45 * lp(np.abs(noise(d)), 14) * 1.3) * np.minimum(1, t / .05) * np.minimum(1, (d - t) / .15)
def snore(): d = .46; t = tt(d); return 1.1 * form(saw(78 + 14 * np.sin(np.pi * t / d), d) + .5 * noise(d), [(300, 1.), (700, .4)]) * np.sin(np.pi * t / d) ** 1.5
def slurp(): d = .34; t = tt(d); return .8 * bp(noise(d), 900, 2600) * (np.sin(TAU * 34 * t) > -.2) * np.sin(np.pi * t / d) + .25 * sweep(500, 1300, d) * np.sin(np.pi * t / d)
def cheer(): d = .75; t = tt(d); return .5 * form(sum(saw(f * (1 + .02 * np.sin(TAU * 5 * t + f)), d) for f in (262, 330, 392, 524)) * .4 + .5 * noise(d), [(750, 1.), (1300, .7), (2600, .3)]) * np.sin(np.pi * np.minimum(1, t / d)) ** .6
def clink(): return .5 * np.pad(sum(np.sin(TAU * f * tt(.5)) * np.exp(-(9 + i * 3) * tt(.5)) for i, f in enumerate((2637, 3951, 5919))), (0, 1)) * .8
def printer(): x = np.zeros(int(.6 * SR)); [np.add.at(x, np.arange(int(k * SR), int(k * SR) + int(.03 * SR)), bp(noise(.03), 1200, 3800) * ad(int(.03 * SR), .001, 90)) for k in np.arange(0, .55, .042)]; return x * .8
def crunch(): x = np.zeros(int(.3 * SR)); [np.add.at(x, np.arange(int(k * SR), int(k * SR) + int(.05 * SR)), bp(noise(.05), 1500, 6000) * ad(int(.05 * SR), .001, 80)) for k in (0, .06, .15)]; return x
def snip(): return .7 * np.pad(hp(noise(.05), 3500) * ad(int(.05 * SR), .001, 70), (0, int(.12 * SR))) + .7 * np.pad(hp(noise(.05), 2500) * ad(int(.05 * SR), .001, 60), (int(.09 * SR), int(.03 * SR)))
def slam(): d = .4; return 1.3 * sweep(150, 48, d, .4) * ad(int(d * SR), .001, 11) + .8 * lp(noise(d), 1800) * ad(int(d * SR), .001, 26)
def rewind(): d = .5; t = tt(d); return .5 * bp(saw(400 + 900 * t / d + 120 * np.sin(TAU * 18 * t), d), 700, 3200) * np.sin(np.pi * t / d) ** .5
def fanfare(): x = np.zeros(int(.8 * SR)); [np.add.at(x, np.arange(int(o * SR), int(o * SR) + int(l * SR)), lp(saw(hz(k), l) + saw(hz(k) * 1.005, l), 3200) * np.minimum(1, tt(l) / .01) * np.exp(-3 * tt(l))) for k, o, l in (('G4', 0, .1), ('C5', .1, .1), ('E5', .2, .1), ('G5', .3, .45))]; return .32 * x
def coins(): x = np.zeros(int(.8 * SR)); [np.add.at(x, np.arange(int(k * SR), int(k * SR) + int(.25 * SR)), .28 * sum(np.sin(TAU * f * (1 + .04 * (i % 3)) * tt(.25)) for f in (3200, 4870)) * np.exp(-22 * tt(.25))) for i, k in enumerate((0, .07, .13, .22, .29, .38, .47))]; return x
def rain(): d = .95; t = tt(d); return .30 * bp(noise(d), 1200, 7000) * np.minimum(1, t / .08) * np.minimum(1, (d - t) / .2)
def row(): d = .42; t = tt(d); return .8 * bp(noise(d), 300, 1500) * np.sin(np.pi * t / d) ** 2
def bell(): return .5 * np.pad(glo(hz('E6'), .9), (0, int(.38 * SR))) + .5 * np.pad(glo(hz('C6'), .9), (int(.38 * SR), 0))
FX = dict(coins=coins, rain=rain, row=row, bell=bell, sizzle=sizzle, snore=snore, slurp=slurp, cheer=cheer, clink=clink, print=printer, crunch=crunch, snip=snip, slam=slam, rewind=rewind, fanfare=fanfare, clapx=lambda: 1.0 * clap(), shutter=lambda: .8 * np.concatenate([block(1900, .05), hp(noise(.05), 2500) * ad(int(.05 * SR), .001, 60)]), ping=lambda: .5 * np.pad(mar(hz('E6'), .4), (0, int(.12 * SR))) + .5 * np.pad(mar(hz('A6'), .4), (int(.12 * SR), 0)), type=lambda: .5 * np.concatenate([np.concatenate([block(1300 + 200 * (i % 3), .03), np.zeros(int(.04 * SR))]) for i in range(5)]), boom=boom, growl=growl, bark=bark, whimper=whimper, shiver=shiver, talk=talk, shing=shing, cricket=cricket, whoosh=whoosh, ding=ding,
    poke=lambda: .8 * sweep(520, 1500, .07) * ad(int(.07 * SR), .002, 26), pop=lambda: .8 * sweep(380, 980, .06) * ad(int(.06 * SR), .002, 30), hmph=lambda: 1.1 * form(saw(np.linspace(330, 210, int(.18 * SR)), .18) + .3 * noise(.18), [(420, 1.), (1000, .4)]) * ad(int(.18 * SR), .02, 14),
    tap=lambda: .7 * block(420, .09), clonk=lambda: 1.0 * np.pad(block(560, .12), (0, int(.10 * SR))) + .9 * sweep(190, 80, .22) * ad(int(.22 * SR), .002, 18), swing=lambda: .16 * np.sin(TAU * np.cumsum(1700 + 260 * np.sin(TAU * 5.5 * tt(.36))) / SR) * np.sin(np.pi * tt(.36) / .36), pencil=lambda: .7 * np.concatenate([bp(noise(.05), 2600, 6200) * ad(int(.05 * SR), .01, 20), np.zeros(int(.02 * SR)), bp(noise(.09), 3000, 7000) * ad(int(.09 * SR), .01, 16)]),
    balloon=lambda: 1.2 * noise(.16) * ad(int(.16 * SR), .0008, 60) + .8 * sweep(260, 70, .16) * ad(int(.16 * SR), .001, 26), light=lambda: .8 * np.pad(block(240, .10), (0, 200)) + .5 * np.pad(hp(noise(.02), 2000) * ad(int(.02 * SR), .001, 160), (0, int(.10 * SR) + 200 - int(.02 * SR))), low=lambda: .9 * sweep(88, 55, .9) * ad(int(.9 * SR), .01, 3.2), glint=lambda: .22 * glo(hz('G7'), .7) + .16 * np.pad(glo(hz('C7'), .6), (0, int(.7 * SR) - int(.6 * SR))),
    step=lambda: .5 * sweep(620, 1050, .06) * ad(int(.06 * SR), .003, 28), step2=lambda: .5 * sweep(780, 1320, .06) * ad(int(.06 * SR), .003, 28), tick=lambda: .4 * block(1500, .04))
# ---------------------------------------------------------------- 음악. 한 박 .5초(120), 코드는 두 박마다
CH = dict(C='C4 E4 G4', Am='A3 C4 E4', F='A3 C4 F4', G='B3 D4 G4', Dm='A3 D4 F4', Em='B3 E4 G4', E='B3 E4 G#4', Bb='A#3 D4 F4', Gm='A#3 D4 G4', A='A3 C#4 E4', D='A3 D4 F#4'); RT = dict(C='C2', Am='A1', F='F2', G='G1', Dm='D2', Em='E2', E='E2', Bb='A#1', Gm='G1', A='A1', D='D2')
SG = dict(
    bouncy=dict(pre='C C C', ch='C Am F G C Am Dm G F G Am G', end='C C C C', mel=['E5 G5 - E5', 'C5 E5 - A5', 'A5 F5 - C5', 'D5 G5 - B4', 'E5 G5 C6 -', 'A5 E5 - C5', 'D5 F5 - A5', 'G5 - D5 B4', 'C5 F5 - A5', 'B5 G5 - D5', 'C6 A5 - E5', 'G5 A5 B5 -'], lead=mar),
    party=dict(pre='Am Am Am', ch='F G Am Am F G C C F G Am E', end='Am Am Am Am', mel=['A5 - A5 C6', 'B5 - G5 -', 'A5 E5 - C5', 'E5 - A5 -', 'F5 - A5 C6', 'B5 - D6 -', 'C6 G5 - E5', 'G5 - C6 -', 'A5 - F5 A5', 'B5 - G5 B5', 'C6 - A5 -', 'G#5 B5 E6 -'], lead=mar, four=1),
    sneaky=dict(pre='Am Am Am', ch='Am E Am E Dm Am E Am Dm Am E E', end='Am Am Am Am', mel=['A4 - C5 -', 'B4 - G#4 -', 'A4 C5 E5 -', 'D5 - B4 -', 'D5 F5 - D5', 'C5 E5 - C5', 'B4 - D5 -', 'C5 - A4 -', 'F5 - D5 -', 'E5 - C5 -', 'G#4 B4 D5 -', 'E5 - - -'], lead=pizz, soft=1),
    dreamy=dict(pre='F F F', ch='F G Em Am F G C C F G Em Am', end='C C C C', mel=['A5 C6 E6 C6', 'B5 D6 G6 D6', 'G5 B5 E6 B5', 'A5 C6 E6 C6', 'F5 A5 C6 A5', 'G5 B5 D6 B5', 'E5 G5 C6 G5', 'C6 E6 G6 E6', 'A5 C6 F6 C6', 'B5 D6 G6 D6', 'G5 B5 E6 B5', 'A5 C6 E6 -'], lead=glo, soft=1),
    old=dict(pre='Am Am Am', ch='Am Am G G Am Am Dm Am G G Am Am', end='Am Am Am Am', mel=['A4 C5 D5 E5', 'E5 - D5 C5', 'D5 - G4 A4', 'C5 D5 - -', 'E5 G5 A5 -', 'G5 E5 - D5', 'D5 - A5 G5', 'E5 - - C5', 'D5 E5 D5 C5', 'A4 - G4 -', 'A4 C5 E5 D5', 'C5 A4 - -'], lead=lambda f: uke(f, .7)))
def add(b, x, t, g=1., pan=0.):
    i = int(round(t * SR)); x = x[:max(0, b.shape[1] - i)]
    if i < 0 or not len(x): return
    b[0, i:i + len(x)] += x * g * np.sqrt(.5 * (1 - pan)) * 1.414; b[1, i:i + len(x)] += x * g * np.sqrt(.5 * (1 + pan)) * 1.414
def music(b, T, style):
    s = SG[style]; T0, n, total = T['T0'], T['n'], T['total']; q = .5; pre, ch, end = s['pre'].split(), s['ch'].split(), s['end'].split(); B = bar = T.get('bar') or 1.0; k0 = -int(np.ceil(T0 / bar)); soft = s.get('soft')
    for k in range(k0, int(np.ceil((total - T0) / bar)) + 1):
        t = T0 + k * bar; m = n / 12; body = 0 <= k < round(n * T['beat'] / B); c = ch[k % 12] if body else (pre[k % len(pre)] if k < 0 else end[0]); last = t + bar >= total - .05
        if t >= total: break
        if t + bar <= 0: continue
        for j, off in enumerate((0, .5 * B)):
            if t + off >= 0 and t + off < total: add(b, bass(hz(RT[c]) * (1.5 if j and not soft else 1)), t + off, .34 if body or not j else .26)
        for off in (.25 * B, .75 * B):
            if t + off >= 0 and t + off < total - .3:
                for i, nn in enumerate(CH[c].split()): add(b, uke(hz(nn)), t + off + i * .007, .13 if not soft else .07, -.25 + i * .2)
        if soft and t >= 0:
            for i, nn in enumerate(CH[c].split()): x = tt(1.05); add(b, np.sin(TAU * hz(nn) * x) * np.sin(np.pi * np.minimum(1, x / 1.05)) ** .5, t, .035, -.4 + i * .4)
        if body:
            for i, nn in enumerate(s['mel'][k % 12].split()):
                if nn != '-': add(b, s['lead'](hz(nn)), t + i * .25 * B, .20 if s['lead'] is not glo else .11, .22)
            for off in (0, .5 * B) if s.get('four') else (0,): add(b, kick(), t + off, .5 if not soft else .22)
            add(b, (clap if s.get('four') else snap)(), t + .5 * B, .26 if not soft else .10, .1)
        if t + .5 * B >= 0:
            for i in range(4):
                if 0 <= t + i * .25 * B < total - .4: add(b, shk(), t + i * .25 * B, (.10 if i % 2 else .055) * (1 if not soft else .5), -.3)
    e = T['total'] - .55
    for i, nn in enumerate(CH[end[0]].split()): add(b, uke(hz(nn), .9), e + i * .02, .2)
    add(b, bass(hz(RT[end[0]]), .5), e, .34)
def load(f): return np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', f, '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True, check=True).stdout, np.float32).astype(float)
def main(jf, out):
    J = json.load(open(jf)); T = J['T']; n = int(T['total'] * SR); mu = np.zeros((2, n)); fx = np.zeros((2, n)); vo = np.zeros((2, n)); music(mu, T, J.get('bgm', 'bouncy'))
    for t, name, *g in J['events']: add(fx, FX[name](), t, .36 * {'pop': .7}.get(name, 1.) * (g[0] if g else 1.), 0)
    duck = np.ones(n); sp = J.get('speech', [])
    for f, at in J['voice']:
        x = load(f); r = np.sqrt(np.mean(x[np.abs(x) > .02] ** 2)) if (np.abs(x) > .02).any() else .1; add(vo, x * (.17 / r), at); i, j = int((at - .12) * SR), int((at + len(x) / SR + .15) * SR); duck[max(0, i):min(n, j)] = .40
    k = int(.10 * SR); duck = np.convolve(np.pad(duck, (k, k), 'edge'), np.ones(k) / k, 'same')[k:-k]; ir = noise(.35) * np.exp(-14 * tt(.35)); ir /= np.sqrt((ir ** 2).sum()); wet = np.stack([fftconvolve(hp(c, 250), ir)[:n] for c in fx * .8 + mu * .5])
    m = mu * duck * .62 + fx * (.45 + .55 * duck) + wet * .10 * duck + vo; m *= np.minimum(1, (n - np.arange(n)) / (.25 * SR)); m = np.tanh(m * 1.15) / 1.02; subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', '2', '-i', '-', '-c:a', 'pcm_s16le', out], input=m.T.astype(np.float32).tobytes(), check=True)
    f = lambda x: 20 * np.log10(np.sqrt((x ** 2).mean()) + 1e-9); print('소리 %.1f초 음악 %.1fdB 효과 %.1fdB 말 %.1fdB' % (T['total'], f(mu * duck * .62), f(fx), f(vo)))
if __name__ == '__main__': main(*sys.argv[1:3])
