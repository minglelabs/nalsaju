// 리포트 JSON → 모바일용 단일 HTML
const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const EL_COLOR = { 목: '#2F9E63', 화: '#D9483B', 토: '#B98A1F', 금: '#7C8799', 수: '#2B5BB5' };
const EL_HANJA = { 목: '木', 화: '火', 토: '土', 금: '金', 수: '水' };
const TONE = { 기회: ['#1F8F5F', '#E7F6EE'], 평온: ['#5B6478', '#EEF0F4'], 주의: ['#C2410C', '#FDEDE3'] };
export const BRAND = '날사주';

const paras = (arr) => (Array.isArray(arr) ? arr : [arr]).map((p) => `<p>${esc(p)}</p>`).join('');
const dots = (n) => {
  const v = Math.max(1, Math.min(5, Math.round(n)));
  return `<span class="dots" aria-label="5점 중 ${v}점">${'●'.repeat(v)}<i>${'●'.repeat(5 - v)}</i></span>`;
};

function pillarCol(label, p) {
  if (!p) return `<div class="pillar unknown"><span class="plabel">${label}</span><div class="cell">?</div><div class="cell">?</div><span class="ten">시간 모름</span></div>`;
  return `<div class="pillar">
    <span class="plabel">${label}</span>
    <span class="ten">${esc(p.stemTenGod)}</span>
    <div class="cell" style="--c:${EL_COLOR[p.stemElement]}"><b>${p.hanja[0]}</b><small>${p.ko[0]} · ${p.stemElement}</small></div>
    <div class="cell" style="--c:${EL_COLOR[p.branchElement]}"><b>${p.hanja[1]}</b><small>${p.ko[1]} · ${p.branchElement}</small></div>
    <span class="ten">${esc(p.branchTenGod)}</span>
  </div>`;
}

// 공유 카드에 넣는 값만 골라 <script> 안에 안전하게 넣는다 (생년월일·본문은 넣지 않음)
function shareData({ saju, report, name }) {
  const data = {
    name: name === '고객' ? '' : name, title: report.headline, chips: report.keywords,
    months: saju.months2027.map((m) => ({ label: m.mainMonth.replace('월', ''), month: m.mainMonth, tone: m.tone, score: m.score })),
  };
  return JSON.stringify(data).replace(/</g, '\\u003c');
}

// 고른 질문의 답: 무료 화면에서 잠겨 있던 달을 맨 앞에 연다
const answerSection = (ask, a) => (!ask || !a ? '' : `<section class="ans"><h3>제일 궁금해하신 것부터</h3>
  <div class="card"><h4>${esc(a.title)}</h4><p>${esc(a.text)}</p>
  <small>${esc(ask.good)} · 모두 ${ask.rest.length + 1}번</small>
  <div class="an"><b>${esc(ask.shown.month)}</b><p>${esc(ask.shown.how)}</p></div>
  ${a.months.map((m) => `<div class="an"><b>${esc(m.month)}</b><p>${esc(m.how)}<span class="adv">→ ${esc(m.act)}</span></p></div>`).join('')}
  <small>${esc(ask.care)}</small>
  <div class="an c"><b>${esc(ask.avoid)}</b><p>${esc(a.avoid.why)}<span class="adv">→ ${esc(a.avoid.dont)}</span></p></div></div>
</section>`);

export function renderReport({ saju, report, meta, ask }) {
  const name = meta?.name || saju.input.name || '고객';
  const { solar } = saju.input;
  const birth = `${solar.year}.${String(solar.month).padStart(2, '0')}.${String(solar.day).padStart(2, '0')}` +
    (saju.input.timeKnown ? ` ${String(saju.input.hour).padStart(2, '0')}:${String(saju.input.minute ?? 0).padStart(2, '0')}` : ' (시간 모름)') +
    ` · ${saju.input.gender === 'M' ? '남' : '여'}`;
  const maxEl = Math.max(...Object.values(saju.elements), 1);
  const byIndex = Object.fromEntries(report.months.map((m) => [m.index, m]));
  const fields = [['재물', report.wealth], ['일·사업', report.career], ['사랑·관계', report.love], ['건강', report.health]];

  return `<!doctype html>
<html lang="ko"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(name)}님의 2027 신년운세 | ${BRAND}</title>
<style>
:root{--ink:#1B1F3B;--sub:#5B6478;--line:#E6E1D8;--paper:#FAF7F1;--card:#fff;--accent:#C8372D;--gold:#B98A1F}
*{box-sizing:border-box}body{margin:0;background:var(--paper);color:var(--ink);font:16px/1.75 Pretendard,-apple-system,"Apple SD Gothic Neo","Noto Sans KR",sans-serif;-webkit-font-smoothing:antialiased;word-break:keep-all}
.wrap{max-width:560px;margin:0 auto;padding:0 20px 64px}
header{padding:40px 0 8px;text-align:center}
.brand{font-size:13px;letter-spacing:.3em;color:var(--accent);font-weight:700}
h1{font-size:26px;line-height:1.35;margin:14px 0 6px;letter-spacing:-.02em}
.meta{color:var(--sub);font-size:14px}
.hero{margin:28px 0;padding:32px 24px;border-radius:20px;background:linear-gradient(160deg,#1B1F3B,#3A2148 60%,#7A2A33);color:#fff;text-align:center}
.hero .yr{font:600 13px/1 "Noto Serif KR","Apple Myungjo",serif;letter-spacing:.35em;opacity:.75}
.hero h2{font-size:24px;line-height:1.4;margin:16px 0 18px;letter-spacing:-.02em}
.chips{display:flex;gap:8px;justify-content:center;flex-wrap:wrap}
.chips span{padding:5px 14px;border:1px solid rgba(255,255,255,.4);border-radius:99px;font-size:14px}
section{margin:36px 0}
h3{font-size:19px;margin:0 0 14px;letter-spacing:-.01em;display:flex;align-items:center;gap:8px}
h3::before{content:"";width:4px;height:18px;border-radius:2px;background:var(--accent)}
p{margin:0 0 12px}
.card{background:var(--card);border:1px solid var(--line);border-radius:16px;padding:20px}
.pillars{display:grid;grid-template-columns:repeat(4,1fr);gap:8px;text-align:center}
.plabel{display:block;font-size:13px;color:var(--sub);margin-bottom:4px}
.ten{display:block;font-size:12px;color:var(--sub);margin:4px 0}
.cell{border-radius:12px;padding:10px 0 8px;margin:4px 0;background:color-mix(in srgb,var(--c,#999) 12%,#fff);border:1.5px solid color-mix(in srgb,var(--c,#999) 45%,#fff)}
.cell b{display:block;font:700 30px/1.1 "Noto Serif KR","Apple Myungjo",serif;color:var(--c,#999)}
.cell small{font-size:11px;color:var(--sub)}
.unknown .cell{color:#bbb;font-size:26px;padding:14px 0}
.dm{margin-top:16px;padding-top:14px;border-top:1px dashed var(--line);font-size:15px}
.dm b{color:var(--accent)}
.bars{display:grid;gap:9px}
.bar{display:grid;grid-template-columns:44px 1fr 22px;align-items:center;gap:10px;font-size:14px}
.bar i{height:10px;border-radius:5px;background:var(--c);display:block;min-width:4px}
.bar .track{background:#F0ECE4;border-radius:5px}
.note{font-size:14px;color:var(--sub);margin-top:14px}
.field{margin-bottom:12px}
.field .top{display:flex;justify-content:space-between;align-items:baseline;margin-bottom:2px}
.field .k{font-size:13px;color:var(--sub)}
.field h4{margin:0 0 8px;font-size:17px}
.dots{color:var(--accent);letter-spacing:2px;font-size:12px}.dots i{color:#E3DED4;font-style:normal}
.month{display:grid;grid-template-columns:64px 1fr;gap:14px;padding:16px 0;border-bottom:1px solid var(--line)}
.month:last-child{border:0}
.month .m{font-size:22px;font-weight:800;letter-spacing:-.03em;line-height:1.2}
.month .gz{font:600 13px "Noto Serif KR","Apple Myungjo",serif;color:var(--sub)}
.month .pd{font-size:11px;color:var(--sub)}.month .wd{display:inline-block;margin-top:6px;padding:1px 9px;border-radius:99px;background:#FFF3C9;font-size:12px;font-weight:700}
.badge{display:inline-block;font-size:12px;font-weight:700;padding:1px 9px;border-radius:99px;margin-left:6px;vertical-align:2px}
.month h4{margin:0 0 4px;font-size:16px}
.month p{font-size:15px;margin:0 0 6px}
.adv{font-size:14px;color:var(--gold);font-weight:600}
.strip{display:grid;grid-template-columns:repeat(12,1fr);gap:3px;margin-bottom:8px}
.strip span{height:34px;border-radius:6px;display:grid;place-items:center;font-size:11px;font-weight:700}
.lucky{display:grid;grid-template-columns:1fr 1fr;gap:10px}
.lucky div{background:#fff;border:1px solid var(--line);border-radius:12px;padding:12px 14px}
.lucky small{display:block;color:var(--sub);font-size:12px}
.lucky .wide{grid-column:1/-1}
.two{display:grid;gap:12px}
ul{margin:0;padding-left:20px}li{margin-bottom:6px}
.do h4{color:#1F8F5F}.dont h4{color:#C2410C}.two h4{margin:0 0 8px;font-size:15px}
footer{margin-top:44px;padding-top:20px;border-top:1px solid var(--line);font-size:12px;color:var(--sub);text-align:center;line-height:1.6}
.nx{display:block;text-decoration:none;color:inherit;background:linear-gradient(135deg,#FFF1F3,#FFF7EC);border-color:#F6D3DA}.nx b{display:block;font-size:18px;margin-bottom:2px}.nx small{color:var(--sub);font-size:14px}
.nx-more{margin-top:12px;font-size:14px;color:var(--sub);text-align:center}.nx-more a{color:inherit;font-weight:700;padding:8px 4px}
.share-link{display:inline-block;margin-top:14px;font-size:14px;font-weight:700;color:inherit;opacity:.85}
.share{text-align:center}.share img{display:block;width:78%;max-width:340px;margin:0 auto;border-radius:14px;box-shadow:0 10px 30px rgba(27,31,59,.25);aspect-ratio:4/5;background:#2a2446}
.share button{width:100%;height:54px;margin-top:16px;border:0;border-radius:14px;background:var(--ink);color:#fff;font:inherit;font-weight:800;font-size:16px;cursor:pointer}
.ans h4{margin:0 0 6px;font-size:19px}.ans small{display:block;margin:16px 0 0;font-size:13px;font-weight:700;color:var(--sub)}.an{display:grid;grid-template-columns:52px 1fr;gap:10px;padding:12px 0;border-bottom:1px solid var(--line)}.an:last-child{border:0;padding-bottom:0}.an>b{font-size:20px;line-height:1.4;color:#1F8F5F}.an.c>b{color:#C2410C}.an p{margin:0;font-size:15px}.an .adv{display:block;margin-top:4px}
html,body{overflow-x:clip}
</style></head><body><div class="wrap">
<header>
  <div class="brand">${BRAND}</div>
  <h1>${esc(name)}님의<br>2027 신년운세 리포트</h1>
  <div class="meta">${esc(birth)} · ${esc(saju.zodiac.label)}</div>
</header>

<div class="hero">
  <div class="yr">丁未年 · 붉은 양의 해</div>
  <h2>${esc(report.headline)}</h2>
  <div class="chips">${report.keywords.map((k) => `<span>${esc(k)}</span>`).join('')}</div>
  <a class="share-link" href="#share">내 2027 카드로 공유하기 ↓</a>
</div>

${answerSection(ask, report.answer)}

<section><h3>나의 사주 원국</h3>
  <div class="card">
    <div class="pillars">
      ${pillarCol('시주', saju.pillars.hour)}${pillarCol('일주', saju.pillars.day)}${pillarCol('월주', saju.pillars.month)}${pillarCol('연주', saju.pillars.year)}
    </div>
    <div class="dm">나를 뜻하는 일간은 <b>${saju.dayMaster.hanja}(${saju.dayMaster.ko}) · ${saju.dayMaster.yinYang}의 ${saju.dayMaster.element}</b>, ${esc(saju.dayMaster.image)}입니다.</div>
  </div>
</section>

<section><h3>오행 분포</h3>
  <div class="card">
    <div class="bars">${Object.entries(saju.elements).map(([e, n]) => `<div class="bar" style="--c:${EL_COLOR[e]}"><span>${EL_HANJA[e]} ${e}</span><div class="track"><i style="width:${(n / maxEl) * 100}%"></i></div><span>${n}</span></div>`).join('')}</div>
    <div class="note">${saju.missingElements.length ? `없는 기운: ${saju.missingElements.join(', ')} · ` : ''}${saju.dominantElements.length ? `강한 기운: ${saju.dominantElements.join(', ')} · ` : ''}보완하면 좋은 기운: ${saju.favorable.elements.join(', ')}</div>
  </div>
</section>

<section><h3>2027년 총평</h3>${paras(report.summary)}</section>
<section><h3>타고난 기질</h3>${paras(report.nature)}</section>

<section><h3>분야별 운세</h3>
  ${fields.map(([k, f]) => `<div class="card field"><div class="top"><span class="k">${k}</span>${dots(f.score)}</div><h4>${esc(f.title)}</h4><p style="margin:0">${esc(f.text)}</p></div>`).join('')}
</section>

<section><h3>2027 월별 흐름</h3>
  <div class="strip">${saju.months2027.map((m) => `<span style="color:${TONE[m.tone][0]};background:${TONE[m.tone][1]}">${m.mainMonth.replace('월', '')}</span>`).join('')}</div>
  <div class="note" style="margin:0 0 6px">절기 기준으로 나눈 열두 달입니다. 초록은 기회, 회색은 평온, 주황은 주의가 필요한 달입니다.</div>
  <div class="card" style="padding:4px 20px">
  ${saju.months2027.map((m) => { const r = byIndex[m.index] ?? {}; return `<div class="month">
    <div><div class="m">${m.mainMonth}</div><div class="gz">${m.hanja} ${m.ko}</div><div class="pd">${m.period}</div>${m.word ? `<div class="wd">${esc(m.word)}</div>` : ''}</div>
    <div><h4>${esc(r.title)}<span class="badge" style="color:${TONE[m.tone][0]};background:${TONE[m.tone][1]}">${m.tone}</span></h4><p>${esc(r.text)}</p><div class="adv">→ ${esc(r.advice)}</div></div>
  </div>`; }).join('')}
  </div>
</section>

<section><h3>행운을 부르는 것들</h3>
  <div class="lucky">
    <div><small>색</small>${esc(report.lucky.color)}</div>
    <div><small>방향</small>${esc(report.lucky.direction)}</div>
    <div><small>숫자</small>${esc(report.lucky.number)}</div>
    <div><small>물건</small>${esc(report.lucky.item)}</div>
    <div class="wide"><small>습관</small>${esc(report.lucky.habit)}</div>
  </div>
</section>

<section><h3>올해의 처방</h3>
  <div class="two">
    <div class="card do"><h4>꼭 할 것</h4><ul>${report.doList.map((x) => `<li>${esc(x)}</li>`).join('')}</ul></div>
    <div class="card dont"><h4>피할 것</h4><ul>${report.dontList.map((x) => `<li>${esc(x)}</li>`).join('')}</ul></div>
  </div>
</section>

<section><p>${esc(report.closing)}</p></section>

<section id="share" class="share"><h3>내 2027 카드</h3>
  <img id="share-img" alt="나의 2027 운세 카드">
  <button id="share-btn" type="button">카드 공유하기</button>
  <p class="note" id="share-msg">카카오톡 · 인스타그램 스토리에 올릴 수 있어요. 생년월일은 카드에 나오지 않습니다.</p>
</section>
<script src="/share-card.js"></script>
<script>
(() => {
  if (!window.ShareCard) { document.getElementById('share').remove(); document.querySelector('.share-link')?.remove(); return; }
  const d = ${shareData({ saju, report, name })};
  const months = d.months;
  const sorted = [...months].sort((a, b) => b.score - a.score);
  const canvas = ShareCard.draw({ name: d.name, title: d.title, chips: d.chips, months, best: sorted[0].month, caution: sorted[sorted.length - 1].month });
  document.getElementById('share-img').src = canvas.toDataURL('image/png');
  document.getElementById('share-btn').addEventListener('click', async () => {
    const r = await ShareCard.share(canvas, { text: '띠 말고 내 생년월일로 본 2027년', url: 'https://' + ShareCard.SITE + '/?ref=card' });
    if (r.startsWith('saved')) document.getElementById('share-msg').textContent = r === 'saved+copied' ? '카드 이미지를 저장했고, 링크를 복사했어요.' : '카드 이미지를 저장했어요.';
  });
})();
</script>

<section id="next"><h3>다음은 누구와 볼까요?</h3>
  <a class="card nx" href="/couple?ref=report"><b>♥ 그 사람과 나의 2027년</b><small>생일 두 개로 둘 다 좋은 달 무료 보기 →</small></a>
  <p class="nx-more"><a href="/family?ref=report">우리 가족</a> · <a href="/kid?ref=report">우리 아이</a> · <a href="/pet?ref=report">반려동물</a>도 무료 보기</p>
</section>

<footer>이 리포트는 명리학 이론을 바탕으로 AI가 작성한 참고용 콘텐츠입니다.<br>의료·법률·투자 판단의 근거로 쓰지 마세요.<br>만세력: 절기 시각 기준 · 한국 표준시 변천 및 서머타임 반영 · 동경 127.5도 보정<br>© ${new Date().getFullYear()} ${BRAND}</footer>
</div></body></html>`;
}
