// 한 화면 릴스 제작: node shorts/rank.mjs [id ...] [--cover]   (--cover면 첫 화면 이미지만)
import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path';
import { spawn, spawnSync } from 'node:child_process'; import { fileURLToPath, pathToFileURL } from 'node:url';
import puppeteer from 'puppeteer-core'; import { tts } from './make.mjs'; import { SCRIPTS, FOOT, FOOT2 } from './rank-scripts.mjs';
const here = path.dirname(fileURLToPath(import.meta.url)), root = path.resolve(here, '..'), outDir = path.join(root, 'out/rank');
const FPS = 30, args = process.argv.slice(2), coverOnly = args.includes('--cover'), ids = args.filter((a) => !a.startsWith('--'));
const NOTE = '같은 띠·같은 달이어도 생일까지 넣으면 완전히 달라져요.\n여러분도 생일만 넣고 한 줄 팩폭을 무료로 받아 보세요 👉 프로필 링크 (saju.minglelabs.app)\n\n재미로 보는 풀이예요. 영상 속 목소리는 AI 음성입니다.';
fs.mkdirSync(outDir, { recursive: true });
const browser = await puppeteer.launch({ executablePath: process.env.CHROME_PATH || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', headless: true, args: ['--force-color-profile=srgb'] });
for (const s of SCRIPTS.filter((x) => !ids.length || ids.includes(x.id))) {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'rank-')), clips = [];
  const T = { reveal: 4, step: 0.35 }; let total = 8;
  if (!coverOnly) {
    let t = 0.08;
    const add = async (text, gap) => { const f = path.join(tmp, `${clips.length}.mp3`); const d = await tts(text, f); clips.push({ f, at: t }); t += d + gap; return t - gap; };
    const kind = s.kind || 'rank';
    const hookEnd = await add(s.say, 0.35);
    if (kind === 'rank') { const e = await add(s.tease, 0); t = Math.max(e + 0.9, 4.2); T.reveal = t - 0.2; T.step = 0.4; t = T.reveal + 2 * T.step; }
    if (kind === 'pick') { t = Math.max(hookEnd + 1, 4); T.reveal = t; t += 2; }
    if (kind === 'check') { T.step = 0.75; t = Math.max(hookEnd + 0.5, 0.9 + 6 * 0.75); }
    if (kind === 'tier') t = Math.max(hookEnd + 0.9, 4.6);
    total = (await add(s.reveal, 0)) + 1.1;
  }
  const page = await browser.newPage(); await page.setViewport({ width: 1080, height: 1920 });
  await page.goto(pathToFileURL(path.join(here, 'rank.html')).href);
  const chk = await page.evaluate((a, b) => window.setup(a, b), s, T);
  if (chk.over.length || chk.tw || chk.foot > 1760 || chk.listBottom > 1575) console.log('  ⚠️ 넘침', s.id, JSON.stringify(chk));
  await page.evaluate(() => window.renderAt(0));
  await page.screenshot({ path: path.join(outDir, `${s.id}.jpg`), type: 'jpeg', quality: 93 });
  if (!coverOnly) {
    const out = path.join(outDir, `${s.id}.mp4`);
    // 공개 순간의 짧은 '톡' 소리
    const ticks = (s.kind || 'rank') === 'rank' ? [0, 1, 2].map((i) => T.reveal + i * T.step) : s.kind === 'check' ? s.rows.map((_, i) => 0.9 + i * T.step) : s.kind === 'tier' ? [] : [T.reveal];
    const n = clips.length, inputs = [...clips.flatMap((c) => ['-i', c.f]), ...ticks.flatMap((_, i) => ['-f', 'lavfi', '-i', `sine=frequency=${620 + i * 130}:duration=0.09`])];
    const fl = [...clips.map((c, i) => `[${i + 1}:a]adelay=${Math.round(c.at * 1000)}:all=1[a${i}]`), ...ticks.map((t, i) => `[${n + 1 + i}:a]afade=t=out:d=0.09,volume=0.35,aresample=44100,adelay=${Math.round(t * 1000)}:all=1[a${n + i}]`)];
    const all = n + ticks.length, fc = `${fl.join(';')};${Array.from({ length: all }, (_, i) => `[a${i}]`).join('')}amix=inputs=${all}:normalize=0,apad,loudnorm=I=-14:TP=-1.5:LRA=11[o]`;
    const ff = spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-framerate', `${FPS}`, '-c:v', 'mjpeg', '-i', '-', ...inputs, '-filter_complex', fc, '-map', '0:v', '-map', '[o]', '-c:v', 'libx264', '-crf', '18', '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-b:a', '160k', '-ar', '44100', '-t', total.toFixed(3), '-movflags', '+faststart', out], { stdio: ['pipe', 'inherit', 'inherit'] });
    const done = new Promise((r, j) => ff.on('close', (c) => (c ? j(new Error('ffmpeg ' + c)) : r())));
    for (let f = 0; f < Math.ceil(total * FPS); f++) { await page.evaluate((x) => window.renderAt(x), f / FPS); const b = await page.screenshot({ type: 'jpeg', quality: 92, optimizeForSpeed: true }); if (!ff.stdin.write(b)) await new Promise((r) => ff.stdin.once('drain', r)); }
    ff.stdin.end(); await done;
    fs.writeFileSync(path.join(outDir, `${s.id}.txt`), `${s.caption}\n\n${s.kind === 'tier' ? '여러분 순위는 생일만 넣으면 무료로 나와요 👉 프로필 링크 (saju.minglelabs.app)\n\n재미로 보는 풀이예요. 영상 속 목소리는 AI 음성입니다.' : s.foot === FOOT ? NOTE.replace('한 줄 팩폭을 무료로 받아 보세요', '60가지 중 몇 위인지 무료로 확인해 보세요') : s.foot === FOOT2 ? NOTE.replace('여러분도 생일만 넣고 한 줄 팩폭을 무료로 받아 보세요', '그 사람 생일을 넣으면 60가지 중 몇 위인지 무료로 나와요') : NOTE}\n\n${s.tags.join(' ')}\n`);
    console.log(`${s.id} ${total.toFixed(1)}초`);
  }
  await page.close(); fs.rmSync(tmp, { recursive: true, force: true });
}
await browser.close();
