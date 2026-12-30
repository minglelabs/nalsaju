// 날사주 서버: 주문 만들기 → 토스페이먼츠 결제 승인 → 리포트 생성 → 리포트 열람
// 정적 파일(web/)은 Cloudflare가 바로 내보내고, /api/* 와 /r/* 만 이 코드가 처리한다.
import Anthropic from '@anthropic-ai/sdk';
import { computeSaju } from '../engine/saju.mjs';
import { ASKS, askAnswer } from '../engine/ask.mjs';
import { withWords } from '../engine/words.mjs';
import { computeCouple } from '../engine/couple.mjs';
import { computeFamily, isUnder14, ROLES, MAX_MEMBERS } from '../engine/family.mjs';
import { SYSTEM, buildUserMessage, canWrite, generateViaApi, normalizeReport } from '../report/core.mjs';
import { ReportSchema, AskedSchema } from '../report/schema.mjs';
import { z } from 'zod';
import { renderReport } from '../report/render.mjs';
import { COUPLE_SYSTEM, CoupleSchema, buildCoupleMessage, coupleForPrompt, coupleSnapshot, normalizeCouple, renderCoupleReport } from '../report/couple.mjs';
import { FAMILY_SYSTEM, FamilySchema, buildFamilyMessage, familyForPrompt, familySnapshot, normalizeFamily, renderFamilyReport } from '../report/family.mjs';
import { computePet, SPECIES } from '../engine/pet.mjs';
import { PET_SYSTEM, PetSchema, buildPetMessage, petForPrompt, petSnapshot, normalizePet, renderPetReport } from '../report/pet.mjs';
import sample from '../samples/report-sample.json';
import familySample from '../samples/family-sample.json';
import coupleSample from '../samples/couple-sample.json';
import petSample from '../samples/pet-sample.json';
import { KID_SYSTEM, KidSchema, buildKidMessage, normalizeKid, renderKidReport } from '../report/kid.mjs';
import { normalizeCharm, withCharm } from '../report/charm.mjs';
import { parseReadingInput, pickReading } from '../report/reading.mjs';
import readings from '../report/readings.json';

// 상품은 하나(2027 신년운세 리포트, 990원)이고, 누구를 보느냐에 따라 네 가지로 나뉜다.
// 페이지는 홍보를 따로 하려고 나눠 두었지만 가격과 결제는 같다.
//   single = 나, couple = 연인·부부 둘, family = 아이·가족, pet = 반려동물과 나
const PRICE = 990; // 사용자 결정. 화면에 적힌 값은 scripts/check-flow.mjs가 이 값과 맞는지 본다
const ORDER_NAME = '2027 신년운세 리포트';
const VARIANTS = ['single', 'couple', 'family', 'pet', 'kid'];
const YEAR = 365 * 24 * 3600; // 개인정보처리방침: 구매일부터 1년 보관
const PENDING_TTL = 24 * 3600; // 결제하지 않은 주문은 하루 뒤 삭제
const LOCK_MS = 10 * 60 * 1000; // 리포트 생성 중 표시가 이보다 오래되면 다시 시도

const json = (data, status = 200) => new Response(JSON.stringify(data), {
  status, headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' },
});
const fail = (status, message, code) => json({ error: { message, code } }, status);

// 주문번호: 추측할 수 없는 값. 리포트 주소(/r/주문번호)의 열쇠로도 쓴다
function newOrderId() {
  const bytes = crypto.getRandomValues(new Uint8Array(18));
  return 'ns' + btoa(String.fromCharCode(...bytes)).replace(/\+/g, '-').replace(/\//g, '_');
}
const validId = (id) => /^ns[A-Za-z0-9_-]{24}$/.test(id || '');

const getOrder = async (env, id) => (validId(id) ? env.ORDERS.get(`order:${id}`, 'json') : null);
const putOrder = (env, order, ttl) => env.ORDERS.put(`order:${order.id}`, JSON.stringify(order), { expirationTtl: ttl });

// 한 사람의 생년월일시. who는 오류 문구에 붙인다 ('상대의 ' 등)
function parsePerson(b, who = '') {
  const int = (v) => (Number.isInteger(v) ? v : NaN);
  const p = {
    year: int(b?.year), month: int(b?.month), day: int(b?.day),
    hour: b?.hour === null ? null : int(b?.hour), minute: b?.hour === null ? 0 : int(b?.minute ?? 0),
    gender: b?.gender === 'M' ? 'M' : 'F', calendar: b?.calendar === 'lunar' ? 'lunar' : 'solar',
    name: String(b?.name || '').trim().slice(0, 20),
  };
  if (!(p.year >= 1920 && p.year <= 2026 && p.month >= 1 && p.month <= 12 && p.day >= 1 && p.day <= 31)) throw new Error(`${who}생년월일을 확인해 주세요.`);
  if (p.hour !== null && !(p.hour >= 0 && p.hour <= 23 && p.minute >= 0 && p.minute <= 59)) throw new Error(`${who}태어난 시간을 확인해 주세요.`);
  computeSaju(p); // 계산할 수 없는 날짜(예: 없는 음력 날짜)는 여기서 걸러진다
  return p;
}

// 우리아이: 아이 1명(첫 칸) + 부모·보호자 1~2명
function parseKid(list) {
  if (!Array.isArray(list) || list.length < 2 || list.length > 3) throw new Error('아이 한 명과 부모 1~2명을 넣어 주세요.');
  const members = list.map((m, i) => ({ ...parsePerson(m, i === 0 ? '아이의 ' : `${i}번째 부모의 `), role: i === 0 ? '아이' : (['나', '배우자'].includes(m?.role) ? m.role : '나') }));
  return members;
}

function parseMembers(list) {
  if (!Array.isArray(list) || list.length < 2 || list.length > MAX_MEMBERS) throw new Error(`가족은 2~${MAX_MEMBERS}명까지 볼 수 있어요.`);
  return list.map((m, i) => ({ ...parsePerson(m, `${i + 1}번째 가족의 `), role: ROLES.includes(m?.role) ? m.role : '기타' }));
}

// 반려동물: 생일을 모르면 우리 집에 온 날. 시간은 받지 않는다
function parsePet(b) {
  const int = (v) => (Number.isInteger(v) ? v : NaN);
  const p = {
    year: int(b?.year), month: int(b?.month), day: int(b?.day), calendar: 'solar',
    name: String(b?.name || '').trim().slice(0, 10), species: SPECIES[b?.species] ? b.species : 'other',
    sex: b?.sex === 'M' || b?.sex === 'F' ? b.sex : '', dateKind: b?.dateKind === 'adopt' ? 'adopt' : 'birth',
  };
  if (!p.name) throw new Error('아이 이름을 적어 주세요.');
  if (!(p.year >= 1990 && p.year <= 2026 && p.month >= 1 && p.month <= 12 && p.day >= 1 && p.day <= 31)) throw new Error('아이의 날짜를 확인해 주세요.');
  computeSaju({ year: p.year, month: p.month, day: p.day, hour: null, minute: 0, gender: 'F', calendar: 'solar' });
  return p;
}

function parseOrderInput(body) {
  const b = body || {};
  const product = VARIANTS.includes(b.product) ? b.product : 'single';
  const concern = String(b.concern || '').trim().slice(0, 200);
  const input = product === 'couple' ? { a: parsePerson(b.a, '나의 '), b: parsePerson(b.b, '상대의 '), concern }
    : product === 'family' ? { members: parseMembers(b.members), concern }
    : product === 'kid' ? { members: parseKid(b.members), concern }
    : product === 'pet' ? { owner: parsePerson(b.owner, '보호자의 '), pet: parsePet(b.pet), concern }
    : { ...parsePerson(b), concern, ...(Object.hasOwn(ASKS, String(b.ask)) ? { ask: b.ask } : {}) }; // ask: 무료 화면에서 답을 보다가 잠긴 질문
  const email = String(b.email || '').trim().slice(0, 254);
  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw new Error('이메일을 확인해 주세요.'); // 이메일은 선택
  if (!(b.agreeTerms === true && b.agreePrivacy === true)) throw new Error('필수 항목에 동의해 주세요.');
  if (product === 'couple' && b.agreePartner !== true) throw new Error('상대에게 알렸는지 확인해 주세요.');
  if (product === 'family' || product === 'kid') {
    if (b.agreeFamily !== true) throw new Error('다른 가족에게 알렸는지 확인해 주세요.');
    // 개인정보 보호법 제22조의2: 만 14세 미만 아동의 정보는 법정대리인의 동의가 필요하다
    if (input.members.some((m) => isUnder14(m)) && b.agreeGuardian !== true) throw new Error('만 14세 미만 아이가 있으면 법정대리인 동의가 필요해요.');
  }
  return { product, input, email };
}

const aiReady = async (env) => env.LLM_MOCK === '1' || canWrite(new Anthropic({ apiKey: env.ANTHROPIC_API_KEY, maxRetries: 0, timeout: 5000 }));

async function createOrder(request, env) {
  if (env.SALES_OPEN !== '1') return fail(503, '결제 오픈을 준비하고 있어요. 곧 열립니다!', 'SALES_CLOSED');
  let parsed;
  let body;
  try { body = await request.json(); parsed = parseOrderInput(body); } catch (e) { return fail(400, e.message || '입력을 확인해 주세요.'); }
  if (!(await aiReady(env))) return fail(503, '지금은 리포트를 쓸 수 없어 결제를 잠시 멈췄어요. 결제는 되지 않았으니 조금 뒤에 다시 눌러 주세요.', 'AI_DOWN');
  // 어느 채널에서 왔는지 (링크의 ?ref=yt 등). 첫 방문 때 브라우저가 기억해 둔 값
  const ref = String(body.ref || '').replace(/[^A-Za-z0-9_-]/g, '').slice(0, 24) || 'direct';
  const order = {
    id: newOrderId(), status: 'pending', product: parsed.product, amount: PRICE, orderName: ORDER_NAME,
    input: parsed.input, email: parsed.email, createdAt: new Date().toISOString(),
    agreedAt: new Date().toISOString(), ref,
    ...((parsed.product === 'family' || parsed.product === 'kid') && body.agreeGuardian === true ? { guardianAgreedAt: new Date().toISOString() } : {}),
  };
  await putOrder(env, order, PENDING_TTL);
  return json({ orderId: order.id, amount: order.amount, orderName: order.orderName });
}

async function readOrder(env, id) {
  const order = await getOrder(env, id);
  if (!order) return fail(404, '주문을 찾을 수 없습니다.');
  const name = order.product === 'couple' ? order.input.a.name : order.product === 'family' ? order.input.members[0].name : order.product === 'kid' ? (order.input.members[1]?.name || '') : order.product === 'pet' ? order.input.owner.name : order.input.name; // 결제창의 구매자 이름
  return json({ orderId: order.id, amount: order.amount, orderName: order.orderName, status: order.status, email: order.email, name });
}

// 결제 승인: 금액은 브라우저가 보낸 값이 아니라 서버에 저장한 주문 금액과 맞춰 본다
async function confirmPayment(request, env) {
  const { paymentKey, orderId, amount } = await request.json().catch(() => ({}));
  const order = await getOrder(env, orderId);
  if (!order) return fail(404, '주문을 찾을 수 없습니다.');
  if (order.status !== 'pending') return json({ ok: true, reportUrl: `/r/${order.id}` }); // 이미 승인됨 (새로고침 등)
  if (typeof paymentKey !== 'string' || !paymentKey) return fail(400, '결제 정보가 없습니다.');
  if (Number(amount) !== order.amount) return fail(400, '결제 금액이 주문과 다릅니다.', 'AMOUNT_MISMATCH');

  const res = await fetch('https://api.tosspayments.com/v1/payments/confirm', {
    method: 'POST',
    headers: {
      Authorization: 'Basic ' + btoa(`${env.TOSS_SECRET_KEY}:`),
      'Content-Type': 'application/json',
      'Idempotency-Key': `confirm-${order.id}`,
    },
    body: JSON.stringify({ paymentKey, orderId: order.id, amount: order.amount }),
  });
  const pay = await res.json().catch(() => ({}));
  if (!res.ok) return fail(400, pay.message || '결제 승인에 실패했습니다.', pay.code);

  Object.assign(order, {
    status: 'paid', paymentKey, method: pay.method, approvedAt: pay.approvedAt,
    receiptUrl: pay.receipt?.url, testMode: String(env.TOSS_SECRET_KEY).startsWith('test_'),
  });
  await putOrder(env, order, YEAR);
  return json({ ok: true, reportUrl: `/r/${order.id}` });
}

// write: 글을 실제로 쓰는 방법. 평소에는 API, 직접 쓸 때는 scripts/write-orders.mjs가 보낸 글을 그대로 받는다
const viaApi = (env) => (message, opt) => generateViaApi(message, new Anthropic({ apiKey: env.ANTHROPIC_API_KEY }), opt);
async function writeReport(env, order, write = viaApi(env)) {
  const out = await writeBody(env, order, write);
  out.report = env.LLM_MOCK === '1' && !out.report.charm ? { ...out.report, ...structuredClone(MOCK_CHARM) } : normalizeCharm(out.report);
  return out;
}

// 로컬 개발용 덤 (예전 견본에는 행운 카드·편지가 없다)
const MOCK_CHARM = {
  charm: { name: '봄볕 드는 창가', word: '꾸준함', color: '감귤빛 주황', hex: '#B85A2B', item: '작은 화분', number: '7', blessing: '천천히 가도 끝내 닿는 한 해' },
  moments: [
    { when: '3월', scene: '새로 시작한 일이 생각보다 더디게 느껴질 수 있어요. 남과 비교하는 마음이 올라오기 쉬운 때입니다.', tip: '어제의 나와만 비교해 보세요.' },
    { when: '7월', scene: '사람이 몰리고 약속이 늘어요. 거절을 못 해 지치기 쉽습니다.', tip: '일주일에 하루는 비워 두세요.' },
    { when: '11월', scene: '한 해 쌓은 것이 눈에 보이기 시작해요. 작은 칭찬이 연달아 들어올 수 있습니다.', tip: '고마운 사람에게 먼저 연락해 보세요.' },
  ],
  yearEnd: ['한 해 동안 정말 수고 많았어요. 봄에 더디다고 느꼈던 날들도 결국 지나왔지요.', '여름의 바쁜 날 사이에도 나를 챙기려 애썼다면, 그것만으로 충분히 잘한 거예요.', '2028년에도 지금처럼 천천히, 그러나 꾸준히 걸어가기를 바라요.'],
};

async function writeBody(env, order, write) {
  if (order.product === 'kid') {
    const f = computeFamily(order.input.members);
    const nParents = f.members.length - 1;
    if (env.LLM_MOCK === '1') return { kind: 'kid', family: familySnapshot(f), report: mockKid(f), usage: null };
    const { report, usage } = await write(buildKidMessage(familyForPrompt(f), order.input), { system: KID_SYSTEM, schema: KidSchema });
    return { kind: 'kid', family: familySnapshot(f), report: normalizeKid(report, nParents), usage };
  }
  if (order.product === 'couple') {
    const c = computeCouple(order.input.a, order.input.b);
    if (env.LLM_MOCK === '1') return { kind: 'couple', couple: coupleSnapshot(c), report: structuredClone(coupleSample.report), usage: null };
    const { report, usage } = await write(buildCoupleMessage(coupleForPrompt(c), order.input), { system: COUPLE_SYSTEM, schema: CoupleSchema });
    return { kind: 'couple', couple: coupleSnapshot(c), report: normalizeCouple(report), usage };
  }
  if (order.product === 'family') {
    const f = computeFamily(order.input.members);
    if (env.LLM_MOCK === '1') return { kind: 'family', family: familySnapshot(f), report: mockFamily(f), usage: null };
    const { report, usage } = await write(buildFamilyMessage(familyForPrompt(f), order.input), { system: FAMILY_SYSTEM, schema: FamilySchema });
    return { kind: 'family', family: familySnapshot(f), report: normalizeFamily(report, f.members.length), usage };
  }
  if (order.product === 'pet') {
    const c = computePet(order.input.owner, order.input.pet);
    if (env.LLM_MOCK === '1') return { kind: 'pet', pet: petSnapshot(c), report: structuredClone(petSample.report), usage: null };
    const { report, usage } = await write(buildPetMessage(petForPrompt(c), order.input), { system: PET_SYSTEM, schema: PetSchema });
    return { kind: 'pet', pet: petSnapshot(c), report: normalizePet(report), usage };
  }
  const saju = withWords(computeSaju(order.input));
  const ask = askAnswer(saju, order.input.ask);
  if (env.LLM_MOCK === '1') return { saju, ask, report: { ...structuredClone(sample.report), ...(ask ? { answer: mockAnswer(ask) } : {}) }, usage: null }; // 로컬 개발 전용
  const { report, usage } = await write(buildUserMessage(saju, order.input, ask), { system: SYSTEM, schema: ask ? AskedSchema : ReportSchema });
  return { saju, ask, report: normalizeReport(report, ask), usage };
}

// 로컬 개발용: 고른 질문의 답 견본
const mockAnswer = (ask) => ({ title: '예시 한 줄 답', text: '예시 답입니다.', months: ask.rest.map((month) => ({ month, how: '예시로 넣은 그 달의 풀이입니다.', act: '예시로 넣은 할 일입니다.' })), avoid: { why: '예시로 넣은 조심할 까닭입니다.', dont: '예시로 넣은 피할 일입니다.' } });

// 로컬 개발용: 우리아이 견본
function mockKid(f) {
  const s = '예시 문장입니다. 실제 리포트에서는 아이의 사주를 근거로 씁니다.';
  return {
    headline: '스스로 해 보며 자라는 한 해', keywords: ['호기심', '자신감', '함께'], summary: [s, s, s],
    nature: { title: '따뜻하게 품는 아이', text: [s, s] },
    likes: [1, 2, 3].map((i) => ({ title: `좋아하는 것 ${i}`, text: s })),
    praise: { text: s, phrases: ['끝까지 해 본 게 멋졌어', '네 생각을 말해 줘서 고마워', '어제보다 더 잘했네'] },
    talk: { text: s, avoid: '빨리 하라는 말 대신 몇 분이면 될지 물어봐 주세요.' },
    parents: f.members.slice(1).map((p) => ({ index: p.index, good: s, bump: s, tip: '먼저 안아 주고 이야기는 나중에 해 보세요.' })),
    months: f.months.map((m) => ({ index: m.index, title: `${m.mainMonth}의 아이`, text: s, play: '같이 산책하기' })),
    activities: ['주말 아침 같이 빵 만들기', '한 달에 한 번 도서관 가기', '잠들기 전 오늘 좋았던 일 하나씩 말하기'],
    closing: s,
  };
}

// 로컬 개발용: 견본 가족 리포트를 이 가족 인원수에 맞춘다
function mockFamily(f) {
  const r = structuredClone(familySample.report);
  r.members = f.members.map((p, i) => ({ ...r.members[i % r.members.length], index: i }));
  return r;
}

async function saveReport(env, order, { usage, ...data }, t0) {
  data.meta = { name: order.input.name || order.input.owner?.name || order.input.a?.name || '', seconds: Math.round((Date.now() - t0) / 1000) };
  await env.ORDERS.put(`report:${order.id}`, JSON.stringify(data), { expirationTtl: YEAR });
  Object.assign(order, { status: 'ready', readyAt: new Date().toISOString(), usage, lastError: undefined });
  await putOrder(env, order, YEAR);
}

// 직접 쓰기 (scripts/write-orders.mjs): 결제됐는데 리포트가 없는 주문의 지시문을 내주고, 다 쓴 글을 받아 저장한다.
const isAdmin = (request, env) => !!env.ADMIN_KEY && request.headers.get('authorization') === `Bearer ${env.ADMIN_KEY}`;
const notWritten = (o) => o?.status === 'paid' || (o?.status === 'generating' && Date.now() - Date.parse(o.startedAt) >= LOCK_MS);
async function ordersToWrite(request, env) {
  if (!isAdmin(request, env)) return fail(404, '없는 주소입니다.');
  const samples = new URL(request.url).searchParams.get('sample') === '1';
  const list = []; let cursor;
  do {
    const page = await env.ORDERS.list({ prefix: 'order:', cursor });
    for (const o of await Promise.all(page.keys.map((k) => env.ORDERS.get(k.name, 'json')))) {
      if (!notWritten(o) || !!o.sample !== samples) continue;
      let ask; await writeBody(env, o, async (message, { system, schema }) => { ask = { message, system, schema: z.toJSONSchema(schema) }; throw new Error('지시문만'); }).catch((e) => { if (!ask) throw e; });
      list.push({ id: o.id, product: o.product, paidAt: o.approvedAt || o.createdAt, ...ask });
    }
    cursor = page.list_complete ? null : page.cursor;
  } while (cursor);
  return json({ list });
}
async function saveWritten(request, env, id) {
  if (!isAdmin(request, env)) return fail(404, '없는 주소입니다.');
  const order = await getOrder(env, id);
  if (!order || order.status === 'pending') return fail(404, '주문을 찾을 수 없습니다.');
  if (order.status === 'ready') return json({ status: 'ready', already: true });
  const written = await request.json().catch(() => null);
  try { await saveReport(env, order, await writeReport(env, order, async (_, { schema }) => ({ report: schema.parse(written), usage: null })), Date.now()); } catch (e) { return fail(400, `글 모양이 맞지 않습니다: ${String(e?.message).slice(0, 300)}`); }
  return json({ status: 'ready' });
}

// 리포트 생성: 리포트 화면이 열려 있는 동안 이 요청이 끝까지 기다린다.
// 화면을 닫아 중간에 끊겨도 다음에 열면 다시 시도한다.
async function generate(env, id) {
  const order = await getOrder(env, id);
  if (!order) return fail(404, '주문을 찾을 수 없습니다.');
  if (order.status === 'ready') return json({ status: 'ready' });
  if (order.status === 'pending') return fail(402, '결제가 확인되지 않았습니다.');
  if (order.status === 'generating' && Date.now() - Date.parse(order.startedAt) < LOCK_MS) return json({ status: 'generating' });

  Object.assign(order, { status: 'generating', startedAt: new Date().toISOString(), attempts: (order.attempts || 0) + 1 });
  await putOrder(env, order, YEAR);
  try {
    const t0 = Date.now();
    await saveReport(env, order, await writeReport(env, order), t0);
    return json({ status: 'ready' });
  } catch (e) {
    Object.assign(order, { status: 'paid', lastError: String(e?.message || e).slice(0, 500) });
    await putOrder(env, order, YEAR);
    console.error('report failed', order.id, order.lastError);
    return fail(500, '리포트를 쓰는 중 문제가 생겼습니다. 잠시 뒤 다시 시도합니다.');
  }
}

// 운영 통계: 채널(ref)별 주문·결제·매출. ADMIN_KEY 비밀값을 넣어야 열린다.
//   curl -H "Authorization: Bearer <ADMIN_KEY>" https://saju.minglelabs.app/api/admin/stats
async function stats(request, env) {
  const auth = request.headers.get('authorization') || '';
  const key = auth.replace(/^Bearer\s+/i, '') || new URL(request.url).searchParams.get('key');
  if (!env.ADMIN_KEY || key !== env.ADMIN_KEY) return fail(404, '없는 주소입니다.');
  const rows = {};
  const total = { orders: 0, paid: 0, revenue: 0, testPaid: 0 };
  let cursor;
  do {
    const page = await env.ORDERS.list({ prefix: 'order:', cursor });
    const orders = await Promise.all(page.keys.map((k) => env.ORDERS.get(k.name, 'json')));
    for (const o of orders.filter((x) => x && !x.sample)) { // 견본은 매출에서 뺀다
      const r = (rows[o.ref || 'direct'] ||= { orders: 0, paid: 0, revenue: 0, testPaid: 0 });
      const paid = o.status !== 'pending';
      for (const t of [r, total]) {
        t.orders += 1;
        if (paid && o.testMode) t.testPaid += 1;
        else if (paid) { t.paid += 1; t.revenue += o.amount; }
      }
    }
    cursor = page.list_complete ? null : page.cursor;
  } while (cursor);
  return json({ total, byRef: rows, note: 'orders는 결제 전 주문 포함(결제 안 한 주문은 하루 뒤 삭제). testPaid는 테스트 결제.' });
}

// 이용 통계: 어느 단계까지 왔는지 한 줄씩 적는다 (web/track.js가 보낸다).
// 이름·생년월일·이메일 같은 입력값과 IP는 받지도 저장하지도 않는다. 1년 지난 줄은 지운다.
const EV_PAGES = new Set(['single', 'couple', 'family', 'pet', 'kid', 'seo', 'unknown']);
const EV_STEPS = ['view', 'calc', 'teaser', 'buy_seen', 'buy_click', 'checkout', 'paid', 'pay_err', 'pay_fail', 'share', 'sample', 'reading', 'seo_go', 'jump', 'leave', 'offer'];
const EV_APPS = new Set(['', 'ig', 'threads', 'fb', 'kakao', 'naver', 'line', 'yt']);
const kstDay = (ms) => new Date(ms + 9 * 3600e3).toISOString().slice(0, 10);

async function track(request, env) {
  const done = new Response(null, { status: 204 });
  if (!env.EVENTS) return done;
  const text = await request.text();
  if (text.length > 600) return done;
  let b;
  try { b = JSON.parse(text); } catch { return done; }
  const page = String(b?.p || ''), step = String(b?.s || ''), sid = String(b?.sid || '');
  if (!EV_PAGES.has(page) || !EV_STEPS.includes(step) || !/^[a-z0-9]{6,16}$/.test(sid)) return done;
  const r = String(b.r || '');
  const ref = /^[a-z0-9_.-]{1,24}$/i.test(r) ? r.toLowerCase() : r ? 'other' : '';
  const app = EV_APPS.has(b.a) ? b.a : 'other';
  const x = /^[a-z_+]{1,20}$/.test(b.x || '') ? b.x : '';
  const now = Date.now();
  try {
    await env.EVENTS.prepare('INSERT INTO ev (ts, day, page, step, ref, sid, dev, app, cc, x) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)')
      .bind(now, kstDay(now), page, step, ref, sid, b.d === 'm' ? 'm' : 'd', app, String(request.cf?.country || '').slice(0, 2), x).run();
    if (Math.random() < 0.01) await env.EVENTS.prepare('DELETE FROM ev WHERE ts < ?').bind(now - 365 * 864e5).run();
  } catch (e) { console.error('track', e?.message); }
  return done;
}

// 단계별 사람 수(탭 기준, 중복 없이). ref=qa는 우리 시험이라 뺀다.
//   curl -H "Authorization: Bearer <ADMIN_KEY>" "https://saju.minglelabs.app/api/admin/funnel?days=7"
const DEPTH = ['top', 'now', 'yr', 'cta', 'me', 'teaser', 'buy', 'rk', 'card', 'saju']; // web/track.js의 leave가 보내는 자리 이름, 위에서 아래 순서
const DEPTH_SINCE = Date.parse('2026-12-29T17:25:00+09:00'); // 화면 순서를 바꾼 때. 그 전 기록은 순서가 달라 섞지 않는다
async function funnel(request, env) {
  const url = new URL(request.url);
  const key = (request.headers.get('authorization') || '').replace(/^Bearer\s+/i, '') || url.searchParams.get('key');
  if (!env.ADMIN_KEY || key !== env.ADMIN_KEY) return fail(404, '없는 주소입니다.');
  const days = Math.min(Math.max(Number(url.searchParams.get('days')) || 7, 1), 365);
  const since = kstDay(Date.now() - (days - 1) * 864e5);
  // 해외 접속은 대부분 스레드·인스타 링크 미리보기 봇(글 올라가는 시각에 미국·스웨덴·인도에서 view만 찍힘). 기본은 한국만 센다. ?all=1이면 전부.
  const all = url.searchParams.get('all') === '1';
  const where = `day >= ? AND ref != 'qa'${all ? '' : " AND cc = 'KR'"}`;
  const { results: [bots] } = await env.EVENTS.prepare(
    "SELECT COUNT(DISTINCT sid) AS n FROM ev WHERE day >= ? AND ref != 'qa' AND cc != 'KR' AND step = 'view'",
  ).bind(since).all();
  const group = async (col) => {
    const { results } = await env.EVENTS.prepare(
      `SELECT ${col} AS g, step, COUNT(DISTINCT sid) AS n FROM ev WHERE ${where} GROUP BY g, step`,
    ).bind(since).all();
    const out = {};
    for (const { g, step, n } of results) (out[g || '-'] ||= {})[step] = n;
    return out;
  };
  const [total, byPage, byRef, byDay, byApp, byDev] = await Promise.all([
    group("'all'"), group('page'), group("CASE WHEN ref = '' THEN 'direct' ELSE ref END"), group('day'), group("CASE WHEN app = '' THEN 'browser' ELSE app END"), group('dev'),
  ]);
  // 무료 결과를 본 사람이 어디까지 내려가 보고 나갔는지(한 사람은 가장 깊은 자리 한 번만)
  const { results: outs } = await env.EVENTS.prepare(
    `SELECT sid, x FROM ev WHERE ${where} AND step = 'leave' AND ts >= ? AND sid IN (SELECT sid FROM ev WHERE step = 'calc') ORDER BY ts`,
  ).bind(since, DEPTH_SINCE).all(), deep = {}, leave = {};
  for (const { sid, x } of outs) deep[sid] = x; // 돌아와서 더 내려가면 나중 기록이 더 깊다
  for (const x of Object.values(deep)) leave[x] = (leave[x] || 0) + 1;
  return json({ ai: await aiReady(env), since, all, leave, depth: DEPTH, abroad: bots?.n || 0, steps: EV_STEPS, total: total.all || {}, byPage, byRef, byDay, byApp, byDev });
}

const PAGE_HEADERS = {
  'content-type': 'text/html; charset=utf-8', 'cache-control': 'no-store',
  'x-robots-tag': 'noindex', 'referrer-policy': 'no-referrer',
};

async function reportPage(env, id) {
  const order = await getOrder(env, id);
  if (!order || order.status === 'pending') return new Response('리포트를 찾을 수 없습니다.', { status: 404, headers: PAGE_HEADERS });
  if (order.status === 'ready') {
    const data = await env.ORDERS.get(`report:${id}`, 'json');
    if (data) {
      if (!order.openedAt) { order.openedAt = new Date().toISOString(); await putOrder(env, order, YEAR); } // 환불 기준: 열람 여부
      const html = withCharm(data.kind === 'kid' ? renderKidReport(data) : data.kind === 'couple' ? renderCoupleReport(data) : data.kind === 'family' ? renderFamilyReport(data) : data.kind === 'pet' ? renderPetReport(data) : renderReport(data), data.report, charmFor(data, order));
      return new Response(html, { headers: PAGE_HEADERS });
    }
  }
  return new Response(waitingPage(id), { headers: PAGE_HEADERS });
}

// 행운 카드·편지에 적을 받는 사람
function charmFor(data, order) {
  const i = order.input || {};
  const nm = (n) => (n ? `${n}님` : '');
  if (data.kind === 'kid') return { to: data.family?.members?.[0]?.label || '우리 아이', from: '2027년 1월, 너를 아끼는 우리가' };
  if (data.kind === 'family') return { to: '우리 가족' };
  if (data.kind === 'couple') return { to: [i.a?.name, i.b?.name].filter(Boolean).join('·') || '우리 둘' };
  if (data.kind === 'pet') return { to: [i.owner?.name ? nm(i.owner.name) : '', i.pet?.name].filter(Boolean).join('과 ') || '우리' };
  return { to: nm(data.meta?.name || i.name) || '나' };
}

const waitingPage = (id) => `<!doctype html><html lang="ko"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1"><title>리포트를 쓰는 중 | 날사주</title>
<style>body{margin:0;background:#FAF7F1;color:#1B1F3B;font:16px/1.7 -apple-system,"Apple SD Gothic Neo","Noto Sans KR",sans-serif;word-break:keep-all}
.w{max-width:460px;margin:0 auto;padding:80px 24px;text-align:center}.s{width:44px;height:44px;margin:0 auto 24px;border:4px solid #E6E1D8;border-top-color:#C8372D;border-radius:50%;animation:r 1s linear infinite}
@keyframes r{to{transform:rotate(360deg)}}p{color:#5B6478}b{color:#1B1F3B}.e{color:#C8372D;min-height:1em}</style></head>
<body><div class="w"><div class="s"></div><h1 style="font-size:22px">리포트를 쓰고 있어요</h1>
<p>열두 달 풀이를 새로 씁니다.<br>보통 <b>2~5분</b> 걸립니다.</p>
<p><b>이 화면을 열어 두세요.</b> 다 되면 자동으로 열립니다.<br>나중에 이 주소로 다시 와도 됩니다.</p><p class="e" id="e"></p></div>
<script>
const id=${JSON.stringify(id)};
async function run(){
  try{
    const r=await fetch('/api/generate/'+id,{method:'POST'});const d=await r.json();
    if(d.status==='ready')return location.reload();
    if(!r.ok)document.getElementById('e').textContent=(d.error&&d.error.message)||'잠시 뒤 다시 시도합니다.';
  }catch(e){}
  setTimeout(run,8000);
}
run();
</script></body></html>`;

// 견본 리포트 만들기 (관리자): 가상의 고객으로 실제와 같은 경로로 리포트를 쓴다. /r/<id>로 열린다.
//   curl -X POST -H "Authorization: Bearer <ADMIN_KEY>" -d '{"year":1994,...}' /api/admin/sample-report
async function sampleReport(request, env) {
  if (!env.ADMIN_KEY || request.headers.get('authorization') !== `Bearer ${env.ADMIN_KEY}`) return fail(404, '없는 주소입니다.');
  const b = await request.json();
  const { product, input } = parseOrderInput({ ...b, email: '', agreeTerms: true, agreePrivacy: true, agreePartner: true, agreeFamily: true, agreeGuardian: true });
  const order = { id: newOrderId(), status: 'paid', product, amount: 0, orderName: ORDER_NAME, input, email: '', sample: true, createdAt: new Date().toISOString(), ref: 'sample' };
  await putOrder(env, order, YEAR);
  if (b.later) return json({ status: 'paid', id: order.id }); // write-orders --sample 시험용
  const r = await generate(env, order.id);
  const d = await r.json();
  return json({ ...d, id: order.id, url: `/r/${order.id}` });
}

// 무료 결과 맨 위의 맞춤 풀이. 생년월일 없이 사주 여덟 글자만 받는다. 같은 사주는 30일 동안 저장본을 준다.
async function reading(request) {
  const text = await request.text();
  if (text.length > 400) return fail(400, '요청이 너무 깁니다.');
  try { return json({ reading: pickReading(parseReadingInput(JSON.parse(text)), readings) }); } catch (e) { return fail(400, e.message || '잘못된 요청입니다.'); }
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const p = url.pathname;
    try {
      if (p === '/api/config' && request.method === 'GET') return json({ salesOpen: env.SALES_OPEN === '1', clientKey: env.TOSS_CLIENT_KEY, price: PRICE, orderName: ORDER_NAME });
      if (p === '/api/orders' && request.method === 'POST') return createOrder(request, env);
      if (p.startsWith('/api/orders/') && request.method === 'GET') return readOrder(env, p.slice(12));
      if (p === '/api/confirm' && request.method === 'POST') return confirmPayment(request, env);
      if (p.startsWith('/api/generate/') && request.method === 'POST') return generate(env, p.slice(14));
      if (p.startsWith('/r/') && request.method === 'GET') return reportPage(env, p.slice(3));
      if (p === '/api/e' && request.method === 'POST') return track(request, env);
      if (p === '/api/reading' && request.method === 'POST') return reading(request);
      if (p === '/api/admin/sample-report' && request.method === 'POST') return sampleReport(request, env);
      if (p === '/api/admin/to-write' && request.method === 'GET') return ordersToWrite(request, env);
      if (p.startsWith('/api/admin/write/') && request.method === 'POST') return saveWritten(request, env, p.slice(17));
      if (p === '/api/admin/stats' && request.method === 'GET') return stats(request, env);
      if (p === '/api/admin/funnel' && request.method === 'GET') return funnel(request, env);
      if (p.startsWith('/api/')) return fail(404, '없는 주소입니다.');
    } catch (e) {
      console.error(e);
      return fail(500, '서버 오류가 났습니다. 잠시 뒤 다시 시도해 주세요.');
    }
    return env.ASSETS.fetch(request);
  },
};
