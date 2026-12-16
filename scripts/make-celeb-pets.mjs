// 유명인 X 반려견 2027 궁합 카드뉴스 6장 (1080×1350)
// 배경: ChatGPT 풀로 그린 out/marketing/celeb-family/bg/NN.png
// 얼굴: 위키미디어 공용의 CC 라이선스 사진(out/marketing/celeb-family/photos), 카드마다 출처 표기
// 사진이 없는 반려견은 강아지 원으로 대신한다.
// 계산 근거: engine/pet.mjs computePet(반려견은 집에 온 날), 윤석열 토리는 입양 연도만 알려져 띠 관계만
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import puppeteer from 'puppeteer-core';

const CHROME = process.env.CHROME_PATH || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const outDir = path.join(root, 'out', 'marketing', 'celeb-pets');
const uri = (f) => `data:image/${f.endsWith('.png') ? 'png' : 'jpeg'};base64,${fs.readFileSync(path.join(outDir, f)).toString('base64')}`;
const bg = (n) => `url(${uri(bgFile(n))})`;

const PH = {
  yoon: { f: 'photos/yoon.jpg', pos: '50% 15%', credit: '대한민국 대통령실 / CC BY 3.0' },
  moon: { f: 'photos/moon.jpg', pos: '50% 18%', credit: '대한민국 정부 / KOGL 1' },
  putin: { f: 'photos/putin.jpg', pos: '50% 15%', credit: 'Kremlin.ru / CC BY 4.0' },
  verni: { f: 'photos/verni.jpg', pos: '50% 50%', credit: 'Kremlin.ru / CC BY 4.0' },
  tori: { f: 'photos/tori.jpg', pos: '50% 40%', credit: '' },
  floki: { f: 'photos/floki.jpg', pos: '50% 30%', credit: '' },
  taylor: { f: 'photos/taylor.png', pos: '50% 12%', credit: 'iHeartRadioCA / CC BY 3.0' },
  musk: { f: 'photos/musk.jpg', pos: '50% 20%', credit: 'Gage Skidmore / CC BY-SA 4.0' },
};
const face = (key, name, size = 450) => `<figure style="width:${size}px"><div class="ph" style="width:${size}px;height:${size}px;background-image:url(${uri(PH[key].f)});background-position:${PH[key].pos}"></div><figcaption>${name}</figcaption></figure>`;
const dog = (name, sub, size = 450, emoji = '🐕') => `<figure style="width:${size}px"><div class="ph an" style="width:${size}px;height:${size}px"><span>${emoji}</span><small>${sub}</small></div><figcaption>${name}</figcaption></figure>`;
const credit = (...keys) => `<div class="credit">사진: ${[...new Set(keys.map((k) => PH[k].credit).filter(Boolean))].join(' · ')} (Wikimedia Commons)</div>`;

const css = `*{margin:0;box-sizing:border-box}
body{width:1080px;height:1350px;font-family:"Apple SD Gothic Neo","Noto Sans KR",sans-serif;color:#fff;background:#1B1F3B center/cover no-repeat;position:relative;overflow:hidden;padding:70px 60px 0;word-break:keep-all}
body:before{content:"";position:absolute;inset:0;background:linear-gradient(180deg,rgba(14,12,30,.86) 0%,rgba(14,12,30,.7) 50%,rgba(14,12,30,.55) 100%)}
body>*{position:relative}
.k{color:#F2C46D;font-weight:800;font-size:44px}
h1{font-size:112px;line-height:1.1;letter-spacing:-.03em;font-weight:900;margin-top:18px;text-shadow:0 4px 24px rgba(0,0,0,.6)}
.y{color:#F2C46D}
.sub{font-size:46px;line-height:1.4;color:rgba(255,255,255,.92);margin-top:22px}
.faces{position:absolute;left:0;right:0;bottom:130px;display:flex;justify-content:center;align-items:flex-end;gap:10px}
figure{text-align:center}
.ph{border-radius:50%;background-size:cover;border:10px solid #F2C46D;box-shadow:0 12px 40px rgba(0,0,0,.6)}
.an{background:radial-gradient(circle at 50% 40%,#4A2D5E,#1E1634);display:flex;flex-direction:column;align-items:center;justify-content:center}
.an span{font-size:220px;line-height:1}.an small{font-size:40px;font-weight:700;color:#F2C46D;margin-top:8px}
figcaption{font-size:62px;font-weight:900;margin-top:6px;text-shadow:0 2px 12px #000}
.vs{font-size:80px;font-weight:900;color:#F2C46D;align-self:center;margin-bottom:90px}
.tip{display:inline-block;margin-top:24px;padding:20px 30px;border-radius:20px;background:rgba(10,8,24,.7);font-size:42px;font-weight:700;line-height:1.4}
.tip small{display:block;font-size:32px;color:#F2C46D;margin-bottom:4px}
.credit{position:absolute;left:70px;bottom:100px;font-size:20px;color:rgba(255,255,255,.5)}
.foot{position:absolute;left:70px;right:70px;bottom:44px;display:flex;justify-content:space-between;font-size:30px;font-weight:700;color:rgba(255,255,255,.8)}
.foot b{color:#fff}`;
const foot = (n) => `<div class="foot"><b>날사주 · saju.minglelabs.app</b><span>${n} / 7</span></div>`;

const PAIRS = [
  { bg: '04', k: '윤석열 전 대통령의 첫 반려견', h: '쥐띠 × 용띠<br><span class="y">찰떡 삼합</span> 사이', sub: '토리가 온 2012년(용띠 해)으로 본 띠 궁합이에요.', tip: ['띠 궁합', '쥐·용·원숭이는 서로 끌어 주는 삼합'], faces: face('yoon', '윤석열') + '<div class="vs">×</div>' + face('tori', '토리'), credit: ['yoon'] },
  { bg: '06', k: '푸틴이 선물받은 알라바이', h: '서로 알아본<br><span class="y">운명의 짝</span>', sub: '태어난 날의 글자끼리 끌어당기는 사이예요.', tip: ['찰떡 지수 98 · 함께 신나는 달', '6월이 1년 중 최고'], faces: face('putin', '푸틴') + '<div class="vs">×</div>' + face('verni', '베르니'), credit: ['putin'] },
  { bg: '05', k: '윤석열 부부가 선물받은 알라바이', h: '푸틴과 같은 선물,<br><span class="y">해피</span>와의 궁합', sub: '해피가 보호자를 길들이는 사이예요.', tip: ['찰떡 지수 94 · 함께 신나는 달', '5월과 8월'], faces: face('yoon', '윤석열') + '<div class="vs">×</div>' + dog('해피', '2024.6.11 선물'), credit: ['yoon'] },
  { bg: '02', k: '팝스타의 셋째 고양이', h: '테일러 스위프트를<br><span class="y">꽉 잡은</span> 고양이', sub: '뮤직비디오 촬영장에서 만난 벤자민 버튼.', tip: ['찰떡 지수 92 · 함께 신나는 달', '8월과 9월'], faces: face('taylor', '테일러 스위프트') + '<div class="vs">×</div>' + dog('벤자민 버튼', '2019.4.26 공개', 450, '🐈'), credit: ['taylor'] },
  { bg: '03', k: '도지코인을 띄운 시바견', h: '플로키가<br>머스크를 <span class="y">살리는</span> 사이', sub: '\'물\'의 플로키가 \'나무\'의 머스크를 키워 줘요.', tip: ['찰떡 지수 97 · 함께 신나는 달', '4월과 12월'], faces: face('musk', '일론 머스크') + '<div class="vs">×</div>' + face('floki', '플로키'), credit: ['musk'] },
];

const slides = [
  `<div class="k">윤석열·푸틴·머스크·테일러 스위프트의 반려동물</div>
   <h1 style="font-size:128px;line-height:1.05;margin-top:18px">유명인 × 반려동물<br><span class="y">2027 궁합</span></h1>
   <p class="sub" style="font-size:50px;font-weight:800;margin-top:40px">토리 · 베르니 · 해피<br>벤자민 버튼 · 플로키</p>
   <div class="faces" style="bottom:120px;gap:0">${face('putin', '푸틴', 240)}${face('yoon', '윤석열', 360)}${face('musk', '머스크', 240)}${face('taylor', '테일러', 240)}</div>
   ${credit('yoon', 'putin', 'musk').replace('bottom:100px', '')}${foot(1)}`,
  ...PAIRS.map((p, i) => `<div class="k">${p.k}</div><h1>${p.h}</h1><p class="sub">${p.sub}</p>
   <div class="tip"><small>${p.tip[0]}</small>${p.tip[1]}</div>
   <div class="faces">${p.faces}</div>${credit(...p.credit)}${foot(i + 2)}`),
  `<div class="k">우리 집 강아지·고양이는?</div>
   <h1 style="font-size:110px">우리 아이와 나의<br><span class="y">2027 궁합</span>도<br>무료로 봐요</h1>
   <p class="sub">생일을 몰라도 괜찮아요.<br>우리 집에 온 날로 볼 수 있어요.</p>
   <div class="tip" style="font-size:40px"><small>프로필 링크</small>saju.minglelabs.app/pet</div>
   <p class="sub" style="font-size:26px;color:rgba(255,255,255,.6)">반려동물은 집에 온 날(선물·입양·처음 공개한 날) 기준, 윤석열 토리는 입양 연도만 알려져 띠로만 봤어요.<br>명리 이론에 따른 재미용 해석이며 미래를 단정하지 않습니다.</p>${foot(7)}`,
];
const bgs = ['01', ...PAIRS.map((p) => p.bg), '01'];
const bgFile = (n) => (n === '01' && fs.existsSync(path.join(outDir, 'bg', '01.png')) ? 'bg/01.png' : `../celeb-family/bg/${n}.png`);

const browser = await puppeteer.launch({ executablePath: CHROME, headless: true });
const page = await browser.newPage();
await page.setViewport({ width: 1080, height: 1350 });
for (const f of fs.readdirSync(outDir)) if (/^\d\d\.png$/.test(f)) fs.unlinkSync(path.join(outDir, f));
for (const [i, body] of slides.entries()) {
  await page.setContent(`<!doctype html><html><head><meta charset="utf-8"><style>${css}</style></head><body style="background-image:${bg(bgs[i])}">${body}</body></html>`, { waitUntil: 'load' });
  await page.screenshot({ path: path.join(outDir, `${String(i + 1).padStart(2, '0')}.png`), type: 'png' });
}
await browser.close();
console.log(`saved ${slides.length} slides → ${outDir}`);
