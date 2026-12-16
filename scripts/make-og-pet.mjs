// 반려동물 페이지 링크 미리보기(OG) 이미지 web/og-pet.png (1200×630). 사용: node scripts/make-og-pet.mjs
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import puppeteer from 'puppeteer-core';

const CHROME = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const out = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'web', 'og-pet.png');
const tags = ['g', 'r', 'p', 'g', 'p', 'g', 'g', 'p', 'r', 'g', 'p', 'p'];
const C = { g: ['#7FE3C9', 130], p: ['rgba(255,255,255,.3)', 84], r: ['#FFC978', 46] };
const html = `<!doctype html><html><head><meta charset="utf-8"><style>
*{margin:0;box-sizing:border-box}body{width:1200px;height:630px;font-family:"Apple SD Gothic Neo","Noto Sans KR",sans-serif;color:#fff;
background:linear-gradient(150deg,#123A3A,#1F5E55 55%,#D08A3C);position:relative;overflow:hidden;padding:70px 80px}
.bg{position:absolute;right:30px;top:-60px;font:900 540px "Apple Myungjo",serif;color:rgba(255,255,255,.06);line-height:1}
.k{color:#FFE0A8;font-weight:800;font-size:28px;letter-spacing:.06em}
h1{font-size:72px;line-height:1.18;letter-spacing:-.02em;margin:26px 0 18px;font-weight:800}
h1 em{font-style:normal;color:#FFE08A}
p{font-size:30px;color:rgba(255,255,255,.82)}
.t{position:absolute;right:80px;top:72px;text-align:right}.t b{display:block;font-size:92px;color:#FFE08A;line-height:1}.t small{font-size:24px;color:rgba(255,255,255,.75)}
.bars{position:absolute;right:80px;bottom:120px;display:flex;gap:9px;align-items:flex-end;height:130px}
.bars i{width:26px;border-radius:9px;position:relative}.bars i.g::after{content:"";position:absolute;top:8px;left:8px;width:10px;height:10px;border-radius:50%;background:#0E4D44}
.f{position:absolute;left:80px;bottom:56px;font-size:30px;font-weight:800}
.f span{color:#FFE0A8;margin-left:18px;font-weight:700}
</style></head><body><div class="bg">犬</div>
<div class="k">날사주 · 우리 아이와 나의 2027</div>
<h1>우리 강아지·고양이는<br><em>어떤 타입일까?</em></h1>
<p>생일 하나로 보는 성향 · 찰떡 지수 · 무료</p>
<div class="t"><b>9?%</b><small>2027 찰떡 지수</small></div>
<div class="bars">${tags.map((t) => `<i class="${t}" style="background:${C[t][0]};height:${C[t][1]}px"></i>`).join('')}</div>
<div class="f">saju.minglelabs.app/pet<span>우리 애도 보기 →</span></div>
</body></html>`;
const browser = await puppeteer.launch({ executablePath: CHROME, headless: true });
const page = await browser.newPage();
await page.setViewport({ width: 1200, height: 630 });
await page.setContent(html, { waitUntil: 'load' });
await page.screenshot({ path: out, type: 'png' });
await browser.close();
console.log('saved', out);
