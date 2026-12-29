// 연인·가족·반려동물·아이 페이지의 결제 카드를 '나' 페이지와 같게 바꾼다.
// 1) 결제 카드 위에 "실제 리포트는 이렇게 씁니다" 예시(견본 리포트에서 그대로 뽑은 문장)
// 2) 고민 입력을 이메일보다 먼저, 이메일은 선택  3) 모두 동의  4) 산 리포트 다시 보기
(() => {
  const EX = {
    couple: {
      url: '/r/nsdtD9eDLxamO3NNpcwwyuselY', who: '지안 ♥ 도윤', q: '2027년에 결혼 이야기를 꺼내도 될까요?',
      answer: '지안님이 지치기 쉬운 3월, 도윤님이 지치기 쉬운 5월에는 무거운 이야기를 미뤄 두세요. 8월 여행에서 가볍게 마음을 나누고, 둘의 흐름이 안정되는 1월에 깊이 이야기하면 좋습니다.',
      items: [
        { m: '3월', tone: ['배려', '#B45309', '#FEF3C7'], title: '지안님을 쉬게 해 줄 달', text: '지안님은 일과 책임이 한꺼번에 몰려 말이 날카로워지기 쉽습니다. 도윤님이 저녁 설거지나 장보기를 먼저 맡고 하소연을 끝까지 들어 주면 큰 힘이 됩니다.', act: '주말 하루는 약속을 비우고 집에서 푹 쉬어 보세요.' },
        { k: '부딪히기 쉬운 점 · 말을 아끼다 생기는 틈', text: '두 분 모두 힘들 때 속으로 삭이기 쉽습니다. 서운함은 그날 안에 짧게라도 꺼내 두세요.', act: '이럴 땐 이렇게: "지금 조금 지쳤는데 잠깐 쉬었다가 다시 이야기하자"' },
      ],
    },
    family: {
      url: '/r/nsv1oCLOZ2hVkPdUUI4Jd-Ntvh', who: '서연네 네 식구', q: '친정어머니와 합가를 해도 괜찮을까요?',
      answer: '할지 말지보다 언제, 어떻게 합칠지에 마음을 쓰시길 권합니다. 4월에 충분히 이야기를 나누고, 정숙이 지치기 쉬운 6~7월에는 큰 변화를 몰아넣지 않는 편이 편안할 수 있어요.',
      items: [
        { k: '식구마다 2027년은 · 서연', text: '유연하게 뻗어 가는 덩굴 같은 기운이라, 올해는 손재주와 생각을 밖으로 꺼내 쓰기 좋은 해예요.', act: '식구가 해 줄 것: 준호와 정숙이 서연에게 일주일에 한 번은 혼자 쉬거나 좋아하는 일을 할 시간을 따로 만들어 주세요.' },
        { m: '9월', tone: ['가족 기회', '#1F8F5F', '#E7F6EE'], title: '가족 여행 하기 좋은 달', text: '한 해 중 온 가족의 흐름이 가장 잘 맞는 달입니다. 함께 보낸 시간이 오래 기억에 남기 쉬워요.', act: '이틀 이상 가족 여행을 떠나 하린이 사진이나 그림으로 여행 기록을 남기게 해 주세요.' },
      ],
    },
    kid: {
      url: '/r/nsAKPMbqd5xbS5D5-reN9RAuuv', who: '시우', q: '내년에 초등학교에 들어가는데 잘 적응할까요?',
      answer: '입학하는 3월은 차분하게 흘러가는 달이고, 4월과 5월에는 즐거운 일이 늘기 쉽습니다. 집에 와서 투정이 늘어도 이상한 일이 아닙니다. 하루를 들어 주는 시간이 시우에게는 큰 디딤돌이 됩니다.',
      items: [
        { k: '이렇게 칭찬해 주세요', text: '촛불 기운의 아이는 결과보다 마음을 알아봐 줄 때 더 환해지기 쉬워요.', act: '"친구한테 먼저 말 건 거 정말 용기 있었어"' },
        { k: '속상할 때 통하는 대화법', text: '"왜 그랬어, 빨리 말해 봐" 대신 "많이 속상했구나, 준비되면 얘기해 줘"라고 말해 주세요.' },
        { k: '시우와 아빠 태현', text: '걱정을 담은 질문이 이어지면 시우가 입을 닫을 수 있어요.', act: '질문은 하나만 하고, 시우가 말을 시작하면 끝까지 고개만 끄덕이며 들어 주세요.' },
      ],
    },
    pet: {
      url: '/r/nsCKzzqVeewJm1YRgt2M0TBpKM', who: '보리(강아지) ♥ 유나', q: '내년에 이사하는데 보리가 잘 적응할까요?',
      answer: '보리는 낯선 곳보다 익숙한 사람에게서 마음을 놓는 편이라, 유나님이 곁에 있다면 천천히 적응할 수 있어요. 쓰던 담요와 밥그릇을 그대로 챙기고, 밥과 산책 시간을 지켜 주세요.',
      items: [
        { k: "보리는 이런 아이 · '이슬비' 타입 눈치 백단 감성파", text: '유나님의 기분을 먼저 알아채고, 조용한 곳과 부드러운 목소리에서 편해지는 편이에요.', act: '이렇게 해 주세요: 보리 이름을 부를 때 한 톤 낮고 부드럽게 불러 주세요.' },
        { m: '3월', tone: ['함께 신나는 달', '#1F8F5F', '#E7F6EE'], title: '봄 냄새 따라 걷는 달', text: '생각이 술술 풀리고 말이 잘 통하는 달이에요. 보리도 차분하게 유나님 곁을 따라요.', act: '새싹 돋는 공원에서 천천히 냄새 맡으며 걸어 보세요.' },
      ],
    },
  };
  const page = /\/couple/.test(location.pathname) ? 'couple' : /\/family/.test(location.pathname) ? 'family' : /\/kid/.test(location.pathname) ? 'kid' : /\/pet/.test(location.pathname) ? 'pet' : '';
  const ex = EX[page];
  const $ = (id) => document.getElementById(id);
  const card = $('buy-card');
  if (!ex || !card) return;

  const css = document.createElement('style');
  css.textContent = `.ex{border:1.5px solid #E5D5C2}.ex .t-kicker{font-family:inherit;font-size:13px;line-height:1.5;letter-spacing:0;color:var(--sub)}
.ex-q{margin-top:8px;padding:12px 14px;border-radius:12px;background:#F4EFE7}.ex-q b{font-size:14px}.ex-q p{margin:4px 0 0;font-size:15px}
.ex-m{padding:14px 0 0;margin-top:14px;border-top:1px dashed var(--line)}.ex-m p{margin:4px 0 0;font-size:15px}
.ex-h{display:flex;align-items:center;gap:8px}.ex-h b{font-size:18px}.ex-tone{font-size:12px;font-weight:700;padding:2px 8px;border-radius:99px}
.ex-k{font-size:13px;color:var(--sub)}.ex-do{color:#1F8F5F;font-weight:600}.ex-t{font-weight:700}
.ex-all{display:block;margin-top:14px;text-align:center;font-weight:700;color:var(--accent);text-decoration:none}
.check.all{padding-bottom:8px;border-bottom:1px solid var(--line);margin-bottom:4px}
.again{display:block;margin:14px auto 0;max-width:340px;text-align:center;padding:10px;border-radius:12px;background:#fff;border:1px solid var(--line);font-weight:700;text-decoration:none;color:var(--ink)}`;
  document.head.append(css);

  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const item = (it) => `<div class="ex-m">${it.m
    ? `<div class="ex-h"><b>${esc(it.m)}</b><span class="ex-tone" style="color:${it.tone[1]};background:${it.tone[2]}">${esc(it.tone[0])}</span></div><p class="ex-t">${esc(it.title)}</p>`
    : `<b class="ex-k">${esc(it.k)}</b>`}<p>${esc(it.text)}</p>${it.act ? `<p class="ex-do">→ ${esc(it.act)}</p>` : ''}</div>`;
  const h2 = document.createElement('h2');
  h2.textContent = '실제 리포트는 이렇게 씁니다';
  const box = document.createElement('div');
  box.className = 'card ex';
  box.innerHTML = `<small class="t-kicker">예시 · ${esc(ex.who)}(가명) · 고민: "${esc(ex.q)}"</small>
    <div class="ex-q"><b>고민에 먼저 답을 드립니다</b><p>"${esc(ex.answer)}"</p></div>
    ${ex.items.map(item).join('')}
    <a class="ex-all" href="${ex.url}" target="_blank" rel="noopener">예시 리포트 전체 보기 →</a>`;
  card.before(h2, box);

  // 고민을 먼저, 이메일은 선택
  const email = $('email'), concern = $('concern');
  const eLabel = document.querySelector('label[for=email]'), cLabel = document.querySelector('label[for=concern]');
  if (email && concern && eLabel && cLabel) {
    eLabel.before(cLabel, concern);
    cLabel.innerHTML = '올해 가장 궁금한 것 <span style="font-weight:400">(적으면 첫머리에서 답해 드려요)</span>';
    eLabel.innerHTML = '리포트 주소 받을 이메일 <span style="font-weight:400">(선택)</span>';
    email.placeholder = '안 적어도 결제 뒤 바로 열립니다';
  }

  // 모두 동의: 지금 보이는 필수 동의를 한 번에
  const agree = card.querySelector('.agree');
  if (agree) {
    const all = document.createElement('label');
    all.className = 'check all';
    all.innerHTML = '<input type="checkbox" id="agree-all"><span><b>모두 동의합니다</b></span>';
    agree.prepend(all);
    const boxes = () => [...agree.querySelectorAll('input[type=checkbox]:not(#agree-all)')].filter((b) => !b.closest('[hidden]'));
    $('agree-all').addEventListener('change', (e) => boxes().forEach((b) => { b.checked = e.target.checked; }));
    agree.addEventListener('change', (e) => { if (e.target.id !== 'agree-all') $('agree-all').checked = boxes().every((b) => b.checked); });
  }

  const fine = document.createElement('p');
  fine.className = 'fine';
  fine.textContent = '2,900원 · 부가세 포함 · 결제 후 1~2분 안에 리포트가 완성되고, 주소는 1년 동안 그대로입니다';
  $('buy')?.after(fine);

  // 이 기기에서 산 리포트가 있으면 다시 열 수 있게
  try {
    const list = JSON.parse(localStorage.getItem('reports') || '[]');
    const form = document.querySelector('form');
    if (list.length && form) {
      const a = document.createElement('a');
      a.className = 'again'; a.href = list[0]; a.textContent = '이 기기에서 받은 내 리포트 다시 보기 →';
      form.before(a);
    }
  } catch {}
})();
