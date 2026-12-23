// 인스타 릴스 성적 읽기. 화면에 보이는 숫자만 읽는다(비공개 API는 쓰지 않는다). 크롬 도구의 javascript_tool 로 돌린다.
//   준비) instagram.com 어느 화면에서든 이 파일 내용을 localStorage.tmp_ig 에 넣는다. 화면을 옮겨도 남아 있어서 아래처럼 한 줄로 부른다.
//   1) https://www.instagram.com/nalsaju.2027/reels/        await new Function(localStorage.getItem('tmp_ig') + ';return igList(12)')()   → 최근 릴스의 올린 시각·조회수·인사이트 번호
//   2) https://www.instagram.com/insights/media/<번호>/      await new Function(localStorage.getItem('tmp_ig') + ';return igRead()')()      → 조회·본 사람·좋아요·댓글·저장·공유·프로필 활동·팔로우
//   3) https://www.instagram.com/accounts/insights/?timeframe=7 (30도 됨)   같은 igRead()   → 계정 전체의 프로필 방문·링크 누름
//   끝) localStorage.removeItem('tmp_ig')
const W = (ms) => new Promise((r) => setTimeout(r, ms));
const text = () => document.body.innerText.replace(/\n+/g, ' | ');
// 릴스 주소 코드(예: DhKzLHoSW_N)는 인사이트 번호를 64진수로 적은 것이고, 번호 앞부분에 올린 시각이 들어 있다.
const igId = (code) => [...code].reduce((n, c) => n * 64n + BigInt('ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_'.indexOf(c)), 0n);
async function igList(n = 12) {
  let a = []; for (let i = 0; i < 15; i++) { a = [...document.querySelectorAll('a[href*="/reel/"]')].filter((x) => /\d/.test(x.innerText)); if (a.length >= n) break; if (i > 4) window.scrollTo(0, 9999); await W(800); }
  return a.slice(0, n).map((x) => { const id = igId(x.getAttribute('href').split('/').filter(Boolean).pop()); return new Date(Number((id >> 23n) + 1314220021721n)).toLocaleString('ko-KR', { timeZone: 'Asia/Seoul', month: 'numeric', day: 'numeric', hour: '2-digit', minute: '2-digit', hour12: false }) + ' 조회 ' + x.innerText.trim() + ' 번호 ' + id; }).join('\n');
}
async function igRead() {
  let t = ''; for (let i = 0; i < 16; i++) { t = text(); if (/Profile activity/.test(t)) { await W(500); t = text(); break; } await W(700); }
  if (!/Profile activity/.test(t)) return '인사이트가 안 보임: ' + t.slice(0, 200);
  const g = (l) => (t.match(new RegExp('\\| ' + l + ' \\| ([\\d.,]+[KM]?)(?= \\||$)')) || [])[1];
  const L = { 조회: 'Views', '본 사람': 'Viewers', 좋아요: 'Likes', 댓글: 'Comments', 저장: 'Saves', 공유: 'Shares', '반응한 사람': 'Accounts engaged', '프로필 방문': 'Profile visits', '링크 누름': 'External link taps', 팔로우: 'Follows' }, o = [];
  for (const [k, l] of Object.entries(L)) { const v = g(l); if (v !== undefined) o.push(k + ' ' + v); }
  o.push('프로필 활동 ' + (g('Profile activity') ?? (t.match(/\| Profile \| ([\d.,]+) \| Profile activity/) || [])[1] ?? '?'));
  return o.join(', ');
}
