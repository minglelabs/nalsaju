// 손님이 지나는 길을 휴대폰 크기의 진짜 크롬으로 확인한다: 첫 화면 → 생일 넣기 → 결과 → 순위로 건너뛰기 → 990원 안내.
// 사용: node scripts/check-flow.mjs                               (로컬 wrangler dev, 8791)
//       node scripts/check-flow.mjs https://saju.minglelabs.app   (실서비스)
// 통계(/api/e)와 AI 풀이(/api/reading) 요청은 막으므로 방문 숫자가 섞이지 않고 돈도 안 든다. 화면은 out/flow/에 남는다. 7초쯤 걸린다.
// 앱 안 미리보기 창은 가려져 있으면 화면 갱신이 거의 멈춰 부드러운 스크롤이 안 움직인다(12/25). 스크롤은 이 스크립트로 본다.
import fs from 'node:fs'; import puppeteer from 'puppeteer-core';
const BASE = (process.argv[2] || 'http://localhost:8791').replace(/\/$/, ''), OUT = new URL('../out/flow/', import.meta.url).pathname, wait = (ms) => new Promise((r) => setTimeout(r, ms));
fs.mkdirSync(OUT, { recursive: true });
const b = await puppeteer.launch({ executablePath: process.env.CHROME_PATH || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', headless: true });
let bad = 0;
const run = async (name, path, width, birth, first) => {
  const c = await b.createBrowserContext(), p = await c.newPage(), err = [], top = (id) => p.evaluate((id) => Math.round(document.getElementById(id).getBoundingClientRect().top), id);
  p.on('pageerror', (e) => err.push(e.message)); p.on('response', (r) => { if (r.status() >= 400) err.push(r.status() + ' ' + r.url()); });
  await p.setRequestInterception(true); p.on('request', (r) => (/\/api\/(e|reading)\b/.test(r.url()) ? r.abort() : r.continue()));
  await p.setViewport({ width, height: 740, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
  await p.goto(BASE + path, { waitUntil: 'load' }); await wait(500); await p.screenshot({ path: `${OUT}${name}-1.png` });
  await p.type('#birth', birth); await p.tap('#go'); await wait(1800); await p.screenshot({ path: `${OUT}${name}-2.png` });
  const ck = { '결과로 내려감': (await top(first)) === 0, '옆으로 안 넘침': await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth), '깨진 그림 없음': await p.evaluate(() => ![...document.images].some((i) => i.offsetWidth && !i.naturalWidth)) };
  if (await p.evaluate(() => document.getElementById('jump').offsetHeight > 0)) { await p.tap('#jump'); await wait(900); ck['순위로 건너뜀'] = (await top('rk-title')) === 0; }
  await p.evaluate(() => document.getElementById('rk-cta').scrollIntoView()); await p.tap('#rk-cta'); await wait(1300); ck['990원 안내로 이어짐'] = (await top('buy-card')) === 0;
  ck['오류 없음'] = !err.length; const no = Object.entries(ck).filter(([, v]) => !v).map(([k]) => k); bad += no.length;
  console.log(`${no.length ? '✗' : '✓'} ${path} (${width}px) ${no.length ? '실패: ' + no.join(', ') + ' ' + err.join(' | ') : Object.keys(ck).join(' · ')}`); await c.close();
};
await Promise.all([run('default', '/', 375, '19950211', 'yr-title'), run('ig', '/?ref=ig', 320, '19980727', 'yr-title'), run('year', '/?ref=year', 360, '19940225', 'yr-title'), run('rank', '/?ref=rank&t=anger', 375, '19950118', 'rk-title'), run('th', '/?ref=th', 430, '19870605', 'yr-title')]);
await b.close(); process.exit(bad ? 1 : 0);
