// 무료 결과의 '나를 맞힌 풀이'를 미리 써서 report/readings.json에 모은다. 사이트는 여기서 골라 보여 주기만 하고 AI를 부르지 않는다.
// 글은 이 맥의 Claude Code(claude -p)가 구독으로 쓴다. 우리 사이트 글을 미리 써 두는 작업이라 괜찮지만,
// 손님 요청이 올 때마다 구독으로 쓰는 것은 Anthropic 규정에 어긋난다(code.claude.com/docs/en/legal-and-compliance). 그렇게 고치지 말 것.
// 사용: node scripts/write-readings.mjs            빠진 묶음만 이어서 쓰고 파일로 모은다
//       node scripts/write-readings.mjs roast 1    이름이 roast로 시작하는 묶음만, 많아야 1개
import { spawn } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { STEMS, BRANCHES } from '../engine/saju.mjs';
import { READING_SYSTEM, ROAST_THEMES, readingInput } from '../report/reading.mjs';
import { findJargon } from '../report/plain.mjs';

const OUT = new URL('../out/readings/', import.meta.url); mkdirSync(OUT, { recursive: true });
const MODEL = 'claude-opus-5-6', [only = '', max = 999] = process.argv.slice(2);
const GROUPS = { 비겁: '나와 닮은 기운(자존심, 경쟁심, 내 방식, 또래)', 식상: '꺼내 놓는 기운(말, 재능, 아이디어, 시작)', 재성: '돈과 계획의 기운(현실 감각, 효율, 결과)', 관성: '책임의 기운(규칙, 체면, 맡은 자리)', 인성: '배움과 보살핌의 기운(생각, 공부, 인정, 기댈 곳)' };
const OF = { 비견: '비겁', 겁재: '비겁', 식신: '식상', 상관: '식상', 편재: '재성', 정재: '재성', 편관: '관성', 정관: '관성', 편인: '인성', 정인: '인성' };
const POWER = { 신강: '타고난 힘이 센 편(밀고 나가고 잘 안 굽힌다)', 중화: '힘이 고른 편(상황에 맞춰 조절한다)', 신약: '힘이 여린 편(혼자 다 떠안으면 금세 지친다)' };
const EL = ['나무', '불', '흙', '쇠', '물'], G = Object.keys(GROUPS), P = Object.keys(POWER);
const elOf = (s, g) => EL[((s >> 1) + G.indexOf(g)) % 5]; // 비겁=나와 같은 것, 식상=내가 낳는 것 … 차례가 곧 오행 순서다
const day = STEMS.map((_, s) => readingInput({ raw: { year: { s: 0, b: 0 }, month: { s: 0, b: 0 }, day: { s, b: s % 2 }, hour: null }, gender: 'F', du: null }));
const who = (s) => `${day[s].dayMaster.image}의 날에 태어난 사람(${EL[s >> 1]})`;
const SCENES = '단톡방,회의,여행 준비,장보기,운동 등록,가족 모임,택시 안,카페 주문,생일 선물,사진 정리,알람,냉장고,청소,비 오는 날,엘리베이터,이어폰,배달 주문,중고 거래,달력,메모장,새 노트,신발장,버스 자리,점심 메뉴,옷장,주차,화분,영화 고르기,길 찾기,면담,이사,세탁,읽던 책,충전기,노래방,줄 서기,계단,첫 출근,송별회,택배'.split(',');

const SYSTEM = READING_SYSTEM.split('\n').filter((l) => !/roastTheme|months2027|daeun|입력의|비치?니다\. 예: "단단한 쇠/.test(l)).join('\n') + `

이번 일
- 사이트에 미리 넣어 둘 글을 유형별로 씁니다. 같은 유형으로 나온 사람은 이 글을 자기 이야기로 읽습니다. 쓰는 즉시 그대로 실립니다.
- {님}은 글 한 벌에 많아야 한 번만 씁니다. 없어도 됩니다.
- '올해', '내년', '작년', '연말', '새해'라고 쓰지 않고 2026년, 2027년처럼 연도를 적습니다.
- 유형끼리 장면이 겹치지 않게 씁니다. 장바구니, 강의 결제, 곱씹기, 답장이 짧아지기 같은 흔한 장면은 꼭 필요할 때만 씁니다.
- 번역한 듯한 말, 억지 비유, 뜻이 안 통하는 말장난은 버리고, 친구에게 말하듯 자연스러운 한국어로 씁니다.`;

const str = { type: 'string' }, obj = (p) => ({ type: 'object', properties: p, required: Object.keys(p), additionalProperties: false }), arr = (items) => ({ type: 'array', items });
const load = (id) => { const f = new URL(`${id}.json`, OUT); return existsSync(f) ? JSON.parse(readFileSync(f, 'utf8')) : null; };
const jobs = [];
for (const g of G) for (const i of [0, 1]) jobs.push({ id: `roast-${g}${i}`, effort: 'high', schema: obj({ items: arr(obj({ no: { type: 'integer' }, a: str, b: str })) }), n: 30,
  prompt: () => `'한 줄 팩폭'을 씁니다. 주제: ${ROAST_THEMES[g][i]}\n\n아래 30명에게 두 문장씩(a, b), 모두 60문장입니다. 60문장의 장면이 전부 달라야 합니다. 물건, 장소, 상황을 두 번 쓰지 마세요. 그 사람의 결(태어난 날, 힘의 세기)이 장면에 은근히 묻어나면 좋지만 설명하지는 않습니다.\n- 많은 사람이 실제로 늘 하는데 자기만 그런 줄 아는 버릇이어야 합니다. 한 번 있었던 사건이나, 특정 물건·직업·경험이 있어야만 맞는 말(에어프라이어, 법인카드, 공동구매 총대, 반려동물, 운전, 회사원만 아는 일)은 쓰지 않습니다. 열 명이 읽으면 일곱 명은 찔려야 합니다.
- 한 문장, 25~50자. 본인만 아는 줄 알았던 행동 하나를 콕 집어서 웃음이 나게.\n- 끝은 "~죠?", "~잖아요", "~하죠?", "~더라고요?"처럼 여러 가지로.\n\n${STEMS.flatMap((_, s) => P.map((p, k) => `${s * 3 + k + 1}. ${day[s].dayMaster.image}, ${POWER[p]}`)).join('\n')}` });
STEMS.forEach((h, s) => G.forEach((g, gi) => jobs.push({ id: `type-${h}${g}`, effort: 'low', schema: obj({ sets: arr(obj({ power: { type: 'string', enum: P }, headline: str, traits: arr(obj({ title: str, body: str })) })) }), n: 6, after: [`roast-${g}0`, `roast-${g}1`],
  prompt: () => { const used = [0, 1].flatMap((i) => load(`roast-${g}${i}`).items.filter((x) => Math.floor((x.no - 1) / 3) === s).flatMap((x) => [x.a, x.b])); const at = (s * 5 + gi) * 7, sc = Array.from({ length: 14 }, (_, k) => SCENES[(at + k * 3) % SCENES.length]);
    return `성향 풀이를 씁니다.\n사람: ${who(s)}. 사주에 제일 많은 것은 ${elOf(s, g)}의 기운이고, 이 사람에게는 ${GROUPS[g]}입니다.\n\n세 가지 경우마다 서로 다른 글을 2벌씩, 모두 6벌 씁니다.\n${P.map((p) => `- ${p}: ${POWER[p]}`).join('\n')}\n\n한 벌은 headline 하나와 traits 세 개입니다.\n- headline: 이 사람을 한마디로. 친구가 "완전 너다" 할 말. 8~20자, 마침표 없이.\n- traits: 서로 다른 영역으로 셋. ① 사람들 속에서의 겉과 속 ② 일, 돈, 습관 ③ 가까운 사람에게 하는 버릇. title은 4~12자, body는 두 문장, 모두 70~130자.\n- 여섯 벌 중 두 벌쯤에만 근거를 쉬운 말로 살짝 비칩니다. 예: "단단한 쇠의 날에 태어났는데 곁에 나무가 많아서".\n- 장면 재료로 이런 것을 섞어 쓰세요: ${sc.join(', ')}.\n- 아래 문장은 같은 화면 위쪽에 먼저 나옵니다. 같은 장면을 되풀이하지 마세요.\n${used.map((x) => `  · ${x}`).join('\n')}`; } })));
STEMS.forEach((h, s) => jobs.push({ id: `now-${h}`, effort: 'medium', schema: obj({ items: arr(obj({ no: { type: 'integer' }, a: str, b: str })) }), n: 16,
  prompt: () => `'요즘 이 사람이 느끼고 있을 법한 마음'을 씁니다. 사람: ${who(s)}\n이 사람이 지나는 10년의 흐름에 따라 16가지 경우가 있습니다. 경우마다 서로 다른 글 두 개(a, b), 글 하나는 두 문장, 80~140자입니다.\n- 흐름이 막 바뀐 경우와 곧 바뀌는 경우에는 "뭔가 달라지는 느낌"을 담습니다. 안 바뀌는 경우에는 그 10년의 결을 씁니다.\n- 마음을 알아주는 글입니다. 겁주지 않고, 훈계하지 않습니다.\n\n${G.flatMap((g, i) => [`한창 지나는 중`, `2026년에 막 시작됨`, `2027년에 새로 시작됨`].map((t, k) => `${i * 3 + k + 1}. ${elOf(s, g)}의 10년: ${GROUPS[g]} · ${t}`)).join('\n')}\n16. 10년의 흐름을 모르는 경우: 흐름 이야기 없이 이 사람이 느낄 법한 마음만` }));
STEMS.forEach((h, s) => jobs.push({ id: `year-${h}`, effort: 'medium', schema: obj({ items: arr(obj({ month: str, title: str, body: str, hook: str })) }), n: 24,
  prompt: () => `'2027년 한 줄'을 씁니다. 사람: ${who(s)}\n2027년은 불과 흙의 해이고, 이 사람에게는 ${GROUPS[OF[day[s].year2027.stemTenGod]]}과 ${GROUPS[OF[day[s].year2027.branchTenGod]]}이 들어오는 해입니다.\n가장 좋은 달이 언제냐에 따라 12가지 경우가 있습니다. 경우마다 서로 다른 글을 2벌씩, 모두 24벌 씁니다. month에는 아래 달 이름을 그대로 적습니다.\n- title: 2027년을 한 줄로. 8~18자, 마침표 없이. 24개가 모두 다르게.\n- body: 두 문장, 80~140자. 첫 문장은 2027년에 달라지기 쉬운 점, 둘째 문장은 가장 좋은 달에 생기기 쉬운 일과 해 볼 일. 달 이름을 꼭 넣습니다.\n- hook: 돈을 내고 보는 전체 리포트에서 이어질 내용을 궁금하게 만드는 한 문장, 30~70자. 리포트에 실제로 있는 것(열두 달 풀이, 재물·일·사랑·건강, 할 것과 피할 것)만 말합니다. 겁주지 않습니다.\n\n${day[s].months2027.map((m) => `- ${m.mainMonth === '1월' ? '2028년 1월' : m.mainMonth}: ${GROUPS[OF[m.stemTenGod]]} + ${GROUPS[OF[m.branchTenGod]]}`).join('\n')}` }));

const BAD = /당신|고객님|올해|내년|작년|연말|새해|이혼|질병|암에|죽|사망|부적|굿을|여자라|남자라|신강|신약|중화|undefined/;
function problems(job, d) {
  const list = d.items || d.sets || [], p = []; if (list.length !== job.n) p.push(`${job.n}개여야 하는데 ${list.length}개입니다`);
  const texts = []; const walk = (v) => { if (typeof v === 'string') texts.push(v); else if (v && typeof v === 'object') for (const [k, x] of Object.entries(v)) if (k !== 'power' && k !== 'month') walk(x); }; walk(list);
  for (const t of texts) { const b = t.match(BAD); if (b && !/죽(이|을 맞|치)/.test(t)) p.push(`"${b[0]}"을 쓰지 마세요: ${t.slice(0, 40)}`); if ((t.match(/\{님\}/g) || []).length > 1) p.push(`{님}이 두 번: ${t.slice(0, 40)}`); }
  for (const x of d.sets || []) { if (x.headline.length > 24) p.push(`headline이 깁니다(${x.headline.length}자): ${x.headline}`); if (x.traits.length !== 3) p.push('traits는 세 개'); for (const t of x.traits) if (t.title.length > 15) p.push(`title이 깁니다: ${t.title}`); }
  for (const x of list) { if (x.title && x.title.length > 21) p.push(`title이 깁니다(${x.title.length}자): ${x.title}`); if (x.month && !x.body.includes(x.month)) p.push(`body에 "${x.month}"이 없습니다: ${x.body.slice(0, 30)}`); }
  if (job.id.startsWith('roast')) for (const t of texts) if (t.length > 62) p.push(`깁니다(${t.length}자): ${t.slice(0, 40)}`);
  const j = findJargon(list).hits.filter((h) => !/\.power$/.test(h.path)); if (j.length) p.push(`어려운 사주 말: ${JSON.stringify(j.slice(0, 3))}`);
  return p;
}
const ask = (job, prompt) => new Promise((ok, no) => {
  const env = Object.fromEntries(['HOME', 'USER', 'PATH', 'TMPDIR'].map((k) => [k, process.env[k]])); env.LANG = 'ko_KR.UTF-8';
  const c = spawn('claude', ['-p', '--model', MODEL, '--effort', job.effort, '--output-format', 'json', '--json-schema', JSON.stringify(job.schema), '--tools', '', '--setting-sources', '', '--strict-mcp-config', '--disable-slash-commands', '--no-session-persistence', '--system-prompt', SYSTEM], { env });
  let o = ''; c.stdout.on('data', (d) => { o += d; }); c.on('error', no); c.on('close', () => { try { let d = JSON.parse(o); if (Array.isArray(d)) d = d.at(-1); if (d.is_error || !d.structured_output) throw new Error(String(d.result || '빈 답').slice(0, 160)); ok({ data: d.structured_output, out: d.usage?.output_tokens || 0 }); } catch (e) { no(e); } });
  c.stdin.end(prompt);
});
let tokens = 0;
async function run(job) {
  const base = job.prompt(); let prompt = base, best = null;
  for (let t = 0; t < 3; t++) {
    const { data, out } = await ask(job, prompt); tokens += out; const p = problems(job, data);
    if (!best || p.length < best.p.length) best = { data, p }; if (!p.length) break;
    prompt = `${base}\n\n지난번 답에서 고칠 점입니다. 나머지는 그대로 살리고 이것만 고쳐 전체를 다시 주세요.\n${p.slice(0, 12).map((x) => `- ${x}`).join('\n')}`;
  }
  writeFileSync(new URL(`${job.id}.json`, OUT), JSON.stringify(best.data, null, 1));
  console.log(`${job.id} ${best.p.length ? `남은 문제 ${best.p.length}: ${best.p[0]}` : '좋음'} (지금까지 ${tokens}토큰)`);
}
const todo = jobs.filter((j) => j.id.startsWith(only) && !load(j.id)).slice(0, Number(max)), t0 = Date.now();
let stop = ''; const pick = () => { const i = todo.findIndex((j) => (j.after || []).every(load)); return i < 0 ? null : todo.splice(i, 1)[0]; };
await Promise.all(Array.from({ length: 8 }, async () => { while (todo.length && !stop) { const j = pick(); if (!j) { await new Promise((r) => setTimeout(r, 2000)); if (!todo.some((x) => (x.after || []).every(load) || jobs.some((y) => (x.after || []).includes(y.id)))) return; continue; } try { await run(j); } catch (e) { console.log(`${j.id} 실패: ${e.message}`); if (/limit|한도/i.test(e.message)) stop = e.message; } } }));
const left = jobs.filter((j) => !load(j.id)); console.log(`남은 묶음 ${left.length} / ${jobs.length} · ${Math.round((Date.now() - t0) / 1000)}초 · 출력 ${tokens}토큰${stop ? ` · 멈춤: ${stop}` : ''}`);
if (!left.length) {
  const R = { roast: {}, type: {}, now: {}, year: {} };
  for (const g of G) for (const i of [0, 1]) for (const x of load(`roast-${g}${i}`).items) R.roast[`${g}${i}${STEMS[Math.floor((x.no - 1) / 3)]}${P[(x.no - 1) % 3]}`] = [x.a, x.b];
  for (const h of STEMS) { for (const g of G) for (const x of load(`type-${h}${g}`).sets) (R.type[`${h}${g}${x.power}`] ||= []).push({ headline: x.headline, traits: x.traits }); for (const x of load(`now-${h}`).items) R.now[x.no === 16 ? `${h}없음` : `${h}${G[Math.floor((x.no - 1) / 3)]}${['', 2026, 2027][(x.no - 1) % 3]}`] = [x.a, x.b]; for (const x of load(`year-${h}`).items) (R.year[`${h}${x.month.replace('2028년 ', '')}`] ||= []).push({ title: x.title, body: x.body, hook: x.hook }); }
  writeFileSync(new URL('../report/readings.json', import.meta.url), JSON.stringify(R)); console.log('report/readings.json', Object.entries(R).map(([k, v]) => `${k} ${Object.keys(v).length}`).join(' · '));
}
