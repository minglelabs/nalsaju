// 무료 결과 맨 위의 "나를 맞힌" 짧은 풀이. 생년월일은 받지 않고 사주 여덟 글자(+성별, 지금 지나는 10년)만 받는다.
// 유료 리포트(report/core.mjs)보다 훨씬 짧고 빨라야 하므로 작은 모델로 쓰고, 같은 사주는 KV에 저장해 다시 쓴다.
import Anthropic from '@anthropic-ai/sdk';
import { zodOutputFormat } from '@anthropic-ai/sdk/helpers/zod';
import { z } from 'zod';
import { STEMS, BRANCHES, analyzePillars, tenGod } from '../engine/saju.mjs';
import { PLAIN_RULES } from './plain.mjs';

export const READING_MODEL = 'claude-sonnet-5-5';
export const READING_VERSION = 'v4'; // 지시문을 고치면 올려서 예전 저장본을 쓰지 않게 한다

export const ReadingSchema = z.object({
  roast: z.string().describe('한 줄 팩폭. 읽자마자 뜨끔할 이 사람만의 일상 장면 하나를 한 문장으로. 입력의 roastTheme 주제로. 40자 안팎 한 문장, 호칭 없이. 예: "택배 상자는 바로 뜯으면서, 답장할 카톡은 사흘째 미뤄 두죠?"'),
  headline: z.string().describe('이 사람을 한마디로. 친구가 "완전 너다" 할 만한 말. 22자 이내, 마침표 없이'),
  traits: z.array(z.object({
    title: z.string().describe('짧은 제목 12자 이내'),
    body: z.string().describe('2문장. 일상에서 실제로 보일 법한 구체적인 장면으로'),
  })).describe('이 사람의 성향 정확히 3개'),
  now: z.string().describe('요즘(2026년 말) 이 사람이 느끼고 있을 법한 마음 2문장'),
  year: z.object({
    title: z.string().describe('2027년을 한 줄로. 18자 이내'),
    body: z.string().describe('2027년에 이 사람에게 달라지는 점 2문장. 가장 좋은 달 하나를 넣어서'),
  }),
  hook: z.string().describe('전체 리포트에서 이어서 풀어 줄 내용을 궁금하게 만드는 한 문장. 리포트에 실제로 들어 있는 것(열두 달 풀이, 재물·일·사랑·건강, 할 것과 피할 것)만 말한다'),
});

export const READING_SYSTEM = `당신은 사주를 오래 봐 온 상담가이자, 사람의 마음을 잘 읽는 글쓴이입니다. 무료로 보여 주는 짧은 풀이를 씁니다.
이 글의 목표는 하나입니다. 읽는 사람이 "어? 이거 완전 나잖아" 하고 놀라는 것.

쓰는 법
- 입력의 사주 계산 결과만 근거로 삼습니다. 새로 계산하거나 바꾸지 않습니다.
- 그 사람에게 말을 거는 투로, 다정한 존댓말로 씁니다. 문장은 짧게. 호칭이 필요하면 반드시 {님} 이라고만 씁니다(화면에서 "민지님"처럼 바뀝니다). "~님", "당신", "고객님"은 쓰지 않습니다. 호칭은 글 전체에서 세 번 이하로.
- 막연한 칭찬이나 누구에게나 맞는 말("성실하고 책임감이 강합니다")은 쓰지 않습니다. 대신 그 성향이 일상에서 드러나는 구체적인 장면을 씁니다.
  나쁜 예: "책임감이 강하고 주변을 잘 챙기는 편입니다."
  좋은 예: "단톡방에서 약속 날짜를 결국 정리하는 사람이 {님}입니다. 그래 놓고 정작 당일엔 제일 먼저 집에 가고 싶어 합니다."
- 겉으로 보이는 모습과 속마음이 다른 지점, 사람 관계에서 되풀이되는 패턴, 일이나 돈을 다루는 습관처럼 본인만 아는 구석을 짚습니다. 세 가지 성향은 서로 다른 영역이어야 합니다.
- roast(한 줄 팩폭)는 이 글에서 가장 중요한 문장입니다. 사람들이 캡처해서 친구에게 보내고 싶어질 만큼 정확하고 웃겨야 합니다.
  · 성격 설명이 아니라 "본인만 아는 줄 알았던" 구체적인 행동 하나를 콕 집습니다. 겉과 속이 다른 순간이 가장 좋습니다.
  · 끝은 "~죠?", "~잖아요", "~하는 편이죠?"처럼 콕 찌르는 존댓말로. 비꼬거나 상처 주는 말, 외모·돈 액수·연애 상태를 단정하는 말은 쓰지 않습니다.
  · 주제는 입력의 roastTheme 안에서 고릅니다. 그 주제 안에서 이 사람의 다른 특징(타고난 기운, 강하거나 비어 있는 기운)에 맞게 장면을 만듭니다.
  · roastTheme이 '겉과 속'이나 '생각이 많은 순간'이 아니면 "괜찮다", "곱씹"으로 쓰지 않습니다. 그 주제의 장면으로 씁니다.
  · 사주 용어나 근거는 넣지 않습니다. traits에 쓴 장면을 그대로 되풀이하지 않습니다.
- 근거는 문장 안에 쉬운 말로 한 번만 살짝 비칩니다. 예: "단단한 쇠의 날에 태어났는데 곁에 나무가 많아서".
- 지금 지나는 10년의 흐름(daeun)이 2026년이나 2027년에 바뀌면 now에 "요즘 뭔가 바뀌는 느낌"을 담습니다. 바뀌지 않으면 그 10년의 결을 씁니다.
- year.body의 가장 좋은 달은 months2027에서 score가 가장 높은 달로 고르고, mainMonth대로 부릅니다.
- 성별 고정관념(여자라서, 남자라서)은 쓰지 않습니다.

${PLAIN_RULES}

지킬 선
- 미래는 단정하지 않고 "~하기 쉽습니다", "~할 수 있습니다"로 씁니다.
- 건강, 질병, 사고, 죽음, 이혼, 돈을 잃는 일을 예언하지 않습니다. 겁을 주거나 불안하게 만들어 결제를 유도하지 않습니다.
- 부적, 굿, 다른 상품을 권하지 않습니다.`;

const STEM_IDX = (ch) => STEMS.indexOf(ch);
const BRANCH_IDX = (ch) => BRANCHES.indexOf(ch);
const parseGz = (gz) => {
  if (typeof gz !== 'string' || gz.length !== 2) return null;
  const s = STEM_IDX(gz[0]), b = BRANCH_IDX(gz[1]);
  // 60갑자는 천간과 지지의 음양이 같아야 한다
  return s >= 0 && b >= 0 && s % 2 === b % 2 ? { s, b } : null;
};

// 브라우저가 보낸 값 → 검증된 입력. 잘못되면 Error
export function parseReadingInput(body) {
  const p = Array.isArray(body?.p) ? body.p : [];
  const raw = { year: parseGz(p[0]), month: parseGz(p[1]), day: parseGz(p[2]), hour: p[3] == null ? null : parseGz(p[3]) };
  if (!raw.year || !raw.month || !raw.day || (p[3] != null && !raw.hour)) throw new Error('사주 글자를 확인해 주세요.');
  const gender = body?.g === 'M' ? 'M' : 'F';
  let du = null;
  if (body?.du) {
    const g = parseGz(body.du.gz);
    const a = Number(body.du.a), y = Number(body.du.y);
    if (g && Number.isInteger(a) && a >= 0 && a <= 110 && Number.isInteger(y) && y >= 1920 && y <= 2027) du = { ...g, startAge: a, startYear: y };
  }
  return { raw, gender, du };
}

export const readingKey = ({ raw, gender, du }) =>
  `rd:${READING_VERSION}:${['year', 'month', 'day', 'hour'].map((k) => (raw[k] ? STEMS[raw[k].s] + BRANCHES[raw[k].b] : '--')).join('')}:${gender}:${du ? `${STEMS[du.s]}${BRANCHES[du.b]}${du.startYear}` : '-'}`;

// 한 줄 팩폭 주제: 다들 "괜찮다 해 놓고 곱씹죠?"로 몰리지 않게, 사주에서 가장 센 기운으로 주제를 정해 준다
const ROAST_THEMES = {
  비겁: ['지기 싫은 마음과 자존심 (말로는 아니라면서 은근히 비교하고 이기려는 순간)', '남에게 안 맡기고 결국 혼자 다 하는 습관'],
  식상: ['말과 표현 (할 말은 꼭 해야 직성이 풀리거나, 쓰고 지우고 다시 쓰는 메시지)', '시작은 번개인데 마무리는 미루는 일 (사 놓고 안 뜯은 것, 결제만 한 강의)'],
  재성: ['돈과 가성비 (장바구니, 최저가 비교, 할인에 약한 순간)', '계획과 효율 (일정표, 동선 짜기, 남의 비효율을 못 참는 순간)'],
  관성: ['겉과 속이 다른 순간 (겉으로는 "괜찮아요" 해 놓고, 집에 와서 그 말을 몇 번이고 곱씹는 장면)', '책임을 떠안는 습관 (거절 못 하고 결국 맡는 순간)'],
  인성: ['생각이 많은 순간 (할 말을 머릿속으로 여러 번 고쳐 쓰고, 지나간 대화를 집에 와서 다시 곱씹는 장면)', '인정받고 싶은 마음 (칭찬 한마디에 하루가 좌우되는 순간)'],
};
function roastTheme(groups, raw) {
  const order = ['비겁', '식상', '재성', '관성', '인성'];
  const max = Math.max(...order.map((g) => groups[g] || 0));
  const tied = order.filter((g) => (groups[g] || 0) === max);
  const g = tied[raw.day.s % tied.length];
  return ROAST_THEMES[g][(raw.day.b + raw.month.b) % 2];
}

// 모델에게 주는 사주 정보 (생년월일·이름 없음)
export function readingInput({ raw, gender, du }) {
  const dm = raw.day.s;
  const daeun = du ? {
    current: {
      hanja: STEMS[du.s] + BRANCHES[du.b], startAge: du.startAge, endAge: du.startAge + 9, startYear: du.startYear, endYear: du.startYear + 9,
      stemTenGod: tenGod(dm, du.s), branchTenGod: tenGod(dm, [9, 5, 0, 1, 4, 2, 3, 5, 6, 7, 4, 8][du.b]),
    },
  } : null;
  const a = analyzePillars(raw, daeun);
  return {
    gender: gender === 'M' ? '남성' : '여성',
    timeKnown: !!raw.hour,
    pillars: a.pillars, dayMaster: a.dayMaster, zodiac: a.zodiac.label,
    elements: a.elements, missingElements: a.missingElements, dominantElements: a.dominantElements,
    roastTheme: roastTheme(a.tenGodGroups, raw),
    tenGodGroups: a.tenGodGroups, strength: a.strength, favorable: a.favorable.elements,
    daeun: a.daeun?.current ?? null,
    daeunChangesIn: du && (du.startYear === 2026 || du.startYear === 2027) ? du.startYear : null,
    year2027: a.year2027,
    months2027: a.months2027.map(({ mainMonth, stemTenGod, branchTenGod, relations, score, tone }) => ({ mainMonth, stemTenGod, branchTenGod, relations, score, tone })),
  };
}

export async function writeReading(input, apiKey) {
  const client = new Anthropic({ apiKey, maxRetries: 1, timeout: 45_000 });
  const response = await client.beta.messages.parse({
    model: READING_MODEL,
    max_tokens: 4000,
    thinking: { type: 'between_tools' }, // 생각 단계 없이 바로 쓴다 (무료 결과는 빨라야 함)
    betas: ['server-side-fallback-2026-07-01'],
    fallbacks: 'default',
    system: READING_SYSTEM,
    messages: [{ role: 'user', content: `사주 계산 결과:\n${JSON.stringify(input)}` }],
    output_config: { effort: 'medium', format: zodOutputFormat(ReadingSchema) },
  });
  if (response.stop_reason !== 'end_turn' || !response.parsed_output) throw new Error(`풀이를 만들지 못했습니다 (${response.stop_reason})`);
  const r = response.parsed_output;
  r.traits = r.traits.slice(0, 3);
  return { reading: r, usage: response.usage };
}
