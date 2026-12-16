// 실제 사이트 화면을 보여 주는 세로 영상 (1080×1920, 30fps) → out/demo/<이름>.mp4
// 결과를 먼저 보여 주고(훅), 입력 화면 → 결과를 차례로 내려가며 내레이션을 붙인다.
// 1) 내레이션(Gemini TTS)을 먼저 만들고 그 길이로 장면 시간을 정한다
// 2) 헤드리스 Chrome에서 사이트(saju.minglelabs.app)를 휴대폰 틀 안 iframe으로 띄우고, 프레임마다 입력·누르기·스크롤을 정해진 시각대로 재현해 찍는다
//    이용 통계(/api/e)와 방문 집계(/cdn-cgi/rum)는 가로채서 서버로 보내지 않는다
// 3) ffmpeg로 영상 + 내레이션 + 잔잔한 배경음(직접 합성)을 합친다
// 대본은 promo/demos/<이름>.json. 사용: GEMINI_KEY_FILE=<키가 든 env 파일> node scripts/make-demo.mjs <이름> [--preview 1,5,9]
import fs from 'node:fs';
import path from 'node:path';
import { spawn, execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import puppeteer from 'puppeteer-core';
import { tts, lintScript } from '../shorts/make.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const NAME = process.argv[2];
if (!NAME || NAME.startsWith('--')) throw new Error('사용: node scripts/make-demo.mjs <이름>');
const SPEC = JSON.parse(fs.readFileSync(path.join(root, 'promo', 'demos', `${NAME}.json`), 'utf8'));
const ORIGIN = process.env.DEMO_ORIGIN || 'https://saju.minglelabs.app';
const build = path.join(root, 'out', 'demo', 'build', NAME);
const out = path.join(root, 'out', 'demo', `${NAME}.mp4`);
fs.mkdirSync(build, { recursive: true });
const FPS = 30, GAP = 0.3, TAIL = 1.2;
const previewAt = process.argv.includes('--preview') ? process.argv[process.argv.indexOf('--preview') + 1].split(',').map(Number) : null;

const problems = lintScript({ scenes: SPEC.scenes, explains: SPEC.explains || [] });
if (problems.length) throw new Error(`대본 검사 실패:\n- ${problems.join('\n- ')}`);

// 1) 내레이션 (같은 대사로 만든 음성이 있으면 다시 쓴다)
let t = 0;
const scenes = [];
for (const [i, s] of SPEC.scenes.entries()) {
  const file = path.join(build, `v${i}.mp3`);
  const memo = file.replace('.mp3', '.txt');
  const cached = fs.existsSync(file) && fs.existsSync(memo) && fs.readFileSync(memo, 'utf8') === s.say;
  const dur = cached ? Number(execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', file]).toString())
    : await tts(s.say, file);
  if (!cached) fs.writeFileSync(memo, s.say);
  const slot = dur + GAP + (s.hold || 0);
  // 장면 안의 동작 시각(0~1 비율)을 절대 시각으로 바꾼다
  const acts = (s.do || []).map((a) => ({ ...a, t0: t + (a.from ?? a.at ?? 0) * slot, t1: t + (a.to ?? a.at ?? 0) * slot }));
  scenes.push({ show: s.show, start: t, dur, file, acts });
  t += slot;
}
const total = t - GAP + TAIL;
console.log('timeline', scenes.map((s) => `${s.start.toFixed(1)}+${s.dur.toFixed(1)}`).join(' '), 'total', total.toFixed(1));

// 2) 무대 페이지: 위에는 자막, 아래에는 휴대폰 틀 안의 실제 사이트
const TH = { bg: 'radial-gradient(120% 80% at 50% 40%,#3B1E4A 0%,#211735 55%,#110D20 100%)', accent: '#FFD27A', tag: '#FFB8B0', ...(SPEC.theme || {}) };
const PH = { x: 96, y: 590, w: 888, h: 1290, bezel: 14, hookY: 980 }; // hookY: 첫 장면(표지)에서는 휴대폰을 내려 헤드라인 자리를 만든다
const TITLE = SPEC.title || null; // { text: '강아지와 나의\n*2027 궁합*\n살펴보기', sub: '…' } 첫 장면 = 영상 표지
const SCALE = (PH.w - PH.bezel * 2) / 390;
const IH = Math.ceil((PH.h - PH.bezel * 2) / SCALE);
const stage = `<!doctype html><html><head><meta charset="utf-8"><style>
*{margin:0;box-sizing:border-box}html,body{width:1080px;height:1920px;overflow:hidden}
body{background:${TH.bg};font-family:"Apple SD Gothic Neo","Noto Sans KR",sans-serif;color:#fff;word-break:keep-all}
.tag{position:absolute;top:150px;left:0;right:0;text-align:center}
.tag span{display:inline-block;font-size:32px;font-weight:800;color:${TH.tag};border:2px solid ${TH.tag}88;border-radius:99px;padding:9px 28px;letter-spacing:.01em}
#cap{position:absolute;top:228px;left:44px;right:44px;height:330px;display:flex;align-items:center;justify-content:center;text-align:center;font-size:78px;line-height:1.24;font-weight:800;letter-spacing:-.025em;text-shadow:0 6px 30px rgba(0,0,0,.45)}
#cap em{font-style:normal;color:${TH.accent}}
#title{position:absolute;top:240px;left:36px;right:36px;height:640px;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;transform-origin:50% 50%}
#title .h{font-size:132px;line-height:1.14;font-weight:900;letter-spacing:-.04em;text-shadow:0 8px 36px rgba(0,0,0,.6)}
#title .h em{font-style:normal;color:${TH.accent}}
#title .s{margin-top:38px;font-size:44px;font-weight:800;color:#15111F;background:${TH.accent};border-radius:99px;padding:12px 36px;letter-spacing:-.01em}
#phone{position:absolute;left:${PH.x}px;top:${PH.y}px;width:${PH.w}px;height:${PH.h}px;border-radius:58px;background:#0A0A12;padding:${PH.bezel}px;box-shadow:0 34px 90px rgba(0,0,0,.6),0 0 0 2px rgba(255,255,255,.14)}
#screen{width:100%;height:100%;border-radius:46px;overflow:hidden;position:relative;background:#FAF6EF}
#site{width:390px;height:${IH}px;border:0;transform:scale(${SCALE});transform-origin:0 0;display:block}
#tap{position:absolute;left:0;top:0;width:130px;height:130px;margin:-65px 0 0 -65px;border-radius:50%;background:rgba(255,255,255,.35);border:5px solid rgba(255,255,255,.95);box-shadow:0 0 30px rgba(0,0,0,.35);opacity:0;pointer-events:none}
.bar{position:absolute;left:0;bottom:0;height:10px;background:${TH.accent}}
</style></head><body>
<div class="tag"><span>${SPEC.tag}</span></div>
<div id="cap"></div>
${TITLE ? '<div id="title"><div class="h"></div>' + (TITLE.sub ? '<div class="s"></div>' : '') + '</div>' : ''}
<div id="phone"><div id="screen"><iframe id="site" src="${SPEC.page}${SPEC.page.includes('?') ? '&' : '?'}ref=qa"></iframe></div></div>
<div id="tap"></div>
<div class="bar" id="bar"></div>
<script>
const TL=${JSON.stringify({ scenes: scenes.map(({ start, show, acts }) => ({ start, show, acts })), total, setup: SPEC.setup || [] })};
const PH=${JSON.stringify(PH)}, SCALE=${SCALE}, TITLE=${JSON.stringify(TITLE)};
const F=document.getElementById('site');
let W,D;
window.ready=new Promise((res)=>F.addEventListener('load',async()=>{
  W=F.contentWindow;D=F.contentDocument;
  W.Element.prototype.scrollIntoView=function(){};      // 사이트가 스스로 스크롤하지 않게
  D.documentElement.style.scrollBehavior='auto';
  await D.fonts.ready;
  for(const a of TL.setup) act(a,1,true);              // 시작 전에 끝내 둘 입력
  await new Promise((r)=>setTimeout(r,1200));          // 결과·카드 그림이 다 그려질 시간
  res();
},{once:true}));
const $$=(s)=>{const e=D.querySelector(s);if(!e)throw new Error('없는 요소: '+s);return e;};
const ease=(p)=>p<.5?4*p*p*p:1-Math.pow(-2*p+2,3)/2;
const clamp=(x)=>Math.max(0,Math.min(1,x));
const taps=[];
function setVal(el,v){el.value=v;el.dispatchEvent(new W.Event('input',{bubbles:true}));el.dispatchEvent(new W.Event('change',{bubbles:true}));}
function act(a,p,instant){
  if(a.type){const el=$$(a.type);if(p<1)el.focus({preventScroll:true});else el.blur();const n=Math.round(p*a.text.length);if(el.dataset.n!==String(n)||instant){el.dataset.n=n;setVal(el,a.text.slice(0,n));}}
  else if(a.set){setVal($$(a.set),a.value);}
  else if(a.click){const el=$$(a.click);const box=(el.closest('label')||el).getBoundingClientRect();
    if(!instant)taps.push({t:a.t0,x:PH.x+PH.bezel+(box.left+box.width/2)*SCALE,y:PH.y+PH.bezel+(box.top+box.height/2)*SCALE});
    el.click();}
}
function posOf(a){const el=$$(a.scroll);const max=D.documentElement.scrollHeight-W.innerHeight;
  return Math.max(0,Math.min(max,el.getBoundingClientRect().top+W.scrollY-(a.offset??24)));}
const fmt=(s)=>s.split('\\n').map((l)=>l.replace(/\\*(.+?)\\*/g,'<em>$1</em>')).join('<br>');
let shown=-1;
const TT=document.getElementById('title');
if(TITLE){const h=TT.querySelector('.h');h.innerHTML=fmt(TITLE.text);if(TITLE.sub)TT.querySelector('.s').textContent=TITLE.sub;
  const lines=TITLE.text.split('\\n').length;let fs=132;while(fs>70&&h.offsetHeight>lines*fs*1.14+8){fs-=4;h.style.fontSize=fs+'px';}}  // 한 줄이 넘치면 줄인다
const all=TL.scenes.flatMap((s)=>s.acts);
window.frame=(t)=>{
  // 입력·누르기 (시각이 된 것만 한 번씩, 입력은 글자 수만큼 나눠서)
  for(const a of all){
    if(a.scroll||t<a.t0||a.done)continue;
    if(a.type){const p=a.t1>a.t0?clamp((t-a.t0)/(a.t1-a.t0)):1;act(a,p);if(p>=1)a.done=true;}
    else{act(a,1);a.done=true;}
  }
  // 스크롤: 앞의 스크롤이 끝난 자리에서 다음 목표까지 부드럽게
  let y=null;
  for(const a of all){
    if(!a.scroll||t<a.t0)continue;
    if(a.y0===undefined)a.y0=y??W.scrollY;
    const p=a.t1>a.t0?ease(clamp((t-a.t0)/(a.t1-a.t0))):1;
    y=a.y0+(posOf(a)-a.y0)*p;
  }
  if(y!==null)W.scrollTo({top:y,behavior:'instant'});
  // 누른 자리 표시
  const tap=document.getElementById('tap');const k=taps.filter((x)=>t>=x.t&&t<x.t+0.6).pop();
  if(k){const p=(t-k.t)/0.6;tap.style.opacity=String(1-p);tap.style.transform='translate('+k.x+'px,'+k.y+'px) scale('+(0.6+0.6*p)+')';}else tap.style.opacity='0';
  // 자막
  const S=TL.scenes;let i=0;while(i+1<S.length&&t>=S[i+1].start-0.15)i++;
  // 표지 헤드라인: 첫 프레임부터 다 보이고, 둘째 장면 직전에 사라지며 휴대폰이 올라온다
  const ph=document.getElementById('phone');
  if(TITLE){const T1=S[1].start;TT.style.opacity=String(1-clamp((t-(T1-0.4))/0.3));TT.style.transform='scale('+(1+0.035*clamp(t/T1))+')';
    ph.style.top=(PH.hookY+(PH.y-PH.hookY)*ease(clamp((t-(T1-0.35))/0.55)))+'px';}
  const cap=document.getElementById('cap');
  if(i!==shown){cap.innerHTML='<div>'+fmt(S[i].show)+'</div>';shown=i;const d=cap.firstChild,lines=S[i].show.split('\\n').length;let fs=78;cap.style.fontSize=fs+'px';while(fs>44&&(d.offsetHeight>lines*fs*1.24+6||d.offsetHeight>330)){fs-=3;cap.style.fontSize=fs+'px';}}
  const q=clamp((t-(S[i].start-0.15))/0.3);
  cap.style.opacity=TITLE&&i===0?0:q;cap.style.transform='translateY('+((1-q)*26)+'px)';
  document.getElementById('bar').style.width=(t/TL.total*1080)+'px';
};
</script></body></html>`;

const browser = await puppeteer.launch({ executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', headless: true });
const page = await browser.newPage();
page.on('pageerror', (e) => console.error('page error:', e.message));
await page.evaluateOnNewDocument(() => { navigator.sendBeacon = () => true; }); // 통계를 보내지 않는다 (가로채기와 이중으로)
await page.setRequestInterception(true);
page.on('request', (r) => {
  const u = r.url();
  if (u === ORIGIN + '/__demo') return r.respond({ status: 200, contentType: 'text/html; charset=utf-8', body: stage });
  if (u.includes('/api/') || u.includes('/cdn-cgi/')) return r.respond({ status: 204, body: '' });
  r.continue();
});
await page.setViewport({ width: 1080, height: 1920, deviceScaleFactor: 1 });
await page.goto(ORIGIN + '/__demo', { waitUntil: 'networkidle0' });
await page.evaluate(() => window.ready);

if (previewAt) { // 정지 화면 미리보기 (시간 순서대로)
  for (const ts of previewAt.sort((a, b) => a - b)) {
    for (let x = 0; x <= ts; x += 1 / FPS) await page.evaluate((v) => window.frame(v), x);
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
execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-ss', '0', '-i', out, '-frames:v', '1', '-q:v', '2', out.replace('.mp4', '-cover.jpg')]);
console.log(`완료: ${out} (${total.toFixed(1)}초)`);
