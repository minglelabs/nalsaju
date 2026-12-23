// 인스타툰 그리기 도구: 붓선(굵기 변화·떨림), 흰 테두리, 표정, 글자, 만화 효과. 좌표는 1080×1920 화면 기준.
'use strict';
const W = 1080, H = 1920, INK = '#2A1A18', PI = Math.PI, TAU = PI * 2, W0 = 12;
const cv = document.getElementById('c'), G = cv.getContext('2d'); let g = G, HALO = 0, HW = 40, BF = 0, SEQ = 0;
const clamp = (x, a = 0, b = 1) => (x < a ? a : x > b ? b : x), lerp = (a, b, k) => a + (b - a) * k, rad = (d) => d * PI / 180;
const ease = (x) => 1 - (1 - clamp(x)) ** 3, sst = (a, b, x) => { x = clamp((x - a) / (b - a)); return x * x * (3 - 2 * x); }, back = (x, s = 1.9) => { x = clamp(x) - 1; return 1 + (s + 1) * x ** 3 + s * x * x; };
const spring = (t, f = 3, d = 7) => (t <= 0 ? 0 : 1 - Math.exp(-d * t) * Math.cos(TAU * f * t)), wig = (t, f = 6, d = 5) => (t <= 0 ? 0 : Math.exp(-d * t) * Math.sin(TAU * f * t)), bump = (x) => (x <= 0 || x >= 1 ? 0 : Math.sin(PI * x));
const h1 = (n) => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); }, shk = (t, s = 0, hz = 12) => { const i = Math.floor(t * hz * 2); return h1(i * 3.3 + s * 17.1) * 2 - 1; };

// ---- 선과 면
function cr(p, closed = true, n = 8) { // 점들을 부드러운 곡선으로
  const N = p.length, o = [], at = (i) => (closed ? p[(i + N) % N] : p[clamp(i, 0, N - 1)]);
  for (let i = 0; i < (closed ? N : N - 1); i++) { const a = at(i - 1), b = at(i), c = at(i + 1), d = at(i + 2); for (let k = 0; k < n; k++) { const t = k / n, t2 = t * t, t3 = t2 * t, f = (j) => .5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t2 + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t3); o.push([f(0), f(1)]); } }
  if (!closed) o.push(p[N - 1]); return o;
}
function rs(p, closed, step = 9) { // 같은 간격으로 다시 찍기
  const q = closed ? [...p, p[0]] : p, L = [0]; for (let i = 1; i < q.length; i++) L.push(L[i - 1] + Math.hypot(q[i][0] - q[i - 1][0], q[i][1] - q[i - 1][1]));
  const tot = L[L.length - 1], n = Math.max(5, Math.round(tot / step)), o = []; let j = 0;
  for (let k = 0; k < (closed ? n : n + 1); k++) { const s = tot * k / n; while (j < q.length - 2 && L[j + 1] < s) j++; const f = (s - L[j]) / (L[j + 1] - L[j] || 1); o.push([lerp(q[j][0], q[j + 1][0], f), lerp(q[j][1], q[j + 1][1], f)]); } return o;
}
function nor(p, i, closed) { const n = p.length, b = closed ? p[(i + 1) % n] : p[Math.min(n - 1, i + 1)], c = closed ? p[(i - 1 + n) % n] : p[Math.max(0, i - 1)], x = -(b[1] - c[1]), y = b[0] - c[0], l = Math.hypot(x, y) || 1; return [x / l, y / l]; }
function wob(p, closed, seed, amp, bo) { const n = p.length, a = [0, 1, 2].map((k) => h1(seed + k * 1.31) * TAU), b = [0, 1].map((k) => h1(seed + BF * 7.31 + k * 2.17) * TAU); return p.map((v, i) => { const [x, y] = nor(p, i, closed), u = i / n * TAU, d = amp * (Math.sin(2 * u + a[0]) + .7 * Math.sin(5 * u + a[1]) + .5 * Math.sin(9 * u + a[2])) / 2 + bo * (Math.sin(3 * u + b[0]) + Math.sin(7 * u + b[1])) / 2; return [v[0] + x * d, v[1] + y * d]; }); }
function ink(p, closed, w, col, seed, tap = .4) { // 굵기가 변하는 붓선
  const n = p.length, A = [], B = [], a = h1(seed + 9.1) * TAU, b = h1(seed + 4.7) * TAU;
  for (let i = 0; i < n; i++) { const [x, y] = nor(p, i, closed), u = i / n * TAU; let k = .92 + .17 * Math.sin(2 * u + a) + .10 * Math.sin(5 * u + b); if (!closed) k *= lerp(tap, 1, clamp(Math.min(i, n - 1 - i) / Math.min(n * .2, 7))); const r = w / 2 * k; A.push([p[i][0] + x * r, p[i][1] + y * r]); B.push([p[i][0] - x * r, p[i][1] - y * r]); }
  g.fillStyle = col; g.beginPath(); A.forEach((v, i) => (i ? g.lineTo(v[0], v[1]) : g.moveTo(v[0], v[1])));
  if (closed) { g.closePath(); B.forEach((v, i) => (i ? g.lineTo(v[0], v[1]) : g.moveTo(v[0], v[1]))); g.closePath(); g.fill('evenodd'); }
  else { B.reverse().forEach((v) => g.lineTo(v[0], v[1])); g.closePath(); g.fill(); for (const v of [p[0], p[n - 1]]) { g.beginPath(); g.arc(v[0], v[1], w / 2 * tap, 0, TAU); g.fill(); } }
}
const pth = (P, close = true) => { const q = new Path2D(); P.forEach((a, i) => (i ? q.lineTo(a[0], a[1]) : q.moveTo(a[0], a[1]))); if (close) q.closePath(); return q; };
/** 면 하나: f 채움색, sh 그늘, clip 안쪽 무늬, w 선 굵기, l 선 색(null이면 선 없음), sm 부드럽게 */
function S(pts, o = {}) {
  const open = pts.open || o.open, id = ++SEQ; let P = pts.pts || pts; if (o.sm) P = cr(P, !open, o.sm === true ? 8 : o.sm); P = wob(rs(P, !open, o.step || 9), !open, id * 1.7, o.amp ?? 2, o.bo ?? 1.2); const q = pth(P), cut = pts.open ? 3 : 0, fq = cut ? pth(P.slice(cut, -cut)) : q;
  if (HALO) { if (o.nh) return; g.lineJoin = 'round'; g.lineWidth = (o.w ?? W0) + HW; g.strokeStyle = HALO === 1 ? '#fff' : HALO; g.stroke(q); return; }
  if (o.f) { g.fillStyle = o.f; g.fill(fq); }
  if (o.clip || o.sh !== 0) { g.save(); g.clip(fq); if (o.clip) o.clip(); if (o.f && o.sh !== 0) { const z = new Path2D(); z.addPath(q); z.addPath(q, new DOMMatrix().translate(...(o.sd || [-20, -24]))); g.fillStyle = o.sh || 'rgba(92,36,58,.15)'; g.fill(z, 'evenodd'); } g.restore(); }
  if (o.l !== null) ink(P, !open, o.w ?? W0, o.l || INK, id, o.tap);
}
const D = (P, f, a = 1) => { if (HALO) return; g.save(); g.globalAlpha *= a; g.fillStyle = f; g.fill(pth(P.pts || P)); g.restore(); };
const L = (p, o = {}) => { const id = ++SEQ; if (HALO) return; ink(wob(rs(o.raw ? p : cr(p, false, 8), false, o.step || 6), false, id * 1.7, o.amp ?? 1.2, o.bo ?? .8), false, o.w ?? 9, o.c || INK, id, o.tap ?? .5); };
const ell = (cx, cy, rx, ry, rot = 0, n = 36) => Array.from({ length: n }, (_, i) => { const a = i / n * TAU, x = Math.cos(a) * rx, y = Math.sin(a) * ry, c = Math.cos(rad(rot)), s = Math.sin(rad(rot)); return [cx + x * c - y * s, cy + x * s + y * c]; });
const bean = (w, h, top = .84, p = 2.45) => Array.from({ length: 48 }, (_, i) => { const a = i / 48 * TAU, c = Math.cos(a), s = Math.sin(a), k = (s + 1) / 2; return [Math.sign(c) * Math.abs(c) ** (2 / p) * w * lerp(top, 1, k * k * (3 - 2 * k)), -h / 2 + Math.sign(s) * Math.abs(s) ** (2 / p) * h / 2]; });
const rr = (x, y, w, h, r) => { const o = []; for (const [cx, cy, a] of [[x + w - r, y + r, -90], [x + w - r, y + h - r, 0], [x + r, y + h - r, 90], [x + r, y + r, 180]]) for (let i = 0; i <= 6; i++) { const q = rad(a + i * 15); o.push([cx + Math.cos(q) * r, cy + Math.sin(q) * r]); } return o; };
const scal = (cx, cy, rx, ry, n, d, rot = 0, a0 = 0, a1 = 360) => { const o = [], full = a1 - a0 >= 360, st = (a1 - a0) / n; for (let i = 0; i < n; i++) for (let k = 0; k < 8; k++) { const f = k / 8, a = rad(a0 + (i + f) * st + rot), r = 1 + d * Math.sin(PI * f); o.push([cx + Math.cos(a) * rx * r, cy + Math.sin(a) * ry * r]); } if (!full) { const a = rad(a1 + rot); o.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]); } return o; };
const spike = (cx, cy, rx, ry, n, len, seed = 1, a0 = 0, a1 = 360) => { const o = [], st = (a1 - a0) / n; for (let i = 0; i < n; i++) { const a = rad(a0 + i * st), b = rad(a0 + (i + .5) * st), k = 1 + len * (.72 + .5 * h1(i * 1.7 + seed)); o.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry], [cx + Math.cos(b) * rx * k, cy + Math.sin(b) * ry * k]); } return o; };
const tri = (x, y, w, h, rot = 0) => { const c = Math.cos(rad(rot)), s = Math.sin(rad(rot)); return cr([[-w / 2, 14], [-w * .36, -h * .5], [-w * .06, -h * .97], [w * .06, -h * .97], [w * .36, -h * .5], [w / 2, 14], [0, 30]].map(([a, b]) => [x + a * c - b * s, y + a * s + b * c]), true, 6); };
function limb(x0, y0, x1, y1, b = 0, w0 = 34, w1 = 30) { // 끝이 둥근 팔다리(뿌리 쪽은 선이 없다)
  const mx = (x0 + x1) / 2 - (y1 - y0) * b, my = (y0 + y1) / 2 + (x1 - x0) * b, A = [], B = [], n = 14;
  for (let i = 0; i <= n; i++) { const t = i / n, u = 1 - t, x = u * u * x0 + 2 * u * t * mx + t * t * x1, y = u * u * y0 + 2 * u * t * my + t * t * y1, dx = u * (mx - x0) + t * (x1 - mx), dy = u * (my - y0) + t * (y1 - my), l = Math.hypot(dx, dy) || 1, r = lerp(w0, w1, t); A.push([x - dy / l * r, y + dx / l * r]); B.push([x + dy / l * r, y - dx / l * r]); }
  const a = Math.atan2(y1 - my, x1 - mx), cap = []; for (let i = 1; i < 9; i++) { const q = a + PI / 2 - PI * i / 9; cap.push([x1 + Math.cos(q) * w1, y1 + Math.sin(q) * w1]); } return { pts: [...A, ...cap, ...B.reverse()], open: true };
}

// ---- 글자
const JUA = 'Jua', KIR = 'Kirang', YEON = 'Yeonsung';
function tx(s, x, y, size, o = {}) { // f 글자색, st 테두리색, sw 테두리 비율, sh 그림자색, mw 최대 폭
  g.save(); g.translate(x, y); if (o.rot) g.rotate(rad(o.rot)); g.font = `${size}px ${o.font || JUA}`; g.textAlign = 'left'; g.textBaseline = 'alphabetic'; g.lineJoin = 'round'; g.lineCap = 'round';
  const seg = s.split('*').map((q, i) => [q, i % 2]).filter((q) => q[0]), ws = seg.map(([q]) => g.measureText(q).width), w = ws.reduce((a, b) => a + b, 0), k = o.mw && w > o.mw ? o.mw / w : 1; g.scale(k * (o.k ?? 1), k * (o.k ?? 1)); const x0 = o.al === 'left' ? 0 : o.al === 'right' ? -w : -w / 2, y0 = size * .355;
  const each = (fn) => { let q = x0; seg.forEach(([a, h], i) => { fn(a, q, h); q += ws[i]; }); };
  if (o.sh) { g.fillStyle = g.strokeStyle = o.sh; g.lineWidth = size * (o.sw ?? .18); each((a, q) => { g.strokeText(a, q + size * .03, y0 + size * .07); }); }
  if (o.st !== null) { g.strokeStyle = o.st || '#fff'; g.lineWidth = size * (o.sw ?? .18); each((a, q) => g.strokeText(a, q, y0)); }
  each((a, q, h) => { g.fillStyle = h ? o.hot || o.f || INK : o.f || INK; g.fillText(a, q, y0); }); g.restore(); return w * k;
}
function sfx(s, x, y, size, p, o = {}) { // 한 글자씩 튀어나오는 효과 글자
  if (p <= 0) return; g.font = `${size}px ${o.font || KIR}`; const c = [...s], n = c.length, w = c.map((ch) => (ch === ' ' ? size * .3 : g.measureText(ch).width + size * (o.gap ?? .10))), tot = w.reduce((a, b) => a + b, 0); let q0 = -tot / 2;
  c.forEach((ch, i) => { const q = p - i * (o.dl ?? .035), cx = q0 + w[i] / 2; q0 += w[i]; if (q <= 0 || ch === ' ') return; const k = back(q / .14, 2.6), j = o.j ?? 3; tx(ch, x + cx + shk(q, i, 8) * j, y + (o.arc ? Math.abs(cx / tot * 2) * size * o.arc : 0) + shk(q, i + 9, 8) * j, size * (1 + .13 * (h1(i + size) - .5)), { font: KIR, f: '#fff', st: INK, sw: .2, ...o, rot: (o.rot || 0) + (h1(i * 2.3 + size) - .5) * (/[!.…?]/.test(ch) ? 6 : 14), k }); });
}

// ---- 만화 효과
function bg(c, d, kind) { g.fillStyle = c; g.fillRect(0, 0, W, H); if (!d) return; g.fillStyle = d; if (kind === 'dots') for (let y = -1; y < 13; y++) for (let x = -1; x < 8; x++) { g.beginPath(); g.arc(x * 160 + (y % 2) * 80 + 40, y * 160 + 60, 26, 0, TAU); g.fill(); } else if (kind === 'stripes') { for (let i = -14; i < 14; i++) { g.beginPath(); g.moveTo(i * 150, 0); g.lineTo(i * 150 + 75, 0); g.lineTo(i * 150 + 75 + 700, H); g.lineTo(i * 150 + 700, H); g.fill(); } } else if (kind === 'floor') { g.fillRect(0, 1290, W, H); } }
function rays(cx, cy, c, n = 26, r0 = 330, seed = 0, wd = .42) { const s = BF + seed; g.fillStyle = c; for (let i = 0; i < n; i++) { const a = (i + h1(i + s * 3.7) * .8) / n * TAU, b = wd * TAU / n * (.4 + h1(i * 2 + s)), r = r0 * (.9 + .45 * h1(i * 5 + s * 1.9)); g.beginPath(); g.moveTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r * 1.15); g.lineTo(cx + Math.cos(a - b) * 2300, cy + Math.sin(a - b) * 2300); g.lineTo(cx + Math.cos(a + b) * 2300, cy + Math.sin(a + b) * 2300); g.fill(); } }
const shade = (x, y, rx, a = .16) => D(ell(x, y, rx, rx * .16), '#3A1C3A', a);
function bubble(lines, x, y, size, o = {}) { // 말풍선. tail: 꼬리 끝 [x,y]
  const k = back((o.p ?? 1) / .16, 2.2); if (k <= 0) return; g.save(); g.translate(x, y); g.scale(k, k); g.rotate(rad(o.rot || 0)); g.font = `${size}px ${JUA}`; const w = Math.max(...lines.map((s) => g.measureText(s).width)) / 2 + size * .62, h = lines.length * size * .62 + size * .42;
  if (o.spk) S(spike(0, 0, w * 1.02, h * 1.12, 18, .22, 3), { f: o.f || '#fff', sh: 0, w: 10, raw: 1 }); else { if (o.tail) { const [tx_, ty] = [o.tail[0] - x, o.tail[1] - y], a = Math.atan2(ty, tx_), b = a + PI / 2, r = Math.min(w, h) * .34, c = [Math.cos(a) * w * .35, Math.sin(a) * h * .35], P = [[c[0] + Math.cos(b) * r, c[1] + Math.sin(b) * r], [tx_, ty], [c[0] - Math.cos(b) * r, c[1] - Math.sin(b) * r]]; S(P, { f: o.f || '#fff', sh: 0, w: 10, amp: 0 }); } S(rr(-w, -h, w * 2, h * 2, Math.min(h, size * .72)), { f: o.f || '#fff', sh: 0, w: 10 }); if (o.tail) { g.fillStyle = o.f || '#fff'; g.beginPath(); const a = Math.atan2(o.tail[1] - y, o.tail[0] - x); g.ellipse(Math.cos(a) * w * .34, Math.sin(a) * h * .34, w * .5, h * .56, 0, 0, TAU); g.fill(); } }
  lines.forEach((s, i) => tx(s, 0, (i - (lines.length - 1) / 2) * size * 1.22, size, { f: o.c || INK, st: null })); g.restore();
}
const angerM = (x, y, s = 1, c = '#F0382F') => { for (const [cc, ww] of [['#fff', 30], [c, 15]]) for (let i = 0; i < 4; i++) { const a = rad(45 + i * 90), f = (r, d) => [x + Math.cos(a + d) * r * s, y + Math.sin(a + d) * r * s]; L([f(52, -.62), f(20, -.1), f(20, .1), f(52, .62)], { w: ww * s, c: cc, tap: .8 }); } };
const drop = (x, y, s = 1, c = '#7CC8F5') => S([[0, -34], [15, -6], [20, 14], [0, 32], [-20, 14], [-15, -6]].map(([a, b]) => [x + a * s, y + b * s]), { f: c, sm: true, w: 7, amp: .6, sh: 0 });
const puff = (x, y, r, a = 1, c = '#fff') => { g.save(); g.globalAlpha *= a; S(scal(x, y, r, r * .8, 7, .28, BF * 9), { f: c, w: 8, sh: 0 }); g.restore(); };
const dust = (x, y, p, dir = 1, n = 3) => { for (let i = 0; i < n; i++) { const q = clamp(p / .5); if (q < 1) puff(x + dir * (30 + i * 46) * ease(q) * 1.3, y - i * 26 * q - 10, (38 - i * 7) * (1 - q * .55), 1 - q); } };
const spark = (x, y, r, c = '#fff', w = 7) => S([0, 1, 2, 3, 4, 5, 6, 7].map((i) => { const a = i * PI / 4 - PI / 2, k = i % 2 ? r * .28 : r; return [x + Math.cos(a) * k, y + Math.sin(a) * k]; }), { f: c, w, sh: 0, amp: .5 });
let GR; function grain(a = .055) { if (!GR) { GR = document.createElement('canvas'); GR.width = GR.height = 540; const q = GR.getContext('2d'), d = q.createImageData(540, 540); for (let i = 0; i < d.data.length; i += 4) { const v = h1(i * .37) * h1(i * .11 + 3); d.data[i] = 90; d.data[i + 1] = 50; d.data[i + 2] = 60; d.data[i + 3] = v * 255; } q.putImageData(d, 0, 0); } g.save(); g.globalAlpha = a; g.globalCompositeOperation = 'multiply'; for (let y = 0; y < H; y += 540) for (let x = 0; x < W; x += 540) g.drawImage(GR, x, y); g.restore(); }
