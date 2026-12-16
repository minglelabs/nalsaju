// 인스타 프로필 사진 marketing/assets/profile.png (1080×1080, 원형으로 잘려도 글자가 남게 가운데에). 사용: node scripts/make-profile.mjs
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import puppeteer from 'puppeteer-core';

const CHROME = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const out = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'marketing', 'assets', 'profile.png');
const bars = [150, 52, 96, 150, 96, 96, 150, 96, 96, 150, 96, 52];
const col = (h) => (h === 150 ? '#7BE0A8' : h === 52 ? '#FF9C7A' : 'rgba(255,255,255,.55)');
const html = `<!doctype html><html><head><meta charset="utf-8"><style>
*{margin:0;box-sizing:border-box}body{width:1080px;height:1080px;font-family:"Apple SD Gothic Neo","Noto Sans KR",sans-serif;color:#fff;
background:linear-gradient(155deg,#1E2142,#3A2148 55%,#8A2E35);display:grid;place-items:center;overflow:hidden;position:relative}
.bg{position:absolute;right:-40px;top:-120px;font:900 760px "Apple Myungjo",serif;color:rgba(255,255,255,.05);line-height:1}
.c{text-align:center;position:relative}
.y{font-size:64px;font-weight:800;color:#F4A58A;letter-spacing:.14em}
h1{font-size:250px;font-weight:900;letter-spacing:-.04em;line-height:1.05;margin:6px 0 34px}
.b{display:flex;gap:14px;justify-content:center;align-items:flex-end;height:110px}
.b i{width:30px;border-radius:10px}
</style></head><body><div class="bg">丁</div><div class="c">
<div class="y">2027</div><h1>날사주</h1>
<div class="b">${bars.map((h) => `<i style="height:${Math.round(h * 0.72)}px;background:${col(h)}"></i>`).join('')}</div>
</div></body></html>`;
const browser = await puppeteer.launch({ executablePath: CHROME, headless: true });
const page = await browser.newPage();
await page.setViewport({ width: 1080, height: 1080 });
await page.setContent(html, { waitUntil: 'load' });
await page.screenshot({ path: out, type: 'png' });
await browser.close();
console.log('saved', out);
