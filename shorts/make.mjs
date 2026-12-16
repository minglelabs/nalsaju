// 대본(JSON) → 음성(TTS) → 프레임 렌더(헤드리스 크롬) → mp4(1080x1920)
// 사용: node shorts/make.mjs shorts/scripts/<id>.json [--voice ko-KR-SunHiNeural] [--bgm path.mp3]
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawn, spawnSync } from 'node:child_process';
import { fileURLToPath, pathToFileURL } from 'node:url';
import puppeteer from 'puppeteer-core';

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, '..');
const FPS = 30, GAP = 0.4, TAIL = 0.9; // GAP: 장면 사이 숨 고르는 틈
const CHROME = process.env.CHROME_PATH || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
export const BRAND = '날사주';

const run = (cmd, args, opts = {}) => {
  const r = spawnSync(cmd, args, { encoding: 'utf8', ...opts });
  if (r.status !== 0) throw new Error(`${cmd} 실패: ${(r.stderr || r.stdout || '').slice(-600)}`);
  return r.stdout;
};

// 사주를 모르는 사람이 3초 안에 이해해야 한다. 전문용어는 훅(첫 장면)에 쓸 수 없고,
// 본문에서는 대본의 "explains"에 적은 용어(= 영상 안에서 쉬운 말로 풀어 준 용어)만 쓸 수 있다.
const JARGON = ['날삼재', '들삼재', '눌삼재', '삼재', '일간', '천간', '육합', '삼합', '원진', '십성', '재성', '관성', '식상', '비겁', '인성', '대운', '정미년', '丁未', '오행', '용신', '신강', '신약', '원국'];
export function lintScript(script) {
  const explained = new Set(script.explains || []);
  const problems = [];
  script.scenes.forEach((sc, i) => {
    let text = `${sc.say} ${sc.show || ''}`;
    for (const term of JARGON) { // 긴 용어부터 검사하고 지워서 '날삼재' 안의 '삼재'를 두 번 세지 않는다
      if (!text.includes(term)) continue;
      text = text.split(term).join(' ');
      if (i === 0) problems.push(`장면 1(훅)에 전문용어 '${term}'`);
      else if (!explained.has(term)) problems.push(`장면 ${i + 1}에 풀이 없는 전문용어 '${term}' (쉬운 말로 풀고 explains에 추가)`);
    }
  });
  for (const term of explained) {
    const first = script.scenes.findIndex((sc) => `${sc.say} ${sc.show || ''}`.includes(term));
    if (first < 0) problems.push(`explains의 '${term}'이 대본에 없음`);
  }
  return problems;
}

// ── 내레이션 ─────────────────────────────────────────────
// 기본은 Gemini TTS (밍글랩스 mingle 앱과 같은 목소리). 말투는 숏폼에 맞게 mingle보다 조금 느리게 (약 5.8음절/초).
//   GEMINI_API_KEY 환경변수, 또는 GEMINI_KEY_FILE=<dotenv 파일 경로>
// TTS_PROVIDER=edge 로 시제품용 edge-tts를 쓸 수 있다 (상업 이용 약관 불명확 → 공개 영상에는 쓰지 않음).
const GEMINI_TTS_MODEL = process.env.GEMINI_TTS_MODEL || 'gemini-3.8-flash-tts';
const GEMINI_TTS_VOICE = process.env.GEMINI_TTS_VOICE_KO || 'ko-kr-csagent-8';
const GEMINI_TTS_STYLE = process.env.GEMINI_TTS_STYLE || 'speaking a little fast, clear and confident';

function geminiKey() {
  if (process.env.GEMINI_API_KEY) return process.env.GEMINI_API_KEY.trim();
  const file = process.env.GEMINI_KEY_FILE;
  if (!file) return null;
  const line = fs.readFileSync(file, 'utf8').split('\n').find((l) => l.startsWith('GEMINI_API_KEY='));
  return line ? line.slice(15).trim().replace(/^["']|["']$/g, '') : null;
}

const duration = (file) => parseFloat(run('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', file]));

async function geminiTts(text, file) {
  const key = geminiKey();
  if (!key) throw new Error('Gemini TTS 키가 없습니다: GEMINI_API_KEY 또는 GEMINI_KEY_FILE을 설정하세요 (시제품 음성은 TTS_PROVIDER=edge)');
  for (let attempt = 1; ; attempt++) {
    const res = await fetch('https://generativelanguage.googleapis.com/v1beta/interactions', {
      method: 'POST',
      headers: { 'x-goog-api-key': key, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model: GEMINI_TTS_MODEL,
        input: [{ type: 'user_input', content: [{ type: 'text', text, ...(GEMINI_TTS_STYLE && GEMINI_TTS_STYLE !== 'none' ? { annotations: [{ type: 'speech_metadata', style: GEMINI_TTS_STYLE }] } : {}) }] }],
        response_format: { type: 'audio' },
        generation_config: { speech_config: [{ voice: GEMINI_TTS_VOICE }] },
        store: false,
      }),
    });
    const data = await res.json().catch(() => ({}));
    const audio = (data.steps || []).flatMap((st) => (st.type === 'model_output' ? st.content || [] : [])).filter((c) => c.type === 'audio' && c.data).at(-1);
    if (res.ok && audio) {
      const mime = String(audio.mime_type || audio.mimeType || '').toLowerCase();
      const raw = Buffer.from(audio.data, 'base64');
      const src = `${file}.src`;
      fs.writeFileSync(src, raw);
      // 헤더 없는 PCM이면 형식을 알려 주고, 앞뒤 무음은 잘라 장면 사이 간격을 일정하게 한다
      const input = /l16|pcm/.test(mime) ? ['-f', 's16le', '-ar', String(audio.sample_rate || /rate=(\d+)/.exec(mime)?.[1] || 24000), '-ac', '1', '-i', src] : ['-i', src];
      const trim = 'silenceremove=start_periods=1:start_threshold=-45dB:start_silence=0.05,areverse,silenceremove=start_periods=1:start_threshold=-45dB:start_silence=0.08,areverse';
      run('ffmpeg', ['-y', '-loglevel', 'error', ...input, '-af', trim, '-ar', '44100', '-ac', '1', '-b:a', '192k', file]);
      fs.rmSync(src, { force: true });
      return duration(file);
    }
    if (attempt >= 3) throw new Error(`Gemini TTS 실패 ${res.status}: ${JSON.stringify(data).slice(0, 300)}`);
    await new Promise((r) => setTimeout(r, 1500 * attempt));
  }
}

export async function tts(text, file, voice, rate) {
  if ((process.env.TTS_PROVIDER || 'gemini') === 'gemini') return geminiTts(text, file);
  run('uvx', ['edge-tts', '--voice', voice, `--rate=${rate}`, '--text', text, '--write-media', file]);
  return duration(file);
}

export async function makeShort(scriptPath, { voice = 'ko-KR-SunHiNeural', rate = '+15%', bgm = null, outDir = path.join(root, 'out', 'shorts') } = {}) {
  const script = JSON.parse(fs.readFileSync(scriptPath, 'utf8'));
  const problems = lintScript(script);
  if (problems.length) throw new Error(`대본 검사 실패 (${script.id}):\n- ${problems.join('\n- ')}`);
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), `short-${script.id}-`));
  fs.mkdirSync(outDir, { recursive: true });

  // 1) 장면별 음성
  let t = 0, prevEmoji = null;
  const scenes = [];
  for (const [i, sc] of script.scenes.entries()) {
    const audio = path.join(tmp, `s${i}.mp3`);
    const rawAudio = path.join(tmp, `r${i}.mp3`);
    await tts(sc.say, rawAudio, script.voice || voice, script.rate || rate);
    // 앞뒤 무음을 잘라 장면 사이가 끊겨 들리지 않게 (끝에 0.05초만 남김)
    run('ffmpeg', ['-y', '-loglevel', 'error', '-i', rawAudio, '-af',
      'silenceremove=start_periods=1:start_threshold=-45dB,areverse,silenceremove=start_periods=1:start_threshold=-45dB,areverse,apad=pad_dur=0.05', audio]);
    const dur = duration(audio);
    const emoji = sc.emoji || prevEmoji || script.emoji || '✨';
    const scene = { kind: sc.kind || 'body', show: sc.show || sc.say, img: sc.img ? pathToFileURL(path.resolve(root, sc.img)).href : null, full: !!sc.full, me: sc.me || null, emoji, emojiChanged: emoji !== prevEmoji, start: t, dur, gap: GAP, audio };
    prevEmoji = emoji; t += dur + GAP;
    scenes.push(scene);
  }
  const total = t - GAP + TAIL;
  const timeline = { tag: script.tag || '2027 신년운세', brand: BRAND, total, seed: script.seed || 7, scenes };

  // 2) 프레임 렌더 → ffmpeg 파이프
  const out = path.join(outDir, `${script.id}.mp4`);
  const audioInputs = scenes.flatMap((s) => ['-i', s.audio]);
  const delays = scenes.map((s, i) => `[${i + 1}:a]adelay=${Math.round(s.start * 1000)}:all=1[a${i}]`).join(';');
  let mix = `${delays};${scenes.map((_, i) => `[a${i}]`).join('')}amix=inputs=${scenes.length}:normalize=0,apad[voice]`;
  let amap = '[voice]';
  const extra = [];
  if (bgm) {
    extra.push('-stream_loop', '-1', '-i', bgm);
    mix += `;[${scenes.length + 1}:a]volume=0.12[bg];[voice][bg]amix=inputs=2:normalize=0[mixed]`;
    amap = '[mixed]';
  }
  mix += `;${amap}loudnorm=I=-14:TP=-1.5:LRA=11[aout]`;
  const ff = spawn('ffmpeg', [
    '-y', '-loglevel', 'error', '-f', 'image2pipe', '-framerate', String(FPS), '-c:v', 'mjpeg', '-i', '-',
    ...audioInputs, ...extra, '-filter_complex', mix, '-map', '0:v', '-map', '[aout]',
    '-c:v', 'libx264', '-preset', 'medium', '-crf', '18', '-pix_fmt', 'yuv420p', '-r', String(FPS),
    '-c:a', 'aac', '-b:a', '160k', '-ar', '44100', '-t', total.toFixed(3), '-movflags', '+faststart', out,
  ], { stdio: ['pipe', 'inherit', 'pipe'] });
  let ffErr = ''; ff.stderr.on('data', (d) => { ffErr += d; });
  const ffDone = new Promise((res, rej) => ff.on('close', (code) => (code === 0 ? res() : rej(new Error(`ffmpeg 실패: ${ffErr.slice(-600)}`)))));

  const browser = await puppeteer.launch({ executablePath: CHROME, headless: true, args: ['--hide-scrollbars', '--force-color-profile=srgb'] });
  try {
    const page = await browser.newPage();
    await page.setViewport({ width: 1080, height: 1920, deviceScaleFactor: 1 });
    await page.goto(pathToFileURL(path.join(here, 'template.html')).href);
    await page.evaluate((tl) => window.setup(tl), timeline);
    const frames = Math.ceil(total * FPS);
    const thumbAt = Math.min(frames - 1, Math.round((scenes[0].dur - 0.05) * FPS));
    for (let f = 0; f < frames; f++) {
      await page.evaluate((time) => window.renderAt(time), f / FPS);
      const buf = await page.screenshot({ type: 'jpeg', quality: 93, optimizeForSpeed: true });
      if (f === thumbAt) fs.writeFileSync(path.join(outDir, `${script.id}.jpg`), buf);
      if (!ff.stdin.write(buf)) await new Promise((r) => ff.stdin.once('drain', r));
    }
  } finally {
    await browser.close();
    ff.stdin.end();
  }
  await ffDone;

  if (script.cover) fs.copyFileSync(path.resolve(root, script.cover), path.join(outDir, `${script.id}.jpg`));
  // 3) 업로드용 메타데이터
  const meta = {
    id: script.id, file: out, seconds: Math.round(total * 10) / 10,
    title: script.title, description: script.description, hashtags: script.hashtags,
    caption: `${script.description}\n\n${(script.hashtags || []).join(' ')}`,
  };
  fs.writeFileSync(path.join(outDir, `${script.id}.meta.json`), JSON.stringify(meta, null, 1));
  fs.rmSync(tmp, { recursive: true, force: true });
  return meta;
}

if (process.argv[1] && fileURLToPath(import.meta.url) === fs.realpathSync(process.argv[1])) {
  const [scriptPath, ...rest] = process.argv.slice(2);
  const opt = (name) => { const i = rest.indexOf(`--${name}`); return i >= 0 ? rest[i + 1] : undefined; };
  const t0 = Date.now();
  const meta = await makeShort(path.resolve(scriptPath), { voice: opt('voice'), rate: opt('rate'), bgm: opt('bgm') });
  console.log(`완료: ${meta.file} (${meta.seconds}초 영상, 제작 ${Math.round((Date.now() - t0) / 1000)}초)`);
}
