// 인스타 웹 예약을 화면 조작으로 돕는 스크립트(2026-12-24에 22편 예약하며 쓴 것). instagram.com/scheduled_content 화면에서만 쓴다. 비공개 API는 쓰지 않는다.
//
// 준비: 2026-12-25부터 인스타 화면이 문자열 실행(new Function, eval)을 막는다. 아래 함수 정의를 javascript_tool로 두세 번에 나눠 그대로 보낸다(화면을 새로 부르면 사라지니 다시 보낸다). 캡션은 sessionStorage.nsj = {id: 캡션}.
//   다른 세션이 같은 크롬을 쓰면 긴 코드를 보내는 사이 자리를 빼앗겨 "Tab … not in group"이 난다. 매번 select_browser → tabs_context_mcp → 2KB 이하 코드로 보내고, 안 되면 1~2분 뒤에 다시.
// 한 편 순서(한 번에 한 편씩. 업로드 도구가 묶음 하나에 10.4MB까지만 받는다 → up.sh 사본을 쓴다):
//   1) nQ = [[id, 'Dec'|'Jan', 일, 시(오후 1~12), 분], ...]  (분을 안 쓰면 30. 12 = 낮 12:30, 8 = 저녁 8:30, 10, '00' = 밤 10:00. 오전은 맨 뒤에 'AM': 10, '00', 'AM')
//   2) nBt('Schedule content').click() → 파일 칸(file-input)에 up/<id>.mp4 올리기 → 5초 기다림
//   3) await nA(id) → await nS() → 화면을 찍어 그림과 페이스북 공유 꺼짐을 눈으로 확인
//   4) await nC() → await nE()  (아직 'Scheduling'이라고 나오면 nE()만 다시. "예약됨"이 뜰 때까지 화면을 옮기지 말 것. 옮기면 캡션이 빠져 보인다)
//   5) 다 끝나면 화면을 새로 불러와 await nList() 로 개수와 표지를 센다. 표지 없음이 있으면 그 편은 다시 올리고 깨진 예약을 지운다(12/25 12:30 편이 그랬다).
// 끝나면 sessionStorage.nsj 를 지우고 탭을 닫는다.
window.nW = (ms) => new Promise((r) => setTimeout(r, ms));
window.nBt = (t) => [...document.querySelectorAll('[role=button],button')].find((b) => b.innerText.trim() === t);
window.nL = (b) => b.getAttribute('aria-label') || b.querySelector('svg')?.getAttribute('aria-label');
window.nLb = (n) => [...document.querySelectorAll('[role=button],button')].find((b) => nL(b) === n);
window.nIn = (l) => document.querySelector('input[aria-label="' + l + '"]');
window.nTm = () => { const d = [...document.querySelectorAll('div[role=dialog]')].find((d) => /New reel/.test(d.innerText)); return d ? d.innerText.replace(/\s+/g, ' ') : ''; };

// 자르기 '원본' → 표지 단계 → 캡션 붙여넣기. 표지가 만들어질 시간을 넉넉히 준다.
window.nA = async (id) => {
  const cap = JSON.parse(sessionStorage.getItem('nsj'))[id];
  for (let i = 0; i < 20 && !document.querySelector('svg[aria-label="Select crop"]'); i++) { const ok = nBt('OK'); if (ok) ok.click(); await nW(700); }
  await nW(2500); document.querySelector('svg[aria-label="Select crop"]').closest('button,[role=button]').click(); await nW(1000);
  [...document.querySelectorAll('[role=button],button')].find((b) => /^Original/.test(b.innerText.trim())).click(); await nW(1500);
  nBt('Next').click(); await nW(5000); nBt('Next').click(); await nW(3500);
  const box = document.querySelector('div[role=dialog] div[contenteditable=true][aria-label]'); box.focus();
  const dt = new DataTransfer(); dt.setData('text/plain', cap); box.dispatchEvent(new ClipboardEvent('paste', { clipboardData: dt, bubbles: true, cancelable: true })); await nW(900);
  return cap.length + '/' + box.innerText.length;
};

// 시각 칸은 글자를 하나씩 눌러야 받는다.
window.nK = async (v) => {
  const e = document.activeElement;
  for (const ch of v) {
    const dg = /\d/.test(ch);
    e.dispatchEvent(new KeyboardEvent('keydown', { key: ch, code: (dg ? 'Digit' : 'Key') + ch, keyCode: ch.charCodeAt(0), which: ch.charCodeAt(0), bubbles: true, cancelable: true }));
    document.execCommand('insertText', false, ch); e.dispatchEvent(new KeyboardEvent('keyup', { key: ch, bubbles: true })); await nW(250);
  }
  await nW(400); return e.value;
};

// 날짜와 시각 넣기. 달력은 이번 달에서 열리므로 다음 달이면 한 번 넘긴다.
window.nS = async () => {
  const [id, mon, day, h, m = '30', ap = 'PM'] = nQ[0], now = new Date().toLocaleString('en-US', { month: 'short' });
  [...document.querySelectorAll('div[role=dialog] [role=button]')].find((b) => /^\w{3}, \w{3} \d+, 20\d\d$/.test(b.innerText.trim())).click(); await nW(1200);
  if (mon !== now) {
    nLb('Next month').click(); await nW(1000);
    const all = [...document.querySelectorAll('[role=button],button')], i = all.findIndex((b) => nL(b) === 'Next month'); all.slice(i + 1).find((e) => e.innerText.trim() === String(day)).click();
  } else { const c = [...document.querySelectorAll('[role=button],button,[role=gridcell],td')].filter((e) => e.innerText.trim() === String(day)); c[c.length - 1].click(); }
  await nW(1000); nIn('Hours').focus(); await nK(String(h).padStart(2, '0')); nIn('Minutes').focus(); await nK(m);
  if (!new RegExp('Time \\d+ ?: ?\\d+ ?' + ap).test(nTm())) { nIn('AM PM').focus(); await nK(ap[0]); }
  return id + ' ' + (nTm().match(/Date.{0,60}/) || [''])[0];
};

// 날짜·시각·캡션·AI 라벨 꺼짐·예약 켜짐이 모두 맞을 때만 예약을 누른다. 하나라도 다르면 멈춘다.
window.nC = async () => {
  const [id, mon, day, h, m = '30', ap = 'PM'] = nQ[0], dl = [...document.querySelectorAll('div[role=dialog]')].find((d) => /New reel/.test(d.innerText)), tx = nTm(), cap = JSON.parse(sessionStorage.getItem('nsj'))[id], box = dl.querySelector('div[contenteditable=true][aria-label]').innerText;
  const n = new Date(), y = n.getFullYear() + (mon === 'Jan' && n.getMonth() === 11 ? 1 : 0);
  const ck = { date: tx.includes(mon + ' ' + day + ', ' + y), time: new RegExp('Time 0?' + h + ' ?: ?' + m + ' ?' + ap).test(tx), head: box.startsWith(cap.slice(0, 14)), len: Math.abs(box.length - cap.length) < 8, ai: !nIn('Add AI label').checked, sch: nIn('Schedule content').checked };
  if (Object.values(ck).includes(false)) throw Error('BAD ' + JSON.stringify(ck));
  nBt('Schedule').click(); nQ.shift(); await nW(1500); return id + ' OK ' + mon + ' ' + day + ' ' + h + ':' + m + ' ' + ap;
};

// "예약됨"이 뜰 때까지 기다렸다가 창을 닫는다.
window.nE = async () => {
  let t = ''; for (let i = 0; i < 25; i++) { t = [...document.querySelectorAll('div[role=dialog]')].map((d) => d.innerText.replace(/\s+/g, ' ').slice(0, 90)).join('|'); if (/has been scheduled/i.test(t) && !/New reel/.test(t)) break; await nW(1000); }
  if (!/has been scheduled/i.test(t)) throw Error('not scheduled: ' + t);
  document.querySelector('svg[aria-label="Close"]')?.closest('[role=button],button')?.click(); await nW(1200); return 'scheduled';
};

// 이번 주부터 n주 동안의 예약을 센다: "6개(표지 6)" 처럼 두 수가 같아야 정상.
window.nTl = () => [...document.querySelectorAll('main [role=button]')].filter((b) => /\d+:\d\d [AP]M\s*$/.test(b.innerText) && b.innerText.length > 20 && b.innerText.length < 400 && b.getBoundingClientRect().width < 200);
window.nList = async (n = 3) => {
  const o = []; for (let i = 0; i < n; i++) { if (i) { nLb('Next week').click(); await nW(5000); } const l = nTl(); o.push(l.length + '개(표지 ' + l.filter((b) => b.querySelector('img')?.naturalWidth > 100).length + ') ' + l.map((b) => b.innerText.trim().split('\n').pop() + ' ' + b.innerText.replace(/\s+/g, ' ').slice(0, 18)).join(' · ')); }
  return o.join('\n');
};
