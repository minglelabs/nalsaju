// 커플 리포트 샘플: 이 컴퓨터의 Claude Code CLI로 실제 리포트를 써서 지시문·형식을 확인하고,
// 로컬 개발(LLM_MOCK=1)에서 쓸 samples/couple-sample.json과 미리보기 HTML을 만든다.
// 사용: node scripts/make-couple-sample.mjs
import fs from 'node:fs';
import { computeCouple } from '../engine/couple.mjs';
import { COUPLE_SYSTEM, CoupleSchema, buildCoupleMessage, coupleForPrompt, coupleSnapshot, normalizeCouple, renderCoupleReport } from '../report/couple.mjs';
import { generateViaCli } from '../report/generate.mjs';

const a = { year: 1994, month: 3, day: 15, hour: 8, minute: 30, gender: 'F', calendar: 'solar', name: '지안' };
const b = { year: 1993, month: 11, day: 2, hour: null, minute: 0, gender: 'F', calendar: 'solar', name: '민준' };
const concern = '2027년에 같이 살 집을 구하려고 하는데 언제가 좋을까요?';
const c = computeCouple(a, b);
const t0 = Date.now();
const { report, usage } = generateViaCli(buildCoupleMessage(coupleForPrompt(c), { concern }), { system: COUPLE_SYSTEM, schema: CoupleSchema });
normalizeCouple(report);
const data = { kind: 'couple', couple: coupleSnapshot(c), report, meta: { seconds: Math.round((Date.now() - t0) / 1000) } };
fs.writeFileSync('samples/couple-sample.json', JSON.stringify(data, null, 1));
fs.mkdirSync('out', { recursive: true });
fs.writeFileSync('out/couple-sample.html', renderCoupleReport(data));
console.log(`done in ${data.meta.seconds}s, output tokens ${usage?.output_tokens ?? '?'} → samples/couple-sample.json, out/couple-sample.html`);
