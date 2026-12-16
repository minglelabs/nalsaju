// 사용: node engine/cli.mjs 1994-03-15 08:30 F [lunar]   (시간 모르면 '-')
import { computeSaju } from './saju.mjs';
const [date, time, gender = 'F', cal = 'solar'] = process.argv.slice(2);
const [y, m, d] = date.split('-').map(Number);
const [hh, mi] = time && time !== '-' ? time.split(':').map(Number) : [null, 0];
console.log(JSON.stringify(computeSaju({ year: y, month: m, day: d, hour: hh, minute: mi, gender, calendar: cal }), null, 2));
