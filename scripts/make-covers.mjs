// 기존 릴스(out/upload/NN-*.mp4)용 표지 이미지. 영상 2.5초 화면을 어둡게 깔고 큰 헤드라인을 격자 안전 영역(y 240~1680)에 둔다.
// node scripts/make-covers.mjs → out/upload/covers/NN-이름.jpg
import puppeteer from 'puppeteer-core';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
const C = [
  ['01-couple-launch', '연인과 나의\n*2027*\n여행 좋은 달', '생년월일 두 개 · 무료'],
  ['02-kids-five-days', '우리 아이\n*2027*\n무슨 날일까?', '아이 생년월일 · 무료'],
  ['03-solo-2027', '같은 띠인데\n*2027년이*\n다른 이유', '띠 말고 생년월일로 · 무료'],
  ['04-family-launch', '우리 가족\n*2027 좋은 달*\n한 번에', '가족 생년월일만 · 무료'],
  ['05-couple-temp', '우리 둘의\n*2027 온도*\n몇 도일까?', '생년월일 두 개 · 무료'],
  ['06-five-days-water', '5명 중 1명은\n2027년이\n*돈 기회의 해*', '태어난 날로 보기 · 무료'],
  ['07-five-days-metal', '5명 중 1명은\n2027년\n*책임 커지는 해*', '태어난 날로 보기 · 무료'],
  ['08-five-days-earth', '5명 중 1명은\n2027년\n*도움 받는 해*', '태어난 날로 보기 · 무료'],
  ['09-five-days-wood', '5명 중 1명은\n2027년\n*재능 꺼내는 해*', '태어난 날로 보기 · 무료'],
  ['10-five-days-fire', '5명 중 1명은\n2027년\n*경쟁자 만나는 해*', '태어난 날로 보기 · 무료'],
  ['11-five-days-overview', '태어난 날\n5가지로 보는\n*2027년*', '내 생년월일로 · 무료'],
];
const dir = 'out/upload/covers'; fs.mkdirSync(dir, { recursive: true });
const b = await puppeteer.launch({ executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', headless: true });
const p = await b.newPage(); await p.setViewport({ width: 1080, height: 1920 });
for (const [n, h, s] of C) {
  const bg = `${dir}/.${n}.jpg`;
  execFileSync('ffmpeg', ['-v', 'error', '-y', '-ss', '2.5', '-i', `out/upload/${n}.mp4`, '-frames:v', '1', '-q:v', '3', bg]);
  const img = 'data:image/jpeg;base64,' + fs.readFileSync(bg).toString('base64');
  const head = h.split('\n').map(l => l.replace(/\*(.+?)\*/g, '<em>$1</em>')).join('<br>');
  await p.setContent(`<html><body style="margin:0;width:1080px;height:1920px;position:relative;overflow:hidden;font-family:'Apple SD Gothic Neo','Noto Sans KR',sans-serif;word-break:keep-all;color:#fff">
<img src="${img}" style="position:absolute;inset:0;width:100%;height:100%;object-fit:cover;filter:blur(22px) brightness(.38);transform:scale(1.12)">
<div style="position:absolute;left:0;right:0;top:420px;height:1080px;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center">
<div style="font-size:44px;font-weight:800;color:#FFD27A;letter-spacing:.02em;margin-bottom:40px">날사주 · 2027</div>
<div id="h" style="font-size:150px;line-height:1.14;font-weight:900;letter-spacing:-.045em;text-shadow:0 8px 36px rgba(0,0,0,.7)">${head}</div>
<div style="margin-top:56px;font-size:50px;font-weight:800;color:#15111F;background:#FFD27A;border-radius:99px;padding:14px 44px">${s}</div>
</div><style>em{font-style:normal;color:#FFD27A}</style></body></html>`);
  await p.evaluate(() => { const e = document.getElementById('h'); let f = 150; while (e.scrollWidth > 1000 && f > 90) { f -= 4; e.style.fontSize = f + 'px'; } });
  await p.screenshot({ path: `${dir}/${n}.jpg`, type: 'jpeg', quality: 90 });
  fs.unlinkSync(bg);
}
await b.close();
console.log('ok', C.length);
