// 릴스별 목소리 파일(out/tts 캐시)과 길이를 out/3d/voice.json에 모은다. 없는 음성은 새로 만든다(GEMINI_KEY_FILE 필요).
import fs from 'node:fs'; import path from 'node:path'; import crypto from 'node:crypto'; import { execFileSync } from 'node:child_process'; import { fileURLToPath } from 'node:url';
import { MIX } from '../mix-scripts.mjs'; import { SCRIPTS } from '../rank-scripts.mjs';
const root = fs.realpathSync(path.join(path.dirname(fileURLToPath(import.meta.url)), '../../out')), OUT = process.env.R3D_OUT || path.join(root, '3d'), cache = process.env.R3D_TTS || path.join(root, 'tts'); fs.mkdirSync(OUT, { recursive: true });
const len = (f) => +execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', f]).toString();
async function voice(text) { const f = path.join(cache, crypto.createHash('md5').update(text).digest('hex') + '.mp3'); if (!fs.existsSync(f)) { const { tts } = await import('../make.mjs'); for (let k = 0; ; k++) { try { await tts(text, f + '.tmp.mp3'); fs.renameSync(f + '.tmp.mp3', f); break; } catch (e) { if (k === 2) throw e; await new Promise((r) => setTimeout(r, 8000 * (k + 1))); } } } return f; }
const o = {};
for (const s of [...MIX.map((m) => ({ id: m.id, say: m.say, close: m.close })), ...SCRIPTS.filter((x) => x.kind === 'tier').map((x) => ({ id: x.id, say: x.say, close: x.reveal }))]) { const a = await voice(s.say), b = await voice(s.close); o[s.id] = { say: len(a), close: len(b), sayf: a, closef: b, sayt: s.say, closet: s.close }; }
fs.writeFileSync(path.join(OUT, 'voice.json'), JSON.stringify(o, null, 1)); console.log(Object.entries(o).map(([k, x]) => `${k} ${x.say.toFixed(2)} ${x.close.toFixed(2)}`).join('\n'));
