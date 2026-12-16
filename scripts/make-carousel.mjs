// 인스타그램·스레드 카드뉴스 "태어난 날로 보는 2027" 7장 (1080×1350)을 만든다.
// 사용: node scripts/make-carousel.mjs  → out/marketing/carousel-five-days/01.png …
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import puppeteer from 'puppeteer-core';

const CHROME = process.env.CHROME_PATH || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const outDir = path.join(root, 'out', 'marketing', 'carousel-five-days');
fs.mkdirSync(outDir, { recursive: true });

// 2027년(丁, 불)이 각 날의 기운에게 뜻하는 것 — engine/saju.mjs의 tenGod으로 확인한 값과 같다
const DAYS = [
  { e: '물', h: '水', c: '#7FB2FF', title: '돈 기회의 해', mean: '돈과 기회', lines: ['뜻밖의 제안이 들어오기 쉽고', '해 온 일이 수입으로 돌아오기 쉬운 해'], tip: '판단은 빠르게, 욕심은 작게' },
  { e: '쇠', h: '金', c: '#D5DAE5', title: '책임과 자리의 해', mean: '책임과 자리', lines: ['버거운 일이 맡겨지기 쉽지만', '버틴 만큼 자리가 생기는 해'], tip: '약속과 마감을 지키면 인정이 따라온다' },
  { e: '흙', h: '土', c: '#F0C86A', title: '도움과 배움의 해', mean: '배움과 도움', lines: ['배우고 자격을 갖추기 좋고', '윗사람의 도움을 받기 쉬운 해'], tip: '미뤄 둔 시험·계약·서류는 2027년에' },
  { e: '나무', h: '木', c: '#7BE0A8', title: '재능을 꺼내 쓰는 해', mean: '재능과 표현', lines: ['만들고, 말하고, 보여 줄수록', '길이 열리는 해'], tip: '하고 싶은 말은 한 번 걸러서' },
  { e: '불', h: '火', c: '#FF9C7A', title: '사람과 경쟁의 해', mean: '동료이자 경쟁자', lines: ['같은 불끼리 만나', '사람도 경쟁도 늘어나는 해'], tip: '함께하되 지갑은 따로' },
];

const css = `*{margin:0;box-sizing:border-box}
body{width:1080px;height:1350px;font-family:"Apple SD Gothic Neo","Noto Sans KR",sans-serif;color:#fff;background:linear-gradient(155deg,#1B1F3B,#3A2148 60%,#7A2A33);position:relative;overflow:hidden;padding:90px 90px 170px;word-break:keep-all;display:flex;flex-direction:column;justify-content:center;align-items:flex-start}
.k{color:#E8B4A8;font-weight:800;font-size:30px;letter-spacing:.04em}
.bg{position:absolute;right:-30px;bottom:150px;font:900 640px/1 "Apple Myungjo",serif;color:rgba(255,255,255,.06)}
h1{font-size:92px;line-height:1.2;letter-spacing:-.02em;font-weight:800;margin-top:40px}
h1 em{font-style:normal}
.sub{font-size:40px;line-height:1.55;color:rgba(255,255,255,.82);margin-top:36px}
.pill{display:inline-block;font-size:32px;font-weight:800;padding:12px 26px;border-radius:99px;background:rgba(255,255,255,.12);margin-top:44px}
.foot{position:absolute;left:90px;right:90px;bottom:80px;display:flex;justify-content:space-between;font-size:32px;font-weight:700;color:rgba(255,255,255,.7)}
.foot b{color:#fff}.page{color:rgba(255,255,255,.5)}
.tip{margin-top:56px;padding:30px 34px;border-radius:24px;background:rgba(255,255,255,.08);font-size:38px;font-weight:700;line-height:1.4}
.tip small{display:block;font-size:28px;color:rgba(255,255,255,.6);margin-bottom:8px;font-weight:600}
.dots{display:flex;gap:16px;margin-top:60px}.dots span{font-size:40px;font-weight:800;padding:14px 26px;border-radius:20px;background:rgba(255,255,255,.1)}`;

const foot = (n) => `<div class="foot"><b>날사주 · saju.minglelabs.app</b><span class="page">${n} / 7</span></div>`;
const slides = [
  `<div class="bg">丁</div><div class="k">2027 붉은 양의 해</div>
   <h1>띠 말고<br><em style="color:#FFB59E">태어난 날</em>로 보는<br>2027년</h1>
   <p class="sub">사주에서는 태어난 날을 '나'로 봅니다.<br>날마다 다섯 기운 중 하나가 붙고,<br>사람도 <b>5명 중 1명꼴</b>로 나뉘어요.</p>
   <div class="dots">${DAYS.map((d) => `<span style="color:${d.c}">${d.e}</span>`).join('')}</div>
   <div class="pill" style="margin-top:56px">넘겨서 내 날 찾기 →</div>${foot(1)}`,
  ...DAYS.map((d, i) => `<div class="bg">${d.h}</div><div class="k">'${d.e}'의 날에 태어났다면</div>
   <h1 style="color:${d.c}">2027년은<br>${d.title}</h1>
   <p class="sub">${d.lines.join('<br>')}</p>
   <div class="tip"><small>2027년의 불 = ${d.mean}</small>${d.tip}</div>${foot(i + 2)}`),
  `<div class="bg">?</div><div class="k">나는 무슨 날일까?</div>
   <h1>생년월일만 넣으면<br><em style="color:#FFB59E">10초</em>면 나와요</h1>
   <p class="sub">내가 태어난 날의 기운,<br>2027년 열두 달 중 좋은 달과 조심할 달까지<br><b>무료</b>로 볼 수 있어요.</p>
   <div class="pill">프로필 링크 · saju.minglelabs.app</div>
   <p class="sub" style="font-size:30px;color:rgba(255,255,255,.55);margin-top:60px">명리 이론에 따른 해석이며 미래를 단정하지 않습니다.</p>${foot(7)}`,
];

const browser = await puppeteer.launch({ executablePath: CHROME, headless: true });
const page = await browser.newPage();
await page.setViewport({ width: 1080, height: 1350 });
for (const [i, body] of slides.entries()) {
  await page.setContent(`<!doctype html><html><head><meta charset="utf-8"><style>${css}</style></head><body>${body}</body></html>`, { waitUntil: 'load' });
  await page.screenshot({ path: path.join(outDir, `${String(i + 1).padStart(2, '0')}.png`), type: 'png' });
}
await browser.close();
console.log(`saved ${slides.length} slides → ${outDir}`);
