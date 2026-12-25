// 릴스 시간표. 장면마다 말이 있는 릴스(voice.json의 mid)는 그 말의 길이가 장면 길이를 정하고, 나머지는 장면마다 같은 길이(beat)다.
const half = (x) => Math.ceil(x * 2 - 1e-6) / 2; // 음악 박자(0.5초)에 맞춰 올림
export const LEAD = .12, REST = .38; // 장면이 바뀌고 말이 나오기까지, 말이 끝나고 다음 장면까지
export function timing(I, v) {
  const T0 = I.lead || half(v.say + .22 + (I.hold || 0)), at = [T0];
  for (let i = 0; i < I.n; i++) at.push(at[i] + (v.mid ? half(v.mid[i].len + LEAD + REST) : I.beat));
  const T1 = at[I.n], close = T1 + .35;
  return { T0, T1, at, n: I.n, beat: (T1 - T0) / I.n, close, total: half(close + v.close + (I.tail || .75)), bar: I.bar || 1 };
}
export const voices = (v, T) => [[v.sayf, .10], ...(v.mid || []).map((m, i) => [m.f, T.at[i] + LEAD]), [v.closef, T.close]];
