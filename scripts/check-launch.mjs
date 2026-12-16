// 출시 전 점검: 사업자 정보 빈칸, 결제 연결·실결제 키, 남은 TODO(출시 전)를 찾는다.
// 사용: npm run check:launch
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';

const web = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'web');
const ctx = { window: {}, document: { readyState: 'complete', querySelectorAll: () => [] } };
vm.runInNewContext(fs.readFileSync(path.join(web, 'business.js'), 'utf8'), ctx);
const problems = Object.entries(ctx.window.BIZ).filter(([, v]) => !v).map(([k]) => `business.js: '${k}' 비어 있음`);
const index = fs.readFileSync(path.join(web, 'index.html'), 'utf8');
if (!index.includes("fetch('/api/orders'")) problems.push('index.html: 구매 버튼이 주문 API에 연결되지 않음');
const toml = fs.readFileSync(path.join(web, '..', 'wrangler.toml'), 'utf8');
if (/SALES_OPEN = "0"/.test(toml)) problems.push('wrangler.toml: SALES_OPEN = "0" (결제 꺼짐)');
if (/TOSS_CLIENT_KEY = "test_/.test(toml)) problems.push('wrangler.toml: 토스 클라이언트 키가 아직 테스트 키 (실결제 전 live 키로 교체)');
for (const v of ['결제 서비스 오픈 시 고지']) if (fs.readFileSync(path.join(web, 'business.js'), 'utf8').includes(v)) problems.push(`business.js: '${v}' 문구 남아 있음 (PG·메일 발송사 확정 후 교체)`);
for (const f of fs.readdirSync(web).filter((f) => f.endsWith('.html'))) {
  if (fs.readFileSync(path.join(web, f), 'utf8').includes('TODO(출시 전)')) problems.push(`${f}: TODO(출시 전) 남아 있음`);
}
if (problems.length) { console.log(`출시 전 남은 것 ${problems.length}개\n- ${problems.join('\n- ')}`); process.exit(1); }
console.log('출시 전 점검 통과');
