// 이용 통계: 사람들이 어느 단계까지 왔는지 숫자만 센다.
// 보내는 것: 페이지 종류(나·둘·가족·반려동물), 단계, 유입 채널(ref), 휴대폰/PC, 앱 안 브라우저 종류,
//           탭을 닫으면 사라지는 임의 번호(같은 사람이 여러 번 눌러도 한 번으로 세려고).
// 이름·생년월일·이메일 같은 입력값은 보내지 않는다.
(() => {
  const VARIANT = { '/': 'single', '/index.html': 'single', '/couple': 'couple', '/couple.html': 'couple', '/family': 'family', '/family.html': 'family', '/pet': 'pet', '/pet.html': 'pet', '/kid': 'kid', '/kid.html': 'kid' };
  // 페이지만 열어도 세는 단계 (결제 성공은 확인이 끝난 뒤 pay-success.html이 직접 보낸다)
  const STEP_BY_PATH = { '/checkout': 'checkout', '/checkout.html': 'checkout', '/pay-fail': 'pay_fail', '/pay-fail.html': 'pay_fail', '/sample': 'sample', '/sample.html': 'sample' };
  const path = location.pathname;
  if (/^\/2027(\/|$)/.test(path)) VARIANT[path] = 'seo'; // 띠별 운세 검색 페이지
  const ss = (k, v) => { try { if (v === undefined) return sessionStorage.getItem(k); sessionStorage.setItem(k, v); } catch {} return v; };

  let sid = ss('nalsaju.sid');
  if (!sid || !/^[a-z0-9]{6,16}$/.test(sid)) sid = ss('nalsaju.sid', (Math.random().toString(36).slice(2) + '0000000000').slice(0, 10));
  if (VARIANT[path]) ss('nalsaju.v', VARIANT[path]);
  // 결제 화면은 어느 페이지에서 왔는지 이어받는다
  const page = VARIANT[path] || ss('nalsaju.v') || (STEP_BY_PATH[path] === 'sample' ? 'single' : 'unknown');
  const ref = (() => {
    const q = new URLSearchParams(location.search).get('ref');
    try { if (q && !localStorage.getItem('ref')) localStorage.setItem('ref', q); return localStorage.getItem('ref') || q || ''; } catch { return q || ''; }
  })();
  const ua = navigator.userAgent;
  const dev = /Mobi|Android|iPhone|iPad/i.test(ua) ? 'm' : 'd';
  const app = /Instagram/i.test(ua) ? 'ig' : /Barcelona/i.test(ua) ? 'threads' : /FBAN|FBAV|FB_IAB/i.test(ua) ? 'fb'
    : /KAKAOTALK/i.test(ua) ? 'kakao' : /NAVER/i.test(ua) ? 'naver' : /\bLine\//i.test(ua) ? 'line' : /YouTube/i.test(ua) ? 'yt' : '';

  const sent = new Set();
  function ev(step, x = '') {
    const key = step + '|' + x;
    if (sent.has(key)) return; // 한 화면에서 같은 단계는 한 번만
    sent.add(key);
    const body = JSON.stringify({ p: page, s: step, r: ref, sid, d: dev, a: app, x });
    try { if (navigator.sendBeacon && navigator.sendBeacon('/api/e', new Blob([body], { type: 'application/json' }))) return; } catch {}
    fetch('/api/e', { method: 'POST', body, headers: { 'content-type': 'application/json' }, keepalive: true }).catch(() => {});
  }
  window.Track = { ev };

  if (VARIANT[path]) ev('view');
  else if (STEP_BY_PATH[path]) ev(STEP_BY_PATH[path]);

  // 네 페이지 공통 구조(#teaser, #buy-card, #buy)에 자동으로 붙인다
  const hook = () => {
    const by = (id) => document.getElementById(id);
    by('teaser')?.addEventListener('click', () => ev('teaser'), true);
    by('buy')?.addEventListener('click', () => ev('buy_click'), true);
    // 가격 안내(결과 중간)와 결제 카드를 절반 넘게 본 사람
    for (const [id, step] of [['rk-cta', 'offer'], ['buy-card', 'buy_seen']]) {
      const el = by(id);
      if (!el || !('IntersectionObserver' in window)) continue;
      const io = new IntersectionObserver((es) => { if (es.some((e) => e.isIntersecting)) { ev(step); io.disconnect(); } }, { threshold: 0.5 });
      io.observe(el);
    }
  };
  // 어디까지 보고 나갔는지: 화면이 가려질 때(뒤로 가기, 앱 전환) 가장 깊이 본 자리 이름을 보낸다. 돌아와서 더 내려가면 한 번 더 간다
  // (순위 링크로 온 사람은 순서가 조금 달라서, 번호가 아니라 화면에 놓인 순서로 가장 아래를 고른다)
  const PLACE = { now: 'now', yr: 'yr', 'rk-cta': 'cta', me: 'me', teaser: 'teaser', 'buy-card': 'buy', rk: 'rk', 'share-card': 'card', 'r-pillars': 'saju' };
  let deep = null;
  const look = () => { for (const id in PLACE) { const el = document.getElementById(id), r = el && el.getBoundingClientRect(); if (r && r.height && r.top < innerHeight * .6 && (!deep || deep.compareDocumentPosition(el) & 4)) deep = el; } };
  addEventListener('scroll', look, { passive: true });
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden' && VARIANT[path] === 'single') { look(); ev('leave', deep ? PLACE[deep.id] : 'top'); } });
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', hook); else hook();
})();
