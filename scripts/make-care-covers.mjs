// '2027년 조심해야 하는 출생년도' 릴스 표지 (첫 화면에서 내 나이가 있는지 바로 찾게)
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import puppeteer from 'puppeteer-core';
const CHROME = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const ROWS = [['🐮 소띠', ['85', '97', '09']], ['🐶 개띠', ['82', '94', '06']], ['🐭 쥐띠', ['84', '96', '08']]];
const css = `*{margin:0;box-sizing:border-box}body{width:1080px;height:1920px;overflow:hidden;font-family:"Apple SD Gothic Neo",Pretendard,sans-serif;color:#fff;
background:linear-gradient(170deg,#1a0f14 0%,#3a1218 55%,#7a1d1d 100%);position:relative}
.t{position:absolute;left:0;right:0;text-align:center;font-weight:900;letter-spacing:-.035em;line-height:1.15;text-shadow:0 8px 30px rgba(0,0,0,.5)}
b{color:#FF6B5A}.grid{position:absolute;left:70px;right:70px;display:flex;flex-direction:column;gap:30px}
.row{display:flex;align-items:center;gap:18px}.lab{width:250px;font-size:52px;font-weight:800}
.y{flex:1;text-align:center;font-size:92px;font-weight:900;background:#fff;color:#2a0f12;border-radius:26px;padding:8px 0;letter-spacing:-.02em}
.s{position:absolute;left:0;right:0;text-align:center;font-size:50px;font-weight:800;color:rgba(255,255,255,.85)}
.w{position:absolute;left:50%;transform:translateX(-50%);background:#FF3B30;color:#fff;font-size:54px;font-weight:900;padding:10px 34px;border-radius:99px}`;
const grid = (top) => `<div class="grid" style="top:${top}px">${ROWS.map(([l, ys]) => `<div class="row"><div class="lab">${l}</div>${ys.map((y) => `<div class="y">${y}</div>`).join('')}</div>`).join('')}</div>`;
const body = `<div class="w" style="top:260px">⚠️ 주의</div><div class="t" style="top:390px;font-size:108px">2027년<br><b>이것만 조심</b>하면<br>되는 출생년도</div>${grid(830)}<div class="s" style="top:1470px">내 나이 있으면 끝까지 보세요 👀</div>`;
const browser = await puppeteer.launch({ executablePath: CHROME, headless: true });
const page = await browser.newPage();
await page.setViewport({ width: 1080, height: 1920 });
fs.mkdirSync('out/covers-care', { recursive: true });
const f = path.resolve('out/covers-care/cover.html');
fs.writeFileSync(f, `<!doctype html><meta charset="utf-8"><style>${css}</style><body>${body}</body>`);
await page.goto(pathToFileURL(f).href, { waitUntil: 'load' });
await page.screenshot({ path: 'out/covers-care/cover.jpg', type: 'jpeg', quality: 92 });
await browser.close();
