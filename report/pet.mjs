// 반려동물 리포트 "우리 아이와 나의 2027": AI 지시문, 출력 형식, 검증, 화면
import { z } from 'zod';
import { petForPrompt } from '../engine/pet.mjs';
import { josa } from '../engine/couple.mjs';
import { PLAIN_RULES } from './plain.mjs';
import { CHARM_FIELDS, CHARM_RULES } from './charm.mjs';

export const PET_SYSTEM = `당신은 명리학을 오래 공부한 상담가이자, 반려동물과 오래 살아 본 다정한 에디터입니다. 보호자와 반려동물을 위한 "우리 아이와 나의 2027 리포트"를 씁니다. 반려동물의 사주는 사람의 방법을 빌려 재미로 보는 풀이입니다. 그래서 무겁지 않고 귀엽고 따뜻하게 씁니다.

글의 기준
- 입력으로 주어진 계산 결과(JSON)만 근거로 삼습니다. 간지, 십성, 오행, 월별 tone과 tag, 아이의 타입(petType), 둘의 사이(bond), 찰떡 지수(score), 함께 신나는 달(bestMonths), 쉬어 갈 달(restMonth)을 새로 계산하거나 바꾸지 않습니다. 아이는 태어난 시간을 모르니 시간 이야기는 하지 않습니다.
- 아이는 pet.name으로 부르고 "님"을 붙이지 않습니다. 이름이 비어 있으면 "우리 아이"라고 부릅니다. 보호자는 owner.name에 "님"을 붙여 부르고, 이름이 비어 있으면 "보호자님"이라고 부릅니다.
- pet.dateKind가 "우리 집에 온 날"이면 생일 대신 우리 집에 온 날로 본 풀이라는 것을 총평에서 한 번만 다정하게 밝힙니다. 예: "생일 대신 우리 집에 온 날로 보면".
- 아이의 성향은 petType(image, type, traits)을 바탕으로 풉니다. "~하는 편이에요", "~를 좋아할 수 있어요"처럼 씁니다. 아이를 못 박아 평가하지 않습니다.
- 종(species)에 맞는 생활로 씁니다. 강아지는 산책, 냄새 맡기, 공놀이처럼, 고양이는 사냥 놀이, 높은 곳, 숨을 곳, 창밖 구경처럼 씁니다. 고양이에게 산책을 권하지 않습니다. "반려동물"이면 어떤 동물에게나 맞는 말(쉬는 자리, 함께 보내는 시간, 말 걸어 주기)로 씁니다.
- 성별은 pet.sex에 적힌 대로만 다루고 짐작하지 않습니다. 성별을 굳이 말할 필요는 없습니다.
- 월별 풀이는 months의 toneOwner, tonePet, tag를 따릅니다. "함께 신나는 달"에는 둘이 함께 하면 좋은 놀이나 나들이를, "쉬어 가기"인 달에는 평소 리듬(밥, 놀이, 쉬는 시간)을 지키고 큰 변화를 줄이는 쪽으로 씁니다. 보호자가 바쁘거나 지치기 쉬운 달이면 그때 아이와 짧게라도 보내는 법을 씁니다.
- 말투는 다정한 존댓말입니다. 아이의 편지(letter)만 아이의 말투로 씁니다. 휴대폰으로 읽으니 문장은 짧게 씁니다. 이모지와 마크다운 기호는 쓰지 않습니다.
- 고민이 적혀 있으면 총평과 관련 부분에서 직접 답합니다.

${PLAIN_RULES}

${CHARM_RULES}

지킬 선 (꼭 지킵니다)
- 아이의 건강, 병, 다침, 수명, 이별, 죽음, 무지개다리를 예언하거나 암시하지 않습니다. 어느 달이 아플 달이라고 쓰지 않습니다. 건강 이야기는 아예 꺼내지 않습니다. 고민에 건강이 적혀 있을 때만 "그 부분은 다니던 동물병원과 상의해 주세요"라고 짧게 답합니다.
- 이 지킬 선을 글에 옮겨 적지 않습니다. "건강은 예언하지 않습니다" 같은 말도 쓰지 않습니다.
- 사료, 간식, 영양제, 약, 훈련법을 처방하거나 특정 제품을 권하지 않습니다. 사람 음식을 주라고 하지 않습니다. 아이에게 위험할 수 있는 놀이나 장소를 권하지 않습니다.
- 입양, 둘째 들이기, 이사, 큰돈 같은 결정은 "이야기 나누기 좋은 때" 정도로만 말하고 결정을 대신하지 않습니다.
- 부적이나 굿, 추가 결제를 권하지 않습니다. score(찰떡 지수)는 재미로 보는 지표이니 관계의 점수처럼 다루지 않습니다.`;

export function buildPetMessage(pet, { concern } = {}) {
  return [
    concern ? `보호자가 적은 고민: ${concern}` : '따로 적은 고민은 없습니다.',
    '',
    '계산 결과:',
    JSON.stringify(pet, null, 1),
  ].join('\n');
}

const block = z.object({ title: z.string().describe('15자 이내'), text: z.string().describe('3~4문장') });
export const PetSchema = z.object({
  headline: z.string().describe('둘의 2027년 한 줄. 24자 이내, 마침표 없이'),
  keywords: z.array(z.string()).describe('둘의 2027 키워드 정확히 3개. 각 2~6자'),
  summary: z.array(z.string()).describe('둘의 2027 총평 2문단. 문단당 2~4문장'),
  pet: block.describe('아이의 타고난 성향과 2027년 (petType을 바탕으로)'),
  owner: block.describe('보호자에게 2027년은 어떤 해이고, 그래서 아이와 어떻게 지내면 좋은지'),
  bond: block.extend({ tip: z.string().describe('아이가 좋아할 만한 작은 행동 하나. 한 문장') }).describe('둘이 잘 맞는 점'),
  months: z.array(z.object({
    index: z.number().describe('입력 months의 index 그대로 (1~12)'),
    title: z.string().describe('그 달 둘의 한 줄 제목 (14자 이내)'),
    text: z.string().describe('2문장'),
    together: z.string().describe('그 달 둘이 함께 하면 좋은 것 한 가지. 한 문장'),
  })).describe('정확히 12개, index 1~12 순서대로'),
  doList: z.array(z.string()).describe('2027년 둘이 함께 할 것 3가지'),
  dontList: z.array(z.string()).describe('2027년 보호자가 피할 것 3가지 (아이를 위해)'),
  letter: z.string().describe('아이가 보호자에게 보내는 짧은 편지. 아이의 말투로 3~4문장. 귀엽고 따뜻하게. 이별·아픔·죽음 이야기는 쓰지 않는다'),
  closing: z.string().describe('보호자에게 건네는 마무리 2문장'),
  ...CHARM_FIELDS,
});

export function normalizePet(r) {
  const idx = r.months.map((m) => m.index).sort((x, y) => x - y).join(',');
  if (idx !== '1,2,3,4,5,6,7,8,9,10,11,12') throw new Error(`월별 index가 1~12가 아닙니다 (${idx})`);
  r.months.sort((x, y) => x.index - y.index);
  r.keywords = r.keywords.slice(0, 3);
  r.doList = r.doList.slice(0, 3);
  r.dontList = r.dontList.slice(0, 3);
  return r;
}

// 저장용: 화면에 필요한 계산 결과만 (사주 원국 전체는 저장하지 않는다)
export function petSnapshot(c) {
  const { saju, ...rest } = c;
  return rest;
}
export { petForPrompt };

// ── 화면 ────────────────────────────────────────────────
const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[ch]));
const EL_COLOR = { 목: '#2F9E63', 화: '#D9483B', 토: '#B98A1F', 금: '#7C8799', 수: '#2B5BB5' };
const TONE = { 기회: ['#1F8F5F', '#E7F6EE'], 평온: ['#5B6478', '#EEF0F4'], 주의: ['#C2410C', '#FDEDE3'] };
const TAG = { '함께 신나는 달': ['#0F7A6B', '#DDF4EE'], 평온: ['#5B6478', '#EEF0F4'], '쉬어 가기': ['#B7791F', '#FDF1DC'] };

export function renderPetReport({ pet: c, report: r }) {
  const P = c.pet.name || '우리 아이', O = c.owner.name ? `${c.owner.name}님` : '보호자님';
  const title = `${josa(P, '과', '와')} ${c.owner.name || '나'}`;
  const byIndex = Object.fromEntries(r.months.map((m) => [m.index, m]));
  const paras = (arr) => arr.map((p) => `<p>${esc(p)}</p>`).join('');
  const share = JSON.stringify({
    pet: c.pet.name, owner: c.owner.name, species: c.pet.species, image: c.pet.image, type: c.pet.type, bond: c.bond.title, score: c.score,
    months: c.months.map((m) => ({ label: m.mainMonth.replace('월', ''), tag: m.tag })),
    best: c.best.map((m) => m.mainMonth).join(' · '), rest: c.rest.mainMonth,
  }).replace(/</g, '\\u003c');
  const day = c.pet.dateKind === 'adopt' ? '우리 집에 온 날' : '태어난 날';

  return `<!doctype html>
<html lang="ko"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(josa(P, '과', '와'))} 함께하는 2027 | 날사주</title>
<style>
:root{--ink:#1B1F3B;--sub:#5B6478;--line:#E6E1D8;--paper:#FAF7F1;--accent:#C8372D;--teal:#0F7A6B}
*{box-sizing:border-box}html,body{overflow-x:clip}body{margin:0;background:var(--paper);color:var(--ink);font:16px/1.75 Pretendard,-apple-system,"Apple SD Gothic Neo","Noto Sans KR",sans-serif;-webkit-font-smoothing:antialiased;word-break:keep-all}
.wrap{max-width:560px;margin:0 auto;padding:0 20px 64px}
header{padding:40px 0 8px;text-align:center}.brand{font-size:13px;letter-spacing:.3em;color:var(--accent);font-weight:700}
h1{font-size:26px;line-height:1.35;margin:14px 0 6px;letter-spacing:-.02em}.meta{color:var(--sub);font-size:14px}
.hero{margin:28px 0;padding:32px 24px;border-radius:20px;background:linear-gradient(160deg,#123A3A,#1F5E55 55%,#D08A3C);color:#fff;text-align:center}
.hero .yr{font:600 13px/1 "Noto Serif KR","Apple Myungjo",serif;letter-spacing:.3em;opacity:.75}
.hero .t{font:900 54px/1 Pretendard,-apple-system,sans-serif;color:#FFE08A;margin:16px 0 4px}
.hero h2{font-size:23px;line-height:1.4;margin:10px 0 16px;letter-spacing:-.02em}
.chips{display:flex;gap:8px;justify-content:center;flex-wrap:wrap}.chips span{padding:5px 14px;border:1px solid rgba(255,255,255,.4);border-radius:99px;font-size:14px}
.share-link{display:inline-block;margin-top:14px;font-size:14px;font-weight:700;color:inherit;opacity:.85}
section{margin:36px 0}
h3{font-size:19px;margin:0 0 14px;display:flex;align-items:center;gap:8px}h3::before{content:"";width:4px;height:18px;border-radius:2px;background:var(--teal)}
p{margin:0 0 12px}
.card{background:#fff;border:1px solid var(--line);border-radius:16px;padding:20px}
.pp{border-radius:16px;padding:18px;margin-bottom:12px;background:color-mix(in srgb,var(--c) 8%,#fff);border:1.5px solid color-mix(in srgb,var(--c) 35%,#fff)}
.pp small{font-weight:700;color:var(--c)}.pp h4{margin:4px 0 6px;font-size:17px}.pp p{margin:0;font-size:15px}
.type{display:flex;gap:6px;flex-wrap:wrap;margin-top:10px}.type span{font-size:13px;padding:3px 10px;border-radius:99px;background:#fff;color:var(--sub);font-weight:600;border:1px solid var(--line)}
.tip{margin-top:10px;padding:12px 14px;border-radius:12px;background:#EAF7F3;color:var(--teal);font-weight:700}
.rows{display:grid;grid-template-columns:52px 1fr;gap:4px 8px;align-items:center;font-size:12px;color:var(--sub);font-weight:700;margin-bottom:8px}
.strip{display:grid;grid-template-columns:repeat(12,1fr);gap:3px}.strip span{height:32px;border-radius:6px;display:grid;place-items:center;font-size:11px;font-weight:800}
.month{display:grid;grid-template-columns:62px 1fr;gap:14px;padding:16px 0;border-bottom:1px solid var(--line)}.month:last-child{border:0}
.month .m{font-size:22px;font-weight:800;line-height:1.2}.month .pd{font-size:11px;color:var(--sub)}
.badge{display:inline-block;font-size:12px;font-weight:700;padding:1px 9px;border-radius:99px;margin-left:6px;vertical-align:2px}
.month h4{margin:0 0 4px;font-size:16px}.month p{font-size:15px;margin:0 0 6px}.tog{font-size:14px;color:var(--teal);font-weight:600}
.two{display:grid;gap:12px}ul{margin:0;padding-left:20px}li{margin-bottom:6px}.two h4{margin:0 0 8px;font-size:15px}
.do h4{color:#1F8F5F}.dont h4{color:#C2410C}
.letter{background:#FFFDF6;border:1.5px dashed #E8C98A;border-radius:16px;padding:22px 20px;font-size:16px;line-height:1.9}
.letter small{display:block;color:var(--sub);font-size:12px;margin-top:10px}
.share{text-align:center}.share img{display:block;width:78%;max-width:340px;margin:0 auto;border-radius:14px;box-shadow:0 10px 30px rgba(27,31,59,.25);aspect-ratio:4/5;background:#1F5E55}
.share button{width:100%;height:54px;margin-top:16px;border:0;border-radius:14px;background:var(--ink);color:#fff;font:inherit;font-weight:800;font-size:16px;cursor:pointer}
.note{font-size:14px;color:var(--sub)}
footer{margin-top:44px;padding-top:20px;border-top:1px solid var(--line);font-size:12px;color:var(--sub);text-align:center;line-height:1.6}
</style></head><body><div class="wrap">
<header><div class="brand">날사주</div><h1>${esc(title)}의<br>2027 리포트</h1><div class="meta">${esc(c.pet.speciesLabel)} · ${esc(day)}로 본 풀이</div></header>

<div class="hero">
  <div class="yr">丁未年 · 우리 아이와 나의 2027</div>
  <div class="t">${c.score}%</div><div style="font-size:13px;opacity:.75">2027 찰떡 지수 (재미로 보는 지표)</div>
  <h2>${esc(r.headline)}</h2>
  <div class="chips">${r.keywords.map((k) => `<span>${esc(k)}</span>`).join('')}</div>
  <a class="share-link" href="#share">${esc(P)} 카드로 자랑하기 ↓</a>
</div>

<section><h3>둘의 2027 총평</h3>${paras(r.summary)}</section>

<section><h3>${esc(josa(P, '은', '는'))} 이런 아이</h3>
  <div class="pp" style="--c:${EL_COLOR[c.pet.element]}"><small>'${esc(c.pet.image)}' 타입 · ${esc(c.pet.type)}</small><h4>${esc(r.pet.title)}</h4><p>${esc(r.pet.text)}</p>
  <div class="type">${c.pet.traits.map((t) => `<span>${esc(t)}</span>`).join('')}</div></div>
  <div class="pp" style="--c:${EL_COLOR[c.owner.element]}"><small>${esc(O)} · '${esc(c.owner.plain)}'의 날</small><h4>${esc(r.owner.title)}</h4><p>${esc(r.owner.text)}</p></div>
</section>

<section><h3>우리 둘, 이래서 잘 맞아요</h3>
  <div class="card"><div class="note" style="font-weight:700">${esc(c.bond.title)}</div><h4 style="margin:2px 0 6px;font-size:17px">${esc(r.bond.title)}</h4><p style="margin:0">${esc(r.bond.text)}</p><div class="tip">이렇게 해 주세요: ${esc(r.bond.tip)}</div></div>
  <p class="note" style="margin-top:12px">${esc(c.bond.desc)}</p>
</section>

<section><h3>둘의 열두 달</h3>
  <div class="rows">
    <span>${esc(P.slice(0, 4))}</span><div class="strip">${c.months.map((m) => `<span style="color:${TONE[m.pet][0]};background:${TONE[m.pet][1]}">${m.mainMonth.replace('월', '')}</span>`).join('')}</div>
    <span>${esc((c.owner.name || '나').slice(0, 4))}</span><div class="strip">${c.months.map((m) => `<span style="color:${TONE[m.owner][0]};background:${TONE[m.owner][1]}">${m.mainMonth.replace('월', '')}</span>`).join('')}</div>
  </div>
  <div class="card" style="padding:4px 20px">
  ${c.months.map((m) => { const x = byIndex[m.index] ?? {}; return `<div class="month">
    <div><div class="m">${m.mainMonth}</div><div class="pd">${m.period}</div></div>
    <div><h4>${esc(x.title)}<span class="badge" style="color:${TAG[m.tag][0]};background:${TAG[m.tag][1]}">${m.tag}</span></h4><p>${esc(x.text)}</p><div class="tog">함께: ${esc(x.together)}</div></div>
  </div>`; }).join('')}
  </div>
</section>

<section><h3>2027년 둘의 약속</h3>
  <div class="two">
    <div class="card do"><h4>함께 할 것</h4><ul>${r.doList.map((x) => `<li>${esc(x)}</li>`).join('')}</ul></div>
    <div class="card dont"><h4>보호자가 피할 것</h4><ul>${r.dontList.map((x) => `<li>${esc(x)}</li>`).join('')}</ul></div>
  </div>
</section>

<section><h3>${esc(josa(P, '이', '가'))} 보내는 편지</h3>
  <div class="letter">${esc(r.letter)}<small>${esc(P)}의 마음을 상상해서 쓴 편지예요.</small></div>
</section>

<section><p>${esc(r.closing)}</p></section>

<section id="share" class="share"><h3>${esc(P)}의 2027 카드</h3>
  <img id="share-img" alt="${esc(P)}의 2027 카드">
  <button id="share-btn" type="button">카드 보내기</button>
  <p class="note" id="share-msg">스토리에 올리거나 가족에게 보내 보세요. 생일은 카드에 나오지 않습니다.</p>
</section>
<script src="/share-card.js"></script>
<script>
(() => {
  if (!window.ShareCard || !ShareCard.drawPet) { document.getElementById('share').remove(); return; }
  const canvas = ShareCard.drawPet(${share});
  document.getElementById('share-img').src = canvas.toDataURL('image/png');
  document.getElementById('share-btn').addEventListener('click', () => ShareCard.share(canvas, { text: '생일 하나로 본 우리 아이의 2027', url: 'https://' + ShareCard.SITE + '/pet?ref=cardp', filename: 'nalsaju-2027-pet.png' }));
})();
</script>
<footer>이 리포트는 명리학 이론을 빌려 AI가 재미로 작성한 참고용 콘텐츠입니다.<br>반려동물의 건강·행동 문제는 동물병원과 전문가와 상의하세요.<br>© ${new Date().getFullYear()} 날사주</footer>
</div></body></html>`;
}
