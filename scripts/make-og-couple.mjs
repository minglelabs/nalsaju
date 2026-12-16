// 커플 페이지 링크 미리보기(OG) 이미지 web/og-couple.png (1200×630). 사용: node scripts/make-og-couple.mjs
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import puppeteer from 'puppeteer-core';

const CHROME = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const out = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'web', 'og-couple.png');
const tags = ['h', 'c', 'p', 'h', 'p', 'p', 'p', 'h', 'p', 'p', 'p', 'c'];
const C = { h: ['#FF8FA3', 150], p: ['rgba(255,255,255,.3)', 96], c: ['#FF9C7A', 52] };
const html = `<!doctype html><html><head><meta charset="utf-8"><style>
*{margin:0;box-sizing:border-box}body{width:1200px;height:630px;font-family:"Apple SD Gothic Neo","Noto Sans KR",sans-serif;color:#fff;
background:linear-gradient(150deg,#24183A,#5A1E3E 55%,#B5352E);position:relative;overflow:hidden;padding:70px 80px}
.bg{position:absolute;right:40px;top:-40px;font:900 520px "Apple Myungjo",serif;color:rgba(255,255,255,.05);line-height:1}
.k{color:#FFB8B0;font-weight:800;font-size:28px;letter-spacing:.06em}
h1{font-size:74px;line-height:1.18;letter-spacing:-.02em;margin:26px 0 18px;font-weight:800}
h1 em{font-style:normal;color:#FFD27A}
p{font-size:30px;color:rgba(255,255,255,.8)}
.t{position:absolute;right:80px;top:72px;text-align:right}.t b{display:block;font-size:92px;color:#FFD27A;line-height:1}.t small{font-size:24px;color:rgba(255,255,255,.7)}
.bars{position:absolute;right:80px;bottom:120px;display:flex;gap:9px;align-items:flex-end;height:150px}
.bars i{width:26px;border-radius:9px;position:relative}.bars i.h::after{content:"♥";position:absolute;top:6px;left:0;right:0;text-align:center;font-size:16px;font-style:normal}
.f{position:absolute;left:80px;bottom:56px;font-size:30px;font-weight:800}
.f span{color:#FFB8B0;margin-left:18px;font-weight:700}
</style></head><body><div class="bg">丁</div>
<div class="k">날사주 · 우리 둘의 2027</div>
<h1>생년월일 두 개로 보는<br><em>우리 둘의 2027</em></h1>
<p>둘 다 좋은 달 · 서로 배려할 달 · 무료</p>
<div class="t"><b>♥℃</b><small>2027 둘의 온도</small></div>
<div class="bars">${tags.map((t) => `<i class="${t}" style="background:${C[t][0]};height:${C[t][1]}px"></i>`).join('')}</div>
<div class="f">saju.minglelabs.app/couple<span>우리도 보기 →</span></div>
</body></html>`;
const browser = await puppeteer.launch({ executablePath: CHROME, headless: true });
const page = await browser.newPage();
await page.setViewport({ width: 1200, height: 630 });
await page.setContent(html, { waitUntil: 'load' });
await page.screenshot({ path: out, type: 'png' });
await browser.close();
console.log('saved', out);
