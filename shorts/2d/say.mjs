// 내레이션 발음 검사: 목소리 파일만 보통 속도와 0.7배속으로 들려주고 소리 나는 대로 받아 적게 한다.
//   GEMINI_KEY_FILE=... node shorts/2d/say.mjs <mp3 ...>
// "이천이십칠년"이 "이천십칠년"으로 들리지 않는지 볼 때 쓴다. 둘 중 고르라는 객관식이나 음악이 섞인 완성본 받아쓰기는 틀린 것도 맞다고 하니 믿지 않는다.
import fs from 'node:fs'; import { execFileSync } from 'node:child_process';
const key = fs.readFileSync(process.env.GEMINI_KEY_FILE, 'utf8').split('\n').find((l) => l.startsWith('GEMINI_API_KEY=')).slice(15).trim().replace(/^["']|["']$/g, ''), M = process.env.GEMINI_LISTEN || 'gemini-3.8-flash';
const Q = '들리는 말을 소리 나는 그대로 한글로만 적으세요. 숫자나 아라비아 숫자로 바꾸지 말고 "이천이십…년"처럼 한 글자씩 적으세요. 문맥으로 고치지 마세요.';
await Promise.all(process.argv.slice(2).flatMap((f) => [1, .7].map(async (sp) => {
  const b = execFileSync('ffmpeg', ['-v', 'error', '-i', f, '-af', `atempo=${sp}`, '-ac', '1', '-b:a', '128k', '-f', 'mp3', '-'], { maxBuffer: 1 << 26 });
  const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${M}:generateContent`, { method: 'POST', headers: { 'content-type': 'application/json', 'x-goog-api-key': key }, body: JSON.stringify({ contents: [{ parts: [{ inlineData: { mimeType: 'audio/mp3', data: b.toString('base64') } }, { text: Q }] }], generationConfig: { temperature: 0 } }) }), j = await r.json();
  console.log(f.split('/').pop(), `${sp}배속`, (j.candidates?.[0]?.content?.parts?.map((p) => p.text).join('') || JSON.stringify(j.error)).trim().slice(0, 200));
})));
