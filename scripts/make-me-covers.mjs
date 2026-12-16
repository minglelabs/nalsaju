// '나는 이런 사람' 릴스 커버 후보 (1080x1920, 인스타 격자 3:4 잘림을 고려해 핵심은 가운데 y 240~1680 안에)
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import puppeteer from 'puppeteer-core';
const CHROME = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const img = (f) => pathToFileURL(path.resolve('out/reels-me', f)).href;
const base = `*{margin:0;box-sizing:border-box}body{width:1080px;height:1920px;overflow:hidden;font-family:"Apple SD Gothic Neo",Pretendard,sans-serif;color:#fff;
background:linear-gradient(165deg,#141733 0%,#2B1B45 48%,#6E2431 100%);position:relative}
.t{position:absolute;left:0;right:0;text-align:center;font-weight:900;letter-spacing:-.035em;line-height:1.18;text-shadow:0 8px 30px rgba(0,0,0,.5)}
b{color:#FFD36B;font-weight:900}.card{position:absolute;border-radius:34px;box-shadow:0 30px 90px rgba(0,0,0,.6)}
.s{position:absolute;left:0;right:0;text-align:center;font-size:44px;font-weight:700;color:rgba(255,255,255,.75)}`;
const V = {
  a: `<div class="t" style="top:280px;font-size:128px">생일 하나로<br><b>팩폭</b> 당함</div>
      <div class="card" style="top:640px;left:40px;width:1000px;height:520px;overflow:hidden;transform:rotate(-2deg)"><img src="${img('card-19900719-F.png')}" style="width:1080px;margin:-150px 0 0 -40px"></div>`,
  b: `<div class="s" style="top:300px">96년 7월생은</div>
      <div class="t" style="top:380px;font-size:104px">“겉은 단단한데<br>속은 <b>계산이 바쁜</b><br>사람”</div>
      <img class="card" src="${img('card-19960722-F.png')}" style="top:870px;left:260px;width:560px;transform:rotate(3deg)">
      <div class="s" style="top:1600px;color:#FFD36B;font-size:52px">너는 몇 월생?</div>`,
  c: `<div class="t" style="top:290px;font-size:112px">조용한 사람<br>속은 <b>다 다름</b></div>
      <img class="card" src="${img('card-19911203-M.png')}" style="top:720px;left:40px;width:560px;transform:rotate(-6deg)">
      <img class="card" src="${img('card-19880427-F.png')}" style="top:820px;left:480px;width:560px;transform:rotate(5deg)">
      <div class="s" style="top:1600px">91년 12월생 vs 88년 4월생</div>`,
};
const browser = await puppeteer.launch({ executablePath: CHROME, headless: true, args: ['--allow-file-access-from-files'] });
const page = await browser.newPage();
await page.setViewport({ width: 1080, height: 1920 });
for (const [k, body] of Object.entries(V)) {
  const f = path.resolve(`out/covers-me/cover-${k}.html`);
  fs.writeFileSync(f, `<!doctype html><meta charset="utf-8"><style>${base}</style><body>${body}</body>`);
  await page.goto(pathToFileURL(f).href, { waitUntil: 'load' });
  await page.screenshot({ path: `out/covers-me/cover-${k}.jpg`, type: 'jpeg', quality: 92 });
}
await browser.close();
