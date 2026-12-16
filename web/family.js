// 우리 가족 2027 (family.html): 가족 2~5명을 이 기기 안에서 계산해 보여 주고, 원하면 가족 리포트를 산다.
(() => {
  const $ = (id) => document.getElementById(id);
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const EL_COLOR = { 목: '#2F9E63', 화: '#D9483B', 토: '#B98A1F', 금: '#7C8799', 수: '#2B5BB5' };
  const EL_ORDER = [['목', '나무'], ['화', '불'], ['토', '흙'], ['금', '쇠'], ['수', '물']];
  const TONE = { 기회: ['#1F8F5F', '#E7F6EE'], 평온: ['#5B6478', '#EEF0F4'], 주의: ['#C2410C', '#FDEDE3'] };
  const TAG = { '가족 기회': ['#B7791F', '#FFF3D6'], 평온: ['#5B6478', '#EEF0F4'], '챙길 달': ['#C2410C', '#FDEDE3'] };
  const REF = (() => {
    const q = new URLSearchParams(location.search).get('ref');
    try { if (q && !localStorage.getItem('ref')) localStorage.setItem('ref', q); return localStorage.getItem('ref') || q || ''; } catch { return q || ''; }
  })();
  // 우리아이 페이지(kid.html)도 이 코드를 쓴다: 첫 칸은 아이, 나머지는 부모 1~2명
  const KID = document.body.dataset.kid === '1';
  const ROLES = KID ? ['나', '배우자'] : Saju.ROLES, MAX = KID ? 3 : Saju.MAX_MEMBERS;
  const MEM_KEY = KID ? 'kid' : 'family';

  // ── 입력: 가족 칸 ───────────────────────────────
  let seq = 0;
  function addMember(role) {
    const k = `m${seq++}`;
    const box = document.createElement('div');
    box.className = 'who'; box.dataset.k = k;
    box.innerHTML = `
      <button class="rm" type="button" aria-label="이 가족 빼기">×</button>
      <div class="who-h">
        <select id="${k}-role" aria-label="관계"${KID && role === '아이' ? ' disabled' : ''}>${(KID && role === '아이' ? ['아이'] : ROLES).map((r) => `<option${r === role ? ' selected' : ''}>${r}</option>`).join('')}</select>
        <input id="${k}-name" placeholder="${KID && role === '아이' ? '아이 이름 (선택)' : '이름 (선택)'}" maxlength="10" aria-label="이름 (선택)">
      </div>
      <label for="${k}-birth">생년월일</label>
      <input id="${k}-birth" class="birth" inputmode="numeric" placeholder="예: ${role === '아이' ? '20190520' : '19880315'}" maxlength="10">
      <div class="seg" style="margin-top:8px" role="radiogroup" aria-label="달력">
        <label style="margin:0"><input type="radio" name="${k}-cal" value="solar" checked><span>양력</span></label>
        <label style="margin:0"><input type="radio" name="${k}-cal" value="lunar"><span>음력</span></label>
      </div>
      <label for="${k}-time">태어난 시간 (모르면 비워 두세요)</label>
      <input id="${k}-time" type="time">`;
    box.querySelector('.birth').addEventListener('input', (e) => {
      const d = e.target.value.replace(/\D/g, '').slice(0, 8);
      e.target.value = d.length > 6 ? `${d.slice(0, 4)}.${d.slice(4, 6)}.${d.slice(6)}` : d.length > 4 ? `${d.slice(0, 4)}.${d.slice(4)}` : d;
    });
    box.querySelector('.rm').addEventListener('click', () => { box.remove(); sync(); });
    $('members').appendChild(box);
    sync();
    return k;
  }
  function boxes() { return [...$('members').querySelectorAll('.who')]; }
  function sync() {
    const n = boxes().length;
    $('add').hidden = n >= MAX;
    for (const [i, b] of boxes().entries()) b.querySelector('.rm').hidden = n <= 2 || (KID && i === 0);
  }
  $('add').addEventListener('click', () => addMember(KID ? '배우자' : '아이'));

  // 지난번 입력을 채운다: 가족 전체를 기억해 두고, 없으면 혼자·둘 화면에서 넣은 '나'만 채운다
  function fillMember(k, v) {
    if (!v) return;
    Remember.fill($(`${k}-name`), v.name); Remember.fill($(`${k}-birth`), v.birth);
    Remember.pick(`${k}-cal`, v.cal);
    if (!v.notime) Remember.fill($(`${k}-time`), v.time);
  }
  function startRows() {
    const fam = Remember.get(MEM_KEY);
    if (KID) {
      const kid = Array.isArray(fam) ? fam : [];
      fillMember(addMember('아이'), kid[0]);
      fillMember(addMember(kid[1]?.role === '배우자' ? '배우자' : '나'), kid[1] || Remember.get('me'));
      if (kid[2]) fillMember(addMember('배우자'), kid[2]);
    } else if (Array.isArray(fam) && fam.length >= 2) {
      for (const m of fam.slice(0, MAX)) fillMember(addMember(ROLES.includes(m.role) ? m.role : '아이'), m);
    } else {
      fillMember(addMember('나'), Remember.get('me')); addMember('아이');
    }
  }
  startRows();
  const syncRemember = Remember.note($('form'), () => { boxes().forEach((b) => b.remove()); if (KID) { addMember('아이'); addMember('나'); } else { addMember('나'); addMember('아이'); } });

  function readMember(b, i) {
    const k = b.dataset.k;
    const role = $(`${k}-role`).value;
    const name = $(`${k}-name`).value.trim().slice(0, 10);
    const label = name || `${i + 1}번째 가족(${role})`;
    const d = $(`${k}-birth`).value.replace(/\D/g, '');
    const [y, m, day] = [+d.slice(0, 4), +d.slice(4, 6), +d.slice(6, 8)];
    if (d.length !== 8 || y < 1920 || y > 2026 || m < 1 || m > 12 || day < 1 || day > 31) throw Object.assign(new Error(`${label}의 생년월일 8자리를 확인해 주세요. 예: 20190520`), { focus: `${k}-birth` });
    const t = $(`${k}-time`).value;
    const [hour, minute] = t ? t.split(':').map(Number) : [null, 0];
    return { role, name, year: y, month: m, day, hour, minute, gender: 'F', calendar: document.querySelector(`[name=${k}-cal]:checked`).value };
  }

  let last = null; // { members, f }
  $('form').addEventListener('submit', (e) => {
    e.preventDefault();
    $('err').textContent = '';
    let members, f;
    try {
      members = boxes().map(readMember);
      f = Saju.computeFamily(members);
    } catch (err) {
      $('err').textContent = err.message || '계산할 수 없는 날짜입니다.';
      if (err.focus) $(err.focus).focus();
      return;
    }
    last = { members, f };
    const saved = boxes().map((b, i) => ({ role: members[i].role, name: members[i].name, birth: Remember.digits($(`${b.dataset.k}-birth`).value), cal: members[i].calendar, time: $(`${b.dataset.k}-time`).value }));
    Remember.set(MEM_KEY, saved);
    const mine = saved.find((m) => m.role === '나');
    if (mine) { const { role, ...p } = mine; Remember.saveMe({ ...p, notime: !p.time }); }
    syncRemember();
    render(f);
    $('guardian-row').hidden = !members.some((m) => Saju.isUnder14(m));
    $('result').style.display = 'block';
    window.Track?.ev('calc');
    $('r-title').scrollIntoView({ behavior: 'smooth', block: 'start' });
  });

  // ── 결과 ──────────────────────────────────────
  function render(f) {
    const n = f.members.length;
    $('r-fam-title').textContent = f.title;
    $('r-fam-line').textContent = `${n}식구의 태어난 날과 2027년 열두 달을 겹쳐 봤어요.`;
    $('r-mem').innerHTML = f.members.map((p) => `<div style="--c:${EL_COLOR[p.element]}">
      <b>${esc(p.label)}${p.child ? '<i>아이</i>' : ''}</b> <span class="el">'${p.plain}'의 날</span>
      <strong>${esc(p.title)}</strong>
      <p>${p.child ? esc(p.tip) : `2027년에 들어오는 불 = ${esc(p.fireMeans)}`}</p></div>`).join('');

    $('r-map').innerHTML = EL_ORDER.map(([e, plain]) => {
      const who = f.elements[plain];
      return `<div class="${who.length ? '' : 'none'}" style="--c:${EL_COLOR[e]}"><b>${plain}</b><small>${who.length ? who.map(esc).join('<br>') : '없음'}</small></div>`;
    }).join('');
    $('r-miss').innerHTML = f.missing.length
      ? `<div class="miss">우리 집에 없는 기운: <b>${f.missing.map((m) => `${m.plain}(${m.power})`).join(', ')}</b><br>${esc(f.missing[0].tip)}.</div>`
      : '<div class="miss">다섯 기운이 모두 있는 집이에요. <b>서로 다른 점이 빈자리를 채워 주기 쉬워요.</b></div>';
    $('r-sup').innerHTML = f.supports.length
      ? f.supports.map((s) => `<li>${esc(s.text)}</li>`).join('')
      : '<li>태어난 날끼리 바로 북돋는 짝은 없어요. 대신 각자 자기 몫을 해내기 쉬운 식구예요.</li>';

    const strip = (cells) => `<div class="strip">${cells.join('')}</div>`;
    $('r-rows').innerHTML = f.members.map((p, i) => `<span title="${esc(p.label)}">${esc(p.label.slice(0, 4))}</span>${strip(f.months.map((m) => `<span style="color:${TONE[m.tones[i]][0]};background:${TONE[m.tones[i]][1]}">${m.mainMonth.replace('월', '')}</span>`))}`).join('') +
      `<span style="color:var(--gold2)">가족</span>${strip(f.months.map((m) => m.tag === '가족 기회' ? '<span class="star">★</span>' : `<span style="color:${TAG[m.tag][0]};background:${TAG[m.tag][1]}">${m.mainMonth.replace('월', '')}</span>`))}`;
    const bestText = f.best.map((m) => m.mainMonth).join(' · ');
    const careWho = f.care.who.length ? `${f.care.who.slice(0, 2).join(', ')}${f.care.who.length > 2 ? ' 등' : ''} 컨디션 챙기기` : '서로 한 번 더 살피는 달';
    $('r-pick').innerHTML = `<div><b>온 가족이 좋은 달</b><strong>${bestText}</strong><small>가족 여행 · 나들이 잡기 좋은 달</small></div>` +
      `<div class="c"><b>서로 챙길 달</b><strong>${f.care.mainMonth}</strong><small>${esc(careWho)}</small></div>`;
    renderShare(f, bestText);
    renderTeaser(f);
  }

  let canvas = null;
  function renderShare(f, bestText) {
    canvas = ShareCard.drawFamily({
      title: f.title,
      members: f.members.map((p) => ({ label: p.label, plain: p.plain, element: p.element, title: p.title, child: p.child })),
      months: f.months.map((m) => ({ label: m.mainMonth.replace('월', ''), tag: m.tag })), best: bestText, care: f.care.mainMonth,
    });
    $('share-img').src = canvas.toDataURL('image/png');
  }
  $('share-btn').addEventListener('click', async () => {
    if (!canvas) return;
    const r = await ShareCard.share(canvas, { text: '생년월일로 본 우리 가족 2027', url: 'https://' + ShareCard.SITE + (KID ? '/kid?ref=card5' : '/family?ref=card3'), filename: 'nalsaju-2027-family.png' });
    if (r === 'sheet') $('share-msg').textContent = '이미지를 저장하거나 링크를 보내 보세요.';
  });

  function renderTeaser(f) {
    const kid = f.members.find((p) => p.child) || f.members[1];
    const first = f.best[0];
    $('t-body').innerHTML = `<div class="t-m"><div class="t-mh"><b>${esc(kid.label)}</b><span class="tone" style="color:#B7791F;background:#FFF3D6">${esc(kid.title)}</span></div>` +
      `<p>'${kid.plain}'의 날로 태어난 ${esc(kid.label)}에게 2027년에 들어오는 불은 '${esc(kid.fireMeans)}'입니다.</p><p class="blur">이 시기에는 스스로 해 보는 경험이 자신감으로 이어지기 쉽습니다. 어른이 먼저 답을 주기보다 한 번 더 기다려 주세요.</p></div>` +
      `<div class="t-m blur"><div class="t-mh"><b>함께 있을 때의 힘</b></div><p>서로 다른 기운이 모여 빈자리를 채워 주는 집입니다. 바쁜 달일수록 함께 밥 먹는 시간을 지켜 보세요.</p></div>` +
      `<div class="t-m blur"><div class="t-mh"><b>${first.mainMonth}</b><span class="tone" style="color:#B7791F;background:#FFF3D6">온 가족이 좋은 달</span></div><p>가족 여행이나 새로운 취미를 함께 시작하기 좋은 달입니다.</p></div>`;
  }

  function openFull() {
    $('buy-card').scrollIntoView({ behavior: 'smooth', block: 'start' });
    if (!salesOpen) return;
    $('buy-card').classList.remove('flash'); void $('buy-card').offsetWidth; $('buy-card').classList.add('flash');
    const first = requiredAgrees().map($).find((x) => !x.checked);
    if (first) setTimeout(() => first.focus({ preventScroll: true }), 600);
  }
  $('teaser').addEventListener('click', openFull);
  $('teaser').addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openFull(); } });
  const requiredAgrees = () => ['agree-terms', 'agree-privacy', 'agree-family', ...($('guardian-row').hidden ? [] : ['agree-guardian'])];

  let salesOpen = true;
  fetch('/api/config').then((r) => r.json()).then((cfg) => {
    if (cfg.price) for (const id of ['price', 't-price']) $(id).textContent = `${cfg.price.toLocaleString('ko-KR')}원`;
    if (cfg.salesOpen) return;
    salesOpen = false;
    for (const id of ['email', 'concern']) { $(id).style.display = 'none'; document.querySelector(`label[for=${id}]`).style.display = 'none'; }
    document.querySelector('.agree').style.display = 'none';
    $('buy').textContent = '가족 리포트 곧 오픈해요';
    $('buy').disabled = true; $('buy').style.opacity = '.55';
    $('t-cta-text').textContent = '가족 리포트 곧 오픈';
  }).catch(() => {});

  $('buy').addEventListener('click', async () => {
    $('buy-err').textContent = '';
    if (!last) return;
    const email = $('email').value.trim();
    if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) { $('buy-err').textContent = '이메일을 확인해 주세요. 안 적어도 됩니다.'; $('email').focus(); return; }
    const missing = requiredAgrees().find((id) => !$(id).checked);
    if (missing) { $('buy-err').textContent = '필수 항목에 동의해 주세요.'; $(missing).focus(); return; }
    $('buy').disabled = true;
    try {
      const r = await fetch('/api/orders', {
        method: 'POST', headers: { 'content-type': 'application/json' },
        body: JSON.stringify({
          product: KID ? 'kid' : 'family', members: last.members, email, concern: $('concern').value.trim(),
          agreeTerms: true, agreePrivacy: true, agreeFamily: true, agreeGuardian: !$('guardian-row').hidden, ref: REF,
        }),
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
