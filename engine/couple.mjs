// 커플 "우리 둘의 2027": 두 사람의 사주를 각각 계산한 뒤, 태어난 날끼리의 관계와
// 2027년 열두 달을 겹쳐 본다. 무료 화면(브라우저)과 유료 리포트(서버)가 함께 쓴다.
import { computeSaju } from './saju.mjs';

export const PLAIN = { 목: '나무', 화: '불', 토: '흙', 금: '쇠', 수: '물' };
export const ORDER = ['목', '화', '토', '금', '수']; // 상생: 다음 칸, 상극: 두 칸 뒤
export const STEM_HAP = ['甲己', '乙庚', '丙辛', '丁壬', '戊癸'];
export const pair = (list, a, b) => list.some((p) => (p[0] === a && p[1] === b) || (p[0] === b && p[1] === a));
const YUKHAP = ['子丑', '寅亥', '卯戌', '辰酉', '巳申', '午未'];
const CHUNG = ['子午', '丑未', '寅申', '卯酉', '辰戌', '巳亥'];
const SAMHAP = ['申子辰', '亥卯未', '寅午戌', '巳酉丑'];
export const branchRel = (a, b) => {
  if (a === b) return 'same';
  if (pair(YUKHAP, a, b) || SAMHAP.some((g) => g.includes(a) && g.includes(b))) return 'good';
  if (pair(CHUNG, a, b)) return 'clash';
  return 'plain';
};

// 받침 유무에 따른 조사
// 마지막 글자에 받침이 있는지. 숫자는 읽는 소리로 (2 '이' → 받침 없음, 1 '일' → 있음)
const DIGIT_BATCHIM = { 0: true, 1: true, 2: false, 3: true, 4: false, 5: false, 6: true, 7: true, 8: true, 9: false };
const has = (w) => {
  const ch = String(w).slice(-1);
  if (ch in DIGIT_BATCHIM) return DIGIT_BATCHIM[ch];
  const c = ch.charCodeAt(0);
  return c >= 0xac00 && c <= 0xd7a3 && (c - 0xac00) % 28 !== 0;
};
// josa('물','이','가') → '물이'. '나'+이/가는 '내가'
export const josa = (w, a, b) => (w === '나' && a === '이' ? '내가' : w + (has(w) ? a : b));
const q = (w, a, b) => `'${w}'${has(w) ? a : b}`; // q('물','이','가') → '물'이

// 오행 사이의 비유 (사주를 모르는 사람도 그림이 그려지게)
const GEN_IMAGE = { 목: '나무가 불을 키우듯', 화: '불이 흙을 데워 기름지게 하듯', 토: '흙 속에서 쇠가 나듯', 금: '차가운 쇠에 물이 맺히듯', 수: '물이 나무를 키우듯' };
const CTRL_IMAGE = { 목: '나무뿌리가 흙을 붙잡듯', 화: '불이 쇠를 녹여 모양을 잡듯', 토: '흙이 물길을 잡아 주듯', 금: '쇠가 나무를 다듬듯', 수: '물이 불을 식혀 주듯' };

// 2027년의 불이 각자에게 무엇인지 (index.html의 FIRE_MEANS와 같은 말)
export const FIRE_MEANS = { 비견: '나와 같은 편', 겁재: '동료와 경쟁자', 식신: '재능과 표현', 상관: '재능과 표현', 편재: '돈과 기회', 정재: '돈과 기회', 편관: '책임과 압박', 정관: '책임과 자리', 편인: '배움과 도움', 정인: '배움과 도움' };

/**
 * @param {object} a computeSaju 입력 + name
 * @param {object} b
 */
export function computeCouple(a, b) {
  const sa = computeSaju(a), sb = computeSaju(b);
  // 문장 속 호칭: 이름이 있으면 '지안님', 없으면 '나'·'상대'
  const na = a.name ? `${a.name}님` : '나', nb = b.name ? `${b.name}님` : '상대';
  const ea = sa.dayMaster.element, eb = sb.dayMaster.element;
  const ia = ORDER.indexOf(ea), ib = ORDER.indexOf(eb);
  const stemHap = pair(STEM_HAP, sa.dayMaster.hanja, sb.dayMaster.hanja);
  const pa = PLAIN[ea], pb = PLAIN[eb];

  // 태어난 날의 기운끼리의 관계
  let rel;
  if (stemHap) rel = { type: 'hap', title: '끌림이 깊어지는 해', line: '태어난 날의 글자끼리 서로 끌어당기는 짝', desc: `${josa(na, '은', '는')} '${pa}', ${josa(nb, '은', '는')} '${pb}'의 날에 태어났습니다. 서로 다른 기운이지만 태어난 날의 글자끼리 짝을 이루는, 사주에서 끌림이 강하다고 보는 조합입니다. 처음 끌린 이유를 다시 확인하게 되기 쉽습니다.` };
  else if (ea === eb) rel = { type: 'same', title: '닮아서 단단해지는 해', line: `둘 다 '${pa}'의 날에 태어난 닮은 짝`, desc: `두 사람 모두 '${pa}'의 날에 태어났습니다. 말하지 않아도 통하는 게 많은 대신, 고집도 같은 방향으로 세우기 쉽습니다. 한 사람이 먼저 물러서는 순서를 정해 두면 편합니다.` };
  else if ((ia + 1) % 5 === ib || (ib + 1) % 5 === ia) {
    const [g, t, gn, tn] = (ia + 1) % 5 === ib ? [ea, eb, na, nb] : [eb, ea, nb, na];
    rel = { type: 'gen', giver: gn, title: '서로를 키워 주는 해', line: `${GEN_IMAGE[g]}, 한 사람이 다른 사람을 살리는 짝`, desc: `${q(PLAIN[g], '이', '가')} ${q(PLAIN[t], '을', '를')} 살리는 사이입니다. ${GEN_IMAGE[g]}, ${josa(gn, '이', '가')} ${josa(tn, '을', '를')} 북돋아 주는 쪽이 되기 쉽습니다. 주는 쪽도 지치지 않게 고맙다는 말을 자주 건네세요.` };
  } else {
    const [c, t, cn, tn] = (ia + 2) % 5 === ib ? [ea, eb, na, nb] : [eb, ea, nb, na];
    rel = { type: 'ctrl', guide: cn, title: '서로를 다듬어 주는 해', line: `${CTRL_IMAGE[c]}, 한 사람이 방향을 잡아 주는 짝`, desc: `${q(PLAIN[c], '이', '가')} ${q(PLAIN[t], '을', '를')} 다잡는 사이입니다. ${CTRL_IMAGE[c]}, ${josa(cn, '이', '가')} ${tn}의 방향을 잡아 주기 쉽습니다. 둘 다 단단해지는 관계지만, 조언이 잔소리로 들리지 않게 말투를 고르세요.` };
  }

  // 일지(생활 리듬)와 띠
  const life = branchRel(sa.pillars.day.hanja[1], sb.pillars.day.hanja[1]);
  const zodiacRel = branchRel(sa.pillars.year.hanja[1], sb.pillars.year.hanja[1]);
  const LIFE = { good: '같이 있을 때 편안함이 큰 편', same: '생활 리듬이 닮은 편', clash: '생활 리듬이 달라 부딪히기 쉬운 편 (각자 시간을 존중하면 오히려 오래 갑니다)', plain: '생활 리듬은 무난한 편' };
  const ZODIAC = { good: '띠 궁합도 좋은 짝', same: '같은 띠', clash: '띠로는 맞서는 짝', plain: '띠 궁합은 무난' };

  // 열두 달 겹쳐 보기: 둘 다 좋은 달 / 서로 배려할 달
  const months = sa.months2027.map((m, k) => {
    const o = sb.months2027[k];
    const both = m.tone === '기회' && o.tone === '기회';
    const care = m.tone === '주의' || o.tone === '주의';
    return { index: m.index, mainMonth: m.mainMonth, period: m.period, a: m.tone, b: o.tone, sum: Math.round((m.score + o.score) * 10) / 10, low: Math.min(m.score, o.score), tag: both ? '함께 기회' : care ? '배려' : '평온' };
  });
  const goodPool = months.filter((m) => m.tag !== '배려');
  const best = [...(goodPool.length >= 2 ? goodPool : months)].sort((x, y) => y.sum - x.sum || y.low - x.low).slice(0, 2).sort((x, y) => x.index - y.index);
  const care = [...months].sort((x, y) => x.sum - y.sum || x.low - y.low)[0];

  // 2027 둘의 온도 (재미로 보는 지표, 62~98℃). 낮게 나와도 '따뜻한' 범위만 쓴다.
  let t = 72 + { hap: 12, gen: 8, same: 5, ctrl: 3 }[rel.type];
  t += { good: 6, same: 3, clash: -4, plain: 0 }[life] + { good: 4, same: 2, clash: -3, plain: 0 }[zodiacRel];
  t += Math.min(4, months.filter((m) => m.tag === '함께 기회').length * 2) - Math.min(4, months.filter((m) => m.tag === '배려').length);
  t += (sa.pillars.day.hanja.charCodeAt(0) + sb.pillars.day.hanja.charCodeAt(1)) % 5;
  const temperature = Math.max(62, Math.min(98, Math.round(t)));

  const person = (s, name) => ({
    name, element: s.dayMaster.element, plain: PLAIN[s.dayMaster.element], zodiac: s.zodiac.label,
    fireGod: s.year2027.stemTenGod, fireMeans: FIRE_MEANS[s.year2027.stemTenGod],
  });
  return {
    a: person(sa, a.name || ''), b: person(sb, b.name || ''), relation: rel, stemHap, life: { type: life, text: LIFE[life] },
    zodiac: { type: zodiacRel, text: ZODIAC[zodiacRel] }, months, best, care, temperature,
    saju: { a: sa, b: sb },
  };
}

// 리포트를 쓰는 AI에게 넘길 요약 (원국 계산 결과는 그대로, 생년월일·대운은 뺀다)
export function coupleForPrompt(c) {
  const slim = (s) => ({
    pillars: s.pillars, dayMaster: s.dayMaster, zodiac: s.zodiac, elements: s.elements, strength: s.strength,
    favorable: s.favorable.elements, year2027: s.year2027,
    months2027: s.months2027.map(({ index, mainMonth, period, stemTenGod, relations, score, tone }) => ({ index, mainMonth, period, stemTenGod, relations, score, tone })),
    timeKnown: s.input.timeKnown,
  });
  return {
    relation: { type: c.relation.type, summary: c.relation.desc }, life: c.life, zodiac: c.zodiac,
    temperature: c.temperature, bestMonths: c.best.map((m) => m.mainMonth), careMonth: c.care.mainMonth,
    months: c.months.map(({ index, mainMonth, a, b, tag }) => ({ index, mainMonth, toneA: a, toneB: b, tag })),
    personA: { name: c.a.name, ...slim(c.saju.a) }, personB: { name: c.b.name, ...slim(c.saju.b) },
  };
}

