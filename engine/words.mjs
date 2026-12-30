// 2027년 단어 달력(재미용): 열두 달에 단어를 하나씩 붙인다.
// 그 달의 기운이 나에게 무엇인지(십성)와 태어난 날과의 합·충을 점수로 매기고, 단어 열두 개가 겹치지 않으면서 점수 합이 가장 커지게 나눈다.
// 릴스 '제일 먼저 보인 단어, 2027년 몇 월에 올까?'의 답이라 단어를 바꾸면 shorts/2d/r-words.js의 글자판도 같이 바꾼다.
const TG = ['비견', '겁재', '식신', '상관', '편재', '정재', '편관', '정관', '편인', '정인'];
//            십성별 어울림(위 순서)                               태어난 날과 합 · 충 · 맑은 달 · 조심할 달
const FIT = {
  돈복: [[0, -1, 1, .5, 3, 3.2, 0, 0, 0, 0], .5, -1, 1, -1.5],
  승진: [[0, 0, 0, -1, .5, .5, 2, 3.2, 0, 1.2], .5, -.5, 1, -1],
  합격: [[0, 0, .5, 0, 0, 0, .5, 1.8, 2, 3.2], .5, -.5, 1, -1],
  고백: [[.3, 0, 2, 3, 1, .6, 0, .6, 0, 0], 1.5, -.5, 1, -1],
  설렘: [[.3, .3, 1, 1, 2, 1, .5, 1, 0, 0], 2.2, 0, 1, -1],
  칭찬: [[.5, 0, 1.8, .5, 0, .6, 0, 1.8, .5, 2], .5, -.5, 1, -1],
  여행: [[.6, .8, 1, 1.8, 1.8, 0, 0, 0, .6, 0], 0, 1.5, .3, 0],
  이사: [[.6, 1, 0, .6, .6, 0, 1, 0, 1.2, .6], 0, 2.8, 0, .5],
  도전: [[1, 1.5, 0, 1.6, .8, 0, 3, .6, 0, 0], 0, .5, .3, .3],
  휴식: [[0, 0, .6, 0, 0, .3, 0, 0, 3, 1.6], 0, 0, -.6, 1.6],
  여유: [[1, 0, 2.6, 0, 0, 1.5, -1, 0, .6, .8], .3, -.5, 0, -.5],
  새친구: [[3.2, 2.8, .5, .6, .3, 0, 0, 0, 0, 0], .6, 0, .3, 0],
};
export const YEAR_WORDS = Object.keys(FIT);

/** 리포트에 넘길 때: 달마다 word를 붙여 무료 화면과 유료 리포트가 같은 단어를 말하게 한다 */
export const withWords = (saju) => { const w = yearWords(saju); saju.months2027.forEach((m, i) => { m.word = w[i]; }); return saju; };

/** 단어 하나가 그 달에 얼마나 어울리는지 (engine/ask.mjs도 쓴다) */
export function wordFit(w, m) {
  const [f, h, c, good, bad] = FIT[w], s = TG.indexOf(m.stemTenGod), b = TG.indexOf(m.branchTenGod);
  const hap = m.relations.some((r) => r.good && r.with[0] === '일'), chung = m.relations.some((r) => !r.good && r.type.includes('충'));
  return f[s] + 1.1 * f[b] + (hap ? h : 0) + (chung ? c : 0) + (m.tone === '기회' ? good : m.tone === '주의' ? bad : 0);
}

/** @returns {string[]} months2027 순서대로 단어 열두 개 */
export function yearWords(saju) {
  const M = saju.months2027, n = 12;
  const fit = M.map((m) => { // 달 × 단어 점수
    return YEAR_WORDS.map((w) => wordFit(w, m));
  });
  // 겹치지 않게 나누기: 앞 달부터 채우면서 '이미 쓴 단어 묶음'마다 가장 좋은 점수를 남긴다
  let best = new Map([[0, [0, []]]]);
  for (let i = 0; i < n; i++) {
    const next = new Map();
    for (const [used, [v, pick]] of best) for (let j = 0; j < n; j++) if (!(used >> j & 1)) {
      const k = used | 1 << j, x = v + fit[i][j]; if (!next.has(k) || next.get(k)[0] < x - 1e-9) next.set(k, [x, [...pick, j]]);
    }
    best = next;
  }
  return best.get((1 << n) - 1)[1].map((j) => YEAR_WORDS[j]);
}
