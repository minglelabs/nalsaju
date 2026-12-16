// 실제 사이트에서 생일별 '나는 이런 사람' 공유 카드를 받아 PNG로 저장한다 (릴스 소재)
// 사용: node scripts/grab-me-cards.mjs 1994.03.15:F 1990.11.08:M ...
import fs from 'node:fs';
import puppeteer from 'puppeteer-core';
const CHROME = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const out = 'out/reels-me';
const browser = await puppeteer.launch({ executablePath: CHROME, headless: true });
try {
  for (const arg of process.argv.slice(2)) {
    const [birth, g] = arg.split(':');
    const page = await browser.newPage();
    await page.setViewport({ width: 390, height: 844, deviceScaleFactor: 2 });
    await page.goto('https://saju.minglelabs.app/?ref=qa', { waitUntil: 'networkidle2' });
    const r = await page.evaluate(async (birth, g) => {
      const f = document.getElementById('form');
      const b = f.querySelector('input[inputmode=numeric]'); b.value = birth; b.dispatchEvent(new Event('input'));
      const radio = [...f.querySelectorAll('input[type=radio]')].find((x) => (g === 'F' ? /F|여/ : /M|남/).test(x.value));
      radio?.click();
      for (const lb of f.querySelectorAll('label.check')) { const cb = lb.querySelector('input[type=checkbox]'); if (cb && /몰라/.test(lb.textContent) && !cb.checked) cb.click(); }
      f.querySelector('button[type=submit]').click();
      for (let i = 0; i < 80 && document.getElementById('share-h')?.textContent !== '내 한 줄 팩폭 카드'; i++) await new Promise((r) => setTimeout(r, 500));
      return { ok: document.getElementById('share-h').textContent === '내 한 줄 팩폭 카드', src: document.getElementById('share-img').src,
        head: document.querySelector('.me-head')?.textContent };
    }, birth, g);
    if (!r.ok) { console.log(birth, '실패'); continue; }
    const file = `${out}/card-${birth.replace(/\./g, '')}-${g}.png`;
    fs.writeFileSync(file, Buffer.from(r.src.split(',')[1], 'base64'));
    console.log(birth, g, r.head, '→', file);
    await page.close();
  }
} finally { await browser.close(); }
