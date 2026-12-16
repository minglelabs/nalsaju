// 커플 리포트 "우리 둘의 2027": AI 지시문, 출력 형식, 검증, 화면
import { z } from 'zod';
import { coupleForPrompt } from '../engine/couple.mjs';
import { PLAIN_RULES } from './plain.mjs';
import { CHARM_FIELDS, CHARM_RULES } from './charm.mjs';

export const COUPLE_SYSTEM = `당신은 명리학을 오래 공부한 상담가이자 글을 잘 쓰는 에디터입니다. 두 사람을 위한 "우리 둘의 2027 리포트"를 씁니다. 두 사람은 연인, 부부, 친구 중 어느 사이일 수도 있으니 관계를 함부로 정하지 말고, 성별도 짐작하지 않습니다. 고민에 관계가 드러나 있으면 그에 맞춥니다.

글의 기준
- 입력으로 주어진 계산 결과(JSON)만 근거로 삼습니다. 간지, 십성, 오행, 월별 점수와 tone, 두 사람의 관계(relation), 생활 리듬(life), 띠(zodiac), 둘 다 좋은 달(bestMonths), 배려할 달(careMonth)을 새로 계산하거나 바꾸지 않습니다. timeKnown이 false인 사람의 시주 이야기는 하지 않습니다.
- 두 사람을 부를 때는 personA.name, personB.name을 쓰고 "님"을 붙입니다. 이름이 비어 있으면 A는 "나", B는 "상대"라고 부릅니다.
- 누구에게나 맞는 말은 쓰지 않습니다. 문단마다 두 사람의 사주에서 나온 근거를 쉬운 말로 연결합니다.
- 월별 풀이는 months의 toneA, toneB, tag를 따릅니다. tag가 "함께 기회"인 달은 함께 시작하기 좋은 일을, "배려"인 달은 누가 왜 예민해지기 쉬운지와 상대가 해 줄 수 있는 구체적인 행동을 씁니다.
- 말투는 차분하고 다정한 존댓말입니다. 휴대폰으로 읽으니 문장은 짧게 씁니다. 이모지와 마크다운 기호는 쓰지 않습니다.
- 고민이 적혀 있으면 총평과 관련 부분에서 직접 답합니다.

${PLAIN_RULES}

${CHARM_RULES}

지킬 선
- 사주는 참고용 이야기입니다. 이별, 이혼, 외도, 결혼 성사 여부, 임신, 사고 같은 일을 예언하거나 단정하지 않습니다. "궁합이 나쁘다", "맞지 않는 사이"처럼 관계를 판정하지 않습니다. 다른 점은 서로를 이해하는 단서로 풉니다.
- 결혼, 이사, 큰돈 같은 결정은 "이야기를 나누기 좋은 때" 정도로만 말하고 결정을 대신하지 않습니다. 투자, 건강 진단, 법률 판단을 하지 않습니다.
- 부적이나 굿, 추가 결제를 권하지 않습니다. temperature(둘의 온도)는 재미로 보는 지표이니 관계의 점수처럼 다루지 않습니다.`;

export function buildCoupleMessage(couple, { concern } = {}) {
  return [
    concern ? `두 사람이 적은 고민: ${concern}` : '따로 적은 고민은 없습니다.',
    '',
    '계산 결과:',
    JSON.stringify(couple, null, 1),
  ].join('\n');
}

const block = z.object({ title: z.string().describe('15자 이내'), text: z.string().describe('3~5문장') });
export const CoupleSchema = z.object({
  headline: z.string().describe('둘의 2027년 한 줄. 24자 이내, 마침표 없이'),
  keywords: z.array(z.string()).describe('둘의 2027 키워드 정확히 3개. 각 2~6자'),
  summary: z.array(z.string()).describe('둘의 2027 총평 3문단. 문단당 2~4문장'),
  each: z.array(z.object({
    who: z.enum(['A', 'B']),
    title: z.string().describe('이 사람의 2027년을 한 구절로 (15자 이내)'),
    text: z.string().describe('3~4문장. 이 사람에게 2027년이 어떤 해인지, 그래서 상대가 어떻게 곁에 있어 주면 좋은지'),
  })).describe('정확히 2개. A 다음 B'),
  chemistry: block.describe('잘 맞는 점'),
  friction: block.extend({ phrase: z.string().describe('부딪힐 때 건네면 좋은 한마디. 따옴표 없이 한 문장') }).describe('부딪히기 쉬운 점과 넘기는 법'),
  months: z.array(z.object({
    index: z.number().describe('입력 months의 index 그대로 (1~12)'),
    title: z.string().describe('그 달 둘의 한 줄 제목 (14자 이내)'),
    text: z.string().describe('2문장'),
    together: z.string().describe('그 달 둘이 함께 하면 좋은 것 한 가지. 한 문장'),
  })).describe('정확히 12개, index 1~12 순서대로'),
  dates: z.object({
    trip: z.string().describe('여행·기념일에 좋은 달과 이유 한 문장 (bestMonths 중에서)'),
    talk: z.string().describe('돈·결혼·이사처럼 중요한 이야기를 나누기 좋은 달과 이유 한 문장'),
    rest: z.string().describe('서로 쉬게 해 줘야 할 달과 이유 한 문장 (careMonth를 중심으로)'),
  }),
  doList: z.array(z.string()).describe('2027년 둘이 함께 할 것 3가지'),
  dontList: z.array(z.string()).describe('2027년 둘이 피할 것 3가지'),
  closing: z.string().describe('두 사람에게 건네는 마무리 2~3문장'),
  ...CHARM_FIELDS,
});

export function normalizeCouple(r) {
  const idx = r.months.map((m) => m.index).sort((x, y) => x - y).join(',');
  if (idx !== '1,2,3,4,5,6,7,8,9,10,11,12') throw new Error(`월별 index가 1~12가 아닙니다 (${idx})`);
  r.months.sort((x, y) => x.index - y.index);
  if (r.each.length !== 2) throw new Error('each는 2개여야 합니다');
  r.each.sort((x, y) => x.who.localeCompare(y.who));
  r.keywords = r.keywords.slice(0, 3);
  r.doList = r.doList.slice(0, 3);
  r.dontList = r.dontList.slice(0, 3);
  return r;
}

// 저장용: 화면에 필요한 계산 결과만 (사주 원국 전체는 저장하지 않는다)
export function coupleSnapshot(c) {
  const { saju, ...rest } = c;
  return rest;
}
export { coupleForPrompt };

// ── 화면 ────────────────────────────────────────────────
const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[ch]));
const EL_COLOR = { 목: '#2F9E63', 화: '#D9483B', 토: '#B98A1F', 금: '#7C8799', 수: '#2B5BB5' };
const TONE = { 기회: ['#1F8F5F', '#E7F6EE'], 평온: ['#5B6478', '#EEF0F4'], 주의: ['#C2410C', '#FDEDE3'] };
const TAG = { '함께 기회': ['#D63A5B', '#FFE3E8'], 평온: ['#5B6478', '#EEF0F4'], 배려: ['#C2410C', '#FDEDE3'] };

export function renderCoupleReport({ couple: c, report: r }) {
  const A = c.a.name ? `${c.a.name}님` : '나', B = c.b.name ? `${c.b.name}님` : '상대';
  const title = c.a.name && c.b.name ? `${c.a.name} ♥ ${c.b.name}` : '우리 둘';
  const byIndex = Object.fromEntries(r.months.map((m) => [m.index, m]));
  const paras = (arr) => arr.map((p) => `<p>${esc(p)}</p>`).join('');
  const share = JSON.stringify({
    a: c.a.name, b: c.b.name, title: c.relation.title, temperature: c.temperature, elA: c.a.plain, elB: c.b.plain,
    months: c.months.map((m) => ({ label: m.mainMonth.replace('월', ''), tag: m.tag })),
    best: c.best.map((m) => m.mainMonth).join(' · '), care: c.care.mainMonth,
  }).replace(/</g, '\\u003c');
  const person = (p, who, e) => `<div class="pp" style="--c:${EL_COLOR[p.element]}"><small>${esc(who)} · '${p.plain}'의 날</small><h4>${esc(e?.title)}</h4><p>${esc(e?.text)}</p></div>`;

  return `<!doctype html>
<html lang="ko"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(title)}의 2027 | 날사주</title>
<style>
:root{--ink:#1B1F3B;--sub:#5B6478;--line:#E6E1D8;--paper:#FAF7F1;--accent:#C8372D;--pink:#D63A5B}
*{box-sizing:border-box}html,body{overflow-x:clip}body{margin:0;background:var(--paper);color:var(--ink);font:16px/1.75 Pretendard,-apple-system,"Apple SD Gothic Neo","Noto Sans KR",sans-serif;-webkit-font-smoothing:antialiased;word-break:keep-all}
.wrap{max-width:560px;margin:0 auto;padding:0 20px 64px}
header{padding:40px 0 8px;text-align:center}.brand{font-size:13px;letter-spacing:.3em;color:var(--accent);font-weight:700}
h1{font-size:26px;line-height:1.35;margin:14px 0 6px;letter-spacing:-.02em}.meta{color:var(--sub);font-size:14px}
.hero{margin:28px 0;padding:32px 24px;border-radius:20px;background:linear-gradient(160deg,#24183A,#5A1E3E 55%,#B5352E);color:#fff;text-align:center}
.hero .yr{font:600 13px/1 "Noto Serif KR","Apple Myungjo",serif;letter-spacing:.3em;opacity:.75}
.hero .t{font:900 54px/1 Pretendard,-apple-system,sans-serif;color:#FFD27A;margin:16px 0 4px}
.hero h2{font-size:23px;line-height:1.4;margin:10px 0 16px;letter-spacing:-.02em}
.chips{display:flex;gap:8px;justify-content:center;flex-wrap:wrap}.chips span{padding:5px 14px;border:1px solid rgba(255,255,255,.4);border-radius:99px;font-size:14px}
.share-link{display:inline-block;margin-top:14px;font-size:14px;font-weight:700;color:inherit;opacity:.85}
section{margin:36px 0}
h3{font-size:19px;margin:0 0 14px;display:flex;align-items:center;gap:8px}h3::before{content:"";width:4px;height:18px;border-radius:2px;background:var(--pink)}
p{margin:0 0 12px}
.card{background:#fff;border:1px solid var(--line);border-radius:16px;padding:20px}
.pp{border-radius:16px;padding:18px;margin-bottom:12px;background:color-mix(in srgb,var(--c) 8%,#fff);border:1.5px solid color-mix(in srgb,var(--c) 35%,#fff)}
.pp small{font-weight:700;color:var(--c)}.pp h4{margin:4px 0 6px;font-size:17px}.pp p{margin:0;font-size:15px}
.duo{display:grid;gap:12px}.duo h4{margin:0 0 6px;font-size:17px}.duo .k{font-size:13px;color:var(--sub);font-weight:700}
.phrase{margin-top:10px;padding:12px 14px;border-radius:12px;background:#FFF5F6;color:var(--pink);font-weight:700}
.rows{display:grid;grid-template-columns:52px 1fr;gap:4px 8px;align-items:center;font-size:12px;color:var(--sub);font-weight:700;margin-bottom:8px}
.strip{display:grid;grid-template-columns:repeat(12,1fr);gap:3px}.strip span{height:32px;border-radius:6px;display:grid;place-items:center;font-size:11px;font-weight:800}
.month{display:grid;grid-template-columns:62px 1fr;gap:14px;padding:16px 0;border-bottom:1px solid var(--line)}.month:last-child{border:0}
.month .m{font-size:22px;font-weight:800;line-height:1.2}.month .pd{font-size:11px;color:var(--sub)}
.badge{display:inline-block;font-size:12px;font-weight:700;padding:1px 9px;border-radius:99px;margin-left:6px;vertical-align:2px}
.month h4{margin:0 0 4px;font-size:16px}.month p{font-size:15px;margin:0 0 6px}.tog{font-size:14px;color:var(--pink);font-weight:600}
.dates div{display:grid;grid-template-columns:76px 1fr;gap:10px;padding:10px 0;border-bottom:1px dashed var(--line);font-size:15px}.dates div:last-child{border:0}
.dates b{color:var(--sub);font-size:13px}
.two{display:grid;gap:12px}ul{margin:0;padding-left:20px}li{margin-bottom:6px}.two h4{margin:0 0 8px;font-size:15px}
.do h4{color:#1F8F5F}.dont h4{color:#C2410C}
.share{text-align:center}.share img{display:block;width:78%;max-width:340px;margin:0 auto;border-radius:14px;box-shadow:0 10px 30px rgba(27,31,59,.25);aspect-ratio:4/5;background:#2a2446}
.share button{width:100%;height:54px;margin-top:16px;border:0;border-radius:14px;background:var(--ink);color:#fff;font:inherit;font-weight:800;font-size:16px;cursor:pointer}
.note{font-size:14px;color:var(--sub)}
footer{margin-top:44px;padding-top:20px;border-top:1px solid var(--line);font-size:12px;color:var(--sub);text-align:center;line-height:1.6}
</style></head><body><div class="wrap">
<header><div class="brand">날사주</div><h1>${esc(title)}의<br>2027 리포트</h1><div class="meta">${esc(c.a.zodiac)} · ${esc(c.b.zodiac)}</div></header>

<div class="hero">
  <div class="yr">丁未年 · 우리 둘의 2027</div>
  <div class="t">${c.temperature}℃</div><div style="font-size:13px;opacity:.75">2027 둘의 온도 (재미로 보는 지표)</div>
  <h2>${esc(r.headline)}</h2>
  <div class="chips">${r.keywords.map((k) => `<span>${esc(k)}</span>`).join('')}</div>
  <a class="share-link" href="#share">둘의 카드로 보내기 ↓</a>
</div>

<section><h3>둘의 2027 총평</h3>${paras(r.summary)}</section>

<section><h3>각자에게 2027년은</h3>
  ${person(c.a, A, r.each[0])}${person(c.b, B, r.each[1])}
  <p class="note">${esc(c.relation.desc)}</p>
</section>

<section><h3>잘 맞는 점, 부딪히기 쉬운 점</h3>
  <div class="duo">
    <div class="card"><div class="k">잘 맞는 점</div><h4>${esc(r.chemistry.title)}</h4><p style="margin:0">${esc(r.chemistry.text)}</p></div>
    <div class="card"><div class="k">부딪히기 쉬운 점</div><h4>${esc(r.friction.title)}</h4><p style="margin:0">${esc(r.friction.text)}</p><div class="phrase">이럴 땐 이렇게: ${esc(r.friction.phrase)}</div></div>
  </div>
</section>

<section><h3>둘의 열두 달</h3>
  <div class="rows">
    <span>${esc(A.replace('님', '').slice(0, 4))}</span><div class="strip">${c.months.map((m) => `<span style="color:${TONE[m.a][0]};background:${TONE[m.a][1]}">${m.mainMonth.replace('월', '')}</span>`).join('')}</div>
    <span>${esc(B.replace('님', '').slice(0, 4))}</span><div class="strip">${c.months.map((m) => `<span style="color:${TONE[m.b][0]};background:${TONE[m.b][1]}">${m.mainMonth.replace('월', '')}</span>`).join('')}</div>
  </div>
  <div class="card" style="padding:4px 20px">
  ${c.months.map((m) => { const x = byIndex[m.index] ?? {}; return `<div class="month">
    <div><div class="m">${m.mainMonth}</div><div class="pd">${m.period}</div></div>
    <div><h4>${esc(x.title)}<span class="badge" style="color:${TAG[m.tag][0]};background:${TAG[m.tag][1]}">${m.tag === '함께 기회' ? '♥ 함께 기회' : m.tag}</span></h4><p>${esc(x.text)}</p><div class="tog">함께: ${esc(x.together)}</div></div>
  </div>`; }).join('')}
  </div>
</section>

<section><h3>날짜 잡기</h3>
  <div class="card dates">
    <div><b>여행·기념일</b><span>${esc(r.dates.trip)}</span></div>
    <div><b>중요한 이야기</b><span>${esc(r.dates.talk)}</span></div>
    <div><b>쉬게 해 줄 달</b><span>${esc(r.dates.rest)}</span></div>
  </div>
</section>

<section><h3>2027년 둘의 처방</h3>
  <div class="two">
    <div class="card do"><h4>함께 할 것</h4><ul>${r.doList.map((x) => `<li>${esc(x)}</li>`).join('')}</ul></div>
    <div class="card dont"><h4>함께 피할 것</h4><ul>${r.dontList.map((x) => `<li>${esc(x)}</li>`).join('')}</ul></div>
  </div>
</section>

<section><p>${esc(r.closing)}</p></section>

<section id="share" class="share"><h3>우리 둘의 2027 카드</h3>
  <img id="share-img" alt="우리 둘의 2027 카드">
  <button id="share-btn" type="button">카드 보내기</button>
  <p class="note" id="share-msg">상대에게 보내거나 스토리에 올려 보세요. 생년월일은 카드에 나오지 않습니다.</p>
</section>
<script src="/share-card.js"></script>
<script>
(() => {
  if (!window.ShareCard || !ShareCard.drawCouple) { document.getElementById('share').remove(); return; }
  const canvas = ShareCard.drawCouple(${share});
  document.getElementById('share-img').src = canvas.toDataURL('image/png');
  document.getElementById('share-btn').addEventListener('click', () => ShareCard.share(canvas, { text: '생년월일 두 개로 본 우리 둘의 2027', url: 'https://' + ShareCard.SITE + '/couple?ref=card2', filename: 'nalsaju-2027-couple.png' }));
})();
</script>
<footer>이 리포트는 명리학 이론을 바탕으로 AI가 작성한 참고용 콘텐츠입니다.<br>관계의 미래를 단정하지 않으며, 의료·법률·투자 판단의 근거로 쓰지 마세요.<br>© ${new Date().getFullYear()} 날사주</footer>
</div></body></html>`;
}
