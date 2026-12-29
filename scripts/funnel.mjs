// 단계별 사람 수를 표로 본다: 방문 → 무료 결과 → 가격 봄 → 결제 클릭 → 결제창 → 결제 완료.
// 사용: npm run funnel            (최근 7일)
//       npm run funnel -- 30      (최근 30일)
//       FUNNEL_URL=http://127.0.0.1:8790 ADMIN_KEY=<.dev.vars 값> npm run funnel   (로컬 wrangler dev)
import { readFileSync } from 'node:fs';

const BASE = process.env.FUNNEL_URL || 'https://saju.minglelabs.app';
const days = Number(process.argv[2]) || 7;
const all = process.argv.includes('--all');
const key = process.env.ADMIN_KEY || readFileSync(new URL('../.admin-key', import.meta.url), 'utf8').trim();
const get = async (path) => {
  const r = await fetch(BASE + path, { headers: { authorization: `Bearer ${key}` } });
  if (!r.ok) throw new Error(`${path} → ${r.status}`);
  return r.json();
};

const COLS = [['view', '방문'], ['seo_go', '생일입력'], ['calc', '무료결과'], ['buy_seen', '가격봄'], ['buy_click', '결제클릭'], ['checkout', '결제창'], ['paid', '결제완료'], ['pay_fail', '결제실패'], ['share', '공유']];
const NAMES = { all: '전체', single: '나', couple: '둘', family: '가족', pet: '반려동물', kid: '우리아이', seo: '띠별 검색', unknown: '모름', direct: '직접', browser: '일반 브라우저', m: '휴대폰', d: 'PC' };
const width = (s) => [...String(s)].reduce((w, ch) => w + (/[ᄀ-ᇿ가-힯　-〿＀-￯]/.test(ch) ? 2 : 1), 0);
const pad = (s, n, right) => { const g = ' '.repeat(Math.max(0, n - width(s))); return right ? g + s : s + g; };
const pct = (a, b) => (b ? `${Math.round((a / b) * 100)}%` : '-');

function table(title, groups, order) {
  const keys = order || Object.keys(groups).sort((a, b) => (groups[b].view || 0) - (groups[a].view || 0));
  if (!keys.length) return console.log(`\n■ ${title}\n  (아직 기록 없음)`);
  const head = ['', ...COLS.map(([, n]) => n), '결과율', '구매율'];
  const rows = keys.map((k) => {
    const g = groups[k] || {};
    const v = (s) => (s === 'pay_fail' ? (g.pay_fail || 0) + (g.pay_err || 0) : g[s] || 0);
    return [NAMES[k] || k, ...COLS.map(([s]) => v(s)), pct(g.calc || 0, g.view || 0), pct(g.paid || 0, g.calc || 0)];
  });
  const w = head.map((_, i) => Math.max(...[head, ...rows].map((r) => width(r[i]))));
  console.log(`\n■ ${title}`);
  for (const r of [head, ...rows]) console.log('  ' + r.map((c, i) => pad(c, w[i], i > 0)).join('  '));
}

const f = await get(`/api/admin/funnel?days=${days}${all ? '&all=1' : ''}`);
const s = await get('/api/admin/stats').catch(() => null);
console.log(`날사주 이용 통계 · ${f.since}부터 (${days}일) · 사람 수는 탭 기준, 우리 시험(ref=qa) 제외`);
console.log('결과율 = 무료결과/방문, 구매율 = 결제완료/무료결과');
console.log(f.all ? '해외 접속 포함' : `한국 접속만 셈 (해외 ${f.abroad}명은 링크 미리보기 봇으로 보고 뺌, 포함하려면 -- --all)`);
table('전체', { all: f.total }, ['all']);
const PLACE = { top: '첫 화면', now: '영상에서 본 순위', yr: '2027년 카드', cta: '990원 안내', rk: '성격 순위', me: 'AI 풀이', saju: '사주 글자', card: '공유 카드', teaser: '리포트 미리보기', buy: '결제 카드' };
if (f.leave && Object.keys(f.leave).length) console.log(`\n■ '나' 화면에서 어디까지 보고 나갔나 (12/29 저녁부터)\n  ${f.depth.filter((k) => f.leave[k]).map((k) => `${PLACE[k]} ${f.leave[k]}명`).join(' → ')}`);
table('페이지별', f.byPage);
table('유입 채널별 (ref)', f.byRef);
table('앱 안 브라우저별', f.byApp);
table('기기별', f.byDev);
table('날짜별', f.byDay, Object.keys(f.byDay).sort());
if (s) console.log(`\n실매출: ${s.total.revenue.toLocaleString()}원 (실결제 ${s.total.paid}건, 테스트 ${s.total.testPaid}건)`);
