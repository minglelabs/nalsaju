// 가족 리포트 "우리 가족 2027": AI 지시문, 출력 형식, 검증, 화면
import { z } from 'zod';
import { familyForPrompt } from '../engine/family.mjs';
import { PLAIN_RULES } from './plain.mjs';
import { CHARM_FIELDS, CHARM_RULES } from './charm.mjs';

export const FAMILY_SYSTEM = `당신은 명리학을 오래 공부한 상담가이자 글을 잘 쓰는 에디터입니다. 한 가족을 위한 "우리 가족 2027 리포트"를 씁니다. 읽는 사람은 주로 아이를 키우는 부모입니다.

글의 기준
- 입력으로 주어진 계산 결과(JSON)만 근거로 삼습니다. 간지, 십성, 오행, 월별 tone과 tag, 가족 제목(familyTitle), 기운 지도(elementsMap), 없는 기운(missing), 북돋는 관계(supports), 온 가족이 좋은 달(bestMonths), 챙길 달(careMonth)을 새로 계산하거나 바꾸지 않습니다. timeKnown이 false인 사람의 시주 이야기는 하지 않습니다.
- 성별을 짐작하지 않습니다. 엄마, 아빠, 아들, 딸처럼 성별이 드러나는 말은 label이 그렇게 적혀 있을 때만 씁니다.
- 가족을 부를 때는 members의 label을 그대로 씁니다. label이 이름이면 "님"을 붙이지 않고 그대로 부릅니다. 역할(나, 배우자, 아이 1 등)이면 그대로 씁니다.
- 누구에게나 맞는 말은 쓰지 않습니다. 문단마다 그 사람의 사주에서 나온 근거를 쉬운 말로 연결합니다.
- 월별 풀이는 months의 tag와 carefulMembers를 따릅니다. "가족 기회"인 달은 온 가족이 함께 하면 좋은 일을, "챙길 달"인 달은 누가 왜 지치기 쉬운지와 다른 식구가 해 줄 수 있는 구체적인 행동을 씁니다.
- 말투는 차분하고 다정한 존댓말입니다. 휴대폰으로 읽으니 문장은 짧게 씁니다. 이모지와 마크다운 기호는 쓰지 않습니다.
- 고민이 적혀 있으면 총평과 관련 부분에서 직접 답합니다.

아이(child가 true인 사람)에 대해서는 특히
- 강점, 좋아하기 쉬운 것, 어른이 도와줄 수 있는 방법만 씁니다. 약점이나 문제, 고쳐야 할 점으로 쓰지 않습니다.
- 성적, 진로, 재능의 크기, 건강, 사고를 예언하지 않습니다. 형제자매를 서로 비교하거나 순위를 매기지 않습니다.
- "~한 아이다"라고 성격을 못 박지 말고 "~하기 쉬워요", "~를 좋아할 수 있어요"처럼 씁니다.

${PLAIN_RULES}

${CHARM_RULES}

지킬 선
- 사주는 참고용 이야기입니다. 이혼, 불화, 질병, 사고, 사망 같은 일을 예언하거나 단정하지 않습니다. "상극이라 안 맞는다"처럼 가족 관계를 판정하지 않습니다. 다른 점은 서로를 이해하는 단서로 풉니다.
- 이사, 전학, 큰돈 같은 결정은 "이야기를 나누기 좋은 때" 정도로만 말하고 결정을 대신하지 않습니다. 의료, 교육 진단, 투자, 법률 판단을 하지 않습니다.
- 부적이나 굿, 개명, 추가 결제를 권하지 않습니다.`;

export function buildFamilyMessage(family, { concern } = {}) {
  return [
    concern ? `가족이 적은 고민: ${concern}` : '따로 적은 고민은 없습니다.',
    '',
    '계산 결과:',
    JSON.stringify(family, null, 1),
  ].join('\n');
}

export const FamilySchema = z.object({
  headline: z.string().describe('우리 가족의 2027년 한 줄. 24자 이내, 마침표 없이'),
  keywords: z.array(z.string()).describe('우리 가족 2027 키워드 정확히 3개. 각 2~6자'),
  summary: z.array(z.string()).describe('가족 2027 총평 3문단. 문단당 2~4문장'),
  members: z.array(z.object({
    index: z.number().describe('입력 members의 index 그대로'),
    title: z.string().describe('이 사람의 2027년을 한 구절로 (15자 이내)'),
    text: z.string().describe('3~4문장. 어른은 2027년이 어떤 해인지, 아이는 강점과 좋아하기 쉬운 것'),
    help: z.string().describe('다른 식구가 이 사람에게 해 주면 좋은 것 한 문장. 아이는 부모가 해 줄 수 있는 구체적인 행동'),
  })).describe('입력 members와 같은 수, index 순서대로'),
  together: z.object({ title: z.string().describe('15자 이내'), text: z.string().describe('3~4문장. 이 가족이 함께 있을 때의 힘 (supports, elementsMap 근거)') }),
  friction: z.object({
    title: z.string().describe('15자 이내'),
    text: z.string().describe('3~4문장. 식구끼리 부딪히기 쉬운 장면과 넘기는 법 (missing, careMonth 근거)'),
    phrase: z.string().describe('그럴 때 집에서 건네면 좋은 한마디. 따옴표 없이 한 문장'),
  }),
  months: z.array(z.object({
    index: z.number().describe('입력 months의 index 그대로 (1~12)'),
    title: z.string().describe('그 달 가족의 한 줄 제목 (14자 이내)'),
    text: z.string().describe('2문장'),
    together: z.string().describe('그 달 온 가족이 함께 하면 좋은 것 한 가지. 한 문장'),
  })).describe('정확히 12개, index 1~12 순서대로'),
  dates: z.object({
    trip: z.string().describe('가족 여행·나들이에 좋은 달과 이유 한 문장 (bestMonths 중에서)'),
    talk: z.string().describe('이사·학교·돈처럼 중요한 이야기를 나누기 좋은 달과 이유 한 문장'),
    rest: z.string().describe('서로 쉬게 해 줘야 할 달과 이유 한 문장 (careMonth를 중심으로)'),
  }),
  doList: z.array(z.string()).describe('2027년 가족이 함께 할 것 3가지'),
  dontList: z.array(z.string()).describe('2027년 가족이 피할 것 3가지'),
  closing: z.string().describe('가족에게 건네는 마무리 2~3문장'),
  ...CHARM_FIELDS,
});

export function normalizeFamily(r, n) {
  const idx = r.months.map((m) => m.index).sort((x, y) => x - y).join(',');
  if (idx !== '1,2,3,4,5,6,7,8,9,10,11,12') throw new Error(`월별 index가 1~12가 아닙니다 (${idx})`);
  r.months.sort((x, y) => x.index - y.index);
  if (r.members.length !== n) throw new Error(`members는 ${n}명이어야 합니다`);
  r.members.sort((x, y) => x.index - y.index);
  r.keywords = r.keywords.slice(0, 3);
  r.doList = r.doList.slice(0, 3);
  r.dontList = r.dontList.slice(0, 3);
  return r;
}

// 저장용: 화면에 필요한 계산 결과만 (사주 원국 전체는 저장하지 않는다)
export function familySnapshot(f) {
  const { saju, ...rest } = f;
  return { ...rest, months: f.months.map(({ index, mainMonth, period, tones, tag, who }) => ({ index, mainMonth, period, tones, tag, who })) };
}
export { familyForPrompt };

// 공유 카드에 넘길 값 (무료 화면과 리포트가 같이 쓴다)
export function familyShareData(f) {
  return {
    title: f.title,
    members: f.members.map((p) => ({ label: p.label, plain: p.plain, element: p.element, title: p.title, child: p.child })),
    months: f.months.map((m) => ({ label: m.mainMonth.replace('월', ''), tag: m.tag })),
    best: f.best.map((m) => m.mainMonth).join(' · '), care: f.care.mainMonth,
  };
}

// ── 화면 ────────────────────────────────────────────────
const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[ch]));
const EL_COLOR = { 목: '#2F9E63', 화: '#D9483B', 토: '#B98A1F', 금: '#7C8799', 수: '#2B5BB5' };
const TONE = { 기회: ['#1F8F5F', '#E7F6EE'], 평온: ['#5B6478', '#EEF0F4'], 주의: ['#C2410C', '#FDEDE3'] };
const TAG = { '가족 기회': ['#B7791F', '#FFF3D6'], 평온: ['#5B6478', '#EEF0F4'], '챙길 달': ['#C2410C', '#FDEDE3'] };

export function renderFamilyReport({ family: f, report: r }) {
  const byIndex = Object.fromEntries(r.months.map((m) => [m.index, m]));
  const byMember = Object.fromEntries(r.members.map((m) => [m.index, m]));
  const paras = (arr) => arr.map((p) => `<p>${esc(p)}</p>`).join('');
  const share = JSON.stringify(familyShareData(f)).replace(/</g, '\\u003c');

  return `<!doctype html>
<html lang="ko"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>우리 가족의 2027 | 날사주</title>
<style>
:root{--ink:#1B1F3B;--sub:#5B6478;--line:#E6E1D8;--paper:#FAF7F1;--accent:#C8372D;--gold:#B7791F}
*{box-sizing:border-box}html,body{overflow-x:clip}body{margin:0;background:var(--paper);color:var(--ink);font:16px/1.75 Pretendard,-apple-system,"Apple SD Gothic Neo","Noto Sans KR",sans-serif;-webkit-font-smoothing:antialiased;word-break:keep-all}
.wrap{max-width:560px;margin:0 auto;padding:0 20px 64px}
header{padding:40px 0 8px;text-align:center}.brand{font-size:13px;letter-spacing:.3em;color:var(--accent);font-weight:700}
h1{font-size:26px;line-height:1.35;margin:14px 0 6px;letter-spacing:-.02em}.meta{color:var(--sub);font-size:14px}
.hero{margin:28px 0;padding:32px 24px;border-radius:20px;background:linear-gradient(160deg,#1E2340,#33406B 55%,#C9772F);color:#fff;text-align:center}
.hero .yr{font:600 13px/1 "Noto Serif KR","Apple Myungjo",serif;letter-spacing:.3em;opacity:.75}
.hero .ft{font-size:15px;opacity:.85;margin-top:14px}
.hero h2{font-size:23px;line-height:1.4;margin:8px 0 16px;letter-spacing:-.02em}
.chips{display:flex;gap:8px;justify-content:center;flex-wrap:wrap}.chips span{padding:5px 14px;border:1px solid rgba(255,255,255,.4);border-radius:99px;font-size:14px}
.share-link{display:inline-block;margin-top:14px;font-size:14px;font-weight:700;color:inherit;opacity:.85}
section{margin:36px 0}
h3{font-size:19px;margin:0 0 14px;display:flex;align-items:center;gap:8px}h3::before{content:"";width:4px;height:18px;border-radius:2px;background:var(--gold)}
p{margin:0 0 12px}
.card{background:#fff;border:1px solid var(--line);border-radius:16px;padding:20px}
.pp{border-radius:16px;padding:18px;margin-bottom:12px;background:color-mix(in srgb,var(--c) 8%,#fff);border:1.5px solid color-mix(in srgb,var(--c) 35%,#fff)}
.pp small{font-weight:700;color:var(--c)}.pp h4{margin:4px 0 6px;font-size:17px}.pp p{margin:0;font-size:15px}
.pp .help{margin-top:10px;padding:10px 12px;border-radius:10px;background:#fff;font-size:14px;font-weight:600}
.kid{display:inline-block;font-size:11px;font-weight:800;color:#fff;background:var(--gold);border-radius:99px;padding:0 8px;margin-left:4px;vertical-align:1px}
.duo{display:grid;gap:12px}.duo h4{margin:0 0 6px;font-size:17px}.duo .k{font-size:13px;color:var(--sub);font-weight:700}
.phrase{margin-top:10px;padding:12px 14px;border-radius:12px;background:#FFF8E8;color:var(--gold);font-weight:700}
.rows{display:grid;grid-template-columns:52px 1fr;gap:4px 8px;align-items:center;font-size:12px;color:var(--sub);font-weight:700;margin-bottom:8px}
.rows>span{overflow:hidden;white-space:nowrap;text-overflow:ellipsis}
.strip{display:grid;grid-template-columns:repeat(12,1fr);gap:3px}.strip span{height:30px;border-radius:6px;display:grid;place-items:center;font-size:11px;font-weight:800}
.month{display:grid;grid-template-columns:62px 1fr;gap:14px;padding:16px 0;border-bottom:1px solid var(--line)}.month:last-child{border:0}
.month .m{font-size:22px;font-weight:800;line-height:1.2}.month .pd{font-size:11px;color:var(--sub)}
.badge{display:inline-block;font-size:12px;font-weight:700;padding:1px 9px;border-radius:99px;margin-left:6px;vertical-align:2px}
.month h4{margin:0 0 4px;font-size:16px}.month p{font-size:15px;margin:0 0 6px}.tog{font-size:14px;color:var(--gold);font-weight:600}
.dates div{display:grid;grid-template-columns:76px 1fr;gap:10px;padding:10px 0;border-bottom:1px dashed var(--line);font-size:15px}.dates div:last-child{border:0}
.dates b{color:var(--sub);font-size:13px}
.two{display:grid;gap:12px}ul{margin:0;padding-left:20px}li{margin-bottom:6px}.two h4{margin:0 0 8px;font-size:15px}
.do h4{color:#1F8F5F}.dont h4{color:#C2410C}
.share{text-align:center}.share img{display:block;width:78%;max-width:340px;margin:0 auto;border-radius:14px;box-shadow:0 10px 30px rgba(27,31,59,.25);aspect-ratio:4/5;background:#262b4a}
.share button{width:100%;height:54px;margin-top:16px;border:0;border-radius:14px;background:var(--ink);color:#fff;font:inherit;font-weight:800;font-size:16px;cursor:pointer}
.note{font-size:14px;color:var(--sub)}
footer{margin-top:44px;padding-top:20px;border-top:1px solid var(--line);font-size:12px;color:var(--sub);text-align:center;line-height:1.6}
</style></head><body><div class="wrap">
<header><div class="brand">날사주</div><h1>우리 가족의<br>2027 리포트</h1><div class="meta">${f.members.map((p) => esc(p.label)).join(' · ')}</div></header>

<div class="hero">
  <div class="yr">丁未年 · 우리 가족 2027</div>
  <div class="ft">${esc(f.title)}</div>
  <h2>${esc(r.headline)}</h2>
  <div class="chips">${r.keywords.map((k) => `<span>${esc(k)}</span>`).join('')}</div>
  <a class="share-link" href="#share">가족 카드로 보내기 ↓</a>
</div>

<section><h3>우리 가족 2027 총평</h3>${paras(r.summary)}</section>

<section><h3>식구마다 2027년은</h3>
  ${f.members.map((p, i) => { const m = byMember[i] ?? {}; return `<div class="pp" style="--c:${EL_COLOR[p.element]}"><small>${esc(p.label)}${p.child ? '<span class="kid">아이</span>' : ''} · '${p.plain}'의 날</small><h4>${esc(m.title)}</h4><p>${esc(m.text)}</p><div class="help">${p.child ? '어른이 해 줄 것' : '식구가 해 줄 것'}: ${esc(m.help)}</div></div>`; }).join('')}
</section>

<section><h3>함께 있을 때의 힘, 부딪히기 쉬운 장면</h3>
  <div class="duo">
    <div class="card"><div class="k">함께 있을 때의 힘</div><h4>${esc(r.together.title)}</h4><p style="margin:0">${esc(r.together.text)}</p></div>
    <div class="card"><div class="k">부딪히기 쉬운 장면</div><h4>${esc(r.friction.title)}</h4><p style="margin:0">${esc(r.friction.text)}</p><div class="phrase">이럴 땐 이렇게: ${esc(r.friction.phrase)}</div></div>
  </div>
</section>

<section><h3>우리 가족 열두 달</h3>
  <div class="rows">
    ${f.members.map((p, i) => `<span>${esc(p.label)}</span><div class="strip">${f.months.map((m) => `<span style="color:${TONE[m.tones[i]][0]};background:${TONE[m.tones[i]][1]}">${m.mainMonth.replace('월', '')}</span>`).join('')}</div>`).join('')}
  </div>
  <div class="card" style="padding:4px 20px">
  ${f.months.map((m) => { const x = byIndex[m.index] ?? {}; return `<div class="month">
    <div><div class="m">${m.mainMonth}</div><div class="pd">${m.period}</div></div>
    <div><h4>${esc(x.title)}<span class="badge" style="color:${TAG[m.tag][0]};background:${TAG[m.tag][1]}">${m.tag === '가족 기회' ? '★ 가족 기회' : m.tag}</span></h4><p>${esc(x.text)}</p><div class="tog">함께: ${esc(x.together)}</div></div>
  </div>`; }).join('')}
  </div>
</section>

<section><h3>날짜 잡기</h3>
  <div class="card dates">
    <div><b>가족 여행</b><span>${esc(r.dates.trip)}</span></div>
    <div><b>중요한 이야기</b><span>${esc(r.dates.talk)}</span></div>
    <div><b>쉬게 해 줄 달</b><span>${esc(r.dates.rest)}</span></div>
  </div>
</section>

<section><h3>2027년 우리 집 처방</h3>
  <div class="two">
    <div class="card do"><h4>함께 할 것</h4><ul>${r.doList.map((x) => `<li>${esc(x)}</li>`).join('')}</ul></div>
    <div class="card dont"><h4>함께 피할 것</h4><ul>${r.dontList.map((x) => `<li>${esc(x)}</li>`).join('')}</ul></div>
  </div>
</section>

<section><p>${esc(r.closing)}</p></section>

<section id="share" class="share"><h3>우리 가족 2027 카드</h3>
  <img id="share-img" alt="우리 가족 2027 카드">
  <button id="share-btn" type="button">카드 보내기</button>
  <p class="note" id="share-msg">가족 단톡방에 보내 보세요. 생년월일은 카드에 나오지 않습니다.</p>
</section>
<script src="/share-card.js"></script>
<script>
(() => {
  if (!window.ShareCard || !ShareCard.drawFamily) { document.getElementById('share').remove(); return; }
  const canvas = ShareCard.drawFamily(${share});
  document.getElementById('share-img').src = canvas.toDataURL('image/png');
  document.getElementById('share-btn').addEventListener('click', () => ShareCard.share(canvas, { text: '생년월일로 본 우리 가족 2027', url: 'https://' + ShareCard.SITE + '/family?ref=card3', filename: 'nalsaju-2027-family.png' }));
})();
</script>
<footer>이 리포트는 명리학 이론을 바탕으로 AI가 작성한 참고용 콘텐츠입니다.<br>가족과 아이의 미래를 단정하지 않으며, 의료·교육·법률·투자 판단의 근거로 쓰지 마세요.<br>© ${new Date().getFullYear()} 날사주</footer>
</div></body></html>`;
}
