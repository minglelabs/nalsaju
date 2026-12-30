// 어느 릴스가 나간 뒤에 몇 명이 왔고 어디까지 갔는지, 그리고 그동안의 단계별 전환을 한 번에 본다. 읽기만 한다.
// 어떤 릴스를 보고 왔는지는 기록되지 않는다. 그 릴스가 나간 때부터 다음 릴스가 나가기 전까지 인스타에서 온 사람을 세는 짐작값이다.
// 휴대폰·한국 접속만 센다(PC는 우리가 눌러 본 기록이 섞인다). 조회수는 scripts/ig-stats.js로 따로 읽어 나눈다.
// 사용: node scripts/reel-visits.mjs                    (결제 카드가 올라오게 바꾼 12/30 18:40부터)
//       node scripts/reel-visits.mjs 2026-12-24T00:00   (다른 때부터)
import { execFileSync } from 'node:child_process';

// 종류: 몇 위 = 순위(답은 사이트에), 몇 월 = 단어·카드(답은 사이트에), 그 밖 = 답이 영상에 다 나옴
const REELS = `2026-12-24T12:30 그 밖 술자리에서 맡는 역할
2026-12-24T20:30 몇 위 손절하면 끝
2026-12-25T12:30 그 밖 2027년에 만날 사람(캡처)
2026-12-25T20:30 그 밖 "뭐해?" 답장
2026-12-25T22:00 그 밖 같은 띠인데 2027년이 다른 이유
2026-12-26T12:30 그 밖 조용한데 제일 무서운 생일(달력)
2026-12-26T18:00 그 밖 2027년 내 날씨 예보
2026-12-26T20:30 그 밖 화났을 때 나오는 동물
2026-12-26T22:00 몇 위 2027년 돈복
2026-12-27T12:30 그 밖 이 말에 약한 사람(끝자리)
2026-12-27T18:00 그 밖 조심할 달은 몇 월?
2026-12-27T20:30 그 밖 제일 먼저 보인 단어 3개
2026-12-27T22:00 몇 위 화나면 무서움
2026-12-28T12:30 몇 위 안 괜찮은 사람
2026-12-28T20:30 그 밖 별자리·달별(zodiac-month)
2026-12-28T22:00 몇 위 서운한 거 안 잊음
2026-12-29T12:30 그 밖 답장 늦은 이유(chat-late)
2026-12-29T18:30 몇 월 제일 먼저 보인 단어, 몇 월에 올까?
2026-12-29T20:30 그 밖 2027년 캡처(slot-2027)
2026-12-29T22:00 몇 위 혼자 있어야 충전
2026-12-30T12:30 그 밖 전생·과거(grid-past)
2026-12-30T18:00 몇 위 2027년 제일 잘 풀림
2026-12-30T20:30 그 밖 퍼주는 생일(달력)
2026-12-30T22:00 몇 위 헤어지면 안 돌아감
2026-12-31T12:30 그 밖 행운 아이템(grid-item)
2026-12-31T18:00 몇 월 하나만 고르면 몇 월?
2026-12-31T20:30 그 밖 단어 캡처(slot-word)
2026-12-31T22:00 몇 위 연락 안 되면 불안
2027-01-01T10:00 몇 위 첫인상이랑 다름
2027-01-01T12:30 그 밖 끝자리로 보는 2027(digit-2027)
2027-01-01T18:00 몇 위 퍼주고 상처받음
2027-01-01T20:30 몇 위 참다가 터짐
2027-01-02T12:30 그 밖 답장 변화(chat-change)
2027-01-02T18:00 몇 위 좋아하면 티 남
2027-01-02T20:30 그 밖 지금 필요한 단어(words-need)
2027-01-03T12:30 몇 위 답장 늦음
2027-01-03T20:30 그 밖 화났을 때 나오는 동물(3D)`.split('\n').map((l) => { const [, at, kind, name] = l.match(/^(\S+) (몇 위|몇 월|그 밖) (.+)$/); return { at, ts: Date.parse(at + ':00+09:00'), kind, name }; });

const from = Date.parse((process.argv[2] || '2026-12-30T18:40') + ':00+09:00'), now = Date.now();
if (!from) { console.error('시각은 2026-12-29T17:25처럼 적어 주세요.'); process.exit(1); }
const sql = `SELECT ts, sid, step, page, ref, x FROM ev WHERE ts >= ${from} AND cc = 'KR' AND ref != 'qa' AND dev = 'm' ORDER BY ts`;
const rows = JSON.parse(execFileSync('npx', ['wrangler', 'd1', 'execute', 'nalsaju-events', '--remote', '--json', '--command', sql], { encoding: 'utf8', maxBuffer: 5e7, stdio: ['ignore', 'pipe', 'inherit'] }))[0].results;
const people = new Map();
for (const r of rows) { const p = people.get(r.sid) || people.set(r.sid, { ts: r.ts, ref: r.ref, steps: new Set(), asks: new Set(), out: '' }).get(r.sid); p.steps.add(r.step); if (r.step === 'teaser') p.asks.add(r.x); if (r.step === 'leave') p.out = r.x; }
const all = [...people.values()].filter((p) => p.steps.has('view')), count = (list, k) => list.filter((p) => p.steps.has(k)).length, pct = (a, b) => (b ? Math.round(a / b * 100) + '%' : '-');
const kst = (ms) => new Date(ms + 9 * 3600e3).toISOString().slice(5, 16).replace('T', ' ');

console.log(`${kst(from)} ~ ${kst(now)} · 휴대폰 · 한국 · 우리 시험 제외\n\n■ 단계별 전환 (어디서 왔든 전부)`);
for (const [k, name, base] of [['view', '사이트 방문'], ['calc', '무료 결과 봄', 'view'], ['offer', '가격 안내 봄', 'calc'], ['teaser', '질문이나 구매 버튼을 눌러 봄', 'calc'], ['buy_seen', '결제 카드까지 감', 'calc'], ['buy_click', '결제 버튼 누름', 'buy_seen'], ['checkout', '결제창 열림', 'buy_click'], ['paid', '결제 완료', 'checkout']]) console.log(`  ${name}: ${count(all, k)}명${base ? ` (${{ view: '방문', calc: '무료 결과', buy_seen: '결제 카드', buy_click: '결제 버튼', checkout: '결제창' }[base]}의 ${pct(count(all, k), count(all, base))})` : ''}`);
const tally = (list) => Object.entries(list.reduce((o, v) => (o[v] = (o[v] || 0) + 1, o), {})).sort((a, b) => b[1] - a[1]).map(([k, n]) => `${k} ${n}`).join(' · ') || '없음';
const ASK = { q_love: '새 인연', q_ex: '그 사람', q_money: '돈', q_job: '이직·취업', q_exam: '시험', q_own: '직접 쓰기', lock: '잠긴 답', ans: '잠긴 답 열기 버튼', yr: '가격 안내 버튼', rk: '가격 안내 버튼', bar: '아래 구매 바', '': '미리보기' }, OUT = { top: '첫 화면', now: '영상 순위', yr: '열두 달', cta: '가격 안내', me: 'AI 풀이', teaser: '미리보기', buy: '결제 카드', rk: '순위 전체', card: '공유 카드', saju: '사주 글자' };
console.log(`  누른 것: ${tally(all.flatMap((p) => [...p.asks].map((x) => ASK[x] ?? x)))}`);
console.log(`  가장 아래까지 본 자리: ${tally(all.filter((p) => p.steps.has('calc') && p.out).map((p) => OUT[p.out] ?? p.out))}`);

const ig = all.filter((p) => p.ref === 'ig'), line = (n, l) => `  ${n}: 방문 ${l.length} · 무료 결과 ${count(l, 'calc')} · 결제 카드 ${count(l, 'buy_seen')} · 결제 ${count(l, 'paid')}`;
console.log('\n■ 릴스가 나간 뒤 인스타에서 온 사람 (다음 릴스가 나가기 전까지, 짐작값)');
const byKind = {};
REELS.forEach((r, i) => {
  const end = REELS[i + 1]?.ts ?? Infinity; if (end <= from || r.ts > now) return;
  const l = ig.filter((p) => p.ts >= Math.max(r.ts, from) && p.ts < end); (byKind[r.kind] ||= { l: [], n: 0 }).l.push(...l); byKind[r.kind].n += r.ts >= from;
  console.log(line(`${r.at.slice(5).replace('T', ' ')} [${r.kind}] ${r.name}${r.ts < from ? ' (이 기간 전에 나감)' : ''}`, l));
});
console.log('\n■ 종류별 합계 (이 기간에 나간 편 수)');
for (const [k, v] of Object.entries(byKind)) console.log(line(`${k} ${v.n}편`, v.l));
console.log(`\n아직 안 나간 예약: ${REELS.filter((r) => r.ts > now).length}편`);
