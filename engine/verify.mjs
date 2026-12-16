// 엔진 자체 검증: (1) 알려진 사주 (2) 율리우스일 공식과 일주 대조 (3) 연주 60갑자 대조
import { computeSaju, STEMS, BRANCHES } from './saju.mjs';
let fail = 0;
const check = (label, i, expect) => {
  const r = computeSaju({ gender: 'F', ...i });
  const got = ['year', 'month', 'day', 'hour'].map((k) => r.pillars[k]?.hanja ?? '--').join(' ');
  if (got !== expect) { fail++; console.log(`FAIL ${label}: ${got} (기대 ${expect})`); } else console.log(`OK   ${label}: ${got}`);
};
check('2000-01-01 12:00', { year: 2000, month: 1, day: 1, hour: 12 }, '己卯 丙子 戊午 戊午');
check('2024 입춘 직전 17:00', { year: 2024, month: 2, day: 4, hour: 17 }, '癸卯 乙丑 戊戌 庚申');
check('2024 입춘 직후 17:40', { year: 2024, month: 2, day: 4, hour: 17, minute: 40 }, '甲辰 丙寅 戊戌 辛酉');
check('1988 서머타임 정오→사시', { year: 1988, month: 7, day: 1, hour: 12 }, '戊辰 戊午 丁巳 乙巳');
check('23:40 자시→다음날 일진', { year: 1990, month: 5, day: 15, hour: 23, minute: 40 }, '庚午 辛巳 辛巳 戊子');
check('음력 1990-01-01(=양력 1/27)', { year: 1990, month: 1, day: 1, hour: 12, calendar: 'lunar' }, '己巳 丁丑 壬辰 丙午');

const jdn = (y, m, d) => { const a = Math.floor((14 - m) / 12), yy = y + 4800 - a, mm = m + 12 * a - 3;
  return d + Math.floor((153 * mm + 2) / 5) + 365 * yy + Math.floor(yy / 4) - Math.floor(yy / 100) + Math.floor(yy / 400) - 32045; };
let n = 0, bad = 0;
for (let k = 0; k < 3000; k++) {
  const y = 1930 + Math.floor(Math.random() * 90), m = 1 + Math.floor(Math.random() * 12), d = 1 + Math.floor(Math.random() * 28);
  const r = computeSaju({ year: y, month: m, day: d, hour: 12, gender: 'M' });
  const idx = (jdn(y, m, d) + 49) % 60;
  const day = STEMS[idx % 10] + BRANCHES[idx % 12];
  const yi = ((m > 2 || (m === 2 && d > 5) ? y : m === 1 || d < 3 ? y - 1 : null));
  const yr = yi === null ? null : STEMS[(yi - 4) % 10] + BRANCHES[(yi - 4) % 12];
  n++;
  if (r.pillars.day.hanja !== day || (yr && r.pillars.year.hanja !== yr)) { bad++; if (bad < 5) console.log('불일치', y, m, d, r.pillars.day.hanja, day, r.pillars.year.hanja, yr); }
}
console.log(`무작위 ${n}건 일주·연주 대조: 불일치 ${bad}건`);
process.exit(fail || bad ? 1 : 0);
