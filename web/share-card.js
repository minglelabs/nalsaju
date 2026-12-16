// 공유 카드: 2027 운세 핵심을 1080×1350 이미지 한 장으로 그리고, 휴대폰 공유창으로 보낸다.
// 무료 결과(index.html)와 유료 리포트(/r/주문번호)가 함께 쓴다.
(function () {
  const W = 1080, H = 1350;
  const SITE = 'saju.minglelabs.app';
  const TONE = { 기회: ['#7BE0A8', 'rgba(123,224,168,.18)'], 평온: ['#C9CEDA', 'rgba(201,206,218,.14)'], 주의: ['#FF9C7A', 'rgba(255,156,122,.2)'] };
  const SANS = '"Apple SD Gothic Neo","Noto Sans KR",Pretendard,sans-serif';
  const SERIF = '"Noto Serif KR","Apple Myungjo","Nanum Myeongjo",serif';

  // 한국어 줄바꿈: 띄어쓰기 단위로 끊고, 한 단어가 너무 길면 글자 단위로 끊는다
  function wrap(ctx, text, maxW) {
    const lines = [];
    let line = '';
    for (const word of String(text).split(' ')) {
      const test = line ? line + ' ' + word : word;
      if (ctx.measureText(test).width <= maxW) { line = test; continue; }
      if (line) lines.push(line);
      line = '';
      for (const ch of word) {
        if (ctx.measureText(line + ch).width > maxW) { lines.push(line); line = ch; } else line += ch;
      }
    }
    if (line) lines.push(line);
    return lines;
  }

  function pill(ctx, x, y, text, fg, bg, size) {
    ctx.font = `700 ${size}px ${SANS}`;
    const w = ctx.measureText(text).width + size * 1.4, h = size * 2;
    ctx.fillStyle = bg;
    ctx.beginPath(); ctx.roundRect(x, y, w, h, h / 2); ctx.fill();
    ctx.fillStyle = fg; ctx.textBaseline = 'middle';
    ctx.fillText(text, x + size * 0.7, y + h / 2 + 1);
    ctx.textBaseline = 'alphabetic';
    return w;
  }

  // data: { name, title, sub, chips[], months:[{label, tone}], best, caution }
  function draw(data) {
    const c = document.createElement('canvas');
    c.width = W; c.height = H;
    const ctx = c.getContext('2d');

    const g = ctx.createLinearGradient(0, 0, W * 0.6, H);
    g.addColorStop(0, '#1B1F3B'); g.addColorStop(0.6, '#3A2148'); g.addColorStop(1, '#7A2A33');
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    // 배경의 큰 글자 (2027년의 간지)
    ctx.fillStyle = 'rgba(255,255,255,.05)';
    ctx.font = `900 520px ${SERIF}`;
    ctx.fillText('丁', W - 470, 620);
    ctx.fillText('未', W - 470, 1120);

    const X = 84;
    ctx.fillStyle = '#E8B4A8';
    ctx.font = `800 30px ${SANS}`;
    ctx.fillText('날사주  ·  2027 붉은 양의 해', X, 128);

    ctx.fillStyle = 'rgba(255,255,255,.78)';
    ctx.font = `600 46px ${SANS}`;
    ctx.fillText(`${data.name ? data.name + '님의' : '나의'} 2027년은`, X, 236);

    ctx.fillStyle = '#fff';
    ctx.font = `800 96px ${SANS}`;
    let y = 352;
    for (const line of wrap(ctx, data.title, W - X * 2).slice(0, 3)) { ctx.fillText(line, X, y); y += 118; }

    if (data.sub) {
      ctx.fillStyle = 'rgba(255,255,255,.72)';
      ctx.font = `500 36px ${SANS}`;
      for (const line of wrap(ctx, data.sub, W - X * 2).slice(0, 2)) { ctx.fillText(line, X, y - 30); y += 52; }
      y += 10;
    }

    let cx = X;
    for (const chip of (data.chips || []).slice(0, 3)) {
      ctx.font = `700 30px ${SANS}`;
      const w = ctx.measureText('#' + chip).width + 42;
      if (cx + w > W - X) break;
      cx += pill(ctx, cx, y - 10, '#' + chip, '#fff', 'rgba(255,255,255,.14)', 30) + 14;
    }

    // 열두 달 막대: 기회는 높게, 주의는 낮게
    const base = 1000, gap = 12, cw = (W - X * 2 - gap * 11) / 12;
    ctx.fillStyle = 'rgba(255,255,255,.6)';
    ctx.font = `700 30px ${SANS}`;
    ctx.fillText('2027 열두 달의 흐름', X, 752);
    const HEIGHT = { 기회: 190, 평온: 112, 주의: 48 };
    data.months.forEach((m, i) => {
      const [fg] = TONE[m.tone] || TONE.평온;
      const x = X + i * (cw + gap), h = HEIGHT[m.tone] || 112;
      ctx.fillStyle = 'rgba(255,255,255,.06)'; ctx.beginPath(); ctx.roundRect(x, base - 190, cw, 190, 12); ctx.fill();
      ctx.fillStyle = fg; ctx.beginPath(); ctx.roundRect(x, base - h, cw, h, 12); ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,.85)'; ctx.font = `700 28px ${SANS}`; ctx.textAlign = 'center';
      ctx.fillText(m.label, x + cw / 2, base + 42);
      ctx.textAlign = 'left';
    });

    // 가장 좋은 달 / 조심할 달
    const by = 1076, bw = (W - X * 2 - 20) / 2;
    [['가장 좋은 달', data.best, TONE.기회[0]], ['조심할 달', data.caution, TONE.주의[0]]].forEach(([label, month, color], i) => {
      const x = X + i * (bw + 20);
      ctx.fillStyle = 'rgba(255,255,255,.08)'; ctx.beginPath(); ctx.roundRect(x, by, bw, 104, 18); ctx.fill();
      ctx.fillStyle = color; ctx.beginPath(); ctx.arc(x + 36, by + 52, 10, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,.75)'; ctx.font = `600 30px ${SANS}`; ctx.fillText(label, x + 60, by + 62);
      ctx.fillStyle = '#fff'; ctx.font = `800 48px ${SANS}`; ctx.textAlign = 'right'; ctx.fillText(month, x + bw - 28, by + 68); ctx.textAlign = 'left';
    });

    // 아래 안내
    ctx.fillStyle = 'rgba(255,255,255,.14)'; ctx.fillRect(X, H - 150, W - X * 2, 2);
    ctx.fillStyle = 'rgba(255,255,255,.7)'; ctx.font = `500 32px ${SANS}`;
    ctx.fillText('띠 말고 내 생년월일로 보는 2027', X, H - 96);
    ctx.fillStyle = '#fff'; ctx.font = `800 38px ${SANS}`;
    ctx.fillText(SITE, X, H - 46);
    ctx.textAlign = 'right'; ctx.fillStyle = '#E8B4A8'; ctx.font = `800 34px ${SANS}`;
    ctx.fillText('무료로 보기 →', W - X, H - 46);
    ctx.textAlign = 'left';
    return c;
  }


  // AI 맞춤 풀이 카드: 한 줄 팩폭이 주인공. 그 아래 한마디, 2027년 한 줄, 좋은 달/조심할 달
  // data: { name, roast, headline, yearTitle, best, caution }  (roast가 없으면 한마디가 주인공)
  function drawMe(data) {
    const c = document.createElement('canvas');
    c.width = W; c.height = H;
    const ctx = c.getContext('2d');
    const g = ctx.createLinearGradient(0, 0, W * 0.6, H);
    g.addColorStop(0, '#1B1F3B'); g.addColorStop(0.6, '#3A2148'); g.addColorStop(1, '#7A2A33');
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = 'rgba(255,255,255,.05)'; ctx.font = `900 520px ${SERIF}`;
    ctx.fillText('丁', W - 470, 620); ctx.fillText('未', W - 470, 1120);
    const X = 84, MW = W - X * 2;
    const hero = data.roast || data.headline;

    ctx.fillStyle = '#E8B4A8'; ctx.font = `800 30px ${SANS}`;
    ctx.fillText('날사주  ·  생일 하나로 받은 팩폭', X, 120);
    // 노란 이름표
    const tag = data.roast ? `${data.name ? data.name + '님' : '내'} 한 줄 팩폭` : `${data.name ? data.name + '님은' : '나는'} 이런 사람`;
    ctx.font = `900 40px ${SANS}`;
    const tw = ctx.measureText(tag).width + 56;
    ctx.fillStyle = '#FFD36B'; ctx.beginPath(); ctx.roundRect(X, 168, tw, 72, 36); ctx.fill();
    ctx.fillStyle = '#1B1F3B'; ctx.textBaseline = 'middle'; ctx.fillText(tag, X + 28, 205); ctx.textBaseline = 'alphabetic';

    // 주인공 문장: 4줄 안에 들도록 글자 크기를 맞춘다
    let size = 84, lines;
    // 팩폭 + 한마디 + 2027년 상자(912px부터)가 겹치지 않게: 팩폭 덩어리는 높이 400px 안에
    const room = data.roast && data.headline ? 400 : 540;
    for (; size >= 52; size -= 2) { ctx.font = `800 ${size}px ${SANS}`; lines = wrap(ctx, /^["“'‘]/.test(hero) ? hero : `“${hero}”`, MW); if (lines.length * size * 1.28 <= room) break; }
    ctx.fillStyle = '#fff';
    let y = 300 + size;
    for (const line of lines.slice(0, 4)) { ctx.fillText(line, X, y); y += size * 1.28; }

    // 한마디로
    if (data.roast && data.headline) {
      y = Math.min(y + 10, 760);
      ctx.fillStyle = 'rgba(255,255,255,.14)'; ctx.fillRect(X, y, 80, 4);
      ctx.fillStyle = 'rgba(255,255,255,.6)'; ctx.font = `700 32px ${SANS}`; ctx.fillText('한마디로', X, y + 60);
      let hs = 48; ctx.font = `800 ${hs}px ${SANS}`;
      let hl = wrap(ctx, data.headline, MW);
      while (hl.length > 1 && hs > 36) { hs -= 2; ctx.font = `800 ${hs}px ${SANS}`; hl = wrap(ctx, data.headline, MW); }
      ctx.fillStyle = '#E8B4A8';
      let hy = y + 60 + hs * 1.35;
      for (const l of hl.slice(0, 1)) { ctx.fillText(l, X, hy); hy += hs * 1.25; }
    }

    // 2027년은 + 좋은 달/조심할 달 (아래에 고정)
    const yy = 912;
    ctx.fillStyle = 'rgba(255,255,255,.08)'; ctx.beginPath(); ctx.roundRect(X, yy, MW, 140, 22); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,.6)'; ctx.font = `700 30px ${SANS}`; ctx.fillText('나의 2027년은', X + 36, yy + 54);
    let ys = 48; ctx.font = `800 ${ys}px ${SANS}`;
    while (ys > 32 && ctx.measureText(data.yearTitle).width > MW - 72) { ys -= 2; ctx.font = `800 ${ys}px ${SANS}`; }
    ctx.fillStyle = '#FFD27A'; ctx.fillText(data.yearTitle, X + 36, yy + 112);
    const by = yy + 160, bw = (MW - 20) / 2;
    [['가장 좋은 달', data.best, TONE.기회[0]], ['조심할 달', data.caution, TONE.주의[0]]].forEach(([label, month, color], i) => {
      const x = X + i * (bw + 20);
      ctx.fillStyle = 'rgba(255,255,255,.08)'; ctx.beginPath(); ctx.roundRect(x, by, bw, 92, 18); ctx.fill();
      ctx.fillStyle = color; ctx.beginPath(); ctx.arc(x + 34, by + 46, 10, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,.75)'; ctx.font = `600 30px ${SANS}`; ctx.fillText(label, x + 58, by + 56);
      ctx.fillStyle = '#fff'; ctx.font = `800 44px ${SANS}`; ctx.textAlign = 'right'; ctx.fillText(month, x + bw - 26, by + 62); ctx.textAlign = 'left';
    });

    ctx.fillStyle = 'rgba(255,255,255,.14)'; ctx.fillRect(X, H - 150, MW, 2);
    ctx.fillStyle = 'rgba(255,255,255,.7)'; ctx.font = `500 32px ${SANS}`;
    ctx.fillText('생일만 넣으면 무료로 팩폭 받아요', X, H - 96);
    ctx.fillStyle = '#fff'; ctx.font = `800 38px ${SANS}`; ctx.fillText(SITE, X, H - 46);
    ctx.textAlign = 'right'; ctx.fillStyle = '#E8B4A8'; ctx.font = `800 34px ${SANS}`;
    ctx.fillText('나도 받기 →', W - X, H - 46); ctx.textAlign = 'left';
    return c;
  }

  const toBlob = (canvas) => new Promise((res) => canvas.toBlob(res, 'image/png'));

  // 휴대폰: 공유창(카톡·인스타·메시지)으로 이미지를 보낸다. 안 되면 이미지를 저장하고 링크를 복사한다.
  async function share(canvas, { text, url, filename = 'nalsaju-2027.png' } = {}) {
    const blob = await toBlob(canvas);
    const file = new File([blob], filename, { type: 'image/png' });
    if (navigator.canShare && navigator.canShare({ files: [file] })) {
      try { await navigator.share({ files: [file], text: `${text}\n${url}` }); window.Track?.ev('share', 'shared'); return 'shared'; } catch (e) { if (e.name === 'AbortError') { window.Track?.ev('share', 'cancelled'); return 'cancelled'; } }
    }
    // 이미지 공유창이 없으면(http 주소, 일부 PC 브라우저) 바로 다운로드하지 않고 선택지를 띄운다
    openSheet(canvas, blob, { text, url, filename });
    window.Track?.ev('share', 'sheet');
    return 'sheet';
  }

  async function copyText(t) {
    try { await navigator.clipboard.writeText(t); return true; } catch {}
    const ta = document.createElement('textarea');
    ta.value = t; ta.setAttribute('readonly', ''); ta.style.cssText = 'position:fixed;opacity:0';
    document.body.appendChild(ta); ta.select();
    let ok = false; try { ok = document.execCommand('copy'); } catch {}
    ta.remove(); return ok;
  }

  function openSheet(canvas, blob, { text, url, filename }) {
    document.getElementById('sc-sheet')?.remove();
    const el = document.createElement('div');
    el.id = 'sc-sheet';
    el.innerHTML = `<style>
#sc-sheet{position:fixed;inset:0;z-index:99;background:rgba(10,12,28,.72);display:flex;align-items:flex-end;justify-content:center;font-family:${SANS}}
#sc-sheet .b{width:100%;max-width:520px;background:#fff;border-radius:22px 22px 0 0;padding:18px 18px calc(18px + env(safe-area-inset-bottom));text-align:center;color:#1B1F3B}
#sc-sheet img{width:62%;max-width:280px;border-radius:12px;box-shadow:0 8px 24px rgba(0,0,0,.25);-webkit-touch-callout:default}
#sc-sheet p{margin:10px 0 12px;font-size:14px;color:#5B6478}
#sc-sheet button{display:block;width:100%;height:52px;margin-top:8px;border:0;border-radius:14px;font:inherit;font-weight:800;font-size:16px;cursor:pointer}
#sc-sheet .p{background:#1B1F3B;color:#fff}#sc-sheet .s{background:#F1EEE8;color:#1B1F3B}
</style><div class="b" role="dialog" aria-label="카드 공유"><img alt="나의 2027 운세 카드"><p>이미지를 <b>길게 눌러 저장</b>한 뒤 스토리나 카톡에 올려 보세요.</p>
<button class="p" data-a="save">이미지 저장</button><button class="s" data-a="link">링크 보내기</button><button class="s" data-a="close">닫기</button></div>`;
    el.querySelector('img').src = canvas.toDataURL('image/png');
    const linkBtn = el.querySelector('[data-a=link]');
    if (!navigator.share) linkBtn.textContent = '링크 복사';
    el.addEventListener('click', async (e) => {
      const act = e.target.dataset?.a;
      if (e.target === el || act === 'close') return el.remove();
      if (act === 'save' || act === 'link') window.Track?.ev('share', act);
      if (act === 'save') {
        const a = document.createElement('a');
        a.href = URL.createObjectURL(blob); a.download = filename; a.click();
        setTimeout(() => URL.revokeObjectURL(a.href), 5000);
      }
      if (act === 'link') {
        if (navigator.share) { try { await navigator.share({ text, url }); return; } catch (err) { if (err.name === 'AbortError') return; } }
        linkBtn.textContent = (await copyText(url)) ? '링크를 복사했어요' : url;
      }
    });
    document.body.appendChild(el);
  }

  // 점수로 가장 좋은 달·조심할 달 고르기 (months2027: score, mainMonth)
  function bestAndCaution(months) {
    const sorted = [...months].sort((a, b) => b.score - a.score);
    return { best: sorted[0].mainMonth, caution: sorted[sorted.length - 1].mainMonth };
  }

  // 커플 카드: { a, b (이름, 없으면 ''), title, temperature, elA, elB (나무/불/…), months:[{label, tag}], best:'4월 · 11월', care:'2월' }
  function drawCouple(d) {
    const c = document.createElement('canvas');
    c.width = W; c.height = H;
    const ctx = c.getContext('2d');
    const g = ctx.createLinearGradient(0, 0, W * 0.5, H);
    g.addColorStop(0, '#24183A'); g.addColorStop(0.55, '#5A1E3E'); g.addColorStop(1, '#B5352E');
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = 'rgba(255,255,255,.05)';
    ctx.font = `900 520px ${SERIF}`;
    ctx.fillText('丁', W - 470, 620); ctx.fillText('未', W - 470, 1120);

    const X = 84;
    ctx.fillStyle = '#FFB8B0'; ctx.font = `800 30px ${SANS}`;
    ctx.fillText('날사주  ·  우리 둘의 2027', X, 128);
    ctx.fillStyle = 'rgba(255,255,255,.8)'; ctx.font = `600 46px ${SANS}`;
    const who = d.a && d.b ? `${d.a} ♥ ${d.b}의 2027년은` : '우리 둘의 2027년은';
    ctx.fillText(wrap(ctx, who, W - X * 2)[0], X, 236);
    ctx.fillStyle = '#fff'; ctx.font = `800 96px ${SANS}`;
    let y = 352;
    for (const line of wrap(ctx, d.title, W - X * 2).slice(0, 2)) { ctx.fillText(line, X, y); y += 118; }

    // 둘의 온도
    const ty = y + 10;
    ctx.fillStyle = 'rgba(255,255,255,.1)'; ctx.beginPath(); ctx.roundRect(X, ty, W - X * 2, 200, 26); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,.7)'; ctx.font = `700 32px ${SANS}`; ctx.fillText('2027 둘의 온도', X + 40, ty + 64);
    ctx.fillStyle = '#FFD27A'; ctx.font = `900 118px ${SANS}`; ctx.textAlign = 'right';
    ctx.fillText(`${d.temperature}℃`, W - X - 40, ty + 150); ctx.textAlign = 'left';
    ctx.fillStyle = 'rgba(255,255,255,.85)'; ctx.font = `700 34px ${SANS}`;
    ctx.fillText(`${d.elA}의 날 ♥ ${d.elB}의 날`, X + 40, ty + 130);
    const barY = ty + 160, barW = 360;
    ctx.fillStyle = 'rgba(255,255,255,.15)'; ctx.beginPath(); ctx.roundRect(X + 40, barY, barW, 14, 7); ctx.fill();
    const hg = ctx.createLinearGradient(X + 40, 0, X + 40 + barW, 0); hg.addColorStop(0, '#FFB8B0'); hg.addColorStop(1, '#FFD27A');
    ctx.fillStyle = hg; ctx.beginPath(); ctx.roundRect(X + 40, barY, barW * Math.max(0.1, (d.temperature - 50) / 50), 14, 7); ctx.fill();

    // 열두 달: 둘 다 좋은 달은 하트, 배려할 달은 주황
    const base = 1000, gap = 12, cw = (W - X * 2 - gap * 11) / 12;
    ctx.fillStyle = 'rgba(255,255,255,.6)'; ctx.font = `700 30px ${SANS}`;
    ctx.fillText('2027 열두 달, 둘이 함께', X, 790);
    const COL = { '함께 기회': '#FF8FA3', 평온: 'rgba(255,255,255,.28)', 배려: '#FF9C7A' };
    const HT = { '함께 기회': 150, 평온: 96, 배려: 52 };
    d.months.forEach((m, i) => {
      const x = X + i * (cw + gap), h = HT[m.tag] || 96;
      ctx.fillStyle = 'rgba(255,255,255,.06)'; ctx.beginPath(); ctx.roundRect(x, base - 150, cw, 150, 12); ctx.fill();
      ctx.fillStyle = COL[m.tag] || COL.평온; ctx.beginPath(); ctx.roundRect(x, base - h, cw, h, 12); ctx.fill();
      ctx.textAlign = 'center';
      if (m.tag === '함께 기회') { ctx.fillStyle = '#fff'; ctx.font = `700 30px ${SANS}`; ctx.fillText('♥', x + cw / 2, base - h + 40); }
      ctx.fillStyle = 'rgba(255,255,255,.85)'; ctx.font = `700 28px ${SANS}`;
      ctx.fillText(m.label, x + cw / 2, base + 42); ctx.textAlign = 'left';
    });

    const by = 1076, bw = (W - X * 2 - 20) / 2;
    [['둘 다 좋은 달', d.best, '#FF8FA3'], ['서로 배려할 달', d.care, '#FF9C7A']].forEach(([label, val, color], i) => {
      const x = X + i * (bw + 20);
      ctx.fillStyle = 'rgba(255,255,255,.08)'; ctx.beginPath(); ctx.roundRect(x, by, bw, 104, 18); ctx.fill();
      ctx.fillStyle = color; ctx.beginPath(); ctx.arc(x + 32, by + 52, 10, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,.75)'; ctx.font = `600 28px ${SANS}`; ctx.fillText(label, x + 54, by + 61);
      ctx.fillStyle = '#fff'; ctx.font = `800 ${String(val).length > 5 ? 38 : 46}px ${SANS}`; ctx.textAlign = 'right';
      ctx.fillText(val, x + bw - 26, by + 66); ctx.textAlign = 'left';
    });

    ctx.fillStyle = 'rgba(255,255,255,.14)'; ctx.fillRect(X, H - 150, W - X * 2, 2);
    ctx.fillStyle = 'rgba(255,255,255,.7)'; ctx.font = `500 32px ${SANS}`;
    ctx.fillText('생년월일 두 개로 보는 우리 둘의 2027', X, H - 96);
    ctx.fillStyle = '#fff'; ctx.font = `800 38px ${SANS}`; ctx.fillText(SITE + '/couple', X, H - 46);
    ctx.textAlign = 'right'; ctx.fillStyle = '#FFB8B0'; ctx.font = `800 34px ${SANS}`;
    ctx.fillText('우리도 보기 →', W - X, H - 46); ctx.textAlign = 'left';
    return c;
  }

  // 가족: d = { title, members:[{label, plain, element, title, child}], months:[{label, tag}], best, care }
  const EL_DOT = { 목: '#6FD39A', 화: '#FF8A7A', 토: '#F2C46B', 금: '#D5DBE6', 수: '#7FB2FF' };
  function drawFamily(d) {
    const c = document.createElement('canvas');
    c.width = W; c.height = H;
    const ctx = c.getContext('2d');
    const g = ctx.createLinearGradient(0, 0, W * 0.4, H);
    g.addColorStop(0, '#1E2340'); g.addColorStop(0.55, '#33406B'); g.addColorStop(1, '#C9772F');
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = 'rgba(255,255,255,.05)';
    ctx.font = `900 520px ${SERIF}`;
    ctx.fillText('家', W - 500, 760);

    const X = 84;
    ctx.fillStyle = '#FFD9A0'; ctx.font = `800 30px ${SANS}`;
    ctx.fillText('날사주  ·  우리 가족 2027', X, 120);
    ctx.fillStyle = 'rgba(255,255,255,.8)'; ctx.font = `600 44px ${SANS}`;
    ctx.fillText(`${d.members.length}식구의 2027년은`, X, 214);
    ctx.fillStyle = '#fff'; ctx.font = `800 84px ${SANS}`;
    let y = 318;
    for (const line of wrap(ctx, d.title, W - X * 2).slice(0, 2)) { ctx.fillText(line, X, y); y += 100; }

    // 식구마다: 2열 칸 (5명이면 마지막 칸이 한 줄을 다 쓴다)
    const gap = 14, cw = (W - X * 2 - gap) / 2, rows = Math.ceil(d.members.length / 2);
    const area = 850 - (y - 40); // 제목 아래부터 열두 달 위까지
    const ch = Math.max(112, Math.min(150, (area - 40 - gap * (rows - 1)) / rows)), k = ch / 112;
    let top = (y - 40) + Math.max(0, (area - (rows * ch + gap * (rows - 1))) / 2);
    d.members.forEach((m, i) => {
      const full = d.members.length % 2 === 1 && i === d.members.length - 1;
      const x = full ? X : X + (i % 2) * (cw + gap), w = full ? W - X * 2 : cw;
      const yy = top + Math.floor(i / 2) * (ch + gap);
      ctx.fillStyle = 'rgba(255,255,255,.1)'; ctx.beginPath(); ctx.roundRect(x, yy, w, ch, 20); ctx.fill();
      const ly = yy + ch * 0.42, ty = yy + ch * 0.8;
      ctx.fillStyle = EL_DOT[m.element] || '#fff'; ctx.beginPath(); ctx.arc(x + 34, ly - 11 * k, 11 * k, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#fff'; ctx.font = `800 ${Math.round(32 * Math.min(k, 1.15))}px ${SANS}`;
      ctx.fillText(wrap(ctx, m.label, w - 260)[0], x + 34 + 22 * k, ly);
      ctx.fillStyle = EL_DOT[m.element] || '#fff'; ctx.font = `700 ${Math.round(26 * Math.min(k, 1.1))}px ${SANS}`; ctx.textAlign = 'right';
      ctx.fillText(`'${m.plain}'의 날`, x + w - 24, ly); ctx.textAlign = 'left';
      ctx.fillStyle = 'rgba(255,255,255,.85)'; ctx.font = `600 ${Math.round(28 * Math.min(k, 1.12))}px ${SANS}`;
      ctx.fillText(wrap(ctx, m.title, w - 50)[0], x + 26, ty);
    });

    // 열두 달: 가족 기회는 별, 챙길 달은 주황
    const base = 1040, mg = 12, mw = (W - X * 2 - mg * 11) / 12;
    ctx.fillStyle = 'rgba(255,255,255,.6)'; ctx.font = `700 28px ${SANS}`;
    ctx.fillText('2027 열두 달, 우리 가족', X, 890);
    const COL = { '가족 기회': '#FFD27A', 평온: 'rgba(255,255,255,.28)', '챙길 달': '#FF9C7A' };
    const HT = { '가족 기회': 110, 평온: 70, '챙길 달': 40 };
    d.months.forEach((m, i) => {
      const x = X + i * (mw + mg), h = HT[m.tag] || 70;
      ctx.fillStyle = 'rgba(255,255,255,.06)'; ctx.beginPath(); ctx.roundRect(x, base - 110, mw, 110, 12); ctx.fill();
      ctx.fillStyle = COL[m.tag] || COL.평온; ctx.beginPath(); ctx.roundRect(x, base - h, mw, h, 12); ctx.fill();
      ctx.textAlign = 'center';
      if (m.tag === '가족 기회') { ctx.fillStyle = '#5A3A10'; ctx.font = `700 28px ${SANS}`; ctx.fillText('★', x + mw / 2, base - h + 36); }
      ctx.fillStyle = 'rgba(255,255,255,.85)'; ctx.font = `700 26px ${SANS}`;
      ctx.fillText(m.label, x + mw / 2, base + 38); ctx.textAlign = 'left';
    });

    const by = 1098, bw = (W - X * 2 - 20) / 2;
    [['온 가족이 좋은 달', d.best, '#FFD27A'], ['서로 챙길 달', d.care, '#FF9C7A']].forEach(([label, val, color], i) => {
      const x = X + i * (bw + 20);
      ctx.fillStyle = 'rgba(255,255,255,.1)'; ctx.beginPath(); ctx.roundRect(x, by, bw, 92, 18); ctx.fill();
      ctx.fillStyle = color; ctx.beginPath(); ctx.arc(x + 30, by + 46, 9, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,.78)'; ctx.font = `600 26px ${SANS}`; ctx.fillText(label, x + 50, by + 55);
      ctx.fillStyle = '#fff'; ctx.font = `800 ${String(val).length > 5 ? 34 : 42}px ${SANS}`; ctx.textAlign = 'right';
      ctx.fillText(val, x + bw - 24, by + 60); ctx.textAlign = 'left';
    });

    ctx.fillStyle = 'rgba(255,255,255,.16)'; ctx.fillRect(X, H - 140, W - X * 2, 2);
    ctx.fillStyle = 'rgba(255,255,255,.72)'; ctx.font = `500 30px ${SANS}`;
    ctx.fillText('생년월일로 보는 우리 가족 2027 · 무료', X, H - 90);
    ctx.fillStyle = '#fff'; ctx.font = `800 36px ${SANS}`; ctx.fillText(SITE + '/family', X, H - 42);
    ctx.textAlign = 'right'; ctx.fillStyle = '#FFD9A0'; ctx.font = `800 32px ${SANS}`;
    ctx.fillText('우리 집도 보기 →', W - X, H - 42); ctx.textAlign = 'left';
    return c;
  }

  // 반려동물: d = { pet, owner (이름, 없으면 ''), species: dog|cat|other, image, type, bond, score, months:[{label, tag}], best, rest }
  function drawPet(d) {
    const c = document.createElement('canvas');
    c.width = W; c.height = H;
    const ctx = c.getContext('2d');
    const g = ctx.createLinearGradient(0, 0, W * 0.45, H);
    g.addColorStop(0, '#123A3A'); g.addColorStop(0.55, '#1F5E55'); g.addColorStop(1, '#D08A3C');
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = 'rgba(255,255,255,.05)';
    ctx.font = `900 560px ${SERIF}`;
    ctx.fillText({ dog: '犬', cat: '猫' }[d.species] || '寵', W - 540, 760);

    const X = 84, name = d.pet || '우리 아이';
    ctx.fillStyle = '#FFE0A8'; ctx.font = `800 30px ${SANS}`;
    ctx.fillText('날사주  ·  우리 아이와 나의 2027', X, 120);
    ctx.fillStyle = 'rgba(255,255,255,.82)'; ctx.font = `600 46px ${SANS}`;
    ctx.fillText(wrap(ctx, `${name}${josaEun(name)} 2027년에도`, W - X * 2)[0], X, 222);
    ctx.fillStyle = '#fff'; ctx.font = `800 100px ${SANS}`;
    ctx.fillText(`'${d.image}'`, X, 344);
    ctx.font = `800 72px ${SANS}`; ctx.fillStyle = '#FFE08A';
    let y = 444;
    for (const line of wrap(ctx, d.type, W - X * 2).slice(0, 2)) { ctx.fillText(line, X, y); y += 88; }

    // 찰떡 지수
    const ty = Math.max(y + 6, 520);
    ctx.fillStyle = 'rgba(255,255,255,.1)'; ctx.beginPath(); ctx.roundRect(X, ty, W - X * 2, 190, 26); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,.72)'; ctx.font = `700 32px ${SANS}`; ctx.fillText('2027 찰떡 지수', X + 40, ty + 64);
    ctx.fillStyle = '#fff'; ctx.font = `700 36px ${SANS}`;
    ctx.fillText(wrap(ctx, d.bond, 560)[0], X + 40, ty + 128);
    ctx.fillStyle = '#FFE08A'; ctx.font = `900 118px ${SANS}`; ctx.textAlign = 'right';
    ctx.fillText(`${d.score}%`, W - X - 36, ty + 146); ctx.textAlign = 'left';

    // 열두 달: 함께 신나는 달은 발자국 대신 동그라미, 쉬어 갈 달은 낮게
    const base = 1010, gap = 12, cw = (W - X * 2 - gap * 11) / 12;
    ctx.fillStyle = 'rgba(255,255,255,.62)'; ctx.font = `700 30px ${SANS}`;
    ctx.fillText(`2027 열두 달, ${d.owner || '나'}와 ${name}`, X, 818);
    const COL = { '함께 신나는 달': '#7FE3C9', 평온: 'rgba(255,255,255,.28)', '쉬어 가기': '#FFC978' };
    const HT = { '함께 신나는 달': 130, 평온: 84, '쉬어 가기': 46 };
    d.months.forEach((m, i) => {
      const x = X + i * (cw + gap), h = HT[m.tag] || 84;
      ctx.fillStyle = 'rgba(255,255,255,.06)'; ctx.beginPath(); ctx.roundRect(x, base - 130, cw, 130, 12); ctx.fill();
      ctx.fillStyle = COL[m.tag] || COL.평온; ctx.beginPath(); ctx.roundRect(x, base - h, cw, h, 12); ctx.fill();
      if (m.tag === '함께 신나는 달') { ctx.fillStyle = '#0E4D44'; ctx.beginPath(); ctx.arc(x + cw / 2, base - h + 26, 9, 0, Math.PI * 2); ctx.fill(); }
      ctx.textAlign = 'center'; ctx.fillStyle = 'rgba(255,255,255,.85)'; ctx.font = `700 28px ${SANS}`;
      ctx.fillText(m.label, x + cw / 2, base + 42); ctx.textAlign = 'left';
    });

    const by = 1080, bw = (W - X * 2 - 20) / 2;
    [['함께 신나는 달', d.best, '#7FE3C9'], ['쉬어 갈 달', d.rest, '#FFC978']].forEach(([label, val, color], i) => {
      const x = X + i * (bw + 20);
      ctx.fillStyle = 'rgba(255,255,255,.1)'; ctx.beginPath(); ctx.roundRect(x, by, bw, 100, 18); ctx.fill();
      ctx.fillStyle = color; ctx.beginPath(); ctx.arc(x + 32, by + 50, 10, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,.78)'; ctx.font = `600 28px ${SANS}`; ctx.fillText(label, x + 54, by + 59);
      ctx.fillStyle = '#fff'; ctx.font = `800 ${String(val).length > 5 ? 36 : 44}px ${SANS}`; ctx.textAlign = 'right';
      ctx.fillText(val, x + bw - 26, by + 64); ctx.textAlign = 'left';
    });

    ctx.fillStyle = 'rgba(255,255,255,.16)'; ctx.fillRect(X, H - 140, W - X * 2, 2);
    ctx.fillStyle = 'rgba(255,255,255,.74)'; ctx.font = `500 30px ${SANS}`;
    ctx.fillText('생일 하나로 보는 우리 아이 2027 · 무료', X, H - 90);
    ctx.fillStyle = '#fff'; ctx.font = `800 36px ${SANS}`; ctx.fillText(SITE + '/pet', X, H - 42);
    ctx.textAlign = 'right'; ctx.fillStyle = '#FFE0A8'; ctx.font = `800 32px ${SANS}`;
    ctx.fillText('우리 애도 보기 →', W - X, H - 42); ctx.textAlign = 'left';
    return c;
  }
  // 받침이 있으면 '은', 없으면 '는'
  function josaEun(w) { const ch = String(w).charCodeAt(String(w).length - 1); return ch >= 0xac00 && ch <= 0xd7a3 && (ch - 0xac00) % 28 ? '은' : '는'; }

  window.ShareCard = { draw, drawMe, drawCouple, drawFamily, drawPet, share, bestAndCaution, SITE };
})();
