// '내 성격 순위': 릴스(손절·괜찮은 척·퍼주기·답장·화·짝사랑·고집·정 떨어지는 말·풀리는 법·연락 불안 등)를 본 사람이 생일로 자기 순위를 바로 확인한다.
// 태어난 날은 60가지(60갑자)다. 하늘 글자와 땅 글자에 주제별 점수를 주고 60가지를 줄 세운 재미용 순위다.
// 전부 이 기기에서 계산하고 서버로 보내지 않는다.
(function () {
  const STEMS = '甲乙丙丁戊己庚辛壬癸', BRANCHES = '子丑寅卯辰巳午未申酉戌亥';
  const TOPICS = [
    { id: 'cut', icon: '✂️', name: '손절하면 진짜 끝', stem: [6, 2, 5, 3, 4, 1, 10, 9, 7, 8], branch: [7, 4, 8, 2, 6, 9, 5, 1, 11, 12, 10, 3],
      say: ['정 떼는 순간, 이름까지 잊는 편이에요', '세 번은 참아요. 네 번째는 없어요', '끝났다면서 프로필은 한 번 더 봐요', '욕하면서도 결국 다시 만나요'] },
    { id: 'fine', icon: '🫠', name: '“괜찮아” 해 놓고 안 괜찮음', stem: [2, 9, 1, 8, 5, 7, 3, 6, 4, 10], branch: [10, 8, 1, 12, 5, 7, 2, 11, 4, 9, 3, 6],
      say: ['괜찮다고 한 날, 집에 와서 세 번 되감아요', '말은 괜찮은데 답장이 짧아져요', '안 괜찮으면 얼굴에 먼저 나와요', '안 괜찮으면 그 자리에서 말해요'] },
    { id: 'give', icon: '🥲', name: '퍼주고 상처받음', stem: [5, 8, 9, 10, 6, 7, 2, 1, 4, 3], branch: [2, 9, 6, 8, 5, 1, 7, 10, 3, 4, 11, 12],
      say: ['부탁을 거절한 날엔 잠이 안 와요', '다 해 주고, 고맙다는 말만 기다려요', '받은 만큼은 꼭 돌려주는 편이에요', '줄 사람과 안 줄 사람이 확실해요'] },
    { id: 'reply', icon: '💬', name: '카톡 답장 늦음', stem: [5, 6, 1, 2, 8, 7, 4, 3, 9, 10], branch: [9, 10, 2, 3, 8, 7, 1, 6, 4, 5, 11, 12],
      say: ['마음으로는 벌써 답장했어요', '“이따 해야지” 하고 사흘이 지나요', '중요한 것만 골라서 빨리 답해요', '알림이 뜨면 이미 손이 가 있어요'] },
    { id: 'anger', icon: '😶', name: '화나면 무서움', stem: [7, 2, 9, 3, 6, 1, 10, 8, 5, 4], branch: [5, 4, 12, 1, 10, 9, 8, 2, 7, 6, 11, 3],
      say: ['목소리가 낮아지면 그때부터 진짜예요', '웃으면서 팩트만 하나씩 꺼내요', '욱했다가 먼저 사과하는 편이에요', '화난 줄 알았는데 배고픈 거였어요'] },
    { id: 'crush', icon: '🫣', name: '좋아하면 티 남', stem: [6, 5, 10, 9, 4, 3, 2, 7, 8, 1], branch: [4, 1, 9, 10, 7, 3, 12, 8, 6, 5, 11, 2],
      say: ['본인만 모르고 다 알고 있어요', '이름만 들려도 입꼬리가 올라가요', '괜히 더 차갑게 굴어요', '끝까지 아닌 척, 무덤까지 가져가요'] },
    { id: 'stub', icon: '🪨', name: '고집 셈', stem: [9, 4, 6, 1, 10, 7, 8, 5, 3, 2], branch: [3, 12, 9, 1, 11, 6, 7, 5, 2, 8, 10, 4],
      say: ['“알겠어” 하고 절대 안 바꿔요', '일단 우기고 나서 검색해 봐요', '근거가 나오면 깔끔하게 인정해요', '좋은 게 좋은 거, 금방 맞춰 줘요'] },
    { id: 'ghost', icon: '🫥', name: '잠수 잘 탐', stem: [3, 9, 2, 6, 10, 8, 5, 4, 7, 1], branch: [8, 10, 3, 6, 2, 9, 4, 1, 7, 11, 12, 5],
      say: ['말없이 사라졌다가 아무렇지 않게 돌아와요', '“나 좀 쉴게” 하고 폰을 꺼 둬요', '잠수 중에도 스토리는 올려요', '사흘을 못 버티고 먼저 연락해요'] },
    { id: 'impr', icon: '😳', name: '첫인상이랑 다름', stem: [5, 10, 3, 4, 2, 6, 9, 8, 1, 7], branch: [11, 6, 2, 9, 3, 8, 4, 10, 5, 12, 7, 1],
      say: ['“처음엔 무서웠어” 소리를 자주 들어요', '친해지면 말이 세 배로 늘어요', '센 척하지만 속은 여려요', '처음 본 날부터 다 보여 주는 편이에요'] },
    { id: 'jeal', icon: '🙂', name: '티 안 나게 질투', stem: [8, 4, 1, 9, 6, 2, 10, 7, 3, 5], branch: [6, 9, 4, 3, 10, 2, 7, 1, 12, 5, 11, 8],
      say: ['웃으면서 다 기억해 둬요', '속으로 조용히 점수를 매겨요', '쿨한 척하다가 하루 만에 잊어요', '부러우면 그냥 어떻게 했냐고 물어봐요'] },
    { id: 'alone', icon: '🔋', name: '혼자 있어야 충전', stem: [4, 7, 1, 8, 9, 10, 5, 6, 3, 2], branch: [12, 7, 3, 2, 5, 4, 1, 8, 11, 10, 9, 6],
      say: ['약속이 취소되면 솔직히 신나요', '사람 만난 다음 날은 꼭 비워 둬요', '둘이서 만나는 게 딱 좋아요', '사람을 만나야 기운이 나요'] },
    { id: 'noret', icon: '🚪', name: '헤어지면 안 돌아옴', stem: [7, 3, 6, 2, 5, 1, 10, 9, 8, 4], branch: [9, 5, 1, 4, 8, 6, 2, 3, 10, 12, 11, 7],
      say: ['끝났다고 정하면 번호부터 지워요', '한 번은 흔들려도 돌아가진 않아요', '술 마신 밤엔 프사를 한 번 봐요', '결국 다시 만나 본 적 있어요'] },
    { id: 'grudge', icon: '📝', name: '서운한 거 안 잊음', stem: [4, 9, 2, 8, 6, 10, 5, 7, 3, 1], branch: [3, 10, 6, 4, 9, 2, 1, 11, 7, 12, 8, 5],
      say: ['말투와 날짜까지 다 기억해요', '용서는 했는데 기억은 남아요', '사과만 받으면 깨끗이 잊어요', '자고 일어나면 리셋돼요'] },
    { id: 'burst', icon: '💥', name: '참다가 한 번에 터짐', stem: [5, 10, 3, 7, 9, 4, 8, 6, 1, 2], branch: [6, 7, 4, 10, 2, 3, 1, 5, 9, 11, 12, 8],
      say: ['열 번 참고 한 번에 다 말해요', '터지기 전에 유난히 조용해져요', '그때그때 조금씩 말하는 편이에요', '참지 않고 바로 말해서 터질 일이 없어요'] },
    { id: 'word', icon: '🙂', name: '그 말 들으면 정 떨어짐', stem: [6, 3, 8, 4, 2, 9, 10, 7, 1, 5], branch: [10, 6, 9, 3, 8, 12, 4, 2, 11, 7, 5, 1],
      say: ['그 말 듣는 순간, 마음이 식어요', '바로 티는 안 내도 그 말은 기억해요', '서운하긴 해도 하루면 넘어가요', '무슨 말을 들어도 금방 털어요'] },
    { id: 'soothe', icon: '🫶', name: '삐져도 금방 풀림', stem: [9, 2, 10, 5, 7, 4, 1, 3, 8, 6], branch: [7, 8, 5, 11, 2, 6, 12, 10, 3, 1, 4, 9],
      say: ['맛있는 거 하나면 바로 풀려요', '먼저 말 걸어 주면 금방 풀려요', '사과는 받아도 시간이 좀 걸려요', '말보다 달라진 행동을 봐야 풀려요'] },
    { id: 'worry', icon: '📱', name: '연락 안 되면 불안', stem: [3, 8, 2, 10, 6, 5, 9, 1, 7, 4], branch: [5, 9, 11, 2, 4, 10, 1, 7, 12, 8, 3, 6],
      say: ['답장이 늦으면 최악부터 떠올라요', '괜찮은 척해도 폰을 자꾸 봐요', '바쁘겠지 하고 한 시간은 버텨요', '연락 안 된 줄도 모르고 지나가요'] },
    // 돈복은 해마다 바뀐다: 2027년(丁未) 두 글자가 태어난 날 두 글자에게 재물·합이면 높고 충·형·해면 낮다
    { id: 'money27', icon: '💰', name: '2027년 돈복 많음', stem: [8, 7, 3, 5, 2, 1, 6, 4, 10, 9], branch: [3, 1, 9, 10, 7, 8, 12, 6, 5, 4, 2, 11],
      say: ['돈이 제 발로 걸어 들어오기 쉬운 해예요', '일한 만큼 차곡차곡 쌓이기 쉬운 해예요', '월급이 통장을 스치고 지나가기 쉬운 해예요', '안 쓰는 게 버는 거인 해예요'] },
    // 잘 풀림도 해마다 바뀐다: 2027년 두 글자가 도와주는 글자(식신·정인·정관)이거나 합이면 높고 충·형·해면 낮다
    { id: 'luck27', icon: '🌅', name: '2027년 잘 풀림', stem: [6, 9, 2, 4, 8, 5, 7, 1, 10, 3], branch: [1, 2, 6, 11, 5, 9, 12, 4, 7, 8, 3, 10],
      say: ['가는 곳마다 문이 딱 맞춰 열리기 쉬운 해예요', '조금만 서두르면 초록불로 바뀌기 쉬운 해예요', '하나를 놓치면 더 나은 게 뒤따라오기 쉬운 해예요', '무리하지 말고 충전해 두면 좋은 해예요'] },
    // 연애운도 해마다 바뀐다: 2027년 丁이 재성·관성(壬癸·庚辛)이거나 丁壬합이면 높고, 未와 합(午·卯·亥)이면 높고 충(丑)이면 낮다
    { id: 'love27', icon: '💘', name: '2027년 연애운 터짐', stem: [4, 3, 2, 1, 5, 6, 8, 7, 10, 9], branch: [2, 1, 8, 11, 5, 7, 12, 9, 4, 3, 6, 10],
      say: ['마음 가는 사람이 먼저 다가오기 쉬운 해예요', '연락 오는 사람이 늘어나기 쉬운 해예요', '아는 사이에서 천천히 시작되기 쉬운 해예요', '연애보다 나를 챙기면 좋은 해예요'] },
  ];
  // 릴스가 나가는 시각(한국 시간)과 그 영상이 말하는 순위. 인스타에서 온 사람에게 방금 나간 영상의 순위부터 보여 준다.
  const AIR = [['ghost', '2026-12-23T12:30'], ['cut', '2026-12-24T20:30'], ['anger', '2026-12-26T12:30'], ['money27', '2026-12-26T22:00'],
    ['anger', '2026-12-27T22:00'], ['fine', '2026-12-28T12:30'], ['grudge', '2026-12-28T22:00'], ['words', '2026-12-29T18:30'], ['alone', '2026-12-29T22:00'],
    ['luck27', '2026-12-30T18:00'], ['give', '2026-12-30T20:30'], ['noret', '2026-12-30T22:00'], ['words', '2026-12-31T18:00'], ['worry', '2026-12-31T22:00'],
    ['impr', '2027-01-01T10:00'], ['give', '2027-01-01T18:00'], ['burst', '2027-01-01T20:30'], ['crush', '2027-01-02T18:00'], ['reply', '2027-01-03T12:30'], ['anger', '2027-01-03T20:30']];
  // 이미 나간 영상이 물은 것을 최근 것부터. 'words'는 '제일 먼저 보인 단어, 몇 월에 올까?' 영상(답은 2027년 카드의 단어)이라 순위가 아니다
  const aired = (within, now) => [...new Set(AIR.map(([id, at]) => [id, now - Date.parse(`${at}:00+09:00`)]).filter(([, ago]) => ago >= 0 && ago < within).map(([id]) => id).reverse())];
  const live = (now = Date.now()) => aired(Infinity, now).filter((id) => id !== 'words');
  const fresh = (now = Date.now()) => aired(48 * 3600e3, now); // 이틀 안에 나간 것만
  const days = Array.from({ length: 60 }, (_, i) => STEMS[i % 10] + BRANCHES[i % 12]);
  const score = (t, d) => t.stem[STEMS.indexOf(d[0])] * 1.2 + t.branch[BRANCHES.indexOf(d[1])];
  const tables = TOPICS.map((t) => [...days].sort((a, b) => score(t, b) - score(t, a) || days.indexOf(a) - days.indexOf(b)));
  function of(dayHanja) {
    return TOPICS.map((t, i) => {
      const rank = tables[i].indexOf(dayHanja) + 1;
      return { id: t.id, icon: t.icon, name: t.name, rank, say: t.say[rank <= 10 ? 0 : rank <= 28 ? 1 : rank <= 46 ? 2 : 3] };
    }).sort((a, b) => a.rank - b.rank);
  }
  // pin: 영상이나 친구 메시지에서 보고 온 주제. 접힌 목록에 숨지 않게 맨 위에 둔다(최근 4개까지).
  function render(el, dayHanja, pin = []) {
    const all = of(dayHanja), best = all[0], money = all.find((r) => r.id === 'money27');
    const pins = pin.map((id) => all.find((r) => r.id === id)).filter(Boolean);
    const first = pins.length ? [...[...new Set(pins)].filter((r) => r !== money).slice(0, 4), best] : all.slice(0, 3);
    // 2027년 돈복은 바로 아래 2027 리포트 안내로 이어지게 펼친 목록 끝에 둔다. 보고 온 주제가 돈복이면 맨 앞.
    const open = [...new Set((pins[0] || best) === money ? [money, ...first] : [...first.filter((r) => r !== money), money])];
    const rest = all.filter((r) => !open.includes(r));
    const row = (r) => `<div class="rk${r === best ? ' top' : ''}"><div class="rk-h"><span>${r.icon} ${r.name}</span><b>${r.rank}위<small>/60</small></b></div>
      <div class="rk-bar"><i style="width:${Math.round((61 - r.rank) / 60 * 100)}%"></i></div><p>${r.say}</p></div>`;
    el.innerHTML = open.map(row).join('')
      + `<details class="rk-more"><summary>나머지 순위 ${rest.length}개 더 보기</summary>${rest.map(row).join('')}</details>`
      + `<button type="button" class="me-share" id="rk-share">내 순위 친구한테 보내기</button>
      <p class="fine">태어난 날 60가지를 줄 세운 재미용 순위예요. 띠나 달이 같아도 태어난 날이 다르면 순위가 달라요. 2027년 순위 두 가지는 2027년의 두 글자와 태어난 날의 두 글자를 맞춰 본 거예요.</p>`;
    const btn = el.querySelector('#rk-share');
    btn.onclick = () => { // 받은 친구에게 같은 순위부터 보여 준다
      window.Track?.ev('share', 'rank');
      send(btn, `나 ‘${best.name}’ 생일 60가지 중 ${best.rank}위래 ${best.icon} 너는 몇 위야?`, `https://saju.minglelabs.app/?ref=rank&t=${best.id}`);
    };
  }
  // 영상에서 본 순위: 가장 최근 것은 크게, 그 앞 영상 두 편은 작게(어느 영상을 보고 왔는지는 알 수 없어서). 친구에게 보내면 친구도 같은 순위부터 본다.
  function renderNow(el, dayHanja, ids) {
    const all = of(dayHanja), L = ids.slice(0, 3).map((id) => all.find((x) => x.id === id)), r = L[0];
    el.innerHTML = L.map((r, i) => `<div class="rk${i ? '' : ' top'}"><div class="rk-h"><span>${r.icon} ${r.name}</span><b>${r.rank}위<small>/60</small></b></div>
      ${i ? '' : `<div class="rk-bar"><i style="width:${Math.round((61 - r.rank) / 60 * 100)}%"></i></div>`}<p>${r.say}</p></div>`).join('')
      + `<button type="button" class="me-share">친구는 몇 위? 보내 보기</button><a class="now-more" href="#rk-title">돈복 · 화 · 손절… 순위 ${TOPICS.length}가지 다 보기 ↓</a>`;
    const btn = el.querySelector('button');
    btn.onclick = () => { window.Track?.ev('share', 'now'); send(btn, `나 ‘${r.name}’ 60가지 중 ${r.rank}위래 ${r.icon} 너는 몇 위야?`, `https://saju.minglelabs.app/?ref=rank&t=${r.id}`); };
  }
  // 글과 링크를 공유창으로 보낸다. 공유창이 없으면 복사한다.
  async function send(btn, text, url) {
    try { if (navigator.share) { await navigator.share({ text, url }); return; } } catch (e) { if (e.name === 'AbortError') return; }
    try { await navigator.clipboard.writeText(`${text}\n${url}`); btn.textContent = '복사했어요. 카톡에 붙여 넣어 주세요'; } catch { btn.textContent = '이 화면을 캡처해서 보내 주세요'; }
  }
  window.RankMe = { of, live, fresh, render, renderNow, send, days, topic: (id) => TOPICS.find((t) => t.id === id) };
})();
