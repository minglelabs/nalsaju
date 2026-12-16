// 가족 "우리 가족 2027": 2~5명의 사주를 각각 계산하고, 2027년 열두 달을 겹쳐 본다.
// 아이(role '아이')에게는 강점과 어른이 도와줄 방법만 말한다. 무료 화면(브라우저)과 유료 리포트(서버)가 함께 쓴다.
import { computeSaju } from './saju.mjs';
import { PLAIN, FIRE_MEANS, josa } from './couple.mjs';

export const ROLES = ['나', '배우자', '아이', '부모님', '형제자매', '조부모', '기타'];
export const MAX_MEMBERS = 5;
const ORDER = ['목', '화', '토', '금', '수'];
const GROUP = { 비견: '비겁', 겁재: '비겁', 식신: '식상', 상관: '식상', 편재: '재성', 정재: '재성', 편관: '관성', 정관: '관성', 편인: '인성', 정인: '인성' };

// 어른: 2027년의 불이 무엇인지에 따른 한 줄 (index.html의 YEAR_MEANING을 짧게)
const ADULT = {
  비견: '내 이름에 힘이 실리는 해', 겁재: '사람과 경쟁이 느는 해', 식신: '재능을 꺼내 쓰는 해', 상관: '표현과 변화의 해',
  편재: '돈과 기회가 움직이는 해', 정재: '쌓아 온 것이 돌아오는 해', 편관: '버틴 만큼 단단해지는 해', 정관: '자리와 책임이 생기는 해',
  편인: '공부와 직관이 깊어지는 해', 정인: '도움과 배움이 따르는 해',
};
// 아이: 강점과 도와줄 방법만
const CHILD = {
  비겁: ['친구와 함께 크는 해', '친구가 늘고 자기 생각이 또렷해지기 쉬워요. 양보했을 때 꼭 알아봐 주세요.'],
  식상: ['재능이 꽃피는 해', '그리고, 말하고, 만드는 데 재미를 붙이기 쉬워요. 결과보다 시도를 칭찬해 주세요.'],
  재성: ['세상 구경이 즐거운 해', '직접 해 보고 만져 보며 배우기 쉬워요. 작은 용돈 관리를 맡겨 보세요.'],
  관성: ['규칙을 익히는 해', '해야 할 일이 늘어 버거워할 수 있어요. 하나씩 해낼 때마다 알아봐 주세요.'],
  인성: ['배움이 쏙쏙 들어오는 해', '책과 이야기에 마음이 잘 열려요. 함께 읽는 시간을 늘려 보세요.'],
};
// 가족 대부분이 같은 쪽이면 그 말로, 아니면 '각자의 색'
const FAMILY_TITLE = { 비겁: '식구가 똘똘 뭉치는 해', 식상: '각자 재능이 꽃피는 해', 재성: '살림이 불어나는 해', 관성: '각자 자리를 잡는 해', 인성: '배우고 서로 돕는 해' };
const EL_POWER = { 목: '새로 시작하는 힘', 화: '표현하고 드러내는 힘', 토: '버티고 품는 힘', 금: '정리하고 결단하는 힘', 수: '쉬고 생각하는 힘' };
const EL_TIP = { 목: '새로운 걸 함께 시작해 보세요', 화: '서로 칭찬을 소리 내어 해 주세요', 토: '정해진 가족 시간을 꾸준히 지키세요', 금: '집안 규칙 하나를 함께 정해 보세요', 수: '함께 쉬는 시간을 일부러 만드세요' };
const GEN_IMAGE = { 목: '나무가 불을 키우듯', 화: '불이 흙을 데우듯', 토: '흙 속에서 쇠가 나듯', 금: '쇠에 물이 맺히듯', 수: '물이 나무를 키우듯' };

/** 만 나이가 14세 미만인지 (법정대리인 동의가 필요한지). today: Date */
export function isUnder14(p, today = new Date()) {
  const y = today.getFullYear() - p.year - ((today.getMonth() + 1 < p.month || (today.getMonth() + 1 === p.month && today.getDate() < p.day)) ? 1 : 0);
  return y < 14; // 음력 입력이어도 연·월 차이로 몇 주 정도만 어긋나므로 동의 판단에는 충분하다
}

/**
 * @param {Array<object>} members computeSaju 입력 + role + name
 */
export function computeFamily(members) {
  if (!Array.isArray(members) || members.length < 2 || members.length > MAX_MEMBERS) throw new Error(`가족은 2~${MAX_MEMBERS}명까지 볼 수 있어요.`);
  // 호칭: 이름이 있으면 '지안', 없으면 역할(같은 역할이 여럿이면 번호)
  const seen = {};
  const people = members.map((m, i) => {
    const s = computeSaju(m);
    const role = ROLES.includes(m.role) ? m.role : '기타';
    const sameRole = members.filter((x) => x.role === role).length > 1;
    seen[role] = (seen[role] || 0) + 1;
    const label = m.name || (sameRole ? `${role} ${seen[role]}` : role);
    const god = s.year2027.stemTenGod, group = GROUP[god];
    const child = role === '아이';
    return {
      index: i, role, name: m.name || '', label, child,
      element: s.dayMaster.element, plain: PLAIN[s.dayMaster.element], zodiac: s.zodiac.label,
      fireGod: god, fireMeans: FIRE_MEANS[god], group,
      title: child ? CHILD[group][0] : ADULT[god], tip: child ? CHILD[group][1] : null,
      saju: s,
    };
  });
  const n = people.length;

  // 가족 제목: 두 사람 이상이 같은 쪽이면 가장 많은 쪽의 말 (동률이면 '나'에 가까운 사람 쪽)
  const counts = {};
  for (const p of people) counts[p.group] = (counts[p.group] || 0) + 1;
  const [topGroup, topN] = Object.entries(counts).sort((a, b) => b[1] - a[1])[0];
  const title = topN >= 2 ? FAMILY_TITLE[topGroup] : '각자의 색이 빛나는 해';

  // 우리 집 기운 지도: 태어난 날의 기운이 누구에게 있고, 없는 기운은 무엇인지
  const elements = Object.fromEntries(ORDER.map((e) => [PLAIN[e], people.filter((p) => p.element === e).map((p) => p.label)]));
  const missing = ORDER.filter((e) => !people.some((p) => p.element === e)).map((e) => ({ plain: PLAIN[e], power: EL_POWER[e], tip: EL_TIP[e] }));

  // 누가 누구를 북돋나 (상생 관계만, 같은 기운끼리 묶는다: "수진·현우가 서아를")
  const supports = [];
  for (const e of ORDER) {
    const next = ORDER[(ORDER.indexOf(e) + 1) % 5];
    const from = people.filter((p) => p.element === e).map((p) => p.label);
    const to = people.filter((p) => p.element === next).map((p) => p.label);
    if (!from.length || !to.length) continue;
    const A = from.join('·'), B = to.join('·');
    supports.push({ from, to, text: `${GEN_IMAGE[e]}, ${josa(A, '이', '가')} ${josa(B, '을', '를')} 북돋아 주기 쉬워요` });
  }

  // 열두 달 겹쳐 보기
  const months = people[0].saju.months2027.map((m, k) => {
    const tones = people.map((p) => p.saju.months2027[k].tone);
    const good = tones.filter((t) => t === '기회').length, bad = tones.filter((t) => t === '주의').length;
    const sum = Math.round(people.reduce((acc, p) => acc + p.saju.months2027[k].score, 0) * 10) / 10;
    const tag = good >= Math.ceil(n / 2) && bad === 0 ? '가족 기회' : bad >= Math.max(1, Math.ceil(n / 3)) ? '챙길 달' : '평온';
    // 챙길 달에는 누가 예민해지기 쉬운지 (아이는 '컨디션'으로)
    const who = people.filter((p) => p.saju.months2027[k].tone === '주의').map((p) => p.label);
    return { index: m.index, mainMonth: m.mainMonth, period: m.period, tones, good, bad, sum, tag, who };
  });
  const pool = months.filter((m) => m.tag !== '챙길 달');
  // 온 가족이 좋은 달: 조심할 사람이 적은 달 → 기회인 사람이 많은 달 → 점수 합
  const best = [...(pool.length >= 2 ? pool : months)].sort((x, y) => x.bad - y.bad || y.good - x.good || y.sum - x.sum).slice(0, 2).sort((x, y) => x.index - y.index);
  const care = [...months].sort((x, y) => y.bad - x.bad || x.sum - y.sum)[0];

  return {
    members: people.map(({ saju, ...p }) => p), title, elements, missing, supports: supports.slice(0, 4),
    months, best, care, saju: people.map((p) => p.saju),
  };
}

// 리포트를 쓰는 AI에게 넘길 요약 (생년월일·대운은 빼고 계산 결과만)
export function familyForPrompt(f) {
  return {
    familyTitle: f.title,
    members: f.members.map((p, i) => {
      const s = f.saju[i];
      return {
        index: i, label: p.label, role: p.role, child: p.child, title: p.title,
        dayMaster: s.dayMaster, elements: s.elements, strength: s.strength, favorable: s.favorable.elements,
        year2027: { stemTenGod: s.year2027.stemTenGod, branchTenGod: s.year2027.branchTenGod, relations: s.year2027.relations, samjae: p.child ? null : s.year2027.samjae },
        timeKnown: s.input.timeKnown,
      };
    }),
    elementsMap: f.elements, missing: f.missing.map((m) => m.plain), supports: f.supports.map((s) => s.text),
    months: f.months.map(({ index, mainMonth, tones, tag, who }) => ({ index, mainMonth, tones, tag, carefulMembers: who })),
    bestMonths: f.best.map((m) => m.mainMonth), careMonth: f.care.mainMonth,
  };
}
