// 가족 페이지 링크 미리보기(OG) 이미지 web/og-family.png (1200×630). 사용: node scripts/make-og-family.mjs
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import puppeteer from 'puppeteer-core';

const CHROME = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const out = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'web', 'og-family.png');
const tags = ['p', 'p', 'p', 'h', 'p', 'p', 'h', 'p', 'c', 'p', 'h', 'p'];
const C = { h: ['#FFD27A', 150], p: ['rgba(255,255,255,.3)', 96], c: ['#FF9C7A', 52] };
const html = `<!doctype html><html><head><meta charset="utf-8"><style>
*{margin:0;box-sizing:border-box}body{width:1200px;height:630px;font-family:"Apple SD Gothic Neo","Noto Sans KR",sans-serif;color:#fff;
background:linear-gradient(150deg,#1E2340,#33406B 55%,#C9772F);position:relative;overflow:hidden;padding:70px 80px}
.bg{position:absolute;right:40px;top:-40px;font:900 520px "Apple Myungjo",serif;color:rgba(255,255,255,.05);line-height:1}
.k{color:#FFD9A0;font-weight:800;font-size:28px;letter-spacing:.06em}
h1{font-size:74px;line-height:1.18;letter-spacing:-.02em;margin:26px 0 18px;font-weight:800}
h1 em{font-style:normal;color:#FFD27A}
p{font-size:30px;color:rgba(255,255,255,.8)}
.t{position:absolute;right:80px;top:72px;text-align:right}.t b{display:block;font-size:92px;color:#FFD27A;line-height:1}.t small{font-size:24px;color:rgba(255,255,255,.7)}
.bars{position:absolute;right:80px;bottom:120px;display:flex;gap:9px;align-items:flex-end;height:150px}
.bars i{width:26px;border-radius:9px;position:relative}.bars i.h::after{content:"★";color:#5A3A10;position:absolute;top:6px;left:0;right:0;text-align:center;font-size:16px;font-style:normal}
.f{position:absolute;left:80px;bottom:56px;font-size:30px;font-weight:800}
.f span{color:#FFD9A0;margin-left:18px;font-weight:700}
</style></head><body><div class="bg">家</div>
<div class="k">날사주 · 우리 가족 2027</div>
<h1>아이 것까지 한 번에<br><em>우리 가족 2027</em></h1>
<p>아이의 강점 · 온 가족이 좋은 달 · 무료</p>
<div class="t"><b>2~5명</b><small>가족 생년월일로</small></div>
<div class="bars">${tags.map((t) => `<i class="${t}" style="background:${C[t][0]};height:${C[t][1]}px"></i>`).join('')}</div>
<div class="f">saju.minglelabs.app/family<span>우리 집도 보기 →</span></div>
</body></html>`;
const browser = await puppeteer.launch({ executablePath: CHROME, headless: true });
const page = await browser.newPage();
await page.setViewport({ width: 1200, height: 630 });
await page.setContent(html, { waitUntil: 'load' });
await page.screenshot({ path: out, type: 'png' });
await browser.close();
console.log('saved', out);
