// 판매 열기 전 시험: 실제 Claude API로 나·커플·가족 리포트를 한 건씩 써 본다 (워커와 같은 코드 경로).
// 잘리거나 거절되면 실패로 끝나고, 건당 토큰·비용을 보여 준다. 쓴 리포트는 out/smoke/<종류>.json에 남긴다.
// 사용: ANTHROPIC_API_KEY=... node scripts/llm-smoke.mjs   (보통은 scripts/go-live.sh가 부른다)
import Anthropic from '@anthropic-ai/sdk';
import { mkdirSync, writeFileSync } from 'node:fs';
import { computeSaju } from '../engine/saju.mjs';
import { computeCouple } from '../engine/couple.mjs';
import { computeFamily } from '../engine/family.mjs';
import { buildUserMessage, generateViaApi, normalizeReport } from '../report/core.mjs';
import { COUPLE_SYSTEM, CoupleSchema, buildCoupleMessage, coupleForPrompt, normalizeCouple } from '../report/couple.mjs';
import { FAMILY_SYSTEM, FamilySchema, buildFamilyMessage, familyForPrompt, normalizeFamily } from '../report/family.mjs';
import { findJargon } from '../report/plain.mjs';

// claude-opus-5-5 요금 (달러 / 100만 토큰). 환율은 대략값.
const USD_IN = 4, USD_OUT = 20, KRW = 1400;
const PRICE = { solo: 2900, couple: 2900, family: 2900 }; // 한 상품, 같은 가격

const p = (y, m, d, hour, gender, name, extra = {}) => ({ year: y, month: m, day: d, hour, minute: 0, gender, calendar: 'solar', name, ...extra });
const client = new Anthropic();

const jobs = {
  solo: async () => {
    const input = { ...p(1994, 3, 15, 8, 'F', '지안'), concern: '이직 고민' };
    const { report, usage } = await generateViaApi(buildUserMessage(computeSaju(input), input), client);
    normalizeReport(report);
    return { usage, report };
  },
  couple: async () => {
    const c = computeCouple(p(1994, 3, 15, 8, 'F', '지안'), p(1993, 11, 2, null, 'M', '민준'));
    const { report, usage } = await generateViaApi(buildCoupleMessage(coupleForPrompt(c), { concern: '같이 살 집을 언제 구할지' }), client, { system: COUPLE_SYSTEM, schema: CoupleSchema });
    normalizeCouple(report);
    return { usage, report };
  },
  family: async () => {
    // 가장 긴 경우: 5명
    const members = [
      p(1988, 5, 10, null, 'F', '수진', { role: '나' }), p(1987, 9, 3, null, 'M', '현우', { role: '배우자' }),
      p(2019, 10, 22, null, 'M', '지우', { role: '아이' }), p(2021, 7, 7, null, 'F', '서아', { role: '아이' }),
      p(1960, 2, 1, null, 'F', '', { role: '부모님' }),
    ];
    const f = computeFamily(members);
    const { report, usage } = await generateViaApi(buildFamilyMessage(familyForPrompt(f), {}), client, { system: FAMILY_SYSTEM, schema: FamilySchema });
    normalizeFamily(report, f.members.length);
    return { usage, report };
  },
};

const OUT = new URL('../out/smoke/', import.meta.url);
mkdirSync(OUT, { recursive: true });
const only = process.argv[2];
const names = only ? [only] : Object.keys(jobs);
const results = await Promise.allSettled(names.map(async (n) => {
  const t0 = Date.now();
  const { usage: u, report } = await jobs[n]();
  writeFileSync(new URL(`${n}.json`, OUT), JSON.stringify(report, null, 2));
  const jargon = findJargon(report).hits.length;
  const usd = (u.input_tokens * USD_IN + u.output_tokens * USD_OUT) / 1e6;
  return { n, s: Math.round((Date.now() - t0) / 1000), in: u.input_tokens, out: u.output_tokens, won: Math.round(usd * KRW), jargon };
}));

let failed = 0;
results.forEach((r, i) => {
  const n = names[i];
  if (r.status === 'rejected') { failed++; console.log(`✗ ${n}: ${r.reason?.message || r.reason}`); return; }
  const v = r.value;
  console.log(`✓ ${n}: ${v.s}초, 입력 ${v.in} / 출력 ${v.out} 토큰 (한도 21000), 약 ${v.won}원 → 판매가 ${PRICE[n]}원의 ${Math.round((v.won / PRICE[n]) * 100)}%, 용어 걸린 문장 ${v.jargon}개`);
});
process.exit(failed ? 1 : 0);
