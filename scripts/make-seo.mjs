// 검색 유입 페이지: 띠별 2027 운세 12개 + 모음 페이지 + sitemap.xml + robots.txt 를 web/ 아래에 만든다.
// 풀이는 '2027년(정미년)의 지지 未'와 각 띠 지지의 관계(합·충·형·해)와 오행 관계만으로 쓴다.
// 띠는 여덟 글자 중 한 글자라는 한계를 페이지마다 밝히고, 생년월일 무료 풀이로 이어 준다.
//   node scripts/make-seo.mjs
import { mkdirSync, writeFileSync } from 'node:fs';

const SITE = 'https://saju.minglelabs.app';
const TODAY = '2026-12-14';

// 2027년 달별 지지와 대략의 시작일(절기 기준, 양력)
const MONTHS = { 인: '2월 4일', 묘: '3월 6일', 진: '4월 5일', 사: '5월 6일', 오: '6월 6일', 미: '7월 7일', 신: '8월 8일', 유: '9월 8일', 술: '10월 8일', 해: '11월 7일', 자: '12월 7일', 축: '2028년 1월 5일' };
const NEXT = { 인: '3월 초', 묘: '4월 초', 진: '5월 초', 사: '6월 초', 오: '7월 초', 미: '8월 초', 신: '9월 초', 유: '10월 초', 술: '11월 초', 해: '12월 초', 자: '2028년 1월 초', 축: '2028년 2월 초' };
const HAP = { 자: '축', 축: '자', 인: '해', 해: '인', 묘: '술', 술: '묘', 진: '유', 유: '진', 사: '신', 신: '사', 오: '미', 미: '오' };
const CHUNG = { 자: '오', 오: '자', 축: '미', 미: '축', 인: '신', 신: '인', 묘: '유', 유: '묘', 진: '술', 술: '진', 사: '해', 해: '사' };
const span = (b) => `${MONTHS[b]}~${NEXT[b]}`;

const years = (first) => { const out = []; for (let y = first; y <= 2015; y += 12) if (y >= 1950) out.push(y); return out; };

const ANIMALS = [
  { slug: 'rat', name: '쥐', ji: '자', hanja: '子', first: 1948, key: '엇갈림 조심', title: '말 한마디를 고르는 해',
    summary: '쥐띠의 子와 2027년의 未는 서로 어긋나기 쉬운 사이(원진)로 봅니다. 큰 사건보다는 가까운 사람과 작은 오해가 쌓이기 쉬운 흐름이라, 말과 약속을 한 번 더 확인하는 쪽이 편합니다.',
    flow: '해 전체로는 무난하지만, 기대한 반응이 바로 돌아오지 않아 답답한 순간이 생길 수 있습니다. 결과를 서두르기보다 과정을 기록해 두면 하반기에 근거가 되어 줍니다.',
    people: '오래 알던 사이일수록 "말 안 해도 알겠지" 하는 마음이 오해를 만들기 쉽습니다. 서운한 일은 짧게, 바로 말하는 편이 관계를 지킵니다.',
    work: '계약서·약속 날짜·금액처럼 숫자가 들어가는 일은 문서로 남겨 두세요. 새로운 일을 크게 벌이기보다 지금 하는 일의 빈틈을 메우기 좋은 해입니다.',
    tips: ['중요한 약속은 메시지로 한 번 더 확인하기', '서운한 일은 그날 안에 짧게 말하기', '돈 거래는 가족끼리도 기록 남기기'] },
  { slug: 'ox', name: '소', ji: '축', hanja: '丑', first: 1949, key: '변화와 이동', title: '자리를 옮기며 길을 넓히는 해',
    summary: '소띠의 丑과 2027년의 未는 정면으로 마주 보는 사이(충)입니다. 충은 나쁜 일이라기보다 움직임이 많아진다는 뜻으로 읽습니다. 이사·이직·부서 이동처럼 자리가 바뀔 일이 생기기 쉽습니다.',
    flow: '익숙한 것을 지키려 할수록 피로가 쌓이고, 바뀌는 흐름을 받아들이면 오히려 길이 넓어지기 쉬운 해입니다. 변화를 스스로 고르는 쪽이 끌려가는 쪽보다 편합니다.',
    people: '바쁜 일정 때문에 가까운 사람에게 소홀해 보일 수 있습니다. 바뀌는 계획을 미리 나누면 서운함이 줄어듭니다.',
    work: '이동이나 새 역할 제안이 오면 바로 거절하기보다 조건을 따져 보세요. 다만 큰돈이 드는 결정은 두 번 나눠서 하는 편이 안전합니다.',
    tips: ['변화가 오면 조건부터 적어 보기', '이동이 잦은 달엔 일정 여유 두기', '큰 지출은 한 번에 하지 말고 나누기'] },
  { slug: 'tiger', name: '호랑이', ji: '인', hanja: '寅', first: 1950, key: '쏟아 내는 해', title: '가진 힘을 밖으로 펼치는 해',
    summary: '호랑이띠의 寅은 나무의 기운이고, 2027년은 불의 해입니다. 나무가 불을 키우듯, 내가 가진 재주와 시간을 밖으로 내보내는 일이 많아지기 쉽습니다.',
    flow: '보여 줄 기회, 맡을 일이 늘어나는 흐름입니다. 다만 쏟는 만큼 기운이 빠지기 쉬워서 힘을 나눠 쓰는 요령이 중요합니다.',
    people: '먼저 챙기고 먼저 나서는 일이 많아집니다. 도움을 주는 만큼 부탁하는 것도 어색해하지 않으면 관계가 오래갑니다.',
    work: '발표·창작·가르치는 일처럼 드러내는 일에 힘이 붙기 쉽습니다. 일을 너무 많이 받지 않도록 우선순위를 정해 두세요.',
    tips: ['하고 싶은 일 세 가지만 고르기', '쉬는 날을 달력에 먼저 적기', '도움이 필요하면 먼저 말하기'] },
  { slug: 'rabbit', name: '토끼', ji: '묘', hanja: '卯', first: 1951, key: '손잡는 해', title: '함께할수록 커지는 해',
    summary: '토끼띠의 卯와 2027년의 未는 힘을 합치는 사이(반합)로 봅니다. 혼자 밀어붙이기보다 사람과 손잡을 때 일이 쉽게 풀리기 쉬운 흐름입니다.',
    flow: '좋은 제안이나 같이 하자는 이야기가 들어오기 쉬운 해입니다. 무엇을 함께할지 고르는 눈이 한 해의 결과를 가릅니다.',
    people: '새로 알게 된 사람과도 빨리 가까워지기 쉽습니다. 다만 모든 부탁을 받아 주다 보면 내 일이 밀릴 수 있습니다.',
    work: '협업·동업·팀 프로젝트에 힘이 실리기 쉽습니다. 역할과 몫은 처음에 분명히 정해 두세요.',
    tips: ['같이 할 사람과 역할부터 정하기', '모임 한 곳은 꾸준히 나가 보기', '거절할 일은 부드럽게 빨리 말하기'] },
  { slug: 'dragon', name: '용', ji: '진', hanja: '辰', first: 1952, key: '든든한 해', title: '쌓아 둔 것이 받쳐 주는 해',
    summary: '용띠의 辰은 흙의 기운이고, 2027년은 불이 흙을 데워 주는 해입니다. 그동안 쌓은 실력과 관계가 뒤에서 받쳐 주는 흐름으로 읽습니다.',
    flow: '새로 시작하는 일보다 이어 오던 일이 열매를 맺기 쉬운 해입니다. 배움·자격·정리처럼 기반을 다지는 일에도 잘 맞습니다.',
    people: '윗사람이나 오래 알던 사람에게서 도움이 오기 쉽습니다. 고마움을 표현하면 그 인연이 더 단단해집니다.',
    work: '공부·자격증·문서 정리처럼 시간이 쌓이는 일에 좋은 해입니다. 편안함에 머물러 기회를 놓치지 않도록 한 가지는 새로 시도해 보세요.',
    tips: ['배우고 싶던 것 하나 시작하기', '도와준 사람에게 고마움 전하기', '편한 것만 고르지 않기'] },
  { slug: 'snake', name: '뱀', ji: '사', hanja: '巳', first: 1953, key: '활기 오르는 해', title: '기운이 한데 모이는 해',
    summary: '뱀띠의 巳와 2027년의 未는 같은 여름 기운으로 묶이는 사이(방합)입니다. 하고 싶은 일에 힘이 붙고 활동이 많아지기 쉬운 흐름입니다.',
    flow: '추진력이 붙는 만큼 속도도 빨라지기 쉽습니다. 시작한 일을 끝까지 가져가는 마무리가 한 해의 점수를 정합니다.',
    people: '사람을 끄는 힘이 커지기 쉬운 해입니다. 다만 의욕이 앞서 상대의 속도를 놓치지 않도록 한 박자 쉬어 가세요.',
    work: '새 프로젝트·부업·도전에 힘이 실리기 쉽습니다. 동시에 여러 개를 벌이기보다 하나를 크게 키우는 편이 낫습니다.',
    tips: ['시작한 일 하나는 끝까지 마치기', '여름엔 쉬는 시간 일부러 챙기기', '급한 결정은 하루 미루기'] },
  { slug: 'horse', name: '말', ji: '오', hanja: '午', first: 1954, key: '좋은 인연', title: '사람 복이 들어오는 해',
    summary: '말띠의 午와 2027년의 未는 서로 끌어당기는 사이(육합)입니다. 띠만 놓고 보면 열두 띠 가운데 인연 운이 가장 돋보이는 편으로 봅니다.',
    flow: '혼자서 애쓰던 일이 사람을 통해 풀리기 쉬운 해입니다. 만남·소개·제안을 가볍게 넘기지 마세요.',
    people: '연애·결혼·동업처럼 "짝"을 이루는 일에 힘이 붙기 쉽습니다. 좋은 사람이 곁에 있다면 함께할 계획을 구체적으로 세워 보세요.',
    work: '추천이나 소개로 일이 들어오기 쉽습니다. 평판이 곧 기회가 되니, 작은 약속도 잘 지키는 것이 좋습니다.',
    tips: ['연락이 끊긴 사람에게 먼저 안부 묻기', '소개 자리는 웬만하면 나가 보기', '좋은 인연에겐 함께할 계획 말하기'] },
  { slug: 'sheep', name: '양', ji: '미', hanja: '未', first: 1955, key: '나의 해', title: '스스로를 돌아보는 해',
    summary: '2027년은 정미년, 양띠의 해입니다. 자기 띠의 해는 주목받기 쉬운 만큼, 스스로에게 엄격해지거나 같은 고민을 되풀이하기 쉬운 해로도 봅니다.',
    flow: '나를 중심으로 일이 돌아가는 느낌이 들기 쉽습니다. 욕심을 줄이고 해야 할 일과 하고 싶은 일을 나눠 보는 것이 출발점입니다.',
    people: '내 기준이 분명해지는 만큼 남에게도 엄격해지기 쉽습니다. 나와 다른 방식을 한 번 더 들어 주면 갈등이 줄어듭니다.',
    work: '이름을 걸고 하는 일, 내가 주인공인 일에 기회가 오기 쉽습니다. 혼자 다 떠안지 말고 나눌 일을 먼저 정해 두세요.',
    tips: ['올해 꼭 할 일 한 가지만 정하기', '자책하는 날엔 일찍 자기', '나와 다른 의견 끝까지 들어 보기'] },
  { slug: 'monkey', name: '원숭이', ji: '신', hanja: '申', first: 1956, key: '역할이 커지는 해', title: '책임만큼 실력이 느는 해',
    summary: '원숭이띠의 申은 쇠의 기운이고, 2027년은 불이 쇠를 달구는 해입니다. 맡는 일과 책임이 커지기 쉽고, 그만큼 단단해지는 흐름으로 읽습니다.',
    flow: '부담스러운 자리가 주어질 수 있지만, 지나고 보면 실력이 가장 많이 느는 해가 되기 쉽습니다. 혼자 버티지 말고 기준과 도움을 함께 구하세요.',
    people: '바빠서 날카로워지기 쉬운 해입니다. 가까운 사람에게 짜증이 나갈 때는 피곤함 때문인지 먼저 살펴보세요.',
    work: '승진·리더 역할·마감이 큰 일이 들어오기 쉽습니다. 할 수 있는 만큼을 미리 말해 두면 과부하를 막을 수 있습니다.',
    tips: ['맡을 수 있는 양을 미리 말하기', '잠과 운동을 일정에 넣기', '날카로운 말이 나오면 잠깐 멈추기'] },
  { slug: 'rooster', name: '닭', ji: '유', hanja: '酉', first: 1957, key: '기준을 세우는 해', title: '다듬을수록 빛나는 해',
    summary: '닭띠의 酉는 다듬어진 쇠의 기운이고, 2027년의 불은 이를 다시 다듬는 기운입니다. 규칙·평가·기준을 마주할 일이 많아지기 쉬운 해입니다.',
    flow: '시험·심사·평가처럼 결과가 드러나는 일이 생기기 쉽습니다. 완벽보다 꾸준함을 목표로 잡으면 부담이 줄어듭니다.',
    people: '맞고 틀림을 따지다 마음이 상하기 쉽습니다. 옳은 말도 부드럽게 꺼내면 훨씬 잘 전해집니다.',
    work: '품질·검토·정리처럼 꼼꼼함이 필요한 일에 강점이 드러나기 쉽습니다. 남의 일까지 다 고치려 하지는 마세요.',
    tips: ['목표는 완벽 대신 꾸준함으로', '피드백은 칭찬 한 가지와 함께', '나만의 쉬는 의식 만들기'] },
  { slug: 'dog', name: '개', ji: '술', hanja: '戌', first: 1958, key: '마찰 조심', title: '부딪힐 때 한 걸음 물러서는 해',
    summary: '개띠의 戌과 2027년의 未는 서로 부딪히고 깨지기 쉬운 사이(형·파)로 봅니다. 규칙·서류·사람 사이에서 마찰이 생기기 쉬우니, 서두르지 않는 것이 가장 좋은 대비입니다.',
    flow: '해 전체가 힘들다기보다 고비가 몇 번 오는 흐름입니다. 감정이 올라올 때 바로 결정하지 않는 습관이 손해를 크게 줄여 줍니다.',
    people: '옳다고 믿는 일에 고집을 세우다 다투기 쉽습니다. 이기는 것보다 관계를 지키는 쪽을 먼저 생각해 보세요.',
    work: '계약·법·세금처럼 규칙이 얽힌 일은 전문가에게 한 번 더 확인받으세요. 무리한 일정은 처음부터 줄여 두는 편이 낫습니다.',
    tips: ['화가 나면 결정은 다음 날로', '서류는 서명 전에 한 번 더 읽기', '운전·이동할 땐 여유 있게 출발'] },
  { slug: 'pig', name: '돼지', ji: '해', hanja: '亥', first: 1959, key: '손잡는 해', title: '도움이 오가는 해',
    summary: '돼지띠의 亥와 2027년의 未는 힘을 합치는 사이(반합)로 봅니다. 주변의 도움을 받기도 하고 내가 돕기도 하면서 일이 풀리기 쉬운 흐름입니다.',
    flow: '혼자 정한 계획보다 함께 만든 계획이 잘 굴러가기 쉬운 해입니다. 좋은 사람을 곁에 두는 것이 한 해의 운을 키웁니다.',
    people: '정이 많아 부탁을 거절하기 어려워지기 쉽습니다. 돈이 오가는 부탁은 한 번 더 생각해 보세요.',
    work: '모임·커뮤니티·팀에서 기회가 생기기 쉽습니다. 사람을 잇는 역할을 맡으면 존재감이 커집니다.',
    tips: ['좋은 모임 한 곳 꾸준히 나가기', '돈 빌려주는 부탁은 하루 생각하기', '고마운 사람 한 명에게 선물하기'] },
];

const NOTE = '사주에서는 띠가 양력 1월 1일이나 설날이 아니라 입춘(대개 2월 4일 무렵)에 바뀝니다. 1월 1일~2월 3일 사이에 태어났다면 앞 해의 띠일 수 있습니다.';

const css = `:root{--ink:#1B1F3B;--sub:#5B6478;--line:#E6E1D8;--paper:#FAF7F1;--accent:#C8372D;--gold:#B98A1F}
*{box-sizing:border-box}body{margin:0;background:var(--paper);color:var(--ink);font:16px/1.75 Pretendard,-apple-system,"Apple SD Gothic Neo","Noto Sans KR",sans-serif;-webkit-font-smoothing:antialiased;word-break:keep-all}
.wrap{max-width:560px;margin:0 auto;padding:0 20px 80px}
.brand{display:block;padding:22px 0 0;font-size:13px;letter-spacing:.3em;color:var(--accent);font-weight:800;text-align:center;text-decoration:none}
.eyebrow{text-align:center;margin-top:26px;font:600 13px "Noto Serif KR","Apple Myungjo",serif;letter-spacing:.2em;color:var(--sub)}
h1{font-size:28px;line-height:1.35;letter-spacing:-.03em;margin:10px 0 6px;text-align:center}
.lead{text-align:center;color:var(--sub);margin:0 0 22px}
h2{font-size:19px;margin:30px 0 10px;letter-spacing:-.02em}
.card{background:#fff;border:1px solid var(--line);border-radius:18px;padding:20px 22px}
.key{display:inline-block;background:#FBEDEB;color:var(--accent);font-weight:800;font-size:13px;padding:3px 10px;border-radius:99px}
.years{display:flex;flex-wrap:wrap;gap:8px;margin:10px 0 0;padding:0;list-style:none}
.years li{background:var(--paper);border:1px solid var(--line);border-radius:10px;padding:4px 10px;font-size:14px}
.months{display:grid;grid-template-columns:1fr 1fr;gap:10px}
.months div{border-radius:14px;padding:12px 14px}.months b{display:block;font-size:13px}
.good{background:#EAF6EF;color:#1E6B47}.care{background:#FFF3E2;color:#8A5300}
ul.tips{margin:0;padding-left:20px}
.cta{display:block;margin:26px 0 0;background:var(--ink);color:#fff;text-decoration:none;border-radius:18px;padding:20px 22px;text-align:center}
.cta small{display:block;color:#C9CDE6;font-size:13px}.cta b{display:block;font-size:19px;margin:4px 0}.cta span{display:inline-block;margin-top:6px;background:var(--accent);padding:8px 18px;border-radius:99px;font-weight:800}
.fine{font-size:13px;color:var(--sub)}
.grid{display:grid;grid-template-columns:repeat(3,1fr);gap:8px}
.grid a{display:block;background:#fff;border:1px solid var(--line);border-radius:12px;padding:10px 6px;text-align:center;color:var(--ink);text-decoration:none;font-weight:700;font-size:15px}
.grid a small{display:block;font-weight:500;color:var(--sub);font-size:12px}
.more a{color:var(--accent);font-weight:700}

.quick{margin:16px 0 0;background:var(--ink);color:#fff;border-radius:18px;padding:18px 20px}
.quick b{display:block;font-size:17px;margin-bottom:8px}
.quick .row{display:flex;gap:8px}.quick input{flex:1;min-width:0;font:inherit;font-size:17px;padding:12px 14px;border-radius:12px;border:0}
.quick button{font:inherit;font-weight:800;background:var(--accent);color:#fff;border:0;border-radius:12px;padding:0 16px;white-space:nowrap}
.quick small{display:block;color:#C9CDE6;font-size:12px;margin-top:8px}
footer{margin-top:40px;font-size:12px;color:var(--sub);text-align:center}`;

const head = ({ title, desc, path, jsonld }) => `<!doctype html>
<html lang="ko"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${title}</title>
<meta name="description" content="${desc}">
<link rel="canonical" href="${SITE}${path}">
<meta property="og:type" content="article">
<meta property="og:site_name" content="날사주">
<meta property="og:url" content="${SITE}${path}">
<meta property="og:title" content="${title}">
<meta property="og:description" content="${desc}">
<meta property="og:image" content="${SITE}/og.png">
<meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" content="#1B1F3B">
<script type="application/ld+json">${JSON.stringify(jsonld)}</script>
<style>${css}</style>
</head><body><div class="wrap">
<a class="brand" href="/?ref=seo">날사주</a>`;

const foot = `<footer><p>날사주의 풀이는 명리 이론에 따른 해석이며 미래를 단정하지 않습니다.<br>의료·법률·투자 판단의 근거로 쓰실 수 없습니다.</p><p><a href="/terms.html">이용약관</a> · <a href="/privacy.html">개인정보처리방침</a> · © 2026 날사주</p></footer>
</div><script src="/track.js"></script></body></html>`;

const grid = (cur) => `<div class="grid">${ANIMALS.map((a) => `<a href="/2027/${a.slug}"${a.slug === cur ? ' style="border-color:var(--accent)"' : ''}>${a.name}띠<small>${a.key}</small></a>`).join('')}</div>`;

const cta = (slug) => `<a class="cta" href="/?ref=seo-${slug}"><small>같은 ${'띠'}라도 생일마다 2027년이 다릅니다</small><b>띠 말고 내 생년월일로 보기</b><small>태어난 날 기준 열두 달 흐름 · 좋은 달과 조심할 달</small><span>무료로 보기 →</span></a>`;

// 생년월일은 주소에 싣지 않는다(서버 로그에 남는다). 이 탭의 sessionStorage로만 홈에 넘긴다.
const quick = (slug) => `<form class="quick" action="/" method="get" onsubmit="var v=this.querySelector('[data-birth]').value.replace(/[^0-9]/g,'');if(v.length!==8){alert('생년월일 8자리로 적어 주세요. 예: 19900719');return false}try{sessionStorage.setItem('nalsaju.birth',v)}catch(e){}try{Track.ev('seo_go')}catch(e){}">
  <b>같은 띠라도 생일마다 2027년이 달라요</b>
  <input type="hidden" name="ref" value="seo-${slug}">
  <div class="row"><input data-birth inputmode="numeric" maxlength="10" placeholder="예: 19900719" aria-label="생년월일 8자리"><button>무료로 보기</button></div>
  <small>생년월일은 서버로 보내지 않아요</small>
</form>`;

const age = (y) => 2027 - y;

function animalPage(a) {
  const ys = years(a.first);
  const good = HAP[a.ji], care = CHUNG[a.ji];
  const title = `2027년 ${a.name}띠 운세 | ${ys.slice(-4, -1).map((y) => `${y}`).join('·')}년생 신년운세 - 날사주`;
  const desc = `2027년 정미년 ${a.name}띠 운세: ${a.title}. ${ys.join('·')}년생의 2027년 흐름, 사람·일과 돈, 잘 맞는 달과 조심할 달을 정리했습니다.`;
  const path = `/2027/${a.slug}`;
  const jsonld = {
    '@context': 'https://schema.org', '@graph': [
      { '@type': 'Article', headline: `2027년 ${a.name}띠 운세`, description: desc, datePublished: TODAY, dateModified: TODAY, inLanguage: 'ko', author: { '@type': 'Organization', name: '날사주' }, publisher: { '@type': 'Organization', name: '날사주' }, mainEntityOfPage: SITE + path },
      { '@type': 'FAQPage', mainEntity: [
        { '@type': 'Question', name: `${a.name}띠는 몇 년생인가요?`, acceptedAnswer: { '@type': 'Answer', text: `${ys.join(', ')}년생이 ${a.name}띠입니다. ${NOTE}` } },
        { '@type': 'Question', name: `같은 ${a.name}띠면 2027년 운세가 모두 같나요?`, acceptedAnswer: { '@type': 'Answer', text: '아닙니다. 띠는 사주 여덟 글자 가운데 태어난 해의 한 글자만 본 것입니다. 태어난 달·날·시간에 따라 같은 띠라도 2027년의 흐름이 크게 달라집니다.' } },
      ] },
    ],
  };
  return `${head({ title, desc, path, jsonld })}
<p class="eyebrow">2027 정미년 · 붉은 양의 해</p>
<h1>2027년 ${a.name}띠 운세</h1>
<p class="lead"><span class="key">${a.key}</span><br>${a.title}</p>

<div class="card">
  <p style="margin:0">${a.summary}</p>
  <ul class="years">${ys.map((y) => `<li>${y}년생 <span class="fine">만 ${age(y)}세</span></li>`).join('')}</ul>
  <p class="fine" style="margin:10px 0 0">2027년에 생일이 지난 뒤의 만 나이입니다. ${NOTE}</p>
</div>
${quick(a.slug)}

<h2>2027년 전체 흐름</h2>
<div class="card"><p style="margin:0">${a.flow}</p></div>

<h2>사람과 관계</h2>
<div class="card"><p style="margin:0">${a.people}</p></div>

<h2>일과 돈</h2>
<div class="card"><p style="margin:0">${a.work}</p></div>

<h2>잘 맞는 달 · 조심할 달</h2>
<div class="months">
  <div class="good"><b>잘 맞는 달</b>${span(good)}<br><span class="fine" style="color:inherit">${a.name}띠와 끌어당기는 기운(${good})이 들어오는 달</span></div>
  <div class="care"><b>한 번 더 살필 달</b>${span(care)}<br><span class="fine" style="color:inherit">${a.name}띠와 마주 보는 기운(${care})이 들어오는 달</span></div>
</div>
<p class="fine">사주에서 한 달은 1일이 아니라 절기(입춘·경칩 등)에 바뀌어서 날짜가 달 초에 걸쳐 있습니다.</p>

<h2>2027년, 이렇게 보내 보세요</h2>
<div class="card"><ul class="tips">${a.tips.map((t) => `<li>${t}</li>`).join('')}</ul></div>

${cta(a.slug)}

<h2>같은 ${a.name}띠라도 왜 다를까요?</h2>
<div class="card"><p style="margin:0">띠는 사주 여덟 글자 가운데 <b>태어난 해의 한 글자</b>만 본 것입니다. 실제로는 태어난 날의 기운이 그 사람의 중심이고, 2027년의 열두 달이 그 기운과 어떻게 만나는지에 따라 좋은 달과 조심할 달이 사람마다 달라집니다. 날사주는 생년월일로 여덟 글자를 모두 뽑아 열두 달을 계산해 드립니다. 무료 풀이는 기기 안에서만 계산되고 입력값을 서버로 보내지 않습니다.</p></div>

<h2>다른 띠 2027년 운세</h2>
${grid(a.slug)}
<p class="fine more" style="margin-top:18px"><a href="/2027/">띠별 2027년 운세 한눈에 보기</a> · <a href="/couple?ref=seo-${a.slug}">우리 둘의 2027</a> · <a href="/kid?ref=seo-${a.slug}">우리 아이 2027</a></p>
${foot}`;
}

function hubPage() {
  const path = '/2027/';
  const title = '2027년 띠별 운세 총정리 | 정미년 신년운세 - 날사주';
  const desc = '2027년 정미년(붉은 양의 해) 띠별 운세를 한눈에. 쥐띠부터 돼지띠까지 열두 띠의 2027년 키워드, 출생연도, 잘 맞는 달과 조심할 달을 정리했습니다.';
  const jsonld = { '@context': 'https://schema.org', '@type': 'CollectionPage', name: '2027년 띠별 운세', description: desc, inLanguage: 'ko', url: SITE + path };
  return `${head({ title, desc, path, jsonld })}
<p class="eyebrow">2027 정미년 · 붉은 양의 해</p>
<h1>2027년 띠별 운세</h1>
<p class="lead">2027년은 정미년(丁未年), 불(丁)과 양(未)의 해입니다.<br>내 띠를 눌러 2027년 흐름을 확인해 보세요.</p>
${grid('')}
${quick('hub')}
<h2>몇 년생이 무슨 띠?</h2>
<div class="card" style="padding:14px 18px">
${ANIMALS.map((a) => `<p style="margin:6px 0"><a href="/2027/${a.slug}" style="color:var(--ink);font-weight:800">${a.name}띠</a> <span class="fine">${years(a.first).join(' · ')}</span></p>`).join('\n')}
<p class="fine" style="margin-top:12px">${NOTE}</p>
</div>
<h2>열두 띠 한 줄 요약</h2>
<div class="card">${ANIMALS.map((a) => `<p style="margin:8px 0"><b>${a.name}띠 · ${a.key}</b><br><span class="fine" style="font-size:15px">${a.title}</span></p>`).join('')}</div>
${cta('hub')}
${foot}`;
}

mkdirSync('web/2027', { recursive: true });
for (const a of ANIMALS) writeFileSync(`web/2027/${a.slug}.html`, animalPage(a));
writeFileSync('web/2027/index.html', hubPage());

const urls = ['/', '/couple', '/family', '/kid', '/pet', '/sample', '/2027/', ...ANIMALS.map((a) => `/2027/${a.slug}`)];
writeFileSync('web/sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.map((u) => `  <url><loc>${SITE}${u}</loc><lastmod>${TODAY}</lastmod></url>`).join('\n')}
</urlset>
`);
writeFileSync('web/robots.txt', `User-agent: *
Allow: /
Disallow: /api/
Disallow: /r/
Disallow: /checkout
Disallow: /pay-

Sitemap: ${SITE}/sitemap.xml
`);
console.log(`${ANIMALS.length + 1} pages, sitemap ${urls.length} urls`);
