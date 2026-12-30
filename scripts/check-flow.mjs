// 손님이 지나는 길을 휴대폰 크기의 진짜 크롬으로 확인한다: 첫 화면 → 생일 넣기 → 결과(영상에서 본 답이 맨 앞) → 다른 순위로 → 궁금한 것의 답 → 그 자리에서 올라오는 결제 카드 → 뒤로 가면 닫힘.
// 다섯 페이지에 적힌 가격이 서버가 실제로 받는 값과 같은지도 본다.
// 인스타에서 온 사람의 화면은 방금 나간 릴스에 따라 달라서(web/rank-me.js의 AIR) 화면 속 시계를 정해 놓고 본다.
// 사용: node scripts/check-flow.mjs                               (로컬 wrangler dev, 8791)
//       node scripts/check-flow.mjs https://saju.minglelabs.app   (실서비스)
// 통계(/api/e)와 AI 풀이(/api/reading) 요청은 막으므로 방문 숫자가 섞이지 않고 돈도 안 든다. 화면은 out/flow/에 남는다. 10초쯤 걸린다.
// 앱 안 미리보기 창은 가려져 있으면 화면 갱신이 거의 멈춰 부드러운 스크롤이 안 움직인다(12/25). 스크롤은 이 스크립트로 본다.
import fs from 'node:fs'; import puppeteer from 'puppeteer-core';
const BASE = (process.argv[2] || 'http://localhost:8791').replace(/\/$/, ''), OUT = new URL('../out/flow/', import.meta.url).pathname, wait = (ms) => new Promise((r) => setTimeout(r, ms));
fs.mkdirSync(OUT, { recursive: true });
const b = await puppeteer.launch({ executablePath: process.env.CHROME_PATH || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', headless: true });
let bad = 0;
const READ = { roast: '할 말은 메시지창에 다 써 놓고, 보내기 직전에 지웠다 다시 쓰죠?', headline: '입이 바빠서 마음이 먼저 피곤한 사람', traits: [1, 2, 3].map(() => ({ title: '말로 풀어야 직성이 풀려요', body: '속에 담아 두면 답답해서, 하고 싶은 말을 어떻게든 꺼내야 하는 쪽입니다. 그래서 친구와 통화가 길어지고, 끊고 나서야 비로소 정리가 됩니다.' })), now: '요즘은 하고 싶은 말이 많은데 어디까지 꺼낼지 저울질하는 중일 수 있습니다.', year: { title: '말이 길이 되어 열리는 해', body: '2027년은 재능이 밖으로 드러나기 쉬운 해입니다.' }, hook: '9월과 11월이 왜 좋은지 이어서 풀어 드립니다.' };
const quiet = (p) => p.evaluateOnNewDocument(() => { navigator.sendBeacon = () => true; }); // 창을 닫을 때 나가는 통계는 아래 요청 막기에 안 걸려서 여기서 막는다
const run = async (name, path, width, birth, first, at) => {
  const c = await b.createBrowserContext(), p = await c.newPage(), err = [], top = (id) => p.evaluate((id) => Math.round(document.getElementById(id).getBoundingClientRect().top), id);
  p.on('pageerror', (e) => err.push(e.message)); p.on('response', (r) => { if (r.status() >= 400) err.push(r.status() + ' ' + r.url()); });
  await p.setRequestInterception(true); p.on('request', (r) => (/\/api\/(e|reading)\b/.test(r.url()) ? r.abort() : r.continue()));
  await p.setViewport({ width, height: 740, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
  await quiet(p); if (at) await p.evaluateOnNewDocument((ms) => { const d = ms - Date.now(), now = Date.now.bind(Date); Date.now = () => now() + d; }, Date.parse(at + ':00+09:00'));
  await p.goto(BASE + path, { waitUntil: 'load' }); await wait(500); await p.screenshot({ path: `${OUT}${name}-1.png` });
  await p.type('#birth', birth); await p.tap('#go'); await wait(1800); await p.screenshot({ path: `${OUT}${name}-2.png` });
  const ck = { '결과로 내려감': (await top(first)) === 0, '옆으로 안 넘침': await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth), '깨진 그림 없음': await p.evaluate(() => ![...document.images].some((i) => i.offsetWidth && !i.naturalWidth)) };
  ck['단어 열두 개'] = await p.evaluate(() => new Set([...document.querySelectorAll('#yr-g b')].map((e) => e.textContent)).size === 12);
  if (first === 'now-title') { ck['영상 순위가 보임'] = await p.evaluate(() => /위/.test(document.querySelector('#now .rk-h b').textContent)); await p.tap('.now-more'); await wait(900); ck['다른 순위로 건너뜀'] = (await top('rk-title')) === 0; }
  const go = async (sel) => { await p.evaluate(() => document.getElementById('rk-cta').scrollIntoView()); await wait(150); await p.tap(sel); await wait(1300); return p.evaluate(() => { const r = document.getElementById("buy-card").getBoundingClientRect(), b = document.getElementById("buy").getBoundingClientRect(); return document.documentElement.classList.contains("sheet") && Math.abs(r.bottom - innerHeight) < 2 && r.top >= 0 && b.bottom <= innerHeight; }); };
  const back = async () => { const y = await p.evaluate(() => scrollY); await p.goBack().catch(() => {}); await wait(300); return p.evaluate((y) => !document.documentElement.classList.contains('sheet') && Math.abs(scrollY - y) < 2 && document.getElementById('result').style.display === 'block', y); };
  await p.evaluate(() => document.getElementById('rk-cta').scrollIntoView()); await wait(150); ck['누르기 전에 답이 있음'] = await p.evaluate(() => /모두 [234]번/.test(document.getElementById('aw').textContent));
  await p.tap('#qs button:nth-child(2)'); await wait(200); await p.screenshot({ path: `${OUT}${name}-3.png` }); ck['누르면 그 질문의 답'] = await p.evaluate(() => /그 사람과/.test(document.getElementById('aw').textContent) && !document.documentElement.classList.contains('sheet'));
  ck['결제 카드가 올라오고 결제 버튼까지 한 화면'] = await go('#aw button'); await p.screenshot({ path: `${OUT}${name}-4.png` });
  ck['고른 질문이 주문에'] = await p.evaluate(() => /^이 사람이랑 계속 가도/.test(document.getElementById('concern').value) && document.activeElement.id !== 'concern'); ck['뒤로 가면 카드만 닫힘'] = await back();
  ck['버튼으로도 열림'] = await go('#rk-cta-go'); ck['다시 닫힘'] = await back();
  await p.screenshot({ path: `${OUT}${name}-all.png`, clip: { x: 0, y: await p.evaluate((id) => scrollY + document.getElementById(id).getBoundingClientRect().top - 10, first), width, height: 1900 }, captureBeyondViewport: true });
  ck['오류 없음'] = !err.length; const no = Object.entries(ck).filter(([, v]) => !v).map(([k]) => k); bad += no.length;
  console.log(`${no.length ? '✗' : '✓'} ${path} (${width}px) ${no.length ? '실패: ' + no.join(', ') + ' ' + err.join(' | ') : Object.keys(ck).join(' · ')}`); await c.close();
};
// AI 풀이가 늦게 떠서 위쪽이 길어져도 보던 자리가 그대로인지. 아이폰처럼 브라우저가 잡아 주지 않는 상태로 본다
const late = async (name, act, id) => {
  const c = await b.createBrowserContext(), p = await c.newPage(), top = () => p.evaluate((id) => Math.round(document.getElementById(id).getBoundingClientRect().top), id);
  await quiet(p); await p.setRequestInterception(true);
  p.on('request', async (r) => { if (/\/api\/e\b/.test(r.url())) return r.abort(); if (/\/api\/reading\b/.test(r.url())) { await wait(2600); return r.respond({ contentType: 'application/json', body: JSON.stringify({ reading: READ }) }); } r.continue(); });
  await p.setViewport({ width: 375, height: 667, deviceScaleFactor: 2, isMobile: true, hasTouch: true }); await p.goto(BASE + '/', { waitUntil: 'load' });
  await p.addStyleTag({ content: 'html{overflow-anchor:none!important}' }); await p.type('#birth', '19980417'); await p.tap('#go'); await wait(1300);
  await act(p); const before = await top(); await p.waitForFunction(() => !document.getElementById('me-body').hidden, { timeout: 8000 }); await wait(700); const after = await top();
  const deep = await p.evaluate(() => ((document.getElementById('buy-slot').getBoundingClientRect().top - document.getElementById('yr-title').getBoundingClientRect().top) / innerHeight).toFixed(1)), ok = Math.abs(after - before) <= 2 ;
  await p.evaluate(() => scrollTo(0, 0)); await p.screenshot({ path: `${OUT}${name}.png`, fullPage: true });
  bad += !ok; console.log(`${ok ? '✓' : '✗'} AI 풀이가 늦게 떠도 ${name === 'late-tap' ? '결제 카드가' : '미리보기가'} 제자리 (${before} → ${after}px) · 결과 맨 위에서 결제 카드까지 ${deep}화면`); await c.close();
};
// 적힌 가격 = 서버가 받는 가격
const prices = async () => {
  const want = (await (await fetch(BASE + '/api/config')).json()).price.toLocaleString('ko-KR') + '원';
  await Promise.all(['/', '/couple', '/family', '/kid', '/pet'].map(async (path) => {
    const c = await b.createBrowserContext(), p = await c.newPage(); await quiet(p); await p.setRequestInterception(true); p.on('request', (r) => (/\/api\/e\b/.test(r.url()) ? r.abort() : r.continue()));
    await p.goto(BASE + path, { waitUntil: 'load' }); await wait(300);
    const got = await p.evaluate(() => { const c = document.body.cloneNode(true); c.querySelectorAll('script,style').forEach((e) => e.remove()); return c.textContent.match(/\d[\d,]*원/g) || []; }), ok = got.length > 1 && got.every((v) => v === want);
    bad += !ok; console.log(`${ok ? '✓' : '✗'} ${path} 적힌 가격 ${[...new Set(got)].join(', ') || '없음'} (${got.length}곳) = 받는 가격 ${want}`); await c.close();
  }));
};
await Promise.all([prices(), late('late-tap', async (p) => { await p.evaluate(() => document.getElementById('rk-cta').scrollIntoView()); await wait(150); await p.tap('#rk-cta-go'); await wait(450); }, 'buy-card'), late('late-read', (p) => p.evaluate(() => { document.getElementById('t-title').scrollIntoView(); }), 't-title'), run('default', '/', 375, '19950211', 'yr-title'), run('ig-rank', '/?ref=ig', 320, '19980727', 'now-title', '2026-12-29T22:30'), run('ig-word', '/?ref=ig', 375, '19980417', 'yr-title', '2026-12-29T19:00'), run('ig-old', '/?ref=ig', 390, '20010909', 'yr-title', '2027-01-20T12:00'), run('year', '/?ref=year', 360, '19940225', 'yr-title'), run('rank', '/?ref=rank&t=anger', 375, '19950118', 'rk-title'), run('th', '/?ref=th', 430, '19870605', 'now-title', '2027-01-01T11:00')]);
await b.close(); process.exit(bad ? 1 : 0);
