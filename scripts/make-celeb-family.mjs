// 유명인 가족 2027 궁합 카드뉴스 6장 (1080×1350)
// 배경: ChatGPT 풀로 그린 out/marketing/celeb-family/bg/NN.png
// 얼굴: 위키미디어 공용의 CC 라이선스 사진(out/marketing/celeb-family/photos), 카드마다 출처 표기
// 사진이 없는 가족(생일·사진 비공개)은 띠 동물 원으로 대신한다.
// 계산 근거: engine/family.mjs computeFamily, 생일 비공개는 태어난 해의 띠 관계만 (marketing/celeb-saju-draft.md)
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import puppeteer from 'puppeteer-core';

const CHROME = process.env.CHROME_PATH || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const outDir = path.join(root, 'out', 'marketing', 'celeb-family');
const uri = (f) => `data:image/${f.endsWith('.png') ? 'png' : 'jpeg'};base64,${fs.readFileSync(path.join(outDir, f)).toString('base64')}`;
const bg = (n) => `url(${uri(`bg/${n}.png`)})`;

const PH = {
  ljy: { f: 'photos/ljy.jpg', pos: '50% 20%', credit: 'KBS / CC BY 3.0' },
  ljm: { f: 'photos/ljm.jpg', pos: '50% 18%', credit: '대한민국 정부 / CC BY-SA 4.0' },
  kju: { f: 'photos/kju.jpg', pos: '50% 12%', credit: 'TASS / CC BY 4.0' },
  kyj: { f: 'photos/kyj.png', pos: '50% 20%', credit: 'MBC / CC BY 3.0' },
};
const face = (key, name, size = 450) => `<figure style="width:${size}px"><div class="ph" style="width:${size}px;height:${size}px;background-image:url(${uri(PH[key].f)});background-position:${PH[key].pos}"></div><figcaption>${name}</figcaption></figure>`;
const USER = { '이원주': 'photos/lwj.jpg', '김주애': 'photos/kja.jpg' };
const animal = (emoji, name, sub, size = 450) => USER[name] && fs.existsSync(path.join(outDir, USER[name])) ? `<figure style="width:${size}px"><div class="ph" style="width:${size}px;height:${size}px;background-image:url(${uri(USER[name])});background-position:50% 20%"></div><figcaption>${name}</figcaption></figure>` : `<figure style="width:${size}px"><div class="ph an" style="width:${size}px;height:${size}px"><span>${emoji}</span><small>${sub}</small></div><figcaption>${name}</figcaption></figure>`;
const credit = (...keys) => `<div class="credit">사진: ${keys.map((k) => PH[k].credit).join(' · ')} (Wikimedia Commons)</div>`;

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
.an span{font-size:210px;line-height:1}.an small{font-size:40px;font-weight:700;color:#F2C46D;margin-top:8px}
figcaption{font-size:62px;font-weight:900;margin-top:6px;text-shadow:0 2px 12px #000}
.vs{font-size:80px;font-weight:900;color:#F2C46D;align-self:center;margin-bottom:90px}
.tip{display:inline-block;margin-top:24px;padding:20px 30px;border-radius:20px;background:rgba(10,8,24,.7);font-size:42px;font-weight:700;line-height:1.4}
.tip small{display:block;font-size:32px;color:#F2C46D;margin-bottom:4px}
.credit{position:absolute;left:70px;bottom:100px;font-size:20px;color:rgba(255,255,255,.5)}
.foot{position:absolute;left:70px;right:70px;bottom:44px;display:flex;justify-content:space-between;font-size:30px;font-weight:700;color:rgba(255,255,255,.8)}
.foot b{color:#fff}`;
const foot = (n) => `<div class="foot"><b>날사주 · saju.minglelabs.app</b><span>${n} / 6</span></div>`;

const PAIRS = [
  { bg: '02', k: '아빠와 딸 · 구글 입사한 장녀', h: '둘 다 <span class="y">원숭이띠</span><br>닮은꼴 부녀', sub: '같은 띠라 생각하는 방식이 닮기 쉬워요.', tip: ['2027년 아빠는', '표현과 변화의 해 · 좋은 달 4월'], faces: face('ljy', '이재용') + '<div class="vs">×</div>' + animal('🐒', '이원주', '원숭이띠'), credit: ['ljy'] },
  { bg: '03', k: '아빠와 딸', h: '부딪히며<br><span class="y">닮아 가는</span> 부녀', sub: '돼지띠와 뱀띠는 서로 자극이 되는 띠예요.', tip: ['2027년 아빠는', '버틴 만큼 단단해지는 해 · 좋은 달 9월·12월'], faces: face('kju', '김정은') + '<div class="vs">×</div>' + animal('🐍', '김주애', '뱀띠(추정)'), credit: ['kju'] },
  { bg: '06', k: '오빠와 여동생', h: '동생이 오빠를<br><span class="y">북돋는</span> 사이', sub: '흙의 동생이 쇠의 오빠를 받쳐 줘요.', tip: ['함께 좋은 달', '4월과 6월'], faces: face('kju', '김정은') + '<div class="vs">×</div>' + face('kyj', '김여정'), credit: ['kju', 'kyj'] },
  { bg: '04', k: '아버지와 장남', h: '용띠 × 원숭이띠<br><span class="y">찰떡 삼합</span> 부자', sub: '띠 궁합에서 손꼽히게 잘 맞는 짝이에요.', tip: ['2027년 아버지는', '상반기 다지고 8~9월에 활짝'], faces: face('ljm', '이재명') + '<div class="vs">×</div>' + animal('🐒', '이동호', '원숭이띠'), credit: ['ljm'] },
];

const slides = [
  `<div class="k">구글 입사한 이재용 딸부터 김주애까지</div>
   <h1 style="font-size:168px;line-height:1.02;margin-top:18px">유명인 가족<br><span class="y">2027 궁합</span></h1>
   <div class="faces" style="bottom:110px;gap:0">${face('kju', '김정은', 280)}${face('ljy', '이재용', 500)}${face('ljm', '이재명', 280)}</div>
   ${credit('ljy', 'kju', 'ljm').replace('bottom:100px', '')}${foot(1)}`,
  ...PAIRS.map((p, i) => `<div class="k">${p.k}</div><h1>${p.h}</h1><p class="sub">${p.sub}</p>
   <div class="tip"><small>${p.tip[0]}</small>${p.tip[1]}</div>
   <div class="faces">${p.faces}</div>${credit(...p.credit)}${foot(i + 2)}`),
  `<div class="k">우리 가족은?</div>
   <h1 style="font-size:110px">우리 가족<br><span class="y">2027 궁합</span>도<br>무료로 봐요</h1>
   <p class="sub">가족 생일만 넣으면 서로 어떤 힘이 되는지,<br>함께 좋은 달까지 알려 드려요.</p>
   <div class="tip" style="font-size:40px"><small>프로필 링크</small>saju.minglelabs.app/family</div>
   <p class="sub" style="font-size:26px;color:rgba(255,255,255,.6)">생일이 공개되지 않은 가족은 태어난 해(띠)로만 봤어요.<br>명리 이론에 따른 재미용 해석이며 미래를 단정하지 않습니다.</p>${foot(6)}`,
];
const bgs = ['01', ...PAIRS.map((p) => p.bg), '01'];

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
