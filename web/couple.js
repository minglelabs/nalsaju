// 우리 둘의 2027 (couple.html): 두 사람을 이 기기 안에서 계산해 보여 주고, 원하면 둘의 리포트를 산다.
(() => {
  const $ = (id) => document.getElementById(id);
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const EL_COLOR = { 목: '#2F9E63', 화: '#D9483B', 토: '#B98A1F', 금: '#7C8799', 수: '#2B5BB5' };
  const TAG = { '함께 기회': ['#D63A5B', '#FFE3E8'], 평온: ['#5B6478', '#EEF0F4'], 배려: ['#C2410C', '#FDEDE3'] };
  const TONE = { 기회: ['#1F8F5F', '#E7F6EE'], 평온: ['#5B6478', '#EEF0F4'], 주의: ['#C2410C', '#FDEDE3'] };
  const withEul = (w) => w + ((w.charCodeAt(w.length - 1) - 0xAC00) % 28 ? '을' : '를');
  const REF = (() => {
    const q = new URLSearchParams(location.search).get('ref');
    try { if (q && !localStorage.getItem('ref')) localStorage.setItem('ref', q); return localStorage.getItem('ref') || q || ''; } catch { return q || ''; }
  })();

  for (const el of document.querySelectorAll('.birth')) {
    el.addEventListener('input', (e) => {
      const d = e.target.value.replace(/\D/g, '').slice(0, 8);
      e.target.value = d.length > 6 ? `${d.slice(0, 4)}.${d.slice(4, 6)}.${d.slice(6)}` : d.length > 4 ? `${d.slice(0, 4)}.${d.slice(4)}` : d;
    });
  }

  // 지난번 입력을 채운다: '나'는 혼자·가족 화면과 함께 쓰고, 상대는 따로 기억한다
  const fillPerson = (p, v) => {
    if (!v) return;
    Remember.fill($(`${p}-name`), v.name); Remember.fill($(`${p}-birth`), v.birth);
    Remember.pick(`${p}-cal`, v.cal);
    if (!v.notime) Remember.fill($(`${p}-time`), v.time);
  };
  fillPerson('a', Remember.get('me')); fillPerson('b', Remember.get('partner'));
  const syncRemember = Remember.note($('form'), () => $('form').reset());
  const keep = (p, v) => ({ name: v.name, birth: Remember.digits($(`${p}-birth`).value), cal: v.calendar, time: $(`${p}-time`).value });

  function readPerson(p, label) {
    const d = $(`${p}-birth`).value.replace(/\D/g, '');
    const [y, m, day] = [+d.slice(0, 4), +d.slice(4, 6), +d.slice(6, 8)];
    if (d.length !== 8 || y < 1920 || y > 2026 || m < 1 || m > 12 || day < 1 || day > 31) throw Object.assign(new Error(`${label}의 생년월일 8자리를 확인해 주세요. 예: 19940315`), { focus: `${p}-birth` });
    const t = $(`${p}-time`).value;
    const [hour, minute] = t ? t.split(':').map(Number) : [null, 0];
    return {
      year: y, month: m, day, hour, minute, gender: 'F', // 성별은 대운에만 쓰여 커플 풀이에는 영향이 없다
      calendar: document.querySelector(`[name=${p}-cal]:checked`).value, name: $(`${p}-name`).value.trim().slice(0, 10),
    };
  }

  let last = null; // { a, b, c }
  $('form').addEventListener('submit', (e) => {
    e.preventDefault();
    $('err').textContent = '';
    let a, b, c;
    try {
      a = readPerson('a', '나'); b = readPerson('b', '상대');
      c = Saju.computeCouple(a, b);
    } catch (err) {
      $('err').textContent = err.message || '계산할 수 없는 날짜입니다.';
      if (err.focus) $(err.focus).focus();
      return;
    }
    last = { a, b, c };
    Remember.saveMe({ ...keep('a', a), notime: !$('a-time').value });
    Remember.set('partner', keep('b', b));
    syncRemember();
    render(c, a.name, b.name);
    $('result').style.display = 'block';
    window.Track?.ev('calc');
    $('r-title').scrollIntoView({ behavior: 'smooth', block: 'start' });
  });

  function render(c, an, bn) {
    const A = an || '나', B = bn || '상대';
    $('r-title').textContent = an && bn ? `${an} ♥ ${bn}의 2027` : '우리 둘의 2027';
    $('r-temp').textContent = `${c.temperature}℃`;
    $('r-rel-title').textContent = c.relation.title;
    $('r-rel-line').textContent = c.relation.line;
    const pp = (p, who) => `<div style="--c:${EL_COLOR[p.element]}"><b>${esc(who)}</b><strong>'${p.plain}'의 날</strong><small>2027년의 불 = ${esc(p.fireMeans)}</small></div>`;
    $('r-pp').innerHTML = pp(c.a, an ? `${an}님` : '나') + pp(c.b, bn ? `${bn}님` : '상대');
    $('r-rel-desc').textContent = c.relation.desc;
    $('r-chips').innerHTML = [c.life.text.replace(/ \(.*\)/, ''), `${c.a.zodiac} · ${c.b.zodiac}: ${c.zodiac.text}`].map((t) => `<span>${esc(t)}</span>`).join('');
    const strip = (cells) => `<div class="strip">${cells.join('')}</div>`;
    const cellTone = (m, t) => `<span style="color:${TONE[t][0]};background:${TONE[t][1]}">${m.mainMonth.replace('월', '')}</span>`;
    $('r-rows').innerHTML = `<span>${esc(A.slice(0, 4))}</span>${strip(c.months.map((m) => cellTone(m, m.a)))}` +
      `<span>${esc(B.slice(0, 4))}</span>${strip(c.months.map((m) => cellTone(m, m.b)))}` +
      `<span style="color:var(--accent)">둘이</span>${strip(c.months.map((m) => `<span class="${m.tag === '함께 기회' ? 'heart' : ''}" style="${m.tag === '함께 기회' ? '' : `color:${TAG[m.tag][0]};background:${TAG[m.tag][1]}`}">${m.tag === '함께 기회' ? '♥' : m.mainMonth.replace('월', '')}</span>`))}`;
    const bestText = c.best.map((m) => m.mainMonth).join(' · ');
    $('r-pick').innerHTML = `<div><b>둘 다 좋은 달</b><strong>${bestText}</strong><small>여행 · 기념일 잡기 좋은 달</small></div>` +
      `<div class="c"><b>서로 배려할 달</b><strong>${c.care.mainMonth}</strong><small>말 한마디를 더 고르는 달</small></div>`;
    renderShare(c, an, bn, bestText);
    renderTeaser(c, A, B);
  }

  let canvas = null;
  function renderShare(c, an, bn, bestText) {
    canvas = ShareCard.drawCouple({
      a: an, b: bn, title: c.relation.title, temperature: c.temperature, elA: c.a.plain, elB: c.b.plain,
      months: c.months.map((m) => ({ label: m.mainMonth.replace('월', ''), tag: m.tag })), best: bestText, care: c.care.mainMonth,
    });
    $('share-img').src = canvas.toDataURL('image/png');
  }
  $('share-btn').addEventListener('click', async () => {
    if (!canvas) return;
    const r = await ShareCard.share(canvas, { text: '생년월일 두 개로 본 우리 둘의 2027', url: 'https://' + ShareCard.SITE + '/couple?ref=card2', filename: 'nalsaju-2027-couple.png' });
    if (r === 'sheet') $('share-msg').textContent = '이미지를 저장하거나 링크를 보내 보세요.';
  });

  function renderTeaser(c, A, B) {
    const first = c.best[0];
    const body = (name, p) => `<p>${esc(name)}에게 2027년의 불은 ${withEul(p.fireMeans)} 뜻합니다.</p>`;
    $('t-title').textContent = `${A === '나' ? '우리' : `${A} ♥ ${B}`} 둘의 리포트 미리보기`;
    $('t-body').innerHTML = `<div class="t-m"><div class="t-mh"><b>잘 맞는 점</b></div><p class="t-title">${esc(c.relation.title)}</p>${body(A === '나' ? '나' : `${A}님`, c.a)}<p class="blur">두 사람이 같은 방향을 볼 때 특히 힘이 붙습니다. 서로의 다른 점이 오히려 빈자리를 채워 주는 해입니다.</p></div>` +
      `<div class="t-m blur"><div class="t-mh"><b>부딪히기 쉬운 점</b></div><p>${body(B === '상대' ? '상대' : `${B}님`, c.b)}바쁜 달에는 서운함이 쌓이기 쉬우니, 그럴 때 쓰면 좋은 말을 미리 정해 두세요.</p></div>` +
      `<div class="t-m blur"><div class="t-mh"><b>${first.mainMonth}</b><span class="tone" style="color:#D63A5B;background:#FFE3E8">둘 다 좋은 달</span></div><p>함께 새로운 것을 시작하기 좋은 달입니다. 여행이나 기념일을 이 달에 잡아 보세요.</p></div>`;
  }

  function openFull() {
    if (!salesOpen) { $('buy-card').scrollIntoView({ behavior: 'smooth', block: 'start' }); return; }
    $('buy-card').scrollIntoView({ behavior: 'smooth', block: 'start' });
    $('buy-card').classList.remove('flash'); void $('buy-card').offsetWidth; $('buy-card').classList.add('flash');
    const first = ['agree-terms', 'agree-privacy', 'agree-partner'].map($).find((x) => !x.checked);
    if (first) setTimeout(() => first.focus({ preventScroll: true }), 600);
  }
  $('teaser').addEventListener('click', openFull);
  $('teaser').addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openFull(); } });

  let salesOpen = true;
  fetch('/api/config').then((r) => r.json()).then((cfg) => {
    if (cfg.price) for (const id of ['price', 't-price']) $(id).textContent = `${cfg.price.toLocaleString('ko-KR')}원`;
    if (cfg.salesOpen) return;
    salesOpen = false;
    for (const id of ['email', 'concern']) { $(id).style.display = 'none'; document.querySelector(`label[for=${id}]`).style.display = 'none'; }
    document.querySelector('.agree').style.display = 'none';
    $('buy').textContent = '둘의 리포트 곧 오픈해요';
    $('buy').disabled = true; $('buy').style.opacity = '.55';
    $('t-cta-text').textContent = '둘의 리포트 곧 오픈';
  }).catch(() => {});

  $('buy').addEventListener('click', async () => {
    $('buy-err').textContent = '';
    if (!last) return;
    const email = $('email').value.trim();
    if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) { $('buy-err').textContent = '이메일을 확인해 주세요. 안 적어도 됩니다.'; $('email').focus(); return; }
    const missing = ['agree-terms', 'agree-privacy', 'agree-partner'].find((id) => !$(id).checked);
    if (missing) { $('buy-err').textContent = '필수 항목에 동의해 주세요.'; $(missing).focus(); return; }
    $('buy').disabled = true;
    try {
      const r = await fetch('/api/orders', {
        method: 'POST', headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ product: 'couple', a: last.a, b: last.b, email, concern: $('concern').value.trim(), agreeTerms: true, agreePrivacy: true, agreePartner: true, ref: REF }),
      });
      const d = await r.json();
      if (!r.ok) throw new Error(d.error?.message);
      location.href = '/checkout?orderId=' + encodeURIComponent(d.orderId);
    } catch (e) {
      $('buy-err').textContent = e.message || '주문을 만들지 못했습니다. 잠시 뒤 다시 시도해 주세요.';
      $('buy').disabled = false;
    }
  });
})();
