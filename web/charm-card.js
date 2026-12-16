// 2027 행운 카드: 유료 리포트마다 하나씩, 휴대폰 배경화면 크기(1080×1920)로 그린다.
// d = { name, word, color, hex, item, number, blessing, to }
(function () {
  const W = 1080, H = 1920;
  const SANS = '"Apple SD Gothic Neo","Noto Sans KR",Pretendard,sans-serif';
  const SERIF = '"Noto Serif KR","Apple Myungjo","Nanum Myeongjo",serif';

  function wrap(ctx, text, maxW) {
    const lines = []; let line = '';
    for (const word of String(text || '').split(' ')) {
      const test = line ? line + ' ' + word : word;
      if (ctx.measureText(test).width <= maxW) { line = test; continue; }
      if (line) lines.push(line);
      line = '';
      for (const ch of word) { if (ctx.measureText(line + ch).width > maxW) { lines.push(line); line = ch; } else line += ch; }
    }
    if (line) lines.push(line);
    return lines;
  }
  const hexRgb = (h) => { const n = parseInt(String(h).slice(1), 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; };
  const mix = (h, t, k) => { const a = hexRgb(h), b = hexRgb(t); return `rgb(${a.map((v, i) => Math.round(v + (b[i] - v) * k)).join(',')})`; };

  function draw(d) {
    const hex = /^#[0-9a-f]{6}$/i.test(d.hex || '') ? d.hex : '#8A3B4A';
    const c = document.createElement('canvas'); c.width = W; c.height = H;
    const ctx = c.getContext('2d');
    const g = ctx.createLinearGradient(0, 0, W * 0.5, H);
    g.addColorStop(0, mix(hex, '#000000', 0.55)); g.addColorStop(0.55, mix(hex, '#000000', 0.15)); g.addColorStop(1, mix(hex, '#FFE9C7', 0.35));
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);

    // 테두리와 별 무늬
    ctx.strokeStyle = 'rgba(255,240,210,.55)'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.roundRect(54, 54, W - 108, H - 108, 44); ctx.stroke();
    ctx.lineWidth = 1.5; ctx.beginPath(); ctx.roundRect(74, 74, W - 148, H - 148, 34); ctx.stroke();
    let seed = 0; for (const ch of String(d.name || '') + (d.word || '')) seed = (seed * 31 + ch.charCodeAt(0)) % 100000;
    const rnd = () => ((seed = (seed * 9301 + 49297) % 233280) / 233280);
    for (let i = 0; i < 46; i++) {
      ctx.fillStyle = `rgba(255,245,220,${0.15 + rnd() * 0.5})`;
      ctx.beginPath(); ctx.arc(110 + rnd() * (W - 220), 110 + rnd() * (H - 220), 1.5 + rnd() * 3.5, 0, Math.PI * 2); ctx.fill();
    }

    ctx.textAlign = 'center';
    ctx.fillStyle = '#FFE6B8'; ctx.font = `800 34px ${SANS}`;
    ctx.fillText('2027  행운 카드', W / 2, 190);
    ctx.fillStyle = 'rgba(255,255,255,.7)'; ctx.font = `600 30px ${SERIF}`;
    ctx.fillText('丁未年 · 붉은 양의 해', W / 2, 240);

    if (d.to) { ctx.fillStyle = 'rgba(255,255,255,.88)'; ctx.font = `600 40px ${SANS}`; ctx.fillText(`${d.to}에게`, W / 2, 360); }
    ctx.fillStyle = '#fff'; ctx.font = `800 76px ${SERIF}`;
    let y = 470;
    for (const line of wrap(ctx, d.name, W - 240).slice(0, 2)) { ctx.fillText(line, W / 2, y); y += 92; }

    // 가운데 동그라미: 한 단어
    const cy = Math.max(y + 230, 800), r = 220;
    const rg = ctx.createRadialGradient(W / 2, cy - 60, 30, W / 2, cy, r);
    rg.addColorStop(0, 'rgba(255,240,205,.95)'); rg.addColorStop(1, 'rgba(255,214,150,.55)');
    ctx.fillStyle = rg; ctx.beginPath(); ctx.arc(W / 2, cy, r, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,.7)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(W / 2, cy, r + 22, 0, Math.PI * 2); ctx.stroke();
    ctx.fillStyle = mix(hex, '#000000', 0.45);
    const word = String(d.word || '').slice(0, 6);
    ctx.font = `900 ${word.length <= 2 ? 150 : word.length <= 3 ? 120 : word.length <= 4 ? 96 : 78}px ${SERIF}`;
    ctx.textBaseline = 'middle'; ctx.fillText(word, W / 2, cy + 6); ctx.textBaseline = 'alphabetic';

    // 응원 한 문장
    y = cy + r + 130;
    ctx.fillStyle = '#fff'; ctx.font = `700 54px ${SANS}`;
    for (const line of wrap(ctx, d.blessing, W - 260).slice(0, 3)) { ctx.fillText(line, W / 2, y); y += 74; }

    // 색 · 물건 · 숫자
    const by = Math.max(y + 50, 1470), bw = (W - 220 - 40) / 3;
    [['행운의 색', d.color, true], ['곁에 둘 물건', d.item], ['행운의 숫자', d.number]].forEach(([label, val, sw], i) => {
      const x = 110 + i * (bw + 20);
      ctx.fillStyle = 'rgba(255,255,255,.13)'; ctx.beginPath(); ctx.roundRect(x, by, bw, 210, 26); ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,.75)'; ctx.font = `600 28px ${SANS}`; ctx.fillText(label, x + bw / 2, by + 56);
      if (sw) { ctx.fillStyle = hex; ctx.strokeStyle = '#fff'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(x + bw / 2, by + 104, 24, 0, Math.PI * 2); ctx.fill(); ctx.stroke(); }
      ctx.fillStyle = '#fff';
      const v = String(val || '');
      ctx.font = `800 ${v.length > 7 ? 30 : v.length > 4 ? 36 : 46}px ${SANS}`;
      const lines = wrap(ctx, v, bw - 30).slice(0, 2);
      const vy = sw ? by + 172 : by + (lines.length > 1 ? 120 : 140);
      lines.forEach((ln, k) => ctx.fillText(ln, x + bw / 2, vy + k * 42));
    });

    ctx.fillStyle = 'rgba(255,255,255,.6)'; ctx.font = `600 28px ${SANS}`;
    ctx.fillText('날사주 · saju.minglelabs.app', W / 2, H - 120);
    ctx.textAlign = 'left';
    return c;
  }

  // 저장: 휴대폰은 공유창(사진에 저장), 안 되면 파일로 내려받기
  async function save(canvas, filename = 'nalsaju-2027-luck.png') {
    const blob = await new Promise((r) => canvas.toBlob(r, 'image/png'));
    const file = new File([blob], filename, { type: 'image/png' });
    try {
      if (navigator.canShare && navigator.canShare({ files: [file] })) { await navigator.share({ files: [file] }); return 'shared'; }
    } catch (e) { if (e && e.name === 'AbortError') return 'cancel'; }
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob); a.download = filename;
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 4000);
    return 'download';
  }

  window.CharmCard = { draw, save };
})();
