// 쉬운 말 점검: 나·둘·가족 리포트 견본을 이 컴퓨터의 Claude Code CLI로 써 보고(API 키·비용 없음),
// 남은 사주 용어를 센다. 결과는 out/plain/<종류>.json과 .html.
// 사용: node scripts/plain-samples.mjs [solo|couple|family|pet|cat] [--input 주문입력.json] [--model 모델]
//   Claude Code 세션 안에서 돌릴 때는 env -i HOME=$HOME PATH=$PATH node ... 처럼 깨끗한 환경으로 실행한다.
import fs from 'node:fs';
import { computeSaju } from '../engine/saju.mjs';
import { computeCouple } from '../engine/couple.mjs';
import { computeFamily } from '../engine/family.mjs';
import { buildUserMessage, normalizeReport } from '../report/core.mjs';
import { generateViaCli } from '../report/generate.mjs';
import { renderReport } from '../report/render.mjs';
import { COUPLE_SYSTEM, CoupleSchema, buildCoupleMessage, coupleForPrompt, coupleSnapshot, normalizeCouple, renderCoupleReport } from '../report/couple.mjs';
import { FAMILY_SYSTEM, FamilySchema, buildFamilyMessage, familyForPrompt, familySnapshot, normalizeFamily, renderFamilyReport } from '../report/family.mjs';
import { findJargon } from '../report/plain.mjs';
import { computePet } from '../engine/pet.mjs';
import { PET_SYSTEM, PetSchema, buildPetMessage, petForPrompt, petSnapshot, normalizePet, renderPetReport } from '../report/pet.mjs';

const args = process.argv.slice(2);
const at = args.indexOf('--input');
const mi = args.indexOf('--model');
const model = mi >= 0 ? args[mi + 1] : undefined; // 기본: CLI의 기본 모델 (운영은 MODEL)
const soloInput = at >= 0 ? JSON.parse(fs.readFileSync(args[at + 1], 'utf8')) : { year: 1994, month: 3, day: 15, hour: 8, minute: 0, gender: 'F', calendar: 'solar', name: '지안', concern: '이직 고민' };
const p = (y, m, d, hour, gender, name, extra = {}) => ({ year: y, month: m, day: d, hour, minute: 0, gender, calendar: 'solar', name, ...extra });

const jobs = {
  solo: () => {
    const saju = computeSaju(soloInput);
    const { report } = generateViaCli(buildUserMessage(saju, soloInput), { model });
    normalizeReport(report);
    return { report, html: renderReport({ saju, report, meta: { name: soloInput.name } }) };
  },
  couple: () => {
    const c = computeCouple(p(1994, 3, 15, 8, 'F', '지안'), p(1993, 11, 2, null, 'M', '민준'));
    const { report } = generateViaCli(buildCoupleMessage(coupleForPrompt(c), { concern: '같이 살 집을 언제 구할지' }), { system: COUPLE_SYSTEM, schema: CoupleSchema, model });
    normalizeCouple(report);
    return { report, html: renderCoupleReport({ couple: coupleSnapshot(c), report }) };
  },
  pet: () => {
    const c = computePet(p(1994, 3, 15, 8, 'F', '지안'), { year: 2020, month: 5, day: 3, name: '콩이', species: 'dog', sex: 'M', dateKind: 'birth' });
    const { report } = generateViaCli(buildPetMessage(petForPrompt(c), { concern: '내년에 이사하는데 콩이가 잘 적응할까요' }), { system: PET_SYSTEM, schema: PetSchema, model });
    const r = normalizePet(report);
    return { report: r, html: renderPetReport({ pet: petSnapshot(c), report: r }) };
  },
  cat: () => {
    const c = computePet(p(1990, 8, 21, null, 'F', ''), { year: 2018, month: 11, day: 27, name: '밤톨', species: 'cat', sex: '', dateKind: 'adopt' });
    const { report } = generateViaCli(buildPetMessage(petForPrompt(c), {}), { system: PET_SYSTEM, schema: PetSchema, model });
    const r = normalizePet(report);
    return { report: r, html: renderPetReport({ pet: petSnapshot(c), report: r }) };
  },
  family: () => {
    const f = computeFamily([
      p(1988, 5, 10, null, 'F', '수진', { role: '나' }), p(1987, 9, 3, null, 'M', '현우', { role: '배우자' }),
      p(2019, 10, 22, null, 'M', '지우', { role: '아이' }), p(2021, 7, 7, null, 'F', '서아', { role: '아이' }),
    ]);
    const { report } = generateViaCli(buildFamilyMessage(familyForPrompt(f), {}), { system: FAMILY_SYSTEM, schema: FamilySchema, model });
    const r = normalizeFamily(report, f.members.length);
    return { report: r, html: renderFamilyReport({ family: familySnapshot(f), report: r }) };
  },
};

const only = args.find((a) => jobs[a]);
const OUT = new URL('../out/plain/', import.meta.url);
fs.mkdirSync(OUT, { recursive: true });
for (const n of only ? [only] : ['solo', 'couple', 'family']) {
  const t0 = Date.now();
  try {
    const { report, html } = jobs[n]();
    fs.writeFileSync(new URL(`${n}.json`, OUT), JSON.stringify(report, null, 2));
    if (html) fs.writeFileSync(new URL(`${n}.html`, OUT), html);
    const j = findJargon(report);
    console.log(`${n}: ${Math.round((Date.now() - t0) / 1000)}초, 용어 걸린 문장 ${j.hits.length}개, 십성 이름 ${j.tenGods}번`);
    for (const h of j.hits) console.log(`  ${h.path}: ${h.words.join(', ')} | ${h.text}`);
  } catch (e) {
    console.log(`${n}: 실패 - ${e.message}`);
    process.exitCode = 1;
  }
}
