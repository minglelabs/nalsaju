// 모든 유료 리포트에 붙는 덤: "2027 행운 카드"(저장용 이미지)와 "연말에 다시 읽을 편지".
// 스키마에 CHARM_FIELDS를 더하고, 지시문에 CHARM_RULES를 붙이고, 화면은 withCharm()으로 끼워 넣는다.
import { z } from 'zod';

export const CHARM_FIELDS = {
  charm: z.object({
    name: z.string().describe('이 행운 카드의 이름. 자연이나 풍경에 빗댄 짧은 말 (예: 봄볕 드는 창가). 10자 이내'),
    word: z.string().describe('2027년을 지켜 줄 한 단어 (예: 꾸준함). 2~5자'),
    color: z.string().describe('행운의 색 이름 (예: 감귤빛 주황). 8자 이내'),
    hex: z.string().describe('그 색의 #RRGGBB 값. 카드 배경에 쓰이니 너무 밝지 않은 색'),
    item: z.string().describe('곁에 두면 좋은 물건 한 가지 (예: 작은 화분). 10자 이내'),
    number: z.string().describe('행운의 숫자 한 개 (1~99)'),
    blessing: z.string().describe('카드에 크게 들어갈 응원 한 문장. 28자 이내, 마침표 없이'),
  }).describe('저장해 두고 볼 2027 행운 카드. 사주 근거(필요한 기운, 올해의 기운)와 어울리게'),
  moments: z.array(z.object({
    when: z.string().describe('몇 월쯤인지 (예: 4월). 월별 풀이와 맞게'),
    scene: z.string().describe('그 무렵 마주치기 쉬운 장면 2문장. 구체적인 일상 장면으로'),
    tip: z.string().describe('그 순간 떠올리면 좋은 한마디나 행동 한 문장'),
  })).describe('2027년에 마주칠 법한 장면 정확히 3개, 달 순서대로'),
  yearEnd: z.array(z.string()).describe('2027년 12월 31일에 다시 꺼내 읽을 편지 3문단. 문단당 2~3문장. 이 리포트의 내용을 바탕으로, 한 해를 잘 보낸 것을 미리 축하하고 다독이는 말'),
};

export const CHARM_RULES = `덤으로 쓰는 두 가지
- charm(행운 카드): 이 사람(들)에게 부족하거나 도움이 되는 기운과 어울리는 색·물건·숫자를 고릅니다. 부적이 아니라 기분 좋게 간직하는 카드입니다. 효험을 약속하지 않습니다.
- moments(장면): 월별 풀이에서 중요한 세 시기를 골라, 그 무렵 실제로 겪을 법한 일상 장면과 대처를 씁니다. 겁주지 않습니다.
- yearEnd(연말 편지): 2027년 마지막 날에 다시 읽는 편지입니다. 리포트에 나온 달과 장면을 한두 번 짚어 주며 다정하게 씁니다. 미래를 단정하지 않고 "~했다면", "~였기를"처럼 씁니다.`;

const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

export function normalizeCharm(r) {
  if (r.charm && !/^#[0-9a-fA-F]{6}$/.test(String(r.charm.hex || '').trim())) r.charm.hex = '#8A3B4A';
  if (Array.isArray(r.yearEnd)) r.yearEnd = r.yearEnd.slice(0, 4);
  if (Array.isArray(r.moments)) r.moments = r.moments.slice(0, 3);
  return r;
}

// 리포트 HTML의 <footer> 앞에 편지와 행운 카드를 넣는다. 예전 리포트(charm 없음)는 그대로 둔다.
// to: 카드 위에 적을 받는 사람 ('지안님', '우리 가족' 등)
export function withCharm(html, report, { to = '', from = '' } = {}) {
  const c = report?.charm;
  const letter = Array.isArray(report?.yearEnd) ? report.yearEnd : [];
  if (!c && !letter.length && !report?.moments?.length) return html;
  const data = JSON.stringify({ ...c, to }).replace(/</g, '\\u003c');
  const parts = [];
  if (Array.isArray(report.moments) && report.moments.length) {
    parts.push(`<section class="moments"><h3>2027년, 이런 순간이 오면</h3>
  ${report.moments.map((m) => `<div class="mo"><b>${esc(m.when)}</b><p>${esc(m.scene)}</p><div class="tip">${esc(m.tip)}</div></div>`).join('')}
</section>`);
  }
  if (letter.length) {
    parts.push(`<section class="ye"><h3>2027년 12월 31일에 열어 볼 편지</h3>
  <div class="paper">${to ? `<p class="to">${esc(to)}에게</p>` : ''}${letter.map((p) => `<p>${esc(p)}</p>`).join('')}<p class="from">${esc(from || '2027년 1월, 날사주가')}</p></div>
  <p class="note">연말 알림을 맞춰 두고 이 페이지를 다시 열어 보세요. 주소는 1년 동안 그대로입니다.</p>
</section>`);
  }
  if (c) {
    parts.push(`<section id="charm" class="charm"><h3>2027 행운 카드</h3>
  <img id="charm-img" alt="2027 행운 카드">
  <div class="charm-btns"><button id="charm-save" type="button">사진첩에 저장하기</button></div>
  <p class="note">휴대폰 배경화면이나 스토리에 쓰기 좋은 크기예요. 생년월일은 들어가지 않습니다.</p>
</section>
<script src="/charm-card.js"></script>
<script>
(() => {
  if (!window.CharmCard) { document.getElementById('charm').remove(); return; }
  const canvas = CharmCard.draw(${data});
  document.getElementById('charm-img').src = canvas.toDataURL('image/png');
  document.getElementById('charm-save').addEventListener('click', () => CharmCard.save(canvas));
})();
</script>`);
  }
  const css = `<style>
.ye .paper{background:#FFFDF8;border:1px solid #EADFCB;border-radius:16px;padding:24px 22px;font-family:"Noto Serif KR","Apple Myungjo","Nanum Myeongjo",serif;line-height:1.9;box-shadow:0 6px 20px rgba(120,90,40,.08)}
.ye .to{font-weight:700}.ye .from{text-align:right;color:#8A7A5C;margin:0}
.charm{text-align:center}.charm img{display:block;width:62%;max-width:300px;margin:0 auto;border-radius:18px;box-shadow:0 12px 34px rgba(27,31,59,.28);aspect-ratio:9/16;background:#2a2446}
.charm-btns button{width:100%;height:54px;margin-top:16px;border:0;border-radius:14px;background:#1B1F3B;color:#fff;font:inherit;font-weight:800;font-size:16px;cursor:pointer}
.moments .mo{background:#fff;border:1px solid #E6E1D8;border-radius:16px;padding:16px 18px;margin-bottom:10px}.moments b{font-size:13px;color:#C8372D}.moments p{margin:4px 0 8px;font-size:15px}.moments .tip{font-size:14px;font-weight:700;color:#B7791F}
.ye .note,.charm .note{font-size:14px;color:#5B6478;margin-top:10px}
</style>`;
  const n = html.lastIndexOf('<section id="next"'), i = n >= 0 ? n : html.lastIndexOf('<footer'); // '다음은 누구와' 링크는 맨 끝에 둔다
  if (i < 0) return html;
  return html.slice(0, i) + css + parts.join('\n') + '\n' + html.slice(i);
}
