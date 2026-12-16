// 홍보 영상에 넣을 실제 공유 카드 이미지를 만든다 → promo/family-card.png, promo/solo-card.png
// 로컬 서버(npx wrangler dev --port 8787)가 켜져 있어야 한다. 사용: node scripts/make-promo-cards.mjs
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import puppeteer from 'puppeteer-core';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const BASE = process.env.BASE || 'http://localhost:8787';
const browser = await puppeteer.launch({ executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', headless: true });
const page = await browser.newPage();
const save = (name, dataUrl) => { fs.writeFileSync(path.join(root, 'promo', name), Buffer.from(dataUrl.split(',')[1], 'base64')); console.log('saved promo/' + name); };

// 가족: 견본 가족(수진·현우·지우·서아)
await page.goto(BASE + '/family', { waitUntil: 'networkidle0' });
save('family-card.png', await page.evaluate(() => {
  const P = (role, y, m, d, name) => ({ role, year: y, month: m, day: d, hour: null, gender: 'F', calendar: 'solar', name });
  const f = Saju.computeFamily([P('나', 1988, 5, 10, '수진'), P('배우자', 1987, 9, 3, '현우'), P('아이', 2019, 10, 22, '지우'), P('아이', 2021, 7, 7, '서아')]);
  return ShareCard.drawFamily({ title: f.title, members: f.members.map((x) => ({ label: x.label, plain: x.plain, element: x.element, title: x.title })), months: f.months.map((m) => ({ label: m.mainMonth.replace('월', ''), tag: m.tag })), best: f.best.map((m) => m.mainMonth).join(' · '), care: f.care.mainMonth }).toDataURL('image/png');
}));

// 혼자: 홈 화면에 생년월일을 넣고 나온 카드
await page.goto(BASE + '/', { waitUntil: 'networkidle0' });
await page.type('#name', '지안');
await page.type('#birth', '19940315');
await page.click('#notime');
await page.click('#form button[type=submit]');
await page.waitForFunction(() => (document.getElementById('share-img')?.src || '').startsWith('data:image/png'), { timeout: 10000 });
save('solo-card.png', await page.$eval('#share-img', (el) => el.src));
await browser.close();
