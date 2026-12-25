// 릴스에 나오는 해·구름·비 그림을 사이트에서도 쓰도록 투명 PNG로 뽑는다: node shorts/2d/icons.mjs   → web/wx-sun.png · wx-cloud.png · wx-rain.png
import fs from 'node:fs'; import puppeteer from 'puppeteer-core';
const b = await puppeteer.launch({ executablePath: process.env.CHROME_PATH || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', headless: true, args: ['--allow-file-access-from-files', '--force-color-profile=srgb'] }), p = await b.newPage();
await p.goto(new URL('toon.html', import.meta.url).href);
for (const [m, name, dy, s] of [['O', 'sun', 0, 1], ['-', 'cloud', 10, .92], ['X', 'rain', -14, .9]]) {
  const d = await p.evaluate((m, dy, s) => { g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, 1080, 1920); BF = 0; SEQ = 0; wx(m, 540, 540 + dy * 3, 3.1 * s, .25); const z = document.createElement('canvas'); z.width = z.height = 176; const q = z.getContext('2d'); q.imageSmoothingQuality = 'high'; q.drawImage(cv, 540 - 410, 540 - 410, 820, 820, 0, 0, 176, 176); return z.toDataURL('image/png'); }, m, dy, s);
  const f = new URL(`../../web/wx-${name}.png`, import.meta.url); fs.writeFileSync(f, Buffer.from(d.split(',')[1], 'base64')); console.log(name, fs.statSync(f).size);
}
await b.close();
