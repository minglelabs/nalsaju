// 사주 엔진: 생년월일시 → 사주팔자 + 2027(丁未) 세운·월운 분석 데이터
// - 연/월주: 절기 시각(UTC 기준 실제 순간)으로 판정
// - 일/시주: 한국 표준시 변천·서머타임을 반영한 뒤 동경 127.5도 기준(-30분) 보정
import lunarPkg from 'lunar-javascript';
import KoreanLunarCalendar from 'korean-lunar-calendar';

const { Solar } = lunarPkg;

export const STEMS = ['甲', '乙', '丙', '丁', '戊', '己', '庚', '辛', '壬', '癸'];
export const BRANCHES = ['子', '丑', '寅', '卯', '辰', '巳', '午', '未', '申', '酉', '戌', '亥'];
const STEM_KO = ['갑', '을', '병', '정', '무', '기', '경', '신', '임', '계'];
const BRANCH_KO = ['자', '축', '인', '묘', '진', '사', '오', '미', '신', '유', '술', '해'];
const ANIMALS = ['쥐', '소', '호랑이', '토끼', '용', '뱀', '말', '양', '원숭이', '닭', '개', '돼지'];
const ELEMENTS = ['목', '화', '토', '금', '수'];
const STEM_EL = [0, 0, 1, 1, 2, 2, 3, 3, 4, 4]; // 甲乙목 丙丁화 戊己토 庚辛금 壬癸수
const BRANCH_MAIN_STEM = [9, 5, 0, 1, 4, 2, 3, 5, 6, 7, 4, 8]; // 지장간 본기
const DAY_MASTER_IMAGE = [
  '곧게 뻗는 큰 나무', '유연하게 뻗어가는 덩굴과 꽃', '세상을 비추는 태양', '어둠을 밝히는 촛불',
  '묵직한 큰 산', '만물을 기르는 논밭', '단단한 바위와 무쇠', '날카롭게 빛나는 보석',
  '넓고 깊은 바다', '스며드는 비와 시냇물',
];
const EL_META = {
  목: { color: '초록·청색', direction: '동쪽', numbers: [3, 8] },
  화: { color: '빨강·보라', direction: '남쪽', numbers: [2, 7] },
  토: { color: '노랑·베이지', direction: '중앙', numbers: [5, 10] },
  금: { color: '흰색·은색', direction: '서쪽', numbers: [4, 9] },
  수: { color: '검정·남색', direction: '북쪽', numbers: [1, 6] },
};

// ── 시간대 ─────────────────────────────────────────────
function tzOffsetMs(tz, utcMs) {
  const dtf = new Intl.DateTimeFormat('en-US', {
    timeZone: tz, hourCycle: 'h23', year: 'numeric', month: '2-digit', day: '2-digit',
    hour: '2-digit', minute: '2-digit', second: '2-digit',
  });
  const p = Object.fromEntries(dtf.formatToParts(new Date(utcMs)).map((x) => [x.type, x.value]));
  return Date.UTC(+p.year, +p.month - 1, +p.day, +p.hour, +p.minute, +p.second) - utcMs;
}
function wallToUtc(tz, y, m, d, hh, mm) {
  const wall = Date.UTC(y, m - 1, d, hh, mm);
  let guess = wall - 9 * 3600e3;
  for (let i = 0; i < 4; i++) {
    const next = wall - tzOffsetMs(tz, guess);
    if (next === guess) break;
    guess = next;
  }
  return guess;
}
const solarAt = (utcMs, offsetHours) => {
  const t = new Date(utcMs + offsetHours * 3600e3);
  return Solar.fromYmdHms(t.getUTCFullYear(), t.getUTCMonth() + 1, t.getUTCDate(), t.getUTCHours(), t.getUTCMinutes(), 0);
};

// ── 간지 유틸 ───────────────────────────────────────────
const parseGz = (gz) => ({ s: STEMS.indexOf(gz[0]), b: BRANCHES.indexOf(gz[1]) });
const gzKo = (s, b) => STEM_KO[s] + BRANCH_KO[b];

/** 일간 기준 십성 */
export function tenGod(dayStem, otherStem) {
  const de = STEM_EL[dayStem], oe = STEM_EL[otherStem];
  const same = dayStem % 2 === otherStem % 2;
  const diff = (oe - de + 5) % 5; // 0 비겁, 1 식상, 2 재성, 3 관성, 4 인성
  return [
    same ? '비견' : '겁재', same ? '식신' : '상관', same ? '편재' : '정재',
    same ? '편관' : '정관', same ? '편인' : '정인',
  ][diff];
}
const TEN_GROUP = { 비견: '비겁', 겁재: '비겁', 식신: '식상', 상관: '식상', 편재: '재성', 정재: '재성', 편관: '관성', 정관: '관성', 편인: '인성', 정인: '인성' };

const pairIn = (list, a, b) => list.some(([x, y]) => (x === a && y === b) || (x === b && y === a));
const B = (ch) => BRANCHES.indexOf(ch);
const YUKHAP = [['子', '丑'], ['寅', '亥'], ['卯', '戌'], ['辰', '酉'], ['巳', '申'], ['午', '未']].map((p) => p.map(B));
const CHUNG = [['子', '午'], ['丑', '未'], ['寅', '申'], ['卯', '酉'], ['辰', '戌'], ['巳', '亥']].map((p) => p.map(B));
const SAMHAP = [['申', '子', '辰', '수'], ['亥', '卯', '未', '목'], ['寅', '午', '戌', '화'], ['巳', '酉', '丑', '금']];
const HYEONG = [['寅', '巳'], ['巳', '申'], ['寅', '申'], ['丑', '戌'], ['戌', '未'], ['丑', '未'], ['子', '卯']].map((p) => p.map(B));
const HAE = [['子', '未'], ['丑', '午'], ['寅', '巳'], ['卯', '辰'], ['申', '亥'], ['酉', '戌']].map((p) => p.map(B));
const STEM_HAP = [[0, 5], [1, 6], [2, 7], [3, 8], [4, 9]];
const STEM_CHUNG = [[0, 6], [1, 7], [2, 8], [3, 9]];

/** 들어오는 간지(세운·월운)와 원국 기둥 사이의 합·충·형·해 */
function relations(inS, inB, pillars) {
  const out = [];
  for (const [pos, p] of Object.entries(pillars)) {
    if (!p) continue;
    const where = { year: '연', month: '월', day: '일', hour: '시' }[pos];
    if (pairIn(STEM_HAP, inS, p.s)) out.push({ type: '천간합', with: `${where}간 ${STEM_KO[p.s]}`, pos, good: true });
    if (pairIn(STEM_CHUNG, inS, p.s)) out.push({ type: '천간충', with: `${where}간 ${STEM_KO[p.s]}`, pos, good: false });
    if (pairIn(YUKHAP, inB, p.b)) out.push({ type: '육합', with: `${where}지 ${BRANCH_KO[p.b]}`, pos, good: true });
    if (pairIn(CHUNG, inB, p.b)) out.push({ type: '충', with: `${where}지 ${BRANCH_KO[p.b]}`, pos, good: false });
    if (pairIn(HYEONG, inB, p.b)) out.push({ type: '형', with: `${where}지 ${BRANCH_KO[p.b]}`, pos, good: false });
    if (pairIn(HAE, inB, p.b)) out.push({ type: '해', with: `${where}지 ${BRANCH_KO[p.b]}`, pos, good: false });
    for (const [a, b, c, el] of SAMHAP) {
      const g = [B(a), B(b), B(c)];
      if (inB !== p.b && g.includes(inB) && g.includes(p.b)) out.push({ type: `삼합(${el})`, with: `${where}지 ${BRANCH_KO[p.b]}`, pos, good: true });
    }
  }
  return out;
}

function samjae2027(yearBranch) {
  // 2027 未년: 亥卯未생의 날삼재(삼재가 끝나는 해)
  return [B('亥'), B('卯'), B('未')].includes(yearBranch) ? '날삼재' : null;
}

// ── 메인 ───────────────────────────────────────────────
/**
 * @param {object} i
 * @param {number} i.year @param {number} i.month @param {number} i.day
 * @param {number|null} [i.hour] 태어난 시(0-23). 모르면 null
 * @param {number} [i.minute]
 * @param {'M'|'F'} i.gender
 * @param {'solar'|'lunar'} [i.calendar] @param {boolean} [i.leapMonth]
 * @param {boolean} [i.solarCorrection] 동경 127.5도 보정(기본 true)
 */
export function computeSaju(i) {
  let { year, month, day } = i;
  if (i.calendar === 'lunar') {
    const cal = new KoreanLunarCalendar();
    if (!cal.setLunarDate(year, month, day, !!i.leapMonth)) throw new Error('유효하지 않은 음력 날짜입니다');
    ({ year, month, day } = cal.getSolarCalendar());
  }
  const timeKnown = i.hour !== null && i.hour !== undefined;
  const hh = timeKnown ? i.hour : 12;
  const mm = timeKnown ? (i.minute ?? 0) : 0;

  const utc = wallToUtc('Asia/Seoul', year, month, day, hh, mm);
  // 연·월주: 라이브러리의 절기 시각은 UTC+8 기준 → 같은 순간을 UTC+8 벽시계로 넣는다
  const lunarCst = solarAt(utc, 8).getLunar();
  const ecCst = lunarCst.getEightChar();
  // 일·시주: 실제 태양시에 가깝게 (UTC+8:30). 보정을 끄면 당시 시계 그대로.
  const correction = i.solarCorrection !== false;
  const localOffset = correction ? 8.5 : tzOffsetMs('Asia/Seoul', utc) / 3600e3;
  const ecLocal = solarAt(utc, localOffset).getLunar().getEightChar();
  ecLocal.setSect(1); // 자시(23시)부터 다음 날 일진

  const raw = {
    year: parseGz(ecCst.getYear()),
    month: parseGz(ecCst.getMonth()),
    day: parseGz(ecLocal.getDay()),
    hour: timeKnown ? parseGz(ecLocal.getTime()) : null,
  };
  let daeun = null;
  // 대운
  try {
    const list = ecCst.getYun(i.gender === 'M' ? 1 : 0).getDaYun()
      .filter((d) => d.getGanZhi())
      .map((d) => {
        const g = parseGz(d.getGanZhi());
        return { hanja: d.getGanZhi(), ko: gzKo(g.s, g.b), startAge: d.getStartAge(), endAge: d.getEndAge(), startYear: d.getStartYear(), endYear: d.getEndYear(), stemTenGod: tenGod(raw.day.s, g.s), branchTenGod: tenGod(raw.day.s, BRANCH_MAIN_STEM[g.b]) };
      });
    daeun = { current: list.find((d) => d.startYear <= 2027 && 2027 <= d.endYear) ?? null, list: list.slice(0, 8) };
  } catch { /* 대운 계산 실패 시 생략 */ }

  return { input: { ...i, solar: { year, month, day }, timeKnown, solarCorrection: correction }, ...analyzePillars(raw, daeun) };
}

// 네 기둥(연·월·일·시)만으로 나머지 풀이 재료를 계산한다. 생년월일 없이 서버에서도 쓸 수 있다.
// raw = { year:{s,b}, month:{s,b}, day:{s,b}, hour:{s,b}|null }, daeun = 계산된 대운(없으면 null)
export function analyzePillars(raw, daeun = null) {
  const dm = raw.day.s;

  const describe = (p, isDay) => p && {
    hanja: STEMS[p.s] + BRANCHES[p.b],
    ko: gzKo(p.s, p.b),
    stemElement: ELEMENTS[STEM_EL[p.s]],
    branchElement: ELEMENTS[STEM_EL[BRANCH_MAIN_STEM[p.b]]],
    stemTenGod: isDay ? '일간(나)' : tenGod(dm, p.s),
    branchTenGod: tenGod(dm, BRANCH_MAIN_STEM[p.b]),
  };
  const pillars = {
    year: describe(raw.year), month: describe(raw.month), day: describe(raw.day, true), hour: describe(raw.hour),
  };

  // 오행 분포 (천간 + 지지 본기)
  const elements = Object.fromEntries(ELEMENTS.map((e) => [e, 0]));
  const groups = { 비겁: 0, 식상: 0, 재성: 0, 관성: 0, 인성: 0 };
  let support = 0, total = 0;
  for (const [pos, p] of Object.entries(raw)) {
    if (!p) continue;
    elements[ELEMENTS[STEM_EL[p.s]]]++;
    elements[ELEMENTS[STEM_EL[BRANCH_MAIN_STEM[p.b]]]]++;
    const items = [[p.s, 1, pos === 'day'], [BRANCH_MAIN_STEM[p.b], pos === 'month' ? 3 : pos === 'day' ? 1.5 : 1, false]];
    for (const [s, w, self] of items) {
      const g = TEN_GROUP[tenGod(dm, s)];
      if (!self) groups[g]++;
      total += w;
      if (g === '비겁' || g === '인성') support += w;
    }
  }
  const ratio = support / total;
  const strength = ratio >= 0.55 ? '신강' : ratio <= 0.4 ? '신약' : '중화';
  // 보완 오행(참고용 간이 판단): 신강이면 기운을 빼주는 쪽, 신약이면 도와주는 쪽 중 가장 적은 오행
  const dmEl = STEM_EL[dm];
  const candidates = (strength === '신강' ? [1, 2, 3] : strength === '신약' ? [4, 0] : [1, 2, 3, 4, 0])
    .map((d) => ELEMENTS[(dmEl + d) % 5]);
  const favorable = [...candidates].sort((a, b) => elements[a] - elements[b]).slice(0, 2);

  // 2027 丁未 세운
  const Y = parseGz('丁未');
  const year2027 = {
    hanja: '丁未', ko: '정미', nickname: '붉은 양의 해',
    stemTenGod: tenGod(dm, Y.s), branchTenGod: tenGod(dm, BRANCH_MAIN_STEM[Y.b]),
    relations: relations(Y.s, Y.b, raw),
    samjae: samjae2027(raw.year.b),
  };

  // 2027 월운 (절기월 12개: 입춘 ~ 다음 해 입춘 전)
  const table = Solar.fromYmdHms(2027, 6, 15, 12, 0, 0).getLunar().getJieQiTable();
  const next = Solar.fromYmdHms(2028, 3, 15, 12, 0, 0).getLunar().getJieQiTable();
  const JIE = ['立春', '惊蛰', '清明', '立夏', '芒种', '小暑', '立秋', '白露', '寒露', '立冬', '大雪'];
  const JIE_KO = ['입춘', '경칩', '청명', '입하', '망종', '소서', '입추', '백로', '한로', '입동', '대설', '소한'];
  const starts = [...JIE.map((k) => table[k]), next['小寒'], next['立春']].map((s) => {
    // CST → KST(+1h) 표시용 날짜
    const t = new Date(Date.UTC(s.getYear(), s.getMonth() - 1, s.getDay(), s.getHour() + 1, s.getMinute()));
    return { y: t.getUTCFullYear(), m: t.getUTCMonth() + 1, d: t.getUTCDate() };
  });
  const months2027 = [];
  for (let k = 0; k < 12; k++) {
    const s = (Y.s * 2 + 2 + k) % 10; // 丁년 寅월 = 壬
    const b = (2 + k) % 12;
    const rel = relations(s, b, raw);
    const sg = tenGod(dm, s), bg = tenGod(dm, BRANCH_MAIN_STEM[b]);
    let score = 0;
    for (const r of rel) {
      const w = r.pos === 'day' ? 2 : r.pos === 'month' ? 1.5 : 1;
      score += r.good ? w : -w;
    }
    for (const e of [ELEMENTS[STEM_EL[s]], ELEMENTS[STEM_EL[BRANCH_MAIN_STEM[b]]]]) if (favorable.includes(e)) score += 1;
    const st = starts[k], en = starts[k + 1];
    const end = new Date(Date.UTC(en.y, en.m - 1, en.d - 1));
    months2027.push({
      index: k + 1, solarTerm: JIE_KO[k],
      period: `${st.m}/${st.d}~${end.getUTCMonth() + 1}/${end.getUTCDate()}`,
      mainMonth: `${st.m}월`, year: st.y,
      hanja: STEMS[s] + BRANCHES[b], ko: gzKo(s, b),
      stemTenGod: sg, branchTenGod: bg,
      relations: rel.map(({ type, with: w, good }) => ({ type, with: w, good })),
      score: Math.round(score * 10) / 10,
      tone: score >= 2 ? '기회' : score <= -2 ? '주의' : '평온',
    });
  }

  return {
    pillars,
    dayMaster: {
      hanja: STEMS[dm], ko: STEM_KO[dm], element: ELEMENTS[dmEl], yinYang: dm % 2 === 0 ? '양' : '음',
      image: DAY_MASTER_IMAGE[dm],
    },
    zodiac: { animal: ANIMALS[raw.year.b], label: `${ANIMALS[raw.year.b]}띠`, basis: '입춘 기준' },
    elements,
    missingElements: ELEMENTS.filter((e) => elements[e] === 0),
    dominantElements: ELEMENTS.filter((e) => elements[e] >= 3),
    tenGodGroups: groups,
    strength: { label: strength, supportRatio: Math.round(ratio * 100) / 100 },
    favorable: { elements: favorable, ...Object.fromEntries(['color', 'direction', 'numbers'].map((k) => [k, favorable.map((e) => EL_META[e][k])])) },
    daeun,
    year2027,
    months2027,
  };
}
