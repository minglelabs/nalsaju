// 숫자 캐릭터 0~9. 풍선처럼 통통한 숫자에 얼굴·팔·발이 달렸다. num(d, 자세) 원점은 발밑.
'use strict';
const NF = [[0, 4, 80, 1.55], [28, -76, 42, .98], [14, -206, 62, 1.12], [2, -208, 62, 1.12], [-4, 62, 66, 1.2], [30, -206, 60, 1.1], [10, 122, 80, 1.45], [0, -208, 60, 1.1], [0, -104, 72, 1.35], [-2, -82, 78, 1.45]], NA = [[-196, 40, 196, 40], [-10, 70, 72, 70], [-66, 128, 84, 40], [-70, 6, 168, 74], [-196, 116, 196, 116], [-150, -40, 176, 96], [-196, 40, 196, 110], [0, 20, 86, -30], [-172, 14, 172, 14], [-190, -40, 190, 0]], NC = ['#FF8FA3', '#FFB13D', '#86CC74', '#5FB9F0', '#B58CF0', '#FF9D5C', '#4FC3B0', '#F5CB3A', '#F27BB5', '#7D8CF5'], NW = [[-210, 210], [-150, 90], [-200, 200], [-190, 190], [-220, 220], [-200, 200], [-215, 215], [-210, 210], [-200, 200], [-205, 205]];
const NH = { 0: [[0, 18, 116, 176]], 4: [[-18, 40, 96, 96]], 6: [[12, 140, 112, 92]], 8: [[0, -100, 94, 74], [0, 146, 100, 76]], 9: [[-4, -76, 100, 92]] };
function num(d, p = {}) {
  p = { x: 540, y: 1440, s: 1, sx: 1, sy: 1, rot: 0, py: 0, lx: 0, ly: 0, eye: 'dot', mouth: 'smile', m: .8, brow: null, aL: 34, aR: 34, al: 104, blush: .6, st: [0, 0], ear: 0, ...p }; const c = p.c || NC[d], [fx, fy, e, fz] = NF[d], [x0, x1] = NW[d], sq = SEQ;
  const T = (w, col, f) => { g.font = `800px ${JUA}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round'; if (w) { g.lineWidth = w; g.strokeStyle = col; g.strokeText(d, 0, 0); } if (f) { g.fillStyle = f; g.fillText(d, 0, 0); } };
  const draw = () => {
    SEQ = 100; g.save(); g.translate(p.x, p.y); g.scale(p.s * p.sx, p.s * p.sy); g.translate(0, -352); g.translate(0, p.py); g.rotate(rad(p.rot)); g.translate(0, -p.py); if (p.behind) p.behind();
    if (p.feet !== false) [-1, 1].forEach((q, i) => S(ell((d === 1 ? 30 : d === 4 ? 60 : d === 7 ? -40 : 0) + q * (d === 1 || d === 4 || d === 7 ? 60 : 92) + p.st[i], 342, 50, 27), { f: dk(c, .86) }));
    const n = NA[d]; if (p.aL !== null) for (const [q, a, X, ay] of [[-1, p.aL, n[0], n[1]], [1, p.aR, n[2], n[3]]]) S(limb(X, ay, X + q * Math.sin(rad(a)) * p.al, ay + Math.cos(rad(a)) * p.al, q * .1, 27, 26), { f: c });
    g.save(); g.rotate(rad(shk(BF / 8, 3, 8) * .5)); if (HALO) T(136, HALO === 1 ? '#fff' : HALO); else { T(92, INK); for (const [x, y, a, b] of NH[d] || []) { g.fillStyle = dk(c, .99); g.fill(pth(ell(x, y, a, b))); } T(70, c, c); g.save(); g.globalCompositeOperation = 'source-atop'; g.restore(); for (const [x, y, a, b] of NH[d] || []) { g.fillStyle = '#fff'; g.globalAlpha = .30; g.fill(pth(ell(x, y, a * .92, b * .92))); g.globalAlpha = 1; } }
    g.restore(); if (!HALO) { const x = fx + p.lx * 14, y = fy + p.ly * 12; L([[x0 + (d === 1 ? 150 : d === 4 ? 210 : 34), d === 4 ? -160 : -150 + (d === 6 || d === 0 || d === 9 ? 0 : -66)], [x0 + (d === 1 ? 150 : d === 4 ? 190 : 24), d === 4 ? -130 : -110 + (d === 6 || d === 0 || d === 9 ? 0 : -66)]], { w: 22, c: '#fff', raw: 1 }); if (p.blush) for (const q of [-1, 1]) D(ell(x + q * (e + 38 * fz), y + 36 * fz, 24 * fz, 15 * fz), '#FF5F66', p.blush); g.save(); g.translate(x, y); g.scale(fz, fz); eyes(p.eye, 0, 0, e / fz, p); if (p.brow) brows(0, 0, e / fz, p.brow, p); if (p.mouth) mouths(p.mouth, 0, 46, p.m, p); g.restore(); }
    if (p.front) p.front(fx, fy); g.restore();
  };
  if (p.halo !== 0) { const b = BF; HALO = p.hc || 1; draw(); HALO = 0; BF = b; } draw(); SEQ = sq + 400;
}
/** 10칸 표 (2열 5줄): 왼쪽에 숫자 캐릭터, 오른쪽에 글자 */
function cells10(t, labels, pose, y0 = 566) {
  const cw = 484, ch = 210, gx = 14, gy = 13; for (let i = 0; i < 10; i++) { const x = 49 + (i % 2) * (cw + gx), y = y0 + Math.floor(i / 2) * (ch + gy), R_ = rr(x, y, cw, ch, 36), wv = bump(((t - .12 - i * .06) % 1.2) / .3); g.save(); if (t > .12) { g.translate(x + cw / 2, y + ch / 2); g.scale(1 + .045 * wv, 1 + .045 * wv); g.translate(-x - cw / 2, -y - ch / 2); } g.save(); g.clip(pth(R_)); g.fillStyle = MON[i]; g.fillRect(x, y, cw, ch); g.save(); g.translate(x + 96, y + ch - 14); g.scale(.268, .268); num(i, { x: 0, y: 0, t, ...pose(i, t) }); g.restore(); g.restore(); S(R_, { sh: 0, w: 10 }); const l = [].concat(labels[i]); l.forEach((s, j) => tx(s, x + 326, y + ch / 2 + (j - (l.length - 1) / 2) * 76, 66, { mw: 290, st: null })); g.restore(); }
}
function digits(o) {
  const B = o.beat || 1.25; return { beat: B, bar: B === 1.25 ? 1.25 : 1, n: 10, bgm: o.bgm, snd: o.rows.map((r) => r.snd), draw(t, T) {
    const u = (t - T.T0) / B, i = Math.floor(u), e = i >= 10; if (u < 0 || e) { const q = e ? t - T.T1 : t; bg(o.bg, o.dot, 'dots'); cells10(on2(t), o.rows.map((r) => r.w), (j, z) => ({ ...(o.rows[j].tile || {}), rot: Math.sin(z * 5 + j) * 3 })); title(e ? o.cta : o.title, t, e ? { k: back(q / .22, 2), z: [112, 104] } : { z: [128, 112] }); return; }
    const p = t - T.T0 - i * B, r = o.rows[i], q = on2(p), k = back((p + .06) / .17, 2.3); g.save(); r.draw(q, t, MON[i]); g.restore(); g.save(); g.translate(540, 262); g.scale(k, k); S(rr(-190, -52, 380, 104, 50), { f: VIO, w: 10, sh: 0 }); tx(`끝자리 ${i}`, 0, 0, 74, { f: '#fff', st: null }); g.restore(); tx(i ? `${i}일 · 1${i}일 · 2${i}일` : '10일 · 20일 · 30일', 540, 366, 58, { sw: .2, k }); if (o.big) tx(o.big(r), 540, 506, 176, { mw: 940, sw: .2, sh: 'rgba(42,26,24,.22)', k });
  } };
}
