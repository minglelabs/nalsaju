// 인스타 릴스 성적 읽기. 화면에 보이는 숫자만 읽는다(비공개 API는 쓰지 않는다). 크롬 도구의 javascript_tool 로 돌린다.
// 2026-12-25부터 인스타 화면이 문자열 실행(new Function, eval)을 막는다. localStorage에 저장해 두고 부르지 말고, 아래 묶음 { … }을 화면마다 그대로 붙여 보낸다.
// (예전 igList = 묶음 ①, igRead = 묶음 ②. 12/25 02시에 실제 화면에서 확인함)
// "Tab … not in group"이 나면 다른 세션이 같은 크롬을 쓰는 중이다. select_browser → tabs_context_mcp → 같은 묶음을 다시 보내고, 세 번 안 되면 1~2분 쉰다.
//
// ① https://www.instagram.com/nalsaju.2027/reels/ 에서: 최근 릴스의 올린 시각 · 조회수 · 인사이트 번호
//    릴스 주소 코드(예: DhKzLHoSW_N)는 인사이트 번호를 64진수로 적은 것이고, 번호 앞부분에 올린 시각이 들어 있다.
{
  const N = 12, AB = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_'; let a = [];
  for (let i = 0; i < 15 && a.length < N; i++) { a = [...document.querySelectorAll('a[href*="/reel/"]')].filter((x) => /\d/.test(x.innerText)); if (i > 4) scrollTo(0, 9999); await new Promise((r) => setTimeout(r, 800)); }
  a.slice(0, N).map((x) => { const id = [...x.getAttribute('href').split('/').filter(Boolean).pop()].reduce((n, c) => n * 64n + BigInt(AB.indexOf(c)), 0n); return new Date(Number((id >> 23n) + 1314220021721n)).toLocaleString('ko-KR', { timeZone: 'Asia/Seoul', month: 'numeric', day: 'numeric', hour: '2-digit', minute: '2-digit', hour12: false }) + ' 조회 ' + x.innerText.trim() + ' 번호 ' + id; }).join('\n');
}
// ② https://www.instagram.com/insights/media/<번호>/ 에서: 조회 · 본 사람 · 좋아요 · 댓글 · 저장 · 공유 · 프로필 활동 · 팔로우
//    계정 전체(프로필 방문 · 링크 누름)는 https://www.instagram.com/accounts/insights/?timeframe=7 (30도 됨)에서 같은 묶음
{
  const T = () => document.body.innerText.replace(/\n+/g, ' | '), W = (ms) => new Promise((r) => setTimeout(r, ms));
  for (let i = 0; i < 16 && !/Profile activity/.test(T()); i++) await W(700); await W(600); const t = T();
  ['Views', 'Viewers', 'Likes', 'Comments', 'Saves', 'Shares', 'Accounts engaged', 'Profile visits', 'External link taps', 'Follows', 'Profile activity'].map((l) => l + ' ' + ((t.match(new RegExp('\\| ' + l + ' \\| ([\\d.,]+[KM]?)(?= \\||$)')) || [])[1] ?? '-')).join(', ') + (/Profile activity/.test(t) ? '' : ' (안 보임: ' + t.slice(0, 160) + ')');
}
