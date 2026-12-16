// '2027년 웃을 일 생기는 출생년도' 릴스 표지 후보 (첫 화면에서 내 나이가 있는지 바로 찾게)
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import puppeteer from 'puppeteer-core';
const CHROME = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const ROWS = [['🐴 말띠', ['78', '90', '02']], ['🐰 토끼띠', ['75', '87', '99']], ['🐷 돼지띠', ['83', '95', '07']]];
const base = `*{margin:0;box-sizing:border-box}body{width:1080px;height:1920px;overflow:hidden;font-family:"Apple SD Gothic Neo",Pretendard,sans-serif;color:#fff;
background:linear-gradient(165deg,#141733 0%,#2B1B45 48%,#6E2431 100%);position:relative}
.t{position:absolute;left:0;right:0;text-align:center;font-weight:900;letter-spacing:-.035em;line-height:1.15;text-shadow:0 8px 30px rgba(0,0,0,.5)}
b{color:#FFD36B}.grid{position:absolute;left:70px;right:70px;display:flex;flex-direction:column;gap:30px}
.row{display:flex;align-items:center;gap:18px}.lab{width:250px;font-size:52px;font-weight:800}
.y{flex:1;text-align:center;font-size:92px;font-weight:900;background:#FFD36B;color:#1B1F3B;border-radius:26px;padding:8px 0;letter-spacing:-.02em}
.s{position:absolute;left:0;right:0;text-align:center;font-size:50px;font-weight:800;color:rgba(255,255,255,.8)}`;
const grid = (top) => `<div class="grid" style="top:${top}px">${ROWS.map(([l, ys]) => `<div class="row"><div class="lab">${l}</div>${ys.map((y) => `<div class="y">${y}</div>`).join('')}</div>`).join('')}</div>`;
const V = {
  a: `<div class="t" style="top:300px;font-size:112px">2027년<br><b>웃을 일</b> 생기는<br>출생년도</div>${grid(760)}<div class="s" style="top:1440px">내 나이 있는지 찾아보세요 👀</div>`,
  b: `<div class="s" style="top:290px">내 나이 있으면 저장 📌</div><div class="t" style="top:380px;font-size:104px">2027년<br><b>도와주는 사람</b><br>붙는 출생년도</div>${grid(800)}`,
};
const browser = await puppeteer.launch({ executablePath: CHROME, headless: true });
const page = await browser.newPage();
await page.setViewport({ width: 1080, height: 1920 });
for (const [k, body] of Object.entries(V)) {
  const f = path.resolve(`out/covers-years/cover-${k}.html`);
  fs.writeFileSync(f, `<!doctype html><meta charset="utf-8"><style>${base}</style><body>${body}</body>`);
  await page.goto(pathToFileURL(f).href, { waitUntil: 'load' });
  await page.screenshot({ path: `out/covers-years/cover-${k}.jpg`, type: 'jpeg', quality: 92 });
}
await browser.close();
