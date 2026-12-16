// 홍보 영상의 3D 장면 (three.js). 시간 t(초)를 받아 그 순간을 그린다: window.renderAt(t)
// 장면 순서는 scripts/make-promo.mjs가 넘기는 window.TIMELINE.scenes(내레이션 길이)에 맞춘다.
//  0 빛(사람)들이 다가온다  1 서로 돈다  2 열두 달 고리  3 하나로 겹쳐 고리(온도)가 찬다  4 공유 카드
// 빛의 수·색, 열두 달 표시, 온도 값은 window.CONFIG로 받는다 (promo/specs/*.json의 config)
import * as THREE from 'three';

const CFG = {
  orbs: ['#ff8fa3', '#ffc65a'], tags: ['h', 'c', 'p', 'h', 'p', 'p', 'p', 'h', 'p', 'p', 'p', 'c'],
  colors: { h: '#ff8fa3', p: '#9a90b8', c: '#ff9c7a' }, mark: '♥', markColor: '#ff4f74', gauge: 0.76,
  cardGlow: 'rgba(255,120,140,0.7)', ...(window.CONFIG || {}),
};
const rgba = (hex, a) => { const n = parseInt(hex.slice(1), 16); return `rgba(${n >> 16},${(n >> 8) & 255},${n & 255},${a})`; };

const W = 1080, H = 1920;
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const smooth = (x) => { x = clamp(x); return x * x * (3 - 2 * x); };
const ease = (x) => 1 - Math.pow(1 - clamp(x), 3);
const lerp = (a, b, k) => a + (b - a) * k;

const renderer = new THREE.WebGLRenderer({ canvas: document.getElementById('gl'), antialias: true, alpha: true, preserveDrawingBuffer: true });
renderer.setPixelRatio(1);
renderer.setSize(W, H, false);
renderer.outputColorSpace = THREE.SRGBColorSpace;
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(46, W / H, 0.1, 100);

scene.add(new THREE.AmbientLight(0xffffff, 0.55));
const key = new THREE.PointLight(0xffd2a0, 60, 30); key.position.set(3, 4, 6); scene.add(key);
const rim = new THREE.PointLight(0xff8fa3, 40, 30); rim.position.set(-4, -2, 4); scene.add(rim);

// 빛 번짐 텍스처
function glowTexture(color) {
  const c = document.createElement('canvas'); c.width = c.height = 256;
  const g = c.getContext('2d');
  const r = g.createRadialGradient(128, 128, 0, 128, 128, 128);
  r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(0.18, color); r.addColorStop(0.5, color.replace(/[\d.]+\)$/, '0.25)')); r.addColorStop(1, 'rgba(0,0,0,0)');
  g.fillStyle = r; g.fillRect(0, 0, 256, 256);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}
function textTexture(text, { size = 120, color = '#fff', w = 256, h = 256, weight = 800 } = {}) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  const g = c.getContext('2d');
  g.font = `${weight} ${size}px "Apple SD Gothic Neo","Noto Sans KR",sans-serif`;
  g.fillStyle = color; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillText(text, w / 2, h / 2 + size * 0.05);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}

// 별
const STARS = 900;
const starPos = new Float32Array(STARS * 3), starPhase = new Float32Array(STARS);
let seed = 7; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
for (let i = 0; i < STARS; i++) { starPos.set([(rnd() - 0.5) * 40, (rnd() - 0.5) * 60, -rnd() * 30 - 2], i * 3); starPhase[i] = rnd() * 6.28; }
const starGeo = new THREE.BufferGeometry(); starGeo.setAttribute('position', new THREE.BufferAttribute(starPos, 3));
const starMat = new THREE.PointsMaterial({ size: 0.07, color: 0xffffff, transparent: true, opacity: 0.8, depthWrite: false });
scene.add(new THREE.Points(starGeo, starMat));

// 두 사람: 빛나는 구 + 번짐 + 꼬리
function makeOrb(hex, css) {
  const grp = new THREE.Group();
  const core = new THREE.Mesh(new THREE.SphereGeometry(0.32, 48, 48), new THREE.MeshStandardMaterial({ color: hex, emissive: hex, emissiveIntensity: 1.6, roughness: 0.3 }));
  const glow = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTexture(css), blending: THREE.AdditiveBlending, depthWrite: false, transparent: true }));
  glow.scale.set(2.6, 2.6, 1);
  grp.add(core, glow);
  const trail = [];
  for (let i = 0; i < 14; i++) {
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: glow.material.map, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, opacity: 0 }));
    scene.add(s); trail.push(s);
  }
  scene.add(grp);
  return { grp, core, glow, trail };
}
const orbs = CFG.orbs.map((hex) => makeOrb(new THREE.Color(hex), rgba(hex, 0.9)));
const N = orbs.length;

// 열두 달 고리: ♥ = 둘 다 좋은 달, 주황 = 서로 배려할 달
const MONTHS = ['2', '3', '4', '5', '6', '7', '8', '9', '10', '11', '12', '1'];
const TAGS = CFG.tags;
const TAG_COL = { h: new THREE.Color(CFG.colors.h), p: new THREE.Color(CFG.colors.p), c: new THREE.Color(CFG.colors.c) };
const TAG_H = { h: 1.9, p: 1.05, c: 0.5 };
const ring = new THREE.Group(); scene.add(ring);
const markTex = CFG.mark ? textTexture(CFG.mark, { size: 170, color: CFG.markColor }) : null;
const pillars = MONTHS.map((m, i) => {
  const a = (i / 12) * Math.PI * 2;
  const g = new THREE.Group();
  const mat = new THREE.MeshStandardMaterial({ color: TAG_COL[TAGS[i]], emissive: TAG_COL[TAGS[i]], emissiveIntensity: TAGS[i] === 'p' ? 0.15 : 0.55, roughness: 0.35, transparent: true });
  const bar = new THREE.Mesh(new THREE.BoxGeometry(0.38, 1, 0.38), mat);
  const label = new THREE.Sprite(new THREE.SpriteMaterial({ map: textTexture(m, { size: 110 }), transparent: true, depthWrite: false }));
  label.scale.set(0.62, 0.62, 1);
  const heart = TAGS[i] === 'h' && CFG.mark ? new THREE.Sprite(new THREE.SpriteMaterial({ map: markTex, transparent: true, depthWrite: false })) : null;
  if (heart) { heart.scale.set(0.9, 0.9, 1); g.add(heart); }
  g.add(bar, label);
  g.position.set(Math.sin(a) * 2.05, 0, Math.cos(a) * 2.05);
  ring.add(g);
  return { g, bar, mat, label, heart, tag: TAGS[i] };
});

// 온도 게이지
const gaugeBg = new THREE.Mesh(new THREE.TorusGeometry(1.7, 0.07, 16, 120), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.12 }));
const gaugeMat = new THREE.MeshBasicMaterial({ color: 0xffd27a, transparent: true });
let gauge = null;
const gaugeGroup = new THREE.Group(); gaugeGroup.add(gaugeBg); scene.add(gaugeGroup);
function setGauge(k) {
  if (gauge) { gaugeGroup.remove(gauge); gauge.geometry.dispose(); }
  gauge = new THREE.Mesh(new THREE.TorusGeometry(1.7, 0.11, 16, 160, Math.max(0.001, k * Math.PI * 2)), gaugeMat);
  gauge.rotation.z = Math.PI / 2; gaugeGroup.add(gauge);
}
const burst = [];
for (let i = 0; i < 60; i++) {
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: orbs[i % N].glow.material.map, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, opacity: 0 }));
  s.userData = { a: rnd() * Math.PI * 2, b: (rnd() - 0.5) * 2, v: 1.5 + rnd() * 2.5, s: 0.2 + rnd() * 0.35 };
  scene.add(s); burst.push(s);
}

// 공유 카드 (실제 카드 이미지)
let cardLoaded;
window.sceneReady = new Promise((res) => { cardLoaded = res; });
const cardTex = new THREE.TextureLoader().load(window.CARD_URL || '', () => cardLoaded(), undefined, () => cardLoaded());
cardTex.colorSpace = THREE.SRGBColorSpace;
const card = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 3.0), new THREE.MeshBasicMaterial({ map: cardTex, transparent: true, side: THREE.DoubleSide }));
scene.add(card);
const cardShadow = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTexture(CFG.cardGlow), blending: THREE.AdditiveBlending, transparent: true, depthWrite: false }));
cardShadow.scale.set(7, 8, 1); scene.add(cardShadow);

function orbitPos(t, phase, r) { return new THREE.Vector3(Math.cos(t * 1.9 + phase) * r, Math.sin(t * 1.9 + phase) * r * 0.45, Math.sin(t * 1.9 + phase) * r * 0.9); }

// 각 구의 위치를 시간의 함수로 (꼬리는 과거 위치를 다시 계산해서 그린다)
// i번째 구는 원 위에 고르게 놓인 자리(위상)에서 시작한다. 둘이면 왼쪽·오른쪽
const R0 = N === 1 ? 0.7 : 1.6;
const MANY = N > 2; // 빛이 많으면 글자를 가리지 않게 작게, 낮게
const GLOW = MANY ? 2.0 : 2.6, RING_Y = MANY ? 0.55 : 1.3, RING_R = MANY ? 0.95 : 0.7;
function orbPos(i, t, S) {
  const ph = Math.PI + (i * 2 * Math.PI) / N;
  const [s1, s2, s3, s4] = [S[1].start, S[2].start, S[3].start, S[4].start];
  if (t < s1) { // 바깥에서 다가와 궤도에 올라탄다
    const k = ease(t / s1);
    const end = orbitPos(0, ph, R0);
    const sx = Math.cos(ph) * 4.2 || (i % 2 ? 4.2 : -4.2), sy = Math.cos(ph) * 1.5 + Math.sin(ph) * 2.6;
    return new THREE.Vector3(lerp(sx, end.x, k), lerp(sy, end.y, k) + Math.sin(t * 2 + ph) * 0.15 * (1 - k), lerp(-3, end.z, k));
  }
  if (t < s2) return orbitPos(t - s1, ph, R0); // 서로를 돈다
  if (t < s3) { // 고리 위로 올라가 작게 돈다
    const k = ease((t - s2) / 0.9);
    const p = orbitPos(t - s1, ph, lerp(R0, RING_R, k)); p.y += lerp(0, RING_Y, k); return p;
  }
  if (t < s4) { // 가운데로 모여 겹친다
    const k = ease((t - s3) / 1.4);
    const p = orbitPos(t - s1, ph, lerp(RING_R, 0.0, k)); p.y += lerp(RING_Y, 0, k); return p;
  }
  const k = ease((t - s4) / 1.2); // 카드 둘레를 돈다
  const p = orbitPos(t - s1, ph, lerp(0.0, MANY ? 2.0 : 2.3, k)); p.y = p.y * (MANY ? 1.3 : 1.6) + 0.2; p.z += 0.6; return p;
}

window.renderAt = function renderAt(t) {
  const S = window.TIMELINE.scenes;
  const s2 = S[2].start, s3 = S[3].start, s4 = S[4].start;

  // 기본 카메라 → 고리 장면에서는 위에서 내려다본다
  const rb = smooth((t - s2) / 1) * (1 - smooth((t - s3) / 0.8));
  camera.position.set(lerp(Math.sin(t * 0.15) * 0.6, 0, rb), lerp(lerp(0.4, 0, smooth(t / 3)), 3.4, rb), lerp(lerp(11, 9.2, smooth(t / S[1].start)), 12.6, rb));
  camera.lookAt(0, lerp(0, -0.9, rb), 0);
  const gIn = smooth((t - s3 - 0.5) / 0.5), gOut = 1 - smooth((t - s4) / 0.5);

  const pos = starGeo.attributes.position;
  starMat.opacity = 0.65 + Math.sin(t * 1.3) * 0.1;
  pos.needsUpdate = false;

  // 구와 꼬리
  for (const [w, orb] of orbs.entries()) {
    const p = orbPos(w, t, S);
    orb.grp.position.copy(p);
    const dim = gIn * gOut * (MANY ? 0.92 : 0.85); // 가운데 숫자·글자가 보이는 동안 빛을 줄인다
    const last = MANY ? 1 - 0.4 * ease((t - s4) / 1.2) : 1; // 카드 장면에서는 빛을 작게
    const pulse = (1 + Math.sin(t * 5) * 0.05) * (1 - 0.65 * dim) * last;
    orb.glow.scale.set(GLOW * pulse, GLOW * pulse, 1);
    orb.glow.material.opacity = 1 - dim;
    orb.core.scale.setScalar((1 - dim) * last);
    orb.trail.forEach((s, i) => {
      const q = orbPos(w, Math.max(0, t - (i + 1) * 0.05), S);
      s.position.copy(q);
      const f = 1 - i / orb.trail.length;
      s.scale.set(1.3 * f * (MANY ? 0.75 : 1), 1.3 * f * (MANY ? 0.75 : 1), 1);
      s.material.opacity = (t > S[1].start ? 0.35 * f : 0.15 * f) * (1 - gIn * gOut * 0.95);
    });
  }

  // 열두 달 고리
  const ringIn = smooth((t - s2) / 0.8), ringOut = 1 - smooth((t - s3) / 0.7);
  const ringVis = t >= s2 - 0.1 && t < s3 + 0.8;
  ring.visible = ringVis;
  ring.position.y = lerp(-6, -1.6, ringIn) - (1 - ringOut) * 3;
  ring.rotation.y = (t - s2) * 0.45;
  ring.rotation.x = 0.18;
  pillars.forEach((p, i) => {
    const grow = ease((t - s2 - 0.3 - i * 0.07) / 0.6);
    const h = Math.max(0.02, TAG_H[p.tag] * grow);
    p.bar.scale.y = h; p.bar.position.y = h / 2;
    p.mat.opacity = ringOut;
    p.label.position.y = -0.4; p.label.material.opacity = ringOut * grow;
    if (p.heart) {
      const pop = ease((t - s2 - 1.6 - i * 0.05) / 0.4);
      p.heart.position.y = h + 0.55 + Math.sin(t * 4 + i) * 0.06;
      p.heart.scale.setScalar(0.9 * pop * (1 + Math.sin(t * 6 + i) * 0.06));
      p.heart.material.opacity = ringOut * pop;
      p.mat.emissiveIntensity = 0.55 + 0.35 * pop * (0.5 + 0.5 * Math.sin(t * 5 + i));
    }
  });

  // 온도 게이지와 불꽃
  gaugeGroup.visible = t > s3 && t < s4 + 0.6;
  gaugeGroup.position.set(0, 0, 0);
  gaugeBg.material.opacity = 0.14 * gIn * gOut; gaugeMat.opacity = gIn * gOut;
  const fill = ease((t - s3 - 1.0) / 1.6) * (CFG.gauge ?? 1); // 온도 값이 없으면 빛의 고리로만 쓴다
  setGauge(fill);
  window.TEMP = Math.round(fill * 100);
  burst.forEach((s) => {
    const k = (t - s3 - 1.2);
    const u = s.userData;
    const vis = k > 0 && t < s4 + 0.4;
    s.visible = vis;
    if (!vis) return;
    const r = 1.15 + u.v * ease(k / 1.6); // 가운데 글자를 가리지 않게 고리 바깥에서 퍼진다
    s.position.set(Math.cos(u.a) * r, u.b * r * 0.6 + Math.sin(u.a) * r * 0.5, Math.sin(u.a) * 0.6);
    s.scale.setScalar(u.s * 1.6);
    s.material.opacity = 0.75 * (1 - smooth(k / 2.2)) * gOut;
  });

  // 카드
  const cIn = ease((t - s4 + 0.1) / 1.1);
  card.visible = cardShadow.visible = t > s4 - 0.2;
  card.position.set(lerp(5, 0, cIn), -0.35 + Math.sin(t * 1.4) * 0.08, lerp(-2, 1.2, cIn));
  card.rotation.set(Math.sin(t * 0.9) * 0.05, lerp(-1.2, 0, cIn) + Math.sin(t * 0.7) * 0.12, lerp(0.15, 0, cIn));
  card.material.opacity = cIn;
  cardShadow.position.set(card.position.x, card.position.y, card.position.z - 0.5);
  cardShadow.material.opacity = 0.35 * cIn;

  renderer.render(scene, camera);
};
