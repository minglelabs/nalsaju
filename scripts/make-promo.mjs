// 3D 홍보 영상 (three.js, 1080×1920 세로, 30fps) → out/promo/<spec 이름>.mp4
// 1) 내레이션(Gemini TTS)을 먼저 만들고 그 길이로 장면 시간을 정한다
// 2) promo/scene.mjs를 묶어 헤드리스 Chrome에서 프레임마다 renderAt(t)를 그려 캡처한다
// 3) ffmpeg로 영상 + 내레이션 + 잔잔한 배경음(직접 합성, 저작권 걱정 없음)을 합친다
// 대본·색·카드는 promo/specs/<이름>.json에 있다.
// 사용: GEMINI_KEY_FILE=<키가 든 env 파일> node scripts/make-promo.mjs <이름> [--preview 2,7,12]
import fs from 'node:fs';
import path from 'node:path';
import { spawn, execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import puppeteer from 'puppeteer-core';
import { tts } from '../shorts/make.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const NAME = process.argv[2] && !process.argv[2].startsWith('--') ? process.argv[2] : 'couple-launch';
const SPEC = JSON.parse(fs.readFileSync(path.join(root, 'promo', 'specs', `${NAME}.json`), 'utf8'));
const build = path.join(root, 'out', 'promo', 'build', NAME);
const out = path.join(root, 'out', 'promo', `${NAME}.mp4`);
fs.mkdirSync(build, { recursive: true });
const FPS = 30, GAP = 0.3, TAIL = 1.4;
const previewAt = process.argv.includes('--preview') ? process.argv[process.argv.indexOf('--preview') + 1].split(',').map(Number) : null;

// 장면 다섯 개: 사주를 모르는 사람 기준의 말 (*강조*)
const LINES = SPEC.lines;
if (LINES.length !== 5) throw new Error('lines는 장면 수와 같은 5개여야 합니다');
const HOLD = SPEC.holds || [0, 0, 0.8, 0.9, 0]; // 고리와 가운데 숫자 장면은 조금 더 보여 준다
const TH = { bg: 'radial-gradient(120% 80% at 50% 45%,#4A1F45 0%,#24183A 55%,#120E22 100%)', accent: '#FFD27A', tag: '#FFB8B0', ...(SPEC.theme || {}) };

// 1) 내레이션
let t = 0;
const scenes = [];
for (const [i, l] of LINES.entries()) {
  const file = path.join(build, `v${i}.mp3`);
  // 같은 대사로 이미 만든 음성이 있으면 다시 쓴다 (TTS 호출 절약)
  const memo = file.replace('.mp3', '.txt');
  const cached = fs.existsSync(file) && fs.existsSync(memo) && fs.readFileSync(memo, 'utf8') === l.say;
  const dur = previewAt ? [4.2, 4.6, 5.0, 3.4, 4.0][i]
    : cached ? Number(execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', file]).toString())
    : await tts(l.say, file);
  if (!previewAt && !cached) fs.writeFileSync(memo, l.say);
  scenes.push({ ...l, start: t, dur, file });
  t += dur + GAP + HOLD[i];
}
const total = t - GAP + TAIL;
console.log('timeline', scenes.map((s) => `${s.start.toFixed(1)}+${s.dur.toFixed(1)}`).join(' '), 'total', total.toFixed(1));

// 2) 장면 묶기 + 페이지
execFileSync(path.join(root, 'node_modules', '.bin', 'esbuild'), ['promo/scene.mjs', '--bundle', '--format=iife', `--outfile=${path.join(build, 'scene.js')}`, '--log-level=warning'], { cwd: root });
const cardUrl = 'data:image/png;base64,' + fs.readFileSync(path.join(root, SPEC.card)).toString('base64');
const C = SPEC.center || { type: 'temp', sub: '2027 둘의 온도' };
const html = `<!doctype html><html><head><meta charset="utf-8"><style>
*{margin:0;box-sizing:border-box}html,body{width:1080px;height:1920px;overflow:hidden}
body{background:${TH.bg};font-family:"Apple SD Gothic Neo","Noto Sans KR",sans-serif;color:#fff;word-break:keep-all}
#gl{position:absolute;inset:0;width:1080px;height:1920px}
.tag{position:absolute;top:150px;left:0;right:0;text-align:center}
.tag span{display:inline-block;font-size:34px;font-weight:800;color:${TH.tag};border:2px solid ${TH.tag}88;border-radius:99px;padding:10px 30px;letter-spacing:.02em}
#cap{position:absolute;top:250px;left:60px;right:60px;text-align:center;font-size:84px;line-height:1.28;font-weight:800;letter-spacing:-.02em;text-shadow:0 6px 30px rgba(0,0,0,.45)}
#cap em{font-style:normal;color:${TH.accent}}
#cap.l3{font-size:68px;line-height:1.3}
#temp{position:absolute;left:0;right:0;top:${C.type === 'temp' ? 885 : 905}px;text-align:center;font-size:${C.type === 'temp' ? 150 : C.size || 110}px;font-weight:900;color:${TH.accent};opacity:0;text-shadow:0 0 30px rgba(0,0,0,.55),0 4px 18px rgba(0,0,0,.5)}
#temp small{display:block;font-size:40px;font-weight:700;color:rgba(255,255,255,.8);margin-top:6px}
.brand{position:absolute;bottom:150px;left:0;right:0;text-align:center;font-size:40px;font-weight:800}
.brand small{display:block;font-size:30px;font-weight:600;color:rgba(255,255,255,.65);margin-top:8px}
.bar{position:absolute;left:0;bottom:0;height:10px;background:#FFD27A}
</style></head><body>
<canvas id="gl" width="1080" height="1920"></canvas>
<div class="tag"><span>${SPEC.tag}</span></div>
<div id="cap"></div>
<div id="temp"></div>
<div class="brand">${SPEC.brand}<small>${SPEC.brandSub}</small></div>
<div class="bar" id="bar"></div>
<script>window.CONFIG=${JSON.stringify(SPEC.config || {})};window.CENTER=${JSON.stringify(C)};window.CARD_URL=${JSON.stringify(cardUrl)};window.TIMELINE=${JSON.stringify({ scenes: scenes.map(({ start, dur, show }) => ({ start, dur, show })), total })};</script>
<script src="scene.js"></script>
<script>
const fmt=(s)=>s.split('\\n').map((l)=>l.replace(/\\*(.+?)\\*/g,'<em>$1</em>')).join('<br>');
let shown=-1;
window.frame=(t)=>{
  renderAt(t);
  const S=TIMELINE.scenes;let i=0;while(i+1<S.length&&t>=S[i+1].start-0.15)i++;
  const cap=document.getElementById('cap');
  if(i!==shown){cap.innerHTML=fmt(S[i].show);cap.className=S[i].show.split('\\n').length>2?'l3':'';shown=i;}
  const k=Math.min(1,Math.max(0,(t-(S[i].start-0.15))/0.35));
  cap.style.opacity=k;cap.style.transform='translateY('+((1-k)*30)+'px) scale('+(0.96+0.04*k)+')';
  const temp=document.getElementById('temp');
  const s3=S[3].start,s4=S[4].start;
  temp.style.opacity=Math.max(0,Math.min(1,(t-s3-1.0)/0.4))*(1-Math.max(0,Math.min(1,(t-s4+0.1)/0.4)));
  temp.innerHTML=(CENTER.type==='temp'?(window.TEMP||0)+'℃':CENTER.text)+'<small>'+CENTER.sub+'</small>';
  document.getElementById('bar').style.width=(t/TIMELINE.total*1080)+'px';
};
</script></body></html>`;
fs.writeFileSync(path.join(build, 'index.html'), html);

const browser = await puppeteer.launch({
  executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', headless: true,
  args: ['--use-angle=metal', '--enable-gpu-rasterization', '--ignore-gpu-blocklist'],
});
const page = await browser.newPage();
page.on('pageerror', (e) => console.error('page error:', e.message));
await page.setViewport({ width: 1080, height: 1920, deviceScaleFactor: 1 });
await page.goto('file://' + path.join(build, 'index.html'), { waitUntil: 'load' });
await page.evaluate(() => window.sceneReady);

if (previewAt) { // 정지 화면 미리보기만
  for (const ts of previewAt) {
    await page.evaluate((x) => window.frame(x), ts);
    await page.screenshot({ path: path.join(build, `preview-${ts}.jpg`), type: 'jpeg', quality: 85 });
  }
  await browser.close();
  console.log('previews in', build);
  process.exit(0);
}

// 3) 프레임 → ffmpeg (영상 + 내레이션 + 합성 배경음)
const pad = `aevalsrc='0.030*sin(2*PI*220*t)*(0.6+0.4*sin(2*PI*0.2*t))+0.022*sin(2*PI*277.18*t)*(0.6+0.4*sin(2*PI*0.27*t))+0.020*sin(2*PI*329.63*t)+0.012*sin(2*PI*440*t)*(0.5+0.5*sin(2*PI*0.33*t))':s=44100:d=${total.toFixed(2)}`;
const delays = scenes.map((s, i) => `[${i + 1}:a]adelay=${Math.round(s.start * 1000)}:all=1[v${i}]`).join(';');
const filter = `${delays};${scenes.map((_, i) => `[v${i}]`).join('')}amix=inputs=${scenes.length}:normalize=0[voice];` +
  `[${scenes.length + 1}:a]lowpass=f=1800,afade=t=in:d=1.5,afade=t=out:st=${(total - 2).toFixed(2)}:d=2,volume=0.9[pad];` +
  `[voice][pad]amix=inputs=2:normalize=0,loudnorm=I=-14:TP=-1.5:LRA=11[aout]`;
const ff = spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-framerate', String(FPS), '-c:v', 'mjpeg', '-i', '-',
  ...scenes.flatMap((s) => ['-i', s.file]), '-f', 'lavfi', '-i', pad,
  '-filter_complex', filter, '-map', '0:v', '-map', '[aout]',
  '-c:v', 'libx264', '-preset', 'medium', '-crf', '18', '-pix_fmt', 'yuv420p', '-r', String(FPS),
  '-c:a', 'aac', '-b:a', '160k', '-ar', '44100', '-t', total.toFixed(3), '-movflags', '+faststart', out], { stdio: ['pipe', 'inherit', 'inherit'] });
const done = new Promise((res, rej) => ff.on('close', (c) => (c === 0 ? res() : rej(new Error('ffmpeg ' + c)))));
const n = Math.ceil(total * FPS);
const t0 = Date.now();
for (let f = 0; f < n; f++) {
  await page.evaluate((x) => window.frame(x), f / FPS);
  const jpg = await page.screenshot({ type: 'jpeg', quality: 92, optimizeForSpeed: true });
  if (!ff.stdin.write(jpg)) await new Promise((r) => ff.stdin.once('drain', r));
  if (f % 150 === 0) console.log(`frame ${f}/${n} (${Math.round((Date.now() - t0) / 1000)}s)`);
}
ff.stdin.end();
await done;
await browser.close();
// 썸네일 (온도 장면)
execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-ss', (scenes[3].start + 2).toFixed(2), '-i', out, '-frames:v', '1', out.replace('.mp4', '.jpg')]);
console.log(`완료: ${out} (${total.toFixed(1)}초)`);
