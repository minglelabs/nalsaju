// '내 2027년 열두 달' 릴스 3편(2026-12-25~). 서비스가 무료로 보여 주는 달 날씨를 영상에서 그대로 보여 준다.
// 흐름: [첫 화면 → 장면마다 말 한마디 → 폰에 생일을 넣으면 열두 달 날씨가 나오는 안내]. 장면 i는 T.at[i]에 시작한다(time.mjs).
// O 맑음(기회) · - 구름(평온) · X 비(주의). 날씨 줄은 engine/saju.mjs가 태어난 시간 없이 계산한 실제 결과이고 2월부터 다음 해 1월 순서다.
'use strict';
const Y_MO = [2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 1], SKY = { d940225: 'OO-X-OX-OO-X', d941005: '-XOO-XOOX--O', d980727: 'OO-XOOX-O--X' };
const WBG = { O: '#FFE58A', '-': '#E6EEF6', X: '#B3C2E6' };

// ---- 날씨 그림(반지름 100 안팎). 얼굴이 있어서 작은 칸에서도 좋은 달·쉬는 달·조심할 달이 바로 읽힌다
const blob = (C, y1, n = 72) => Array.from({ length: n }, (_, i) => { const a = i / n * TAU, c = Math.cos(a), s = Math.sin(a); let r = 0; for (const [x, y, R_] of C) { const b = x * c + y * s, q = R_ * R_ - (x * x + y * y - b * b); if (q > 0) r = Math.max(r, b + Math.sqrt(q)); } return [c * r, Math.min(s * r, y1)]; });
const CLD = blob([[0, 0, 74], [-78, 22, 50], [82, 20, 54], [-32, -34, 60], [38, -28, 58]], 62);
function wface(m) {
  if (HALO) return;
  if (m === 'O') { for (const q of [-1, 1]) { L([[q * 27 - 12, -4], [q * 27, -17], [q * 27 + 12, -4]], { w: 9 }); D(ell(q * 48, 14, 13, 9), '#FF6F73', .65); } L([[-17, 13], [0, 29], [17, 13]], { w: 9 }); }
  if (m === '-') { for (const q of [-1, 1]) L([[q * 32 - 12, -4], [q * 32, 5], [q * 32 + 12, -4]], { w: 8 }); L([[-8, 25], [0, 29], [8, 25]], { w: 8 }); }
  if (m === 'X') { for (const q of [-1, 1]) { D(ell(q * 32, 6, 9, 11), INK); L([[q * 50, -20], [q * 18, -8]], { w: 9, raw: 1 }); } L([[-15, 40], [0, 28], [15, 40]], { w: 9 }); }
}
const wx = (m, x, y, s, t = 0) => at(x, y, s, 0, () => {
  if (m === 'O') { for (let i = 0; i < 10; i++) { const a = i / 10 * TAU + t * .7, f = (r, d) => [Math.cos(a + d) * r, Math.sin(a + d) * r]; S([f(84, -.17), f(122, 0), f(84, .17)], { f: '#FFAE2B', w: 8, sh: 0 }); } S(ell(0, 0, 72, 72), { f: '#FFDC3E', w: 11 }); }
  else { if (m === 'X') for (let i = 0; i < 4; i++) { const q = (t * 1.7 + h1(i + 2)) % 1; S(limb(-72 + i * 48, 66 + q * 40, -80 + i * 48, 92 + q * 40, 0, 7, 8), { f: '#5FB4F5', w: 7, sh: 0 }); } S(CLD, { f: m === 'X' ? '#8092BC' : '#fff', w: 11, sd: [-14, -18] }); }
  wface(m);
});
/** 열두 칸 날씨판. o: m(i) 칸 날씨, k(i) 칸 크기, z 그림 배율, g 칸 사이 */
function sky12(x0, y0, cw, ch, cols, t, o) {
  const G_ = o.g ?? 12, r = Math.min(cw, ch); for (let i = 0; i < 12; i++) { const k = o.k ? o.k(i) : 1; if (k <= 0) continue; const m = o.m(i); at(x0 + (i % cols) * (cw + G_) + cw / 2, y0 + Math.floor(i / cols) * (ch + G_) + ch / 2, k, 0, () => { S(rr(-cw / 2, -ch / 2, cw, ch, r * .17), { f: m === '?' ? '#7A45F0' : WBG[m], w: r * .045 + 3, sh: 0 }); if (m === '?') T0_('?', 0, ch * .16, r * .60, YEL); else wx(m, 0, ch * .17, r / 330 * (o.z || 1), t + i * .37); T0_(`${Y_MO[i]}월`, 0, -ch / 2 + r * .20, r * .27, m === '?' ? '#fff' : INK); }); }
}
const rainY = (t, x0 = -20, x1 = W + 20, y0 = 560, y1 = 1480, n = 26, c = '#A9C0F2') => { for (let i = 0; i < n; i++) { const x = lerp(x0, x1, h1(i * 1.7 + 1)), y = y0 + (h1(i + 3) * (y1 - y0) + t * 1500 * (.8 + .4 * h1(i + 8))) % (y1 - y0); L([[x, y], [x - 13, y + 66]], { w: 9, c, raw: 1 }); } };
const pill = (s, x, y, z, f = '#fff', c = INK, k = 1, r = 0) => { if (k <= 0) return; at(x, y, k, r, () => { g.font = `${z}px ${JUA}`; const w = g.measureText(s.replace(/\*/g, '')).width + z * 1.1; S(rr(-w / 2, -z * .78, w, z * 1.56, z * .74), { f, w: 10, sh: 0 }); T0_(s, 0, 0, z, c); }); };
const cap = (ls, p, o = {}) => ls.forEach((s, j) => tx(s, 540, (o.y || 326) + j * (o.g || 142), (o.z || 128), { hot: '#E8342C', mw: 990, sw: .22, sh: 'rgba(42,26,24,.22)', k: back((p + .05 - j * .08) / .17, 2), ...o.tx }));
const umb27 = (x, y, w, len, c, k, rot = 0) => { if (k <= 0) return; at(x, y, 1, rot, () => { L([[0, 26], [0, -len]], { w: 24, raw: 1, tap: 1 }); L([[0, 22], [0, -len]], { w: 10, raw: 1, tap: 1, c: '#D9E1EE' }); g.save(); g.translate(0, -len); g.scale(k, .35 + .65 * k); const h = w * .62, A = []; for (let i = 0; i <= 24; i++) { const a = PI + PI * i / 24; A.push([Math.cos(a) * w, Math.sin(a) * h]); } for (let j = 0; j < 4; j++) for (let i = 1; i <= 6; i++) A.push([w - 2 * w * (j + i / 6) / 4, -Math.sin(PI * i / 6) * h * .14]); S(A, { f: c, w: 14, clip: () => { for (const q of [-1, 1]) D(cr([[0, -h], [q * w * .30, -h * .72], [q * w * .5, 10], [0, 10], [q * w * .02, -h * .5]], true, 6), '#fff', .34); } }); S(ell(0, -h - 8, 15, 18), { f: c, w: 10, sh: 0 }); g.restore(); }); };
const chip = () => { at(540, 1560, 1, 0, () => { S(rr(-372, -40, 744, 80, 40), { f: '#fff', w: 8, sh: 0 }); T0_('saju.minglelabs.app', -345, 0, 44, VIO, { al: 'left' }); T0_('생일만 · 무료', 345, 0, 44, '#E8342C', { al: 'right' }); }); };

// ---- 안내: 오른쪽 폰에 생일을 넣으면 열두 달 날씨가 나오고, 왼쪽 양이 프로필 자리를 가리킨다. hi는 폰 아래에 크게 띄울 줄
function phone27(t, p, hi) {
  const D8 = '1998.07.27', n = Math.min(D8.length, Math.floor(clamp((p - .30) / .95) * D8.length + .001)), done = p > 1.5, q = p - 1.5;
  at(744, 1040, 1.02, 2.5 + Math.sin(t * 3) * 1, () => {
    S(rr(-262, -424, 524, 878, 62), { f: '#2B2540', w: 13 }); S(rr(-234, -386, 468, 800, 40), { f: '#FFFDF7', w: 0, l: null, sh: 0 });
    if (!done) { T0_('날사주', 0, -290, 68, VIO); T0_('생일만 넣기', 0, -184, 50, '#6B5D7D'); S(rr(-200, -130, 400, 116, 26), { f: '#F1EAFF', w: 8, sh: 0 }); T0_(D8.slice(0, n) + (p % .5 < .25 ? '|' : ''), 0, -71, 66); S(rr(-200, 22, 400, 112, 30), { f: p > 1.3 ? '#5A2BD0' : VIO, w: 8, sh: 0 }); T0_('무료로 보기', 0, 78, 60, '#fff'); T0_('가입 없이 바로', 0, 208, 44, '#9A8FB0'); }
    else { T0_('내 2027년', 0, -324, 62, VIO); sky12(-214, -272, 100, 106, 4, t, { g: 9, z: 1.12, m: (i) => SKY.d980727[i], k: (i) => back((q - i * .035) / .15) }); [['맑은 달', '#FFE58A'], ['조심할 달', '#B3C2E6']].forEach(([s, f], i) => { const k = back((q - .5 - i * .16) / .16, 2); if (k <= 0) return; at(0, 154 + i * 128, k * (i === hi ? 1.05 + .035 * Math.sin(t * 9) : 1), 0, () => { S(rr(-214, -54, 428, 108, 26), { f, w: 9, sh: 0 }); T0_(s, -190, 0, 56, INK, { al: 'left' }); T0_('?월', 190, 0, 78, '#E8342C', { al: 'right' }); }); }); }
  });
  critter('sheep', { t, x: 246, y: 1340, s: .90, lx: done ? .5 : .1, ly: done ? 0 : .4, eye: done ? 'star' : 'dot', mouth: done ? 'open' : 'smile', aL: 8, aR: done ? 150 : 96, ...(done ? hop(p, 0, 2) : {}), ear: Math.sin(t * 5) * 6, tail: Math.sin(t * 4) * 16 });
  const k = back((p - .12) / .2, 2.2), b = Math.abs(Math.sin(t * 5.5)) * 24; if (k > 0) { at(256, 1422, k, -2, () => { S(rr(-204, -58, 408, 116, 46), { f: YEL, w: 11, sh: 0 }); T0_('프로필은 여기', 0, 0, 62); }); arrowD(150, 1550 + b, k * .92); }
  if (done) for (let i = 0; i < 5; i++) spark(744 + Math.cos(i * 1.25 - .4) * 330, 1040 + Math.sin(i * 1.25 - .4) * 480, 34 + 14 * Math.sin(t * 9 + i * 2), YEL, 7);
}
/** 이야기형 릴스. rows[i] = { snd, draw(p 2칸 간격, t, q 원래 시간) } */
const story = (o) => ({
  beat: 3, n: o.rows.length, bgm: o.bgm, snd: o.rows.map((r) => r.snd), extra: (T) => [[T.T1 + .55, 'type'], [T.T1 + .95, 'type'], [T.T1 + 1.32, 'tap'], [T.T1 + 1.52, 'ding'], [T.T1 + 2.02, 'pop'], [T.T1 + 2.18, 'pop'], ...o.hsnd],
  draw(t, T) {
    const q = on2(t);
    if (t < T.T0) { o.hero(q, T); title(o.title, t, { z: o.z || [128, 118], y: [318, 470] }); chip(); }
    else if (t >= T.T1) { const p = t - T.T1; bg(VIO, '#8A5AF5', 'dots'); phone27(q, on2(p), o.hi); title(o.cta || ['여러분의 *2027년 열두 달*', '*프로필 링크*에서 무료 확인'], t, { z: [112, 104], k: back(p / .22, 2) }); }
    else { let i = 0; while (t >= T.at[i + 1]) i++; const p = t - T.at[i]; g.save(); o.rows[i].draw(on2(p), t, p); g.restore(); chip(); }
  },
});

// ================================================================ 1. 같은 띠인데 2027년이 다른 이유
// 94년 2월 25일생과 10월 5일생: 둘 다 개띠인데 3월은 왼쪽만 맑고 8월은 오른쪽만 맑다. 맑은 달이 하나도 안 겹친다.
function half2(mL, mR, t, k = 1) { // 화면을 반으로 나눠 왼쪽·오른쪽 날씨
  [[mL, 0], [mR, 1]].forEach(([m, i]) => { const x = i * 540, sunny = m === 'O'; g.save(); g.beginPath(); g.rect(x, 0, 540, H); g.clip(); g.fillStyle = sunny ? '#7FD3FF' : '#4A5A8C'; g.fillRect(x, 0, 540, H); if (sunny) { D(ell(x + 270, 760, 330, 330), '#B9E9FF'); D(ell(x + 270, 760, 230, 230), '#E9F8FF'); } D(rr(x - 30, 1330, 600, 700, 0), sunny ? '#93D871' : '#36436E'); if (!sunny) rainY(t, x - 10, x + 560, 560, 1460, 15, '#8FA8E0'); g.restore(); });
  L([[540, 545], [540, 1940]], { w: 18, c: '#fff', raw: 1, tap: 1 }); [[mL, 270], [mR, 810]].forEach(([m, x]) => wx(m, x, 748, 1.42 * k, t));
}
function pup(m, x, t, day) {
  const o = m === 'O'; shade(x, 1428, o ? 200 : 236); critter('dog', { t, s: 1.06, ...(o ? { x, y: 1428 - 46 * Math.abs(Math.sin(t * 6)), eye: 'happy', mouth: 'open', aL: 150, aR: 150, tail: Math.sin(t * 20) * 22, ear: 6 } : { x: x + shk(t, 1, 12) * 5, y: 1428, sy: .96, eye: 'tear', mouth: 'frown', brow: [-24, -16], ear: 34, aL: -30, aR: -30, al: 70, hc: '#DCE6FF' }), front: () => { S(rr(-140, -160, 280, 96, 26), { f: '#fff', w: 9, sh: 0 }); T0_('94년 개띠', 0, -112, 60); } });
  if (!o) { drop(x - 190, 1010 + (t * 190) % 90, 1.1); drop(x + 196, 1060 + (t * 160 + 40) % 90, 1); } pill(day, x, 1470, 50, '#FFF8E6');
}
const D94 = (s, x, y, z, n) => { g.font = `${z}px ${JUA}`; const w = g.measureText(s.slice(0, n)).width; if (!HALO) S(rr(x - 18, y - z * .62, w + 36, z * 1.24, 20), { f: YEL, w: 0, l: null, sh: 0 }); T0_(s.slice(0, n), x, y, z, INK, { al: 'left' }); T0_(s.slice(n), x + w, y, z, '#CFC6BA', { al: 'left' }); };
const FL1 = [1.72, 1.42]; // '팔월엔', '사주는'이 나오는 때
REELS['y27-same'] = story({
  title: ['*같은 띠*인데', '2027년이 *다른 이유*'], z: [156, 118], bgm: 'bouncy', hi: 0, hsnd: [[.35, 'rain', .7], [1.25, 'pop'], [1.3, 'whimper', .8], [2.2, 'rain', .6]],
  hero(t) { half2('O', 'X', t); pup('O', 270, t, '2월 25일생'); pup('X', 810, t, '10월 5일생'); bubble(['왜 나만?'], 786, 618, 84, { p: t - 1.25, rot: 3, tail: [1046, 950] }); },
  rows: [
    { snd: [[.05, 'pop'], [.12, 'ding', .5], [FL1[0] - .1, 'whoosh', .8], [FL1[0] + .06, 'pop'], [FL1[0] + .1, 'rain', .8]], draw(p, t) {
      const z = p - FL1[0], f = z > 0, a = Math.abs(z) < .13 ? Math.max(.05, Math.abs(z) / .13) : 1; half2(f ? 'X' : 'O', f ? 'O' : 'X', t, back((f ? z : p) / .2 + .1, 2)); pup(f ? 'X' : 'O', 270, t, '2월 25일생'); pup(f ? 'O' : 'X', 810, t, '10월 5일생');
      const k = back((p + .06) / .17, 2); g.save(); g.translate(540, 396); g.scale(k, k * a); S(rr(-250, -152, 500, 304, 34), { f: '#fff', w: 13, clip: () => D(rr(-260, -160, 520, 104, 0), '#E8453C') }); T0_('2027년', 0, -102, 72, '#fff'); T0_(f ? '8월' : '3월', 0, 52, 186, INK); for (const q of [-1, 1]) S(rr(q * 130 - 13, -182, 26, 62, 12), { f: '#fff', w: 8, sh: 0 }); g.restore();
    } },
    { snd: [[.05, 'pop'], [.3, 'pencil', .8], [FL1[1], 'ding', .7], [FL1[1] + .1, 'pencil', .8], [FL1[1] + .35, 'pencil', .8]], draw(p, t) {
      const z = p - FL1[1], f = z > 0; bg('#FFE3A8', '#FFD98C', 'dots'); cap(['띠는 *해만* 보고'], p, { y: 316, z: 124 }); if (f) cap(['사주는 *날까지* 봐요'], z, { y: 462, z: 124 });
      const card = (y, s, c, k, n, r) => { if (k > 0) at(540, y, k, r, () => { S(rr(-470, -98, 940, 196, 40), { f: '#fff', w: 12 }); S(rr(-440, -66, 270, 132, 36), { f: c, w: 9, sh: 0 }); T0_(s, -305, 0, 96, '#fff'); D94('1994.10.05', -136, 0, 118, n); }); };
      card(668, '띠', '#8B93A7', back((p + .02) / .18, 1.8), Math.round(4 * clamp((p - .2) / .3)), -1); card(894, '사주', VIO, back(z / .18, 1.8), Math.round(10 * clamp((z - .1) / .6)), 1);
      critter('sheep', { t, x: 540, s: .82, lx: f ? .2 : -.2, ly: -.8, eye: f ? 'star' : 'dot', mouth: f ? 'open' : 'smile', aL: 60, aR: 146, y: 1480 - (f ? 30 * Math.abs(Math.sin(PI * 2 * z)) : 0), ear: Math.sin(t * 6) * 6, front: () => { const [x, y] = hd('sheep', 1, 146); P.lens(x + 34, y - 62, .82, 28); } });
    } },
    { snd: [[.05, 'pop'], [.3, 'tick'], [.5, 'tick'], [.7, 'tick'], [.9, 'tick'], [1.1, 'tick'], [1.75, 'slam', .8]], draw(p, t) {
      bg('#3E4BC2', '#4D5BD0', 'dots'); title(['맑은 달이 *하나도*', '*안 겹쳐요*'], t, { z: [118, 132], y: [300, 440], k: back((p + .05) / .18, 2) });
      const y0 = 622, h = 71; [['2월 25일생', 262], ['10월 5일생', 818]].forEach(([s, x]) => pill(s, x, 560, 50, '#FFF8E6', INK, back((p - .05) / .16)));
      for (let i = 0; i < 12; i++) { const k = back((p - .16 - i * .085) / .15), y = y0 + i * h + h / 2; if (k <= 0) continue; [[SKY.d940225[i], 262], [SKY.d941005[i], 818]].forEach(([m, x]) => at(x, y, k, 0, () => { S(rr(-196, -31, 392, 62, 24), { f: m === 'O' ? YEL : m === 'X' ? '#8494CF' : '#C9D2F0', w: m === 'O' ? 9 : 6, sh: 0 }); wx(m, 0, m === 'O' ? 0 : -4, m === 'O' ? .40 : .33, t + i); })); T0_(`${Y_MO[i]}월`, 540, y, 54 * Math.min(1, k), '#fff'); }
      const s = p - 1.75; if (s > 0) at(540, 1060, lerp(1.7, 1, ease(s / .10)), -9, () => { S(rr(-330, -104, 660, 208, 34), { f: '#E8342C', w: 14, sh: 0 }); S(rr(-306, -80, 612, 160, 22), { f: null, l: '#fff', w: 7, sh: 0 }); T0_('겹치는 달 *0개*', 0, 0, 104, '#fff', { hot: YEL }); });
    } },
  ],
});

// ================================================================ 2. 2027년 내 날씨 예보
REELS['y27-weather'] = story({
  title: ['2027년 *내 날씨 예보*', '맑은 달은 *몇 월?*'], z: [116, 132], bgm: 'dreamy', hi: 0, hsnd: [[.02, 'ding', .6], [.7, 'tick'], [.95, 'tick'], [1.2, 'tick'], [1.45, 'tick'], [1.7, 'tick'], [2.05, 'pop'], [2.35, 'pop'], [2.65, 'pop']],
  hero(t) {
    bg('#4FB3F2', '#63BFF6', 'dots'); S(rr(412, 566, 644, 934, 44), { f: '#2F6FC4', w: 14 }); sky12(434, 590, 191, 212, 3, t, { m: (i) => (t > 2 + i * .07 ? '?' : t < .55 ? SKY.d980727[i] : 'O-X'[Math.floor(h1(i * 7.3 + Math.floor(t * 7)) * 3)]), k: (i) => (t > 2 + i * .07 ? back((t - 2 - i * .07) / .14) : 1), g: 14, z: 1.28 });
    shade(196, 1476, 200); critter('cat', { t, x: 196, y: 1476, s: .96, lx: .4, eye: t > 2 ? 'wink' : 'happy', mouth: Math.floor(t * 7) % 2 ? 'open' : 'smile', aL: 150 + 8 * Math.sin(t * 7), aR: -40, tail: 0, ear: Math.sin(t * 6) * 4, front: (w, h) => { for (const q of [-1, 1]) S([[q * 8, -h * .395], [q * 60, -h * .435], [q * 60, -h * .352]], { f: '#E8453C', w: 9, sh: 0 }); S(ell(0, -h * .394, 17, 17), { f: '#E8453C', w: 8, sh: 0 }); P.mic(86, -214, 1.05, -20); } });
  },
  rows: [
    { snd: [[.02, 'pop'], [.95, 'ding', .8], [1.05, 'whoosh', .6], [1.2, 'pop']], draw(p, t) {
      const z = p - .95, f = z > 0; bg(f ? '#7FD3FF' : '#BFD0DE'); if (f) rays(860, 760, '#A6E2FF', 24, 230); D(rr(-20, 1330, 1120, 700, 0), f ? '#93D871' : '#A9BDB4'); wx(f ? 'O' : '-', 860, 760, f ? 1.5 * back(z / .2, 2) + .2 * bump(z * 2) : 1.3, t);
      shade(700, 1440, 230); const o = f ? ease(z / .2) : 0; // 먼지 쌓인 상자
      const by = 1452; if (f) for (let i = 0; i < 7; i++) { const a = -PI * (.18 + i * .107), r = 330 * ease(z / .5), x = 730 + Math.cos(a) * r * 1.05, y = by - 190 + Math.sin(a) * r + 150 * z * z; if (z < 1.6) [() => P.book(x, y, .62, i * 30 + z * 60, '#4D7BE0', '영어'), () => P.shoe(x, y, .66, i * 20 - z * 70), () => P.note(x, y, .9, z * 40), () => P.pen(x, y, .55, z * 120), () => P.camera(x, y, .5, z * 50), () => P.book(x, y, .56, -z * 80, '#F2A24D', '일기'), () => P.pot(x, y, .6, z * 40, 1)][i](); }
      S(rr(556, by - 236, 348, 236, 14), { f: '#D9A066', w: 13 }); D(rr(700, by - 232, 60, 228, 2), '#F1D6A8', .9); at(556 + (f ? -20 * o : 0), by - 236, 1, f ? -62 * o : 0, () => S(rr(-14, -46, 376, 60, 12), { f: '#E8B47C', w: 12 })); S(rr(588, by - 168, 284, 92, 14), { f: '#FFF8E6', w: 9, sh: 0 }); T0_('미뤄 둔 일', 730, by - 121, 62);
      if (!f) for (const [x, y, r] of [[600, by - 300, 26], [800, by - 296, 20], [860, by - 320, 14]]) D(ell(x, y, r * 1.5, r), '#fff', .7);
      critter('cat', { t, x: 296, y: 1440 - (f ? 60 * Math.abs(Math.sin(PI * 2 * z)) : 0), s: 1.06, lx: .8, ly: f ? 0 : .3, eye: f ? 'star' : 'half', mouth: f ? 'open' : 'flat', brow: f ? null : [4, 8], aL: f ? 140 : 14, aR: f ? 140 : 14, tail: f ? Math.sin(t * 14) * 26 : 0 }); if (f) sfx('시작!', 300, 760, 190, z - .06, { f: YEL, rot: -6 });
      cap(['미뤄 둔 일', '*시작하기 좋은 달*'], p, { z: 116 });
    } },
    { snd: [[.02, 'pop'], [.35, 'snore', .7], [1.15, 'snore', .7]], draw(p, t) {
      bg('#C6D8EA', '#D3E2F0', 'dots'); const y = Math.sin(p * 3.4) * 14; for (const [x, a, s] of [[150, 720, .8], [930, 660, .6]]) D(CLD.map(([u, v]) => [x + u * s * 1.4 + p * 26, a + v * s * 1.2]), '#fff', .8);
      at(540, 1300 + y, 3.35, 0, () => { S(CLD.map(([u, v]) => [u * 1.05, v * .8]), { f: '#fff', w: 4.2, sd: [-6, -8] }); }); critter('cat', { t, x: 540, y: 1262 + y, s: 1.12, sy: .97 + .03 * Math.sin(p * 5), eye: 'closed', mouth: 'smile', aL: 40, aR: 40, tail: 6, front: (w, h) => { S(rr(-w - 26, -h * .36, 2 * w + 52, h * .40, 60), { f: '#8FB4F5' }); for (const [a, b] of [[-130, -112], [-6, -76], [122, -118]]) D(ell(a, b, 20, 20), '#fff', .85); } }); at(540, 1404 + y, 1.75, 0, () => wface('-')); P.zzz(p, 740, 860); cap(['쉬어 가도', '*괜찮은 달*'], p, { z: 128 });
    } },
    { snd: [[.02, 'rain', .9], [.05, 'pop'], [1.1, 'whoosh', .7], [1.2, 'pop'], [1.3, 'rain', .7]], draw(p, t) {
      const z = p - 1.1, f = z > 0; bg('#5A6CA2'); D(rr(-20, 1360, 1120, 700, 0), '#43538A'); rainY(t, -20, 1100, 540, 1480, 30, '#9FB5EE'); wx('X', 870, 720, 1.35, t); shade(440, 1440, 250); const k = f ? back(z / .22, 1.8) : 0;
      critter('cat', { t, x: 430, y: 1440, s: 1.02, lx: f ? .1 : .5, eye: f ? 'closed' : 'glare', mouth: f ? 'smile' : 'flat', brow: f ? null : [20, 4], aL: f ? 160 : 24, aR: f ? 30 : 118 + 6 * Math.sin(t * 20), tail: f ? 10 : 30, hc: '#DCE6FF', behind: () => { const [x, y] = hd('cat', -1, 160); umb27(x, y, 350, 262, '#FF6B6B', k, 27); }, front: () => { const a = f ? 30 : 118, [x, y] = hd('cat', 1, a); at(x + (f ? 26 : 30), y - (f ? 12 : 60), f ? .8 : 1, f ? 14 : 8, () => { S(rr(-96, -64, 192, 128, 12), { f: '#FFFDF4', w: 10 }); L([[-90, -58], [0, 14], [90, -58]], { w: 8 }); T0_('사표', 0, 34, 54, '#E8342C'); }); } });
      if (f) bubble(['내일 다시', '생각할래'], 826, 1010, 82, { p: z - .1, tail: [610, 1120], rot: 4 }); cap(['큰 결정은', '*하루만 미루는 달*'], p, { z: 120 });
    } },
    { snd: [[.02, 'pop'], [.22, 'ding', .6], [.5, 'pop'], [.78, 'rain', .8]], draw(p, t) {
      bg('#FFD06B', '#FFC74F', 'dots'); cap(['하루 차이인데', '*10월 날씨가 달라요*'], p, { z: 116 }); [['O', '27일생'], ['-', '28일생'], ['X', '29일생']].forEach(([m, s], i) => { const x = 196 + i * 344, q = p - .16 - i * .26, k = back(q / .17, 2); S(rr(x - 162, 604, 324, 866, 40), { f: WBG[m], w: 11, sh: 0 }); if (k <= 0) return; if (m === 'X') { g.save(); g.beginPath(); g.rect(x - 156, 610, 312, 854); g.clip(); rainY(t, x - 150, x + 170, 800, 1440, 9, '#7E97D6'); g.restore(); } wx(m, x, 770, 1.02 * k, t); critter('cat', { t: t + i, x: x + (m === 'X' ? shk(t, 1, 12) * 4 : 0), y: 1300 - (m === 'O' ? 40 * Math.abs(Math.sin(t * 6)) : 0), s: .72, ...(m === 'O' ? { eye: 'happy', mouth: 'open', aL: 150, aR: 150 } : m === '-' ? { eye: 'closed', mouth: 'smile' } : { eye: 'tear', mouth: 'frown', brow: [-22, -14], aL: -30, aR: -30, al: 70 }) }); pill(s, x, 1392, 62, '#fff', INK, k); });
      pill('98년 7월', 540, 588, 54, VIO, '#fff', back((p - .1) / .16));
    } },
  ],
});

// ================================================================ 3. 딱 한 달만 조심한다면
const RB = (o) => critter('rabbit', o);
REELS['y27-careful'] = story({
  title: ['2027년 *딱 한 달만*', '조심한다면 *몇 월?*'], z: [124, 128], bgm: 'sneaky', hi: 1, cta: ['여러분의 *조심할 달*', '*프로필 링크*에서 무료 확인'], hsnd: [[.03, 'boom', .7], [.62, 'tick'], [.82, 'tick'], [1.02, 'tick'], [1.22, 'tick'], [1.42, 'tick'], [1.62, 'tick'], [1.82, 'tick'], [2.05, 'boom', .8], [2.1, 'whimper', .7]],
  hero(t) {
    const fl = t < .12 || (t > 2.05 && t < 2.2), sp = t > .6 && t < 2.05; bg(fl ? '#6E62D8' : '#4A3FA8', '#5548B8', 'dots'); rainY(t, -20, 1100, 560, 1480, 18, '#8F86E0');
    at(410, 1010, 1 + (t > 2.05 ? .10 * wig(t - 2.05, 3, 5) : 0), -4 + Math.sin(t * 2) * .8, () => { S(rr(-330, -330, 660, 700, 44), { f: '#fff', w: 15, clip: () => D(rr(-340, -340, 680, 168, 0), '#E8342C') }); T0_('2027년', 0, -246, 110, '#fff'); T0_(sp ? `${2 + Math.floor(t * 11) % 11}월` : '?월', -58, 92, sp ? 250 : 300, sp ? '#B9AFC9' : '#E8342C'); for (const q of [-1, 1]) S(rr(q * 190 - 17, -384, 34, 100, 16), { f: '#DCE3EE', w: 9, sh: 0 }); });
    wx('X', 856, 712, 1.62, t); RB({ t, x: 850 + shk(t, 1, 13) * 5, y: 1488, s: 1.02, lx: -.7, ly: -.3, eye: 'wide', mouth: 'wavy', brow: [-22, -14], ear: 16, aL: 118, aR: -30, hc: '#fff' }); drop(1036, 1040 + (t * 150) % 80, 1.1);
  },
  rows: [
    { snd: [[.02, 'pop'], [.2, 'type', .8], [.72, 'ping', .8], [1.32, 'low', .8], [1.36, 'whimper', .8]], draw(p, t) {
      const sent = p > .72, read = p > 1.32; bg('#2B2F63'); D(ell(150, 690, 66, 66), '#FFF2B8'); D(ell(178, 674, 58, 58), '#2B2F63'); D(rr(-20, 1370, 1120, 700, 0), '#3C4180'); if (read) jolt(t, 8 * Math.exp(-(p - 1.32) * 5));
      at(764, 1034, 1, 4, () => { S(rr(-250, -400, 500, 800, 60), { f: '#17142B', w: 13 }); S(rr(-222, -362, 444, 726, 38), { f: '#A9C4DC', w: 0, l: null, sh: 0 }); T0_('새벽 2:14', 0, -300, 58, '#4B5F78'); S(rr(-196, -220, 190, 92, 34), { f: '#fff', w: 7, sh: 0 }); T0_('…', -101, -190, 70); S(rr(-206, 260, 412, 84, 24), { f: '#fff', w: 7, sh: 0 }); if (!sent) T0_('자니?'.slice(0, Math.floor(clamp((p - .15) / .4) * 3 + .001)) + '|', -170, 302, 60, INK, { al: 'left' }); });
      if (sent) { const k = back((p - .72) / .16, 2.4); at(836, 1014, k, 4, () => { S(rr(-150, -76, 300, 152, 46), { f: '#FFE14D', w: 11, sh: 0 }); T0_('자니?', 0, 0, 104); }); if (!read) T0_('1', 654, 1046, 64, '#C98400'); else T0_('읽음', 616, 1046, 62 * back((p - 1.32) / .14, 2.4), '#E8342C'); }
      shade(236, 1440, 220); RB({ t, x: 236, y: 1440, s: 1.0, lx: .8, ...(read ? { eye: 'wide', mouth: 'o', brow: [-24, -16], aL: 150, aR: 150, ear: -14, x: 236 + shk(t, 1, 14) * 7 } : { eye: 'half', mouth: 'smirk', aR: 108, ear: 12 }), hc: '#A7A2F0' }); if (read) sfx('헉!', 420, 700, 190, p - 1.34, { f: YEL, rot: 6, gap: .02 });
      cap(['보내면 안 될 톡', '*보내기 쉬운 달*'], p, { z: 120 });
    } },
    { snd: [[.02, 'pop'], [.15, 'pencil'], [.4, 'pencil'], [1.12, 'swing', .9], [1.3, 'clonk'], [1.55, 'whimper', .7]], draw(p, t) {
      const z = p - 1.1, f = z > 0; fl(f ? '#FFB38A' : '#A9E3C8'); S(rr(70, 590, 940, 380, 34), { f: '#fff', w: 13 }); T0_('시작', 176, 660, 58, '#6B5D7D'); T0_('완성', 900, 660, 58, '#6B5D7D'); for (const x of [176, 900]) S(ell(x, 790, 34, 34), { f: x < 500 ? '#7BE08A' : '#FF6B6B', w: 10, sh: 0 });
      const a = clamp((p - .12) / .6), P0 = []; const N = 90; for (let i = 0; i <= N; i++) { const u = i / N, x = lerp(226, 226 + 610 * a, u), w = f ? Math.min(1, z / .35) : 0; P0.push([x + w * (Math.sin(u * 27) * 120 * bump(u) + Math.sin(u * 11 + 1) * 40 * bump(u)), 790 + w * (Math.cos(u * 23) * 118 * bump(u) + Math.sin(u * 41) * 40 * bump(u))]); }
      if (a > 0) { L(P0, { w: 26, raw: 1, tap: .9 }); L(P0, { w: 14, c: f ? '#E8342C' : '#2F9E63', raw: 1, tap: .9 }); if (!f && a >= 1) S([[828, 756], [868, 790], [828, 824]], { f: '#2F9E63', w: 9, sh: 0 }); }
      shade(540, 1440, 270); RB({ t, x: 540 + (f ? shk(t, 1, 10) * 5 : 0), y: 1440, s: 1.0, rot: f ? Math.sin(z * 9) * 5 : 0, ly: f ? 0 : -.6, eye: f ? 'swirl' : 'happy', mouth: f ? 'wavy' : 'smile', aL: f ? 40 : 60, aR: f ? 40 : 140, ear: f ? 22 : 0, front: (w, h) => { if (!f) { const [x, y] = hd('rabbit', 1, 140); P.pen(x + 14, y - 40, .8, 24, '#2F9E63'); } else for (let i = 0; i < 4; i++) { const k = clamp((z - .1 - i * .08) / .12); if (k <= 0) continue; const y = -h * (.20 + i * .15), Q = []; for (let j = 0; j <= 16; j++) { const u = j / 16 * k; Q.push([lerp(-w * 1.02, w * 1.02, i % 2 ? 1 - u : u), y + Math.sin(u * PI) * 40 + (i % 2 ? 1 : -1) * (u - .5) * 60]); } L(Q, { w: 27, raw: 1, tap: 1 }); L(Q, { w: 15, c: '#E8342C', raw: 1, tap: 1 }); } } }); if (f) sfx('꼬임!', 868, 1090, 150, z - .1, { f: YEL, rot: 8, gap: 0 });
      cap(['멀쩡하던 계획', '*꼬이기 쉬운 달*'], p, { z: 122 });
    } },
    { snd: [[.02, 'pop'], [.35, 'clonk', .7], [.55, 'coins'], [1.0, 'coins', .8], [1.05, 'whimper', .7]], draw(p, t) {
      const f = p > .45, z = p - .45, m = f ? .55 + .45 * Math.abs(Math.sin(z * 8)) : .08 * Math.abs(Math.sin(p * 20)); fl('#FFD98A'); const X = 350, Y = 1190 - (f ? 40 * Math.abs(Math.sin(z * 8)) : 0);
      shade(X, 1440, 280); at(X, Y, 1, Math.sin(t * 6) * 2, () => { for (const q of [-1, 1]) S(limb(q * 90, 170, q * 104, 236 + (1190 - Y), 0, 22, 26), { f: '#8A4B32', w: 11, sh: 0 }); S(rr(-240, -60, 480, 250, 46), { f: '#A9643C', w: 14 }); at(-236, -50, 1, 0, () => { g.save(); g.rotate(rad(-46 * m)); S(rr(0, -110, 476, 140, 44), { f: '#B9744A', w: 14 }); for (const q of [150, 318]) { S(ell(q, -112, 46, 46), { f: '#fff', w: 10, sh: 0 }); D(ell(q + 10, -106, 18, 20), INK); } for (let i = 0; i < 6; i++) S([[60 + i * 62, 22], [92 + i * 62, 22], [76 + i * 62, 54]], { f: '#fff', w: 7, sh: 0 }); g.restore(); }); S(rr(150, 30, 120, 66, 30), { f: '#D3905C', w: 10, sh: 0 }); D(ell(186, 63, 14, 14), '#FFE08A'); T0_('지갑', -60, 90, 84, '#FFE9C9'); });
      if (f) for (let i = 0; i < 9; i++) { const q = z - i * .13; if (q <= 0) continue; const a = -PI * (.30 + .32 * h1(i + 4)), v = 900 + 260 * h1(i), x = X + 40 + Math.cos(a) * v * q, y = Y - 80 + Math.sin(a) * v * q + 900 * q * q; if (y < 1480) i % 3 === 2 ? P.coin(x, y, 1.15, q * 200) : P.bill(x, y, 1.15, q * 240 * (i % 2 ? 1 : -1)); }
      RB({ t, x: 806 + (f ? shk(t, 2, 13) * 6 : 0), y: 1440, s: .96, lx: -.8, eye: f ? 'wide' : 'dot', mouth: f ? 'o' : 'smile', brow: f ? [-24, -14] : null, aL: f ? 112 : 30, aR: f ? 150 : 20, ear: f ? -12 : 6 }); if (f) bubble(['안 돼!!'], 836, 720, 100, { p: z - .12, spk: 1, rot: 6 });
      cap(['지갑이 먼저', '*열리기 쉬운 달*'], p, { z: 124 });
    } },
    { snd: [[.02, 'rain', .9], [.05, 'pop'], [1.0, 'whoosh', .7], [1.08, 'ding', .8]], draw(p, t) {
      const z = p - 1.0, f = z > 0; bg(f ? '#6C8FDB' : '#5A6CA2'); D(rr(-20, 1370, 1120, 700, 0), f ? '#5478C4' : '#43538A'); rainY(t, -20, 1100, 540, 1480, 30, '#B5C8F6'); if (!f) wx('X', 860, 700, 1.25, t); shade(540, 1440, 330); const k = f ? back(z / .22, 1.8) : 0;
      if (k > 0) D([[540 - 400 * k, 830], [540 + 400 * k, 830], [540 + 400 * k, 1368], [540 - 400 * k, 1368]], '#6C8FDB', 1); umb27(548, 1210, 452, 384, '#FFCF3F', k); critter('sheep', { t, x: 742, y: 1440, s: .94, lx: -.6, eye: f ? 'happy' : 'dot', mouth: f ? 'open' : 'smile', aL: f ? 158 : 40, aR: 20, ear: Math.sin(t * 5) * 6 });
      RB({ t, x: 330, y: 1440, s: .94, lx: .6, eye: f ? 'happy' : 'tear', mouth: f ? 'smile' : 'frown', brow: f ? null : [-22, -14], aL: f ? 22 : -30, aR: f ? 96 : -30, ear: f ? 6 : 22, ...(f ? {} : { x: 330 + shk(t, 1, 12) * 5 }) }); if (f) sfx('뽀송~', 770, 900, 120, z - .15, { f: '#fff', rot: 4, gap: .02 }); cap(['미리 알면', '*우산 하나면 끝*'], p, { z: 128 });
    } },
  ],
});
