// 링크 미리보기(OG) 이미지 web/og.png (1200×630)를 만든다. 사용: node scripts/make-og.mjs
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import puppeteer from 'puppeteer-core';

const CHROME = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const out = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'web', 'og.png');
const months = ['기회', '주의', '평온', '기회', '평온', '평온', '기회', '평온', '평온', '기회', '평온', '주의'];
const C = { 기회: ['#7BE0A8', 170], 평온: ['#C9CEDA', 100], 주의: ['#FF9C7A', 44] };
const html = `<!doctype html><html><head><meta charset="utf-8"><style>
*{margin:0;box-sizing:border-box}body{width:1200px;height:630px;font-family:"Apple SD Gothic Neo","Noto Sans KR",sans-serif;color:#fff;
background:linear-gradient(150deg,#1B1F3B,#3A2148 60%,#7A2A33);position:relative;overflow:hidden;padding:70px 80px}
.bg{position:absolute;right:40px;top:-40px;font:900 520px "Apple Myungjo",serif;color:rgba(255,255,255,.05);line-height:1}
.k{color:#E8B4A8;font-weight:800;font-size:28px;letter-spacing:.06em}
h1{font-size:76px;line-height:1.18;letter-spacing:-.02em;margin:26px 0 18px;font-weight:800}
h1 em{font-style:normal;color:#FFB59E}
p{font-size:30px;color:rgba(255,255,255,.78)}
.bars{position:absolute;right:80px;bottom:120px;display:flex;gap:9px;align-items:flex-end;height:170px}
.bars i{width:26px;border-radius:9px}
.f{position:absolute;left:80px;bottom:56px;font-size:30px;font-weight:800}
.f span{color:#E8B4A8;margin-left:18px;font-weight:700}
</style></head><body><div class="bg">丁</div>
<div class="k">날사주 · 2027 붉은 양의 해</div>
<h1>띠 말고, <em>내 사주</em>로 보는<br>2027년 열두 달</h1>
<p>생년월일만 넣으면 무료로 알려드려요</p>
<div class="bars">${months.map((t) => `<i style="background:${C[t][0]};height:${C[t][1]}px"></i>`).join('')}</div>
<div class="f">saju.minglelabs.app<span>무료로 보기 →</span></div>
</body></html>`;
const browser = await puppeteer.launch({ executablePath: CHROME, headless: true });
const page = await browser.newPage();
await page.setViewport({ width: 1200, height: 630 });
await page.setContent(html, { waitUntil: 'load' });
await page.screenshot({ path: out, type: 'png' });
await browser.close();
console.log('saved', out);
