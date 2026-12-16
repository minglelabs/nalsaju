// 우리 아이와 나의 2027 (pet.html): 반려동물과 보호자를 이 기기 안에서 계산해 보여 주고, 원하면 리포트를 산다.
(() => {
  const $ = (id) => document.getElementById(id);
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const EL_COLOR = { 목: '#2F9E63', 화: '#D9483B', 토: '#B98A1F', 금: '#7C8799', 수: '#2B5BB5' };
  const TAG = { '함께 신나는 달': ['#0F7A6B', '#DDF4EE'], 평온: ['#5B6478', '#EEF0F4'], '쉬어 가기': ['#B7791F', '#FDF1DC'] };
  const TONE = { 기회: ['#1F8F5F', '#E7F6EE'], 평온: ['#5B6478', '#EEF0F4'], 주의: ['#C2410C', '#FDEDE3'] };
  const bat = (w) => { const c = w.charCodeAt(w.length - 1); return c >= 0xAC00 && c <= 0xD7A3 && (c - 0xAC00) % 28 !== 0; };
  const j = (w, a, b) => w + (bat(w) ? a : b);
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
  const kindLabel = () => { $('p-date-label').textContent = document.querySelector('[name=p-kind]:checked').value === 'adopt' ? '우리 집에 온 날 (양력)' : '태어난 날 (양력)'; };
  for (const r of document.querySelectorAll('[name=p-kind]')) r.addEventListener('change', kindLabel);

  // 지난번 입력: 보호자는 '나'(다른 화면과 공유), 아이는 따로 기억한다
  const me = Remember.get('me'), pet = Remember.get('pet');
  if (me) {
    Remember.fill($('o-name'), me.name); Remember.fill($('o-birth'), me.birth); Remember.pick('o-cal', me.cal);
    if (!me.notime) Remember.fill($('o-time'), me.time);
  }
  if (pet) {
    Remember.fill($('p-name'), pet.name); Remember.pick('p-species', pet.species); Remember.pick('p-kind', pet.dateKind); Remember.fill($('p-date'), pet.date);
  }
  kindLabel();
  const syncRemember = Remember.note($('form'), () => { $('form').reset(); kindLabel(); });

  function readDate(id, label, minYear) {
    const d = $(id).value.replace(/\D/g, '');
    const [y, m, day] = [+d.slice(0, 4), +d.slice(4, 6), +d.slice(6, 8)];
    if (d.length !== 8 || y < minYear || y > 2026 || m < 1 || m > 12 || day < 1 || day > 31) throw Object.assign(new Error(`${label} 8자리를 확인해 주세요. 예: ${minYear === 1990 ? '20200503' : '19940315'}`), { focus: id });
    return [y, m, day];
  }
  function readOwner() {
    const [year, month, day] = readDate('o-birth', '보호자의 생년월일', 1920);
    const t = $('o-time').value;
    const [hour, minute] = t ? t.split(':').map(Number) : [null, 0];
    return { year, month, day, hour, minute, gender: 'F', calendar: document.querySelector('[name=o-cal]:checked').value, name: $('o-name').value.trim().slice(0, 10) };
  }
  function readPet() {
    const name = $('p-name').value.trim().slice(0, 10);
    if (!name) throw Object.assign(new Error('아이 이름을 적어 주세요.'), { focus: 'p-name' });
    const dateKind = document.querySelector('[name=p-kind]:checked').value;
    const [year, month, day] = readDate('p-date', dateKind === 'adopt' ? '우리 집에 온 날' : '아이의 생일', 1990);
    return { year, month, day, calendar: 'solar', name, species: document.querySelector('[name=p-species]:checked').value, sex: '', dateKind };
  }

  let last = null; // { owner, pet, c }
  $('form').addEventListener('submit', (e) => {
    e.preventDefault();
    $('err').textContent = '';
    let owner, p, c;
    try {
      p = readPet(); owner = readOwner();
      c = Saju.computePet(owner, p);
    } catch (err) {
      $('err').textContent = err.message || '계산할 수 없는 날짜입니다.';
      if (err.focus) $(err.focus).focus();
      return;
    }
    last = { owner, pet: p, c };
    Remember.saveMe({ name: owner.name, birth: Remember.digits($('o-birth').value), cal: owner.calendar, time: $('o-time').value, notime: !$('o-time').value });
    Remember.set('pet', { name: p.name, species: p.species, dateKind: p.dateKind, date: Remember.digits($('p-date').value) });
    syncRemember();
    render(c);
    $('result').style.display = 'block';
    window.Track?.ev('calc');
    $('r-title').scrollIntoView({ behavior: 'smooth', block: 'start' });
  });

  function render(c) {
    const P = c.pet.name || '우리 아이', O = c.owner.name || '나';
    $('r-title').textContent = `${j(P, '과', '와')} ${O}의 2027`;
    $('r-score').textContent = `${c.score}%`;
    $('r-bond-title').textContent = c.bond.title;
    $('r-bond-line').textContent = c.bond.line;
    $('r-type-h').textContent = `${j(P, '은', '는')} 이런 타입`;
    const day = c.pet.dateKind === 'adopt' ? '우리 집에 온 날' : '태어난 날';
    $('r-type').style.setProperty('--c', EL_COLOR[c.pet.element]);
    $('r-type').innerHTML = `<small>${esc(day)}의 기운 · '${c.pet.plain}'</small><strong>'${esc(c.pet.image)}' 타입</strong><p>${esc(c.pet.type)}</p>`;
    $('r-traits').innerHTML = c.pet.traits.map((t) => `<span>${esc(t)}</span>`).join('');
    $('r-bond-desc').textContent = c.bond.desc;
    $('r-chips').innerHTML = [`${O === '나' ? '보호자' : `${O}님`}: '${c.owner.plain}'의 날`, `2027년의 불 = ${c.owner.fireMeans}`].map((t) => `<span>${esc(t)}</span>`).join('');
    const strip = (cells) => `<div class="strip">${cells.join('')}</div>`;
    const cellTone = (m, t) => `<span style="color:${TONE[t][0]};background:${TONE[t][1]}">${m.mainMonth.replace('월', '')}</span>`;
    $('r-rows').innerHTML = `<span>${esc(P.slice(0, 4))}</span>${strip(c.months.map((m) => cellTone(m, m.pet)))}` +
      `<span>${esc(O.slice(0, 4))}</span>${strip(c.months.map((m) => cellTone(m, m.owner)))}` +
      `<span style="color:#0F7A6B">둘이</span>${strip(c.months.map((m) => `<span class="${m.tag === '함께 신나는 달' ? 'paw' : ''}" style="${m.tag === '함께 신나는 달' ? '' : `color:${TAG[m.tag][0]};background:${TAG[m.tag][1]}`}">${m.tag === '함께 신나는 달' ? '●' : m.mainMonth.replace('월', '')}</span>`))}`;
    const bestText = c.best.map((m) => m.mainMonth).join(' · ');
    $('r-pick').innerHTML = `<div><b>함께 신나는 달</b><strong>${bestText}</strong><small>나들이 · 새 놀이 하기 좋은 달</small></div>` +
      `<div class="c"><b>쉬어 갈 달</b><strong>${c.rest.mainMonth}</strong><small>평소 리듬을 지키는 달</small></div>`;
    $('share-h').textContent = `${P}의 2027 카드`;
    renderShare(c, bestText);
    renderTeaser(c, P);
  }

  let canvas = null;
  function renderShare(c, bestText) {
    canvas = ShareCard.drawPet({
      pet: c.pet.name, owner: c.owner.name, species: c.pet.species, image: c.pet.image, type: c.pet.type, bond: c.bond.title, score: c.score,
      months: c.months.map((m) => ({ label: m.mainMonth.replace('월', ''), tag: m.tag })), best: bestText, rest: c.rest.mainMonth,
    });
    $('share-img').src = canvas.toDataURL('image/png');
  }
  $('share-btn').addEventListener('click', async () => {
    if (!canvas) return;
    const r = await ShareCard.share(canvas, { text: '생일 하나로 본 우리 아이의 2027', url: 'https://' + ShareCard.SITE + '/pet?ref=cardp', filename: 'nalsaju-2027-pet.png' });
    if (r === 'sheet') $('share-msg').textContent = '이미지를 저장하거나 링크를 보내 보세요.';
  });

  function renderTeaser(c, P) {
    const first = c.best[0];
    $('t-title').textContent = `${P} 리포트 미리보기`;
    $('t-body').innerHTML = `<div class="t-m"><div class="t-mh"><b>${esc(j(P, '은', '는'))} 이런 아이</b></div><p class="t-title">'${esc(c.pet.image)}' 타입 · ${esc(c.pet.type)}</p><p class="blur">좋아하는 사람 곁을 조용히 지키는 편이에요. 2027년에는 새로운 놀이에 마음을 여는 일이 늘어날 수 있어요.</p></div>` +
      `<div class="t-m blur"><div class="t-mh"><b>${first.mainMonth}</b><span class="tone" style="color:#0F7A6B;background:#DDF4EE">함께 신나는 달</span></div><p>새로운 산책길이나 놀이를 함께 시작하기 좋은 달입니다. 주말 하루는 둘만의 나들이로 비워 두세요.</p></div>` +
      `<div class="t-letter blur"><b>${esc(j(P, '이', '가'))} 보내는 편지</b><p style="margin:6px 0 0">오늘도 문 앞에서 기다렸어. 네가 웃으면 나도 꼬리가 저절로 움직여. 2027년에도 우리 같이 많이 놀자.</p></div>`;
  }

  function openFull() {
    $('buy-card').scrollIntoView({ behavior: 'smooth', block: 'start' });
    if (!salesOpen) return;
    $('buy-card').classList.remove('flash'); void $('buy-card').offsetWidth; $('buy-card').classList.add('flash');
    const first = ['agree-terms', 'agree-privacy'].map($).find((x) => !x.checked);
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
    $('buy').textContent = '리포트 곧 오픈해요';
    $('buy').disabled = true; $('buy').style.opacity = '.55';
    $('t-cta-text').textContent = '리포트 곧 오픈';
  }).catch(() => {});

  $('buy').addEventListener('click', async () => {
    $('buy-err').textContent = '';
    if (!last) return;
    const email = $('email').value.trim();
    if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) { $('buy-err').textContent = '이메일을 확인해 주세요. 안 적어도 됩니다.'; $('email').focus(); return; }
    const missing = ['agree-terms', 'agree-privacy'].find((id) => !$(id).checked);
    if (missing) { $('buy-err').textContent = '필수 항목에 동의해 주세요.'; $(missing).focus(); return; }
    $('buy').disabled = true;
    try {
      const r = await fetch('/api/orders', {
        method: 'POST', headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ product: 'pet', owner: last.owner, pet: last.pet, email, concern: $('concern').value.trim(), agreeTerms: true, agreePrivacy: true, ref: REF }),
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
