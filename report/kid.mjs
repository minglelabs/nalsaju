// 우리아이 리포트 "우리 아이 2027": 아이 한 명 + 부모 1~2명. 계산은 가족(engine/family.mjs)을 그대로 쓰고, 글은 아이에게 맞춘다.
import { z } from 'zod';
import { PLAIN_RULES } from './plain.mjs';
import { CHARM_FIELDS, CHARM_RULES } from './charm.mjs';

export const KID_SYSTEM = `당신은 명리학을 오래 공부한 상담가이자, 아이를 키워 본 다정한 에디터입니다. 부모가 읽는 "우리 아이 2027 리포트"를 씁니다. 주인공은 아이(child가 true인 사람) 한 명이고, 나머지는 그 아이의 부모나 보호자입니다.

글의 기준
- 입력으로 주어진 계산 결과(JSON)만 근거로 삼습니다. 간지, 십성, 오행, 월별 tone과 tag를 새로 계산하거나 바꾸지 않습니다. timeKnown이 false인 사람의 시주 이야기는 하지 않습니다.
- 성별을 짐작하지 않습니다. 엄마, 아빠, 아들, 딸 같은 말은 label이 그렇게 적혀 있을 때만 씁니다. 사람을 부를 때는 label을 그대로 씁니다.
- 누구에게나 맞는 말은 쓰지 않습니다. 문단마다 아이의 사주에서 나온 근거(태어난 날의 기운, 많고 적은 기운, 2027년에 들어오는 기운)를 쉬운 말로 연결합니다.
- 부모가 오늘 바로 해 볼 수 있는 구체적인 말과 행동을 씁니다. "사랑을 주세요" 같은 막연한 말은 쓰지 않습니다.
- 월별 풀이는 아이의 tones(첫 번째 값이 아이)를 중심으로 씁니다. "주의"인 달은 아이가 지치거나 예민해지기 쉬운 이유와 부모가 해 줄 일을 씁니다.
- 말투는 차분하고 다정한 존댓말입니다. 휴대폰으로 읽으니 문장은 짧게 씁니다. 이모지와 마크다운 기호는 쓰지 않습니다.
- 고민이 적혀 있으면 총평과 관련 부분에서 직접 답합니다.

아이에 대해서는 반드시
- 강점, 좋아하기 쉬운 것, 어른이 도와줄 방법만 씁니다. 약점이나 문제, 고쳐야 할 점으로 쓰지 않습니다.
- 성적, 진로, 직업, 재능의 크기, 건강, 사고를 예언하지 않습니다. 다른 아이와 비교하거나 순위를 매기지 않습니다.
- "~한 아이다"라고 못 박지 말고 "~하기 쉬워요", "~를 좋아할 수 있어요"처럼 씁니다.

${PLAIN_RULES}

${CHARM_RULES}
- 이 리포트의 yearEnd는 부모가 아이에게 건네는 편지처럼 씁니다. 받는 사람은 아이, 보내는 사람은 부모입니다.

지킬 선
- 사주는 참고용 이야기입니다. 부모와 아이의 관계를 "안 맞는다"고 판정하지 않습니다. 다른 점은 서로를 이해하는 단서로 풉니다.
- 의료, 발달·교육 진단, 학원이나 진학 결정, 법률 판단을 하지 않습니다. 걱정되는 행동은 전문가와 상의하라고만 말합니다.
- 부적이나 굿, 개명, 추가 결제를 권하지 않습니다.`;

export function buildKidMessage(prompt, { concern } = {}) {
  return [
    concern ? `부모가 적은 고민: ${concern}` : '따로 적은 고민은 없습니다.',
    '',
    '계산 결과 (members[0]이 아이, 나머지가 부모·보호자):',
    JSON.stringify(prompt, null, 1),
  ].join('\n');
}

export const KidSchema = z.object({
  headline: z.string().describe('아이의 2027년 한 줄. 24자 이내, 마침표 없이'),
  keywords: z.array(z.string()).describe('아이의 2027 키워드 정확히 3개. 각 2~6자'),
  summary: z.array(z.string()).describe('아이의 2027 총평 3문단. 문단당 2~4문장'),
  nature: z.object({ title: z.string().describe('타고난 기질을 한 구절로 (15자 이내)'), text: z.array(z.string()).describe('2문단. 타고난 기질과 강점') }),
  likes: z.array(z.object({ title: z.string().describe('10자 이내'), text: z.string().describe('2문장. 왜 좋아하기 쉬운지와 집에서 해 볼 방법') })).describe('좋아하기 쉬운 것 정확히 3개'),
  praise: z.object({
    text: z.string().describe('이 아이에게 잘 닿는 칭찬 방식 2~3문장'),
    phrases: z.array(z.string()).describe('바로 써먹을 칭찬 한마디 정확히 3개. 따옴표 없이'),
  }),
  talk: z.object({
    text: z.string().describe('속상하거나 고집부릴 때 잘 통하는 대화법 2~3문장'),
    avoid: z.string().describe('이 아이에게 덜 통하는 말투 한 문장과 대신 쓸 말'),
  }),
  parents: z.array(z.object({
    index: z.number().describe('입력 members의 index 그대로 (1부터)'),
    good: z.string().describe('이 부모와 아이가 잘 맞는 점 2문장'),
    bump: z.string().describe('부딪히기 쉬운 장면 2문장. 탓하지 않고 장면으로'),
    tip: z.string().describe('그럴 때 이 부모가 해 볼 행동 한 문장'),
  })).describe('부모·보호자마다 하나씩, 입력 members의 아이를 뺀 수만큼 index 순서대로'),
  months: z.array(z.object({
    index: z.number().describe('입력 months의 index 그대로 (1~12)'),
    title: z.string().describe('그 달 아이의 한 줄 제목 (14자 이내)'),
    text: z.string().describe('2문장'),
    play: z.string().describe('그 달 함께 해 보면 좋은 것 한 가지. 한 문장'),
  })).describe('정확히 12개, index 1~12 순서대로'),
  activities: z.array(z.string()).describe('2027년 함께 해 볼 활동 정확히 3개. 각 한 문장'),
  closing: z.string().describe('부모에게 건네는 마무리 2~3문장'),
  ...CHARM_FIELDS,
});

export function normalizeKid(r, nParents) {
  const idx = r.months.map((m) => m.index).sort((x, y) => x - y).join(',');
  if (idx !== '1,2,3,4,5,6,7,8,9,10,11,12') throw new Error(`월별 index가 1~12가 아닙니다 (${idx})`);
  r.months.sort((x, y) => x.index - y.index);
  r.parents = (r.parents || []).sort((x, y) => x.index - y.index).slice(0, nParents);
  r.keywords = r.keywords.slice(0, 3);
  r.likes = r.likes.slice(0, 3);
  r.praise.phrases = r.praise.phrases.slice(0, 3);
  r.activities = r.activities.slice(0, 3);
  return r;
}

// ── 화면 ────────────────────────────────────────────────
const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[ch]));
const EL_COLOR = { 목: '#2F9E63', 화: '#D9483B', 토: '#B98A1F', 금: '#7C8799', 수: '#2B5BB5' };
const TONE = { 기회: ['#1F8F5F', '#E7F6EE', '빛나는 달'], 평온: ['#5B6478', '#EEF0F4', '평온'], 주의: ['#C2410C', '#FDEDE3', '쉬어 갈 달'] };

export function renderKidReport({ family: f, report: r }) {
  const kid = f.members[0];
  const parents = f.members.slice(1);
  const byIndex = Object.fromEntries(r.months.map((m) => [m.index, m]));
  const byParent = Object.fromEntries((r.parents || []).map((p) => [p.index, p]));
  const paras = (arr) => (Array.isArray(arr) ? arr : [arr]).map((p) => `<p>${esc(p)}</p>`).join('');

  return `<!doctype html>
<html lang="ko"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(kid.label)}의 2027 | 날사주</title>
<style>
:root{--ink:#1B1F3B;--sub:#5B6478;--line:#E6E1D8;--paper:#FAF7F1;--accent:#C8372D;--gold:#B7791F;--c:${EL_COLOR[kid.element]}}
*{box-sizing:border-box}html,body{overflow-x:clip}body{margin:0;background:var(--paper);color:var(--ink);font:16px/1.75 Pretendard,-apple-system,"Apple SD Gothic Neo","Noto Sans KR",sans-serif;-webkit-font-smoothing:antialiased;word-break:keep-all}
.wrap{max-width:560px;margin:0 auto;padding:0 20px 64px}
header{padding:40px 0 8px;text-align:center}.brand{font-size:13px;letter-spacing:.3em;color:var(--accent);font-weight:700}
h1{font-size:26px;line-height:1.35;margin:14px 0 6px;letter-spacing:-.02em}.meta{color:var(--sub);font-size:14px}
.hero{margin:28px 0;padding:32px 24px;border-radius:20px;background:linear-gradient(160deg,#20365A,#3F6E8C 55%,#E0A24A);color:#fff;text-align:center}
.hero .yr{font:600 13px/1 "Noto Serif KR","Apple Myungjo",serif;letter-spacing:.3em;opacity:.8}
.hero .ft{font-size:15px;opacity:.88;margin-top:14px}
.hero h2{font-size:23px;line-height:1.4;margin:8px 0 16px;letter-spacing:-.02em}
.chips{display:flex;gap:8px;justify-content:center;flex-wrap:wrap}.chips span{padding:5px 14px;border:1px solid rgba(255,255,255,.45);border-radius:99px;font-size:14px}
section{margin:36px 0}
h3{font-size:19px;margin:0 0 14px;display:flex;align-items:center;gap:8px}h3::before{content:"";width:4px;height:18px;border-radius:2px;background:var(--gold)}
p{margin:0 0 12px}
.card{background:#fff;border:1px solid var(--line);border-radius:16px;padding:20px}
.nat{border-radius:16px;padding:20px;background:color-mix(in srgb,var(--c) 8%,#fff);border:1.5px solid color-mix(in srgb,var(--c) 35%,#fff)}
.nat small{font-weight:700;color:var(--c)}.nat h4{margin:4px 0 10px;font-size:18px}
.likes{display:grid;gap:10px}.likes .card h4{margin:0 0 6px;font-size:16px}.likes .card p{margin:0;font-size:15px}
.phr{display:grid;gap:8px;margin-top:12px}.phr div{padding:12px 14px;border-radius:12px;background:#FFF8E8;color:var(--gold);font-weight:700}
.avoid{margin-top:12px;padding:12px 14px;border-radius:12px;background:#F3F1EC;font-size:15px}
.pp{margin-bottom:12px}.pp .k{font-size:13px;font-weight:800;color:var(--sub)}.pp b{display:block;font-size:13px;margin-top:10px}.pp p{margin:2px 0 0;font-size:15px}
.pp .tip{margin-top:10px;padding:10px 12px;border-radius:10px;background:#EEF4FA;font-size:14px;font-weight:600}
.strip{display:grid;grid-template-columns:repeat(12,1fr);gap:3px;margin-bottom:12px}.strip span{height:34px;border-radius:6px;display:grid;place-items:center;font-size:11px;font-weight:800}
.month{display:grid;grid-template-columns:62px 1fr;gap:14px;padding:16px 0;border-bottom:1px solid var(--line)}.month:last-child{border:0}
.month .m{font-size:22px;font-weight:800;line-height:1.2}.month .pd{font-size:11px;color:var(--sub)}
.badge{display:inline-block;font-size:12px;font-weight:700;padding:1px 9px;border-radius:99px;margin-left:6px;vertical-align:2px}
.month h4{margin:0 0 4px;font-size:16px}.month p{font-size:15px;margin:0 0 6px}.tog{font-size:14px;color:var(--gold);font-weight:600}
ul{margin:0;padding-left:20px}li{margin-bottom:6px}
.note{font-size:14px;color:var(--sub)}
footer{margin-top:44px;padding-top:20px;border-top:1px solid var(--line);font-size:12px;color:var(--sub);text-align:center;line-height:1.6}
</style></head><body><div class="wrap">
<header><div class="brand">날사주</div><h1>${esc(kid.label)}의<br>2027 리포트</h1><div class="meta">${esc(kid.zodiac)} · '${esc(kid.plain)}'의 날에 태어난 아이</div></header>

<div class="hero">
  <div class="yr">丁未年 · 우리 아이 2027</div>
  <div class="ft">${esc(kid.title)}</div>
  <h2>${esc(r.headline)}</h2>
  <div class="chips">${r.keywords.map((k) => `<span>${esc(k)}</span>`).join('')}</div>
</div>

<section><h3>${esc(kid.label)}의 2027 총평</h3>${paras(r.summary)}</section>

<section><h3>타고난 기질과 강점</h3>
  <div class="nat"><small>'${esc(kid.plain)}'의 날</small><h4>${esc(r.nature.title)}</h4>${paras(r.nature.text)}</div>
</section>

<section><h3>좋아하기 쉬운 것</h3>
  <div class="likes">${r.likes.map((x) => `<div class="card"><h4>${esc(x.title)}</h4><p>${esc(x.text)}</p></div>`).join('')}</div>
</section>

<section><h3>이렇게 칭찬해 주세요</h3>
  <div class="card"><p style="margin:0">${esc(r.praise.text)}</p><div class="phr">${r.praise.phrases.map((x) => `<div>${esc(x)}</div>`).join('')}</div></div>
</section>

<section><h3>속상할 때 통하는 대화법</h3>
  <div class="card"><p style="margin:0">${esc(r.talk.text)}</p><div class="avoid">${esc(r.talk.avoid)}</div></div>
</section>

${parents.length ? `<section><h3>${esc(kid.label)}와 부모</h3>
  ${parents.map((p) => { const x = byParent[p.index] ?? {}; return `<div class="card pp"><div class="k">${esc(p.label)} · '${esc(p.plain)}'의 날</div><b>잘 맞는 점</b><p>${esc(x.good)}</p><b>부딪히기 쉬운 장면</b><p>${esc(x.bump)}</p><div class="tip">${esc(x.tip)}</div></div>`; }).join('')}
</section>` : ''}

<section><h3>${esc(kid.label)}의 열두 달</h3>
  <div class="strip">${f.months.map((m) => { const t = TONE[m.tones[0]] || TONE.평온; return `<span style="color:${t[0]};background:${t[1]}">${m.mainMonth.replace('월', '')}</span>`; }).join('')}</div>
  <div class="card" style="padding:4px 20px">
  ${f.months.map((m) => { const x = byIndex[m.index] ?? {}; const t = TONE[m.tones[0]] || TONE.평온; return `<div class="month">
    <div><div class="m">${m.mainMonth}</div><div class="pd">${m.period}</div></div>
    <div><h4>${esc(x.title)}<span class="badge" style="color:${t[0]};background:${t[1]}">${t[2]}</span></h4><p>${esc(x.text)}</p><div class="tog">함께: ${esc(x.play)}</div></div>
  </div>`; }).join('')}
  </div>
</section>

<section><h3>2027년 함께 해 볼 것</h3>
  <div class="card"><ul>${r.activities.map((x) => `<li>${esc(x)}</li>`).join('')}</ul></div>
</section>

<section><p>${esc(r.closing)}</p></section>

<footer>이 리포트는 명리학 이론을 바탕으로 AI가 작성한 참고용 콘텐츠입니다.<br>아이의 미래를 단정하지 않으며, 의료·발달·교육 판단의 근거로 쓰지 마세요.<br>© ${new Date().getFullYear()} 날사주</footer>
</div></body></html>`;
}
