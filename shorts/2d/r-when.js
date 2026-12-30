// '그게 2027년 몇 월에 올까?': 단어나 카드를 고르게 하고 답(몇 월)은 숨긴다. 답은 사이트의 2027년 카드에 단어별로 나온다(engine/words.mjs).
'use strict';
function phoneW(t, p, W4) { // 끝 화면: 오른쪽 폰에 생일을 넣으면 단어마다 '??월', 왼쪽 양이 프로필 자리를 가리킨다
  const D8 = '1998.04.17', n = Math.min(D8.length, Math.floor(clamp((p - .30) / .95) * D8.length + .001)), done = p > 1.5, q = p - 1.5;
  at(744, 1040, 1.02, 2.5 + Math.sin(t * 3) * 1, () => {
    S(rr(-262, -424, 524, 878, 62), { f: '#2B2540', w: 13 }); S(rr(-234, -386, 468, 800, 40), { f: '#FFFDF7', w: 0, l: null, sh: 0 });
    if (!done) { T0_('날사주', 0, -290, 68, VIO); T0_('생일만 넣기', 0, -184, 50, '#6B5D7D'); S(rr(-200, -130, 400, 116, 26), { f: '#F1EAFF', w: 8, sh: 0 }); T0_(D8.slice(0, n) + (p % .5 < .25 ? '|' : ''), 0, -71, 66); S(rr(-200, 22, 400, 112, 30), { f: p > 1.3 ? '#5A2BD0' : VIO, w: 8, sh: 0 }); T0_('무료로 보기', 0, 78, 60, '#fff'); T0_('가입 없이 바로', 0, 208, 44, '#9A8FB0'); }
    else { T0_('내 2027년', 0, -316, 66, VIO); W4.forEach(([s, f], i) => { const k = back((q - .08 - i * .13) / .16, 2); if (k <= 0) return; at(0, -178 + i * 148, k * (1 + .02 * Math.sin(t * 8 + i)), 0, () => { S(rr(-214, -63, 428, 126, 28), { f, w: 9, sh: 0 }); T0_(s, -188, 0, 68, INK, { al: 'left' }); T0_('??월', 190, 0, 84, '#E8342C', { al: 'right' }); }); }); }
  });
  critter('sheep', { t, x: 246, y: 1340, s: .90, lx: done ? .5 : .1, ly: done ? 0 : .4, eye: done ? 'star' : 'dot', mouth: done ? 'open' : 'smile', aL: 8, aR: done ? 150 : 96, ...(done ? hop(p, 0, 2) : {}), ear: Math.sin(t * 5) * 6, tail: Math.sin(t * 4) * 16 });
  const k = back((p - .12) / .2, 2.2), b = Math.abs(Math.sin(t * 5.5)) * 24; if (k > 0) { at(256, 1422, k, -2, () => { S(rr(-204, -58, 408, 116, 46), { f: YEL, w: 11, sh: 0 }); T0_('프로필은 여기', 0, 0, 62); }); arrowD(150, 1550 + b, k * .92); }
  if (done) for (let i = 0; i < 5; i++) spark(744 + Math.cos(i * 1.25 - .4) * 330, 1040 + Math.sin(i * 1.25 - .4) * 480, 34 + 14 * Math.sin(t * 9 + i * 2), YEL, 7);
}
const FOUR = [['돈복', '#FFE58A'], ['고백', '#FFC9D6'], ['여행', '#BFE6FF'], ['승진', '#CDEFC4']], endPhone = (T) => [[T.T1 + .55, 'type'], [T.T1 + .95, 'type'], [T.T1 + 1.32, 'tap'], [T.T1 + 1.55, 'ding'], [T.T1 + 1.7, 'pop'], [T.T1 + 1.84, 'pop'], [T.T1 + 1.97, 'pop'], [T.T1 + 2.1, 'pop']];
const endWhen = (t, T, q) => { const p = t - T.T1; bg(VIO, '#8A5AF5', 'dots'); phoneW(q, on2(p), FOUR); title(['여러분은 *몇 월*일까요?', '*프로필 링크*에서 무료 확인'], t, { z: [112, 104], k: back(p / .22, 2) }); };

// ---- 1. 제일 먼저 보인 단어
const W12 = ['돈복', '승진', '합격', '고백', '설렘', '칭찬', '여행', '이사', '도전', '휴식', '여유', '새친구'];
{ const R = wordsReel({ words: W12, seed: 2027, title: ['제일 먼저 보인 단어', '*2027년 몇 월*에 올까?'], z: [120, 124], cta: CTA27, bgm: 'dreamy', bg: '#2E4FA3', dot: '#3A5CB2', t1: '#E6EEFF', t2: '#F7FAFF', trio: ['squirrel', 'sheep', 'parrot'] });
  REELS['words-when'] = { ...R, tail: .9, extra: endPhone, draw(t, T) { if (t >= T.T1) endWhen(t, T, on2(t)); else R.draw(t, { ...T, total: 1e9 }); } }; }

// ---- 2. 여섯 장 중 하나만
const wHouse = (x, y, s, r) => at(x, y, s, r, () => { S(rr(-86, -30, 172, 134, 10), { f: '#FFF6DE', w: 11 }); S([[-118, -20], [0, -122], [118, -20]], { f: '#F0553F', w: 11 }); S(rr(-28, 24, 56, 80, 8), { f: '#8A5A34', w: 9, sh: 0 }); S(rr(40, -4, 34, 34, 6), { f: '#A8E6FF', w: 7, sh: 0 }); });
const wLetter = (x, y, s, r) => at(x, y, s, r, () => { S(rr(-112, -76, 224, 152, 16), { f: '#fff', w: 11 }); L([[-104, -66], [0, 18], [104, -66]], { w: 9 }); P.heart(0, 14, .82, 0); });
const wCase = (x, y, s, r) => at(x, y, s, r, () => { L([[-36, -84], [-30, -128], [30, -128], [36, -84]], { w: 13 }); S(rr(-108, -84, 216, 176, 24), { f: '#4DA6E8', w: 12, clip: () => { D(rr(-70, -84, 22, 176, 0), '#2F86C8'); D(rr(48, -84, 22, 176, 0), '#2F86C8'); } }); S(ell(0, 4, 36, 36), { f: '#FFE14D', w: 8, sh: 0 }); });
const CARDS = [['돈복', '#FFE58A', (t) => { P.bill(-26, -14, .95, -10); P.bill(20, 6, .95, 8); P.coin(52, 44, 1.0, 0); P.coin(-50, 48, .9, 0); }], ['고백', '#FFC9D6', (t) => wLetter(0, 0, .92, -4)], ['여행', '#BFE6FF', (t) => wCase(0, 14, .82, 4)], ['승진', '#CDEFC4', (t) => P.crown(0, 12, 1.0, -3)], ['이사', '#FFD9B0', (t) => wHouse(0, 12, .84, 0)], ['휴식', '#D9CCF7', (t) => P.coffee(-8, 24, 1.15, 0, t)]];
REELS['pick-when'] = { beat: .42, n: 6, hold: 2.4, bgm: 'party', tail: .9, snd: CARDS.map(() => [[.02, 'whoosh', .4], [.16, 'pop', .8]]), extra: (T) => [[.7, 'poke'], [1.3, 'poke'], [1.9, 'poke'], ...endPhone(T)], draw(t, T) {
  const q = on2(t); if (t >= T.T1) return endWhen(t, T, q); const u = (t - T.T0) / .42; bg('#F2762E', '#F88B49', 'dots');
  const hot = t < T.T0 ? Math.floor(t / .42) % 6 : -1; // 고르는 동안 한 장씩 들썩인다
  critter('sheep', { t: q, x: 540, y: 896, s: .78, lx: Math.sin(q * 1.6) * .9, ly: .5, eye: 'dot', mouth: 'smile', aL: null, aR: null, sy: 1 + .02 * Math.sin(q * 5), ear: Math.sin(q * 5) * 6 });
  CARDS.forEach(([w, c, fn], i) => { const x = 212 + (i % 3) * 328, y = 966 + Math.floor(i / 3) * 420, z = u - i, f = clamp(z / .9), sx = Math.abs(Math.cos(PI * f)), open = f > .5, k = i === hot ? 1.05 : 1;
    at(x, y, k, (i % 2 ? 1.6 : -1.6) + (i === hot ? Math.sin(q * 16) * 2 : 0), () => { g.scale(Math.max(.03, sx), 1); S(rr(-150, -196, 300, 392, 34), { f: open ? '#fff' : c, w: 13 });
      if (!open) { g.save(); g.translate(0, -40); g.scale(1.12, 1.12); fn(q); g.restore(); T0_(w, 0, 134, 92); } else { T0_(w, 0, -112, 76, '#6B5D7D'); T0_('?', 0, 6, 210, '#E8342C'); T0_('월', 0, 134, 82); } }); });
  title(['*하나만* 골라 보세요', '2027년 *몇 월*에 올까?'], t, { z: [128, 120], y: [282, 424] });
} };

// ---- 3. 12/30: 주제별로 단어를 줄인 '몇 월에 올까?' 3편(대본·캡션 shorts/mix-scripts.mjs n 161~163). 단어는 W12 안에서만.
const WC = { 돈복: '#FFE58A', 승진: '#CDEFC4', 합격: '#D6E8FF', 고백: '#FFC9D6', 설렘: '#FFD6EC', 칭찬: '#FFF1B8', 여행: '#BFE6FF', 이사: '#FFD9B0', 도전: '#FFCFB8', 휴식: '#D9CCF7', 여유: '#D4F2E4', 새친구: '#E8DDFF' };
const whenReel = (id, o) => { const R = wordsReel({ cta: CTA27, bgm: 'dreamy', z: [120, 124], ...o }), W4 = o.words.slice(0, 4).map((w) => [w, WC[w]]);
  REELS[id] = { ...R, tail: .9, extra: endPhone, draw(t, T) { if (t >= T.T1) { const p = t - T.T1; bg(VIO, '#8A5AF5', 'dots'); phoneW(on2(t), on2(p), W4); title(['여러분은 *몇 월*일까요?', '*프로필 링크*에서 무료 확인'], t, { z: [112, 104], k: back(p / .22, 2) }); } else R.draw(t, { ...T, total: 1e9 }); } }; };
whenReel('when-love', { words: ['고백', '설렘', '새친구'], seed: 5171, title: ['제일 먼저 보인 단어', '*2027년 연애*는 몇 월?'], bg: '#8E4FB8', dot: '#9C5FC4', t1: '#F5EEFA', t2: '#FCF9FE', trio: ['dog', 'sheep', 'parrot'] });
whenReel('when-money', { words: ['돈복', '승진', '합격', '도전', '이사'], seed: 6283, title: ['제일 먼저 보인 단어', '*2027년 돈·일*은 몇 월?'], bg: '#C98A12', dot: '#D49A26', t1: '#FFF6E3', t2: '#FFFCF4', trio: ['squirrel', 'elephant', 'turtle'] });
whenReel('when-me', { words: ['휴식', '여유', '칭찬', '여행'], seed: 7397, title: ['제일 먼저 보인 단어', '*2027년 나를 위한 달*은?'], bg: '#3D6FB6', dot: '#4C7EC4', t1: '#EEF4FB', t2: '#F9FBFE', trio: ['wolf', 'hedgehog', 'snake'] });
