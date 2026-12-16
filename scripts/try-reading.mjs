// 무료 맞춤 풀이 시험: 생년월일 몇 개로 /api/reading을 불러 결과를 본다 (fresh=1이면 저장본 무시)
import { readFileSync } from 'node:fs';
import { computeSaju } from '../engine/saju.mjs';
export const toReadingBody = (s, g) => ({
  p: ['year', 'month', 'day', 'hour'].map((k) => s.pillars[k]?.hanja ?? null), g,
  du: s.daeun?.current ? { gz: s.daeun.current.hanja, a: s.daeun.current.startAge, y: s.daeun.current.startYear } : null,
});
const key = readFileSync(new URL('../.admin-key', import.meta.url), 'utf8').trim();
const people = (process.argv[2] || '19940315F,19880701M,20011130F,19750102M').split(',');
await Promise.all(people.map(async (t) => {
  const [y, m, d, g] = [+t.slice(0, 4), +t.slice(4, 6), +t.slice(6, 8), t[8] || 'F'];
  const s = computeSaju({ year: y, month: m, day: d, hour: null, minute: 0, gender: g, calendar: 'solar' });
  const t0 = Date.now();
  const r = await fetch('https://saju.minglelabs.app/api/reading?fresh=1', { method: 'POST', headers: { 'content-type': 'application/json', authorization: `Bearer ${key}` }, body: JSON.stringify(toReadingBody(s, g)) });
  const j = await r.json();
  console.log(`\n===== ${t} (${s.dayMaster.ko}${s.dayMaster.element}, ${((Date.now() - t0) / 1000).toFixed(1)}s) =====`);
  if (!j.reading) return console.log(j);
  const x = j.reading;
  console.log(`팩폭: ${x.roast}`); console.log(`【${x.headline}】`);
  for (const tr of x.traits) console.log(`· ${tr.title}: ${tr.body}`);
  console.log(`요즘: ${x.now}`);
  console.log(`2027 ${x.year.title}: ${x.year.body}`);
  console.log(`→ ${x.hook}`);
}));
