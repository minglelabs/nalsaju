// 결제됐는데 리포트가 아직 없는 주문을, 사람이 직접 Claude Code(claude -p, Opus 5.6)로 써서 사이트에 올린다.
// 사용: npm run write-orders      주문 수를 보여 주고, 엔터를 누르면 쓴다
// 사람이 터미널에서 켤 때만 돈다. 예약이나 주문 알림에 걸어 자동으로 돌리지 말 것: 손님 요청을 구독으로 자동 처리하는 것은
// Anthropic 규정이 금지한다(code.claude.com/docs/en/legal-and-compliance). 자동으로 쓰는 것은 API가 한다.
// 이름·생일·고민은 화면에 찍지 않는다. --sample은 견본 주문만 쓴다(시험용).
import { spawn } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { createInterface } from 'node:readline/promises';

const SAMPLE = process.argv.includes('--sample'), URL_ = process.env.SITE_URL || 'https://saju.minglelabs.app';
const NAMES = { single: '나', couple: '둘', family: '가족', kid: '아이', pet: '반려동물' };
// SITE_VERSION: 아직 공개하지 않은 배포(0%)를 시험할 때 그 버전 번호
const headers = { ...(process.env.SITE_VERSION ? { 'Cloudflare-Workers-Version-Overrides': `nalsaju="${process.env.SITE_VERSION}"` } : {}), authorization: `Bearer ${readFileSync(new URL('../.admin-key', import.meta.url), 'utf8').trim()}`, 'content-type': 'application/json' };
if (!SAMPLE && !process.stdin.isTTY) { console.error('터미널에서 직접 켜 주세요.'); process.exit(1); }

const { list, error } = await (await fetch(`${URL_}/api/admin/to-write${SAMPLE ? '?sample=1' : ''}`, { headers })).json();
if (!list) { console.error('주문을 읽지 못했습니다:', error?.message); process.exit(1); }
if (!list.length) { console.log('쓸 주문이 없습니다.'); process.exit(0); }
for (const o of list) console.log(`· ${NAMES[o.product]} 리포트 · ${new Date(o.paidAt).toLocaleString('ko-KR')}`);
if (!SAMPLE) { const rl = createInterface({ input: process.stdin, output: process.stdout }); await rl.question(`${list.length}건을 지금 쓸까요? 엔터: 쓰기 / Ctrl+C: 그만 `); rl.close(); }

const write = ({ system, message, schema: { $schema, ...schema } }) => new Promise((ok, no) => {
  const env = Object.fromEntries(['HOME', 'USER', 'PATH', 'TMPDIR'].map((k) => [k, process.env[k]])); env.LANG = 'ko_KR.UTF-8'; // API 키를 넘기지 않아 구독으로만 쓴다
  const c = spawn('claude', ['-p', '--model', 'claude-opus-5-6', '--effort', 'medium', '--output-format', 'json', '--json-schema', JSON.stringify(schema), '--tools', '', '--setting-sources', '', '--strict-mcp-config', '--disable-slash-commands', '--no-session-persistence', '--system-prompt', system], { env });
  let o = ''; c.stdout.on('data', (d) => { o += d; }); c.on('error', no);
  c.on('close', () => { try { let d = JSON.parse(o); if (Array.isArray(d)) d = d.at(-1); if (d.is_error || !d.structured_output) throw new Error(String(d.result || '빈 답').slice(0, 160)); ok(d.structured_output); } catch (e) { no(e); } });
  c.stdin.end(message);
});
let failed = 0;
for (const o of list) {
  const t0 = Date.now();
  try {
    const r = await (await fetch(`${URL_}/api/admin/write/${o.id}`, { method: 'POST', headers, body: JSON.stringify(await write(o)) })).json();
    if (r.status !== 'ready') throw new Error(r.error?.message);
    console.log(`✓ ${NAMES[o.product]} 리포트 올림 (${Math.round((Date.now() - t0) / 1000)}초)${SAMPLE ? ` ${URL_}/r/${o.id}` : ''}`);
  } catch (e) { failed += 1; console.log(`✗ ${NAMES[o.product]} 리포트 실패: ${e.message}`); }
}
process.exit(failed ? 1 : 0);
