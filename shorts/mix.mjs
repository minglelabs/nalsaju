// 형식 시험 릴스: node shorts/mix.mjs [id ...] [--cover]   결과는 out/rank/<id>.mp4·jpg·txt (4편씩 동시에)
import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path'; import crypto from 'node:crypto';
import { spawn, execFileSync } from 'node:child_process'; import { fileURLToPath, pathToFileURL } from 'node:url';
import puppeteer from 'puppeteer-core'; import { tts } from './make.mjs'; import { MIX } from './mix-scripts.mjs';
const here = path.dirname(fileURLToPath(import.meta.url)), root = path.resolve(here, '..'), outDir = path.join(root, 'out/rank'), cache = path.join(root, 'out/tts');
const FPS = 30, args = process.argv.slice(2), coverOnly = args.includes('--cover'), ids = args.filter((a) => !a.startsWith('--'));
[outDir, cache].forEach((d) => fs.mkdirSync(d, { recursive: true }));
const len = (f) => +execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', f]).toString();
async function voice(text) { const f = path.join(cache, crypto.createHash('md5').update(text).digest('hex') + '.mp3'); if (!fs.existsSync(f)) { for (let k = 0; ; k++) { try { await tts(text, f + '.tmp.mp3'); fs.renameSync(f + '.tmp.mp3', f); break; } catch (e) { if (k === 2) throw e; await new Promise((r) => setTimeout(r, 8000 * (k + 1))); } } } return { f, d: len(f) }; }
async function make(browser, s) {
  const T = { reveal: 4 }; let total = 8, clips = [];
  if (!coverOnly) {
    const a = await voice(s.say), b = await voice(s.close), full = { grid: 5.3, list: 0.3 + 0.42 * (s.rows?.length || 0), chat: 4.6, cal: 4.6 }[s.kind] || 0;
    const at = Math.max(0.08 + a.d + (s.hold || 0.8), full); T.reveal = at + 0.15; total = at + b.d + 1.1; clips = [{ ...a, at: 0.08 }, { ...b, at }];
  }
  const page = await browser.newPage(); await page.setViewport({ width: 1080, height: 1920 }); await page.goto(pathToFileURL(path.join(here, 'mix.html')).href); await page.evaluate(() => document.fonts.ready);
  const chk = await page.evaluate((a, b) => window.setup(a, b), s, T); if (chk.over.length || chk.bottom > 1578 || chk.foot > 1760 || chk.title < 72) console.log('  ⚠️ 넘침', s.id, JSON.stringify(chk));
  await page.evaluate(() => window.renderAt(0)); await page.screenshot({ path: path.join(outDir, `${s.id}.jpg`), type: 'jpeg', quality: 93 });
  if (!coverOnly) {
    const fc = `${clips.map((c, i) => `[${i + 1}:a]aresample=44100,adelay=${Math.round(c.at * 1000)}:all=1[a${i}]`).join(';')};[a0][a1]amix=inputs=2:normalize=0,apad,loudnorm=I=-14:TP=-1.5:LRA=11[o]`;
    const ff = spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-framerate', `${FPS}`, '-c:v', 'mjpeg', '-i', '-', ...clips.flatMap((c) => ['-i', c.f]), '-filter_complex', fc, '-map', '0:v', '-map', '[o]', '-c:v', 'libx264', '-crf', '18', '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-b:a', '160k', '-ar', '44100', '-t', total.toFixed(3), '-movflags', '+faststart', path.join(outDir, `${s.id}.mp4`)], { stdio: ['pipe', 'inherit', 'inherit'] });
    const done = new Promise((r, j) => ff.on('close', (c) => (c ? j(new Error('ffmpeg ' + c)) : r())));
    for (let f = 0; f < Math.ceil(total * FPS); f++) { await page.evaluate((x) => window.renderAt(x), f / FPS); const b = await page.screenshot({ type: 'jpeg', quality: 92, optimizeForSpeed: true }); if (!ff.stdin.write(b)) await new Promise((r) => ff.stdin.once('drain', r)); }
    ff.stdin.end(); await done;
    fs.writeFileSync(path.join(outDir, `${s.id}.txt`), `${s.caption}\n\n${s.foot[0].includes('2027') ? '내 2027년 열두 달 흐름은' : '60가지 중 내 성격 순위는'} 생일만 넣으면 무료로 볼 수 있어요 👉 프로필 링크 (saju.minglelabs.app)\n\n재미로 보는 풀이예요. 영상 속 목소리는 AI 음성입니다.\n\n${s.tags.join(' ')}\n`);
    console.log(`${s.id} ${total.toFixed(1)}초`);
  }
  await page.close();
}
const list = MIX.filter((x) => !ids.length || ids.includes(x.id));
await Promise.all(Array.from({ length: Math.min(4, list.length) }, async () => { // 탭이 가려지면 멈추므로 편마다 브라우저를 따로 쓴다
  const browser = await puppeteer.launch({ executablePath: process.env.CHROME_PATH || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', headless: true, args: ['--force-color-profile=srgb'] });
  for (let s; (s = list.shift());) { try { await make(browser, s); } catch (e) { console.log('❌', s.id, e.message); process.exitCode = 1; } }
  await browser.close();
}));
