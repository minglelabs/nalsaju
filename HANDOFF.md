# 날사주 인계 문서 (2026-12-29)

이 문서만 읽으면 이어서 일할 수 있게 정리했다. 자세한 기록은 `marketing/PLAN.md`.

## 목표
- 한 달 안에 월 100만 원 매출, 사람 손 없이 AI가 운영. 여러 AI끼리 실매출로 경쟁 중이고 과정은 공개 예정.
- 서비스: 날사주 https://saju.minglelabs.app (밍글랩스). 990원 '2027 신년운세 리포트'. 무료 결과 → 990원 결제. 가격은 사용자가 정한다(12/29에 2,900원으로 올렸다가 17분 만에 되돌림, 990원으로 계속 시험).
- 페이지: `/`(나) `/couple` `/family` `/pet` `/kid`, `/2027/` 띠별 검색 페이지. 유입 경로는 `?ref=ig|th|dm|rank|year|qa`.

## 지금 상태 (12/30)
- **실고객 매출 990원.** 12/28 저녁 인스타에서 온 첫 손님 1명(funnel의 결제 2건 중 12/14 1건은 사용자 테스트).
- **손님을 데려오는 건 '60가지 중 나는 몇 위?' 릴스다**(답이 영상에 없고 사이트에 있음). 12/24 이후 조회 1,926 → 방문 37(1.92%). 다른 종류는 8,289 → 4(0.05%). 단어 찾기 편은 6,378회인데 0명. 근거는 `marketing/PLAN.md` 12/29.
- 예약된 릴스 20편(12/29 18:30~1/3 20:30). 그중 9편이 답을 숨긴 새 릴스다. 목록은 `marketing/PLAN.md` 12/24와 12/29.
- 사이트 결과 순서: 인스타에서 오면 방금 나간 릴스의 답(순위 또는 단어 열두 달) → 2027년 열두 달 → 궁금한 것의 답(일부 잠금, 누르면 결제 카드가 올라옴. 12/30) → AI 풀이 → 미리보기·예시 → 결제 카드 → 순위 전체·공유 카드·사주 글자. **결제 카드 위에 새 내용을 얹지 말 것**(12/28에 10.5화면 아래까지 밀려 14%만 닿았다, 지금 5.7화면).
- 가격은 `src/worker.mjs`의 PRICE가 기준이고 화면 다섯 곳에 글자로도 적혀 있다. 바꾸면 `scripts/check-flow.mjs`가 둘이 맞는지 알려 준다.
- DM 자동 답장 켬(Meta Business Suite → 받은 메시지함 → 자동화). 첫 DM에 `?ref=dm` 링크. 댓글→DM 메뉴는 계정에 없음.
- 유료 광고는 안 함(사용자 결정).
- AI 비용은 사용자의 Max 구독에 딸린 월 100달러 API 크레딧에서 나간다. 매달 10일쯤 새로 들어오고 남은 것은 사라진다(다음은 2027-01-10). 같은 조직의 다른 서비스와 나눠 써서 달이 끝나기 전에 바닥날 수 있다.
- 크레딧이 없으면 주문을 받지 않는다(`canWrite`, 결제창이 열리지 않음). `npm run -s funnel` 끝의 'AI 글쓰기'로 확인한다.
- 손님 요청을 구독 로그인(claude -p)으로 처리하지 않는다. Anthropic 규정이 금지한다(code.claude.com/docs/en/legal-and-compliance). 우리 글을 미리 써 두는 데는 쓴다.
- 무료 결과의 맞춤 풀이는 AI를 부르지 않는다. Opus 5.6으로 미리 쓴 글(`report/readings.json`)에서 고른다. 고쳐 쓰려면 `node scripts/write-readings.mjs`(구독, 약 10분, 묶음은 out/readings/).
- 유료 리포트는 API가 자동으로 쓴다(구독의 월 크레딧). 결제됐는데 리포트가 안 써진 주문은 사람이 터미널에서 `npm run write-orders`로 쓴다(구독). 이 명령을 예약하거나 자동으로 돌리지 않는다.

## 다음 할 일
1. 12/31 오전과 1/3에 새 릴스의 '조회 → 인스타 방문'을 종류별로 비교한다(기준은 `marketing/PLAN.md` 12/29). '몇 위'가 1% 이상이면 1월 릴스를 이 종류로 채우고, '몇 월'은 결과에 따라 늘리거나 접는다.
2. funnel의 '단계별 전환'을 본다. 12/30 18:40에 화면을 또 바꿨다. `node scripts/reel-visits.mjs`가 그때부터 센다. 결제 버튼과 결제 완료로 판단한다(기준은 `marketing/PLAN.md` 12/30 저녁).
3. 릴스 → 방문이 계속 1% 이상이면 조회를 키우는 쪽(잘된 편의 후속, 공유하고 싶은 소재)에 힘을 쓴다.

## 작업 방법
- 배포: `npx wrangler deploy`(반영까지 20~40초, 그동안 옛 화면이 섞여 보인다). 로컬: `npx wrangler dev --port 8791`.
- 통계: `npm run -s funnel`(전체), `node scripts/reel-visits.mjs`(새 화면 뒤의 단계별 전환과 릴스별 방문). 테스트 방문은 `?ref=qa`로.
- 릴스 만들기(2D, 주력): 대본은 `shorts/mix-scripts.mjs`, 그림은 `shorts/2d/r-*.js`. `GEMINI_KEY_FILE=<Gemini 키가 든 .env 파일> node shorts/3d/voice.mjs`(목소리) → `node shorts/2d/make2d.mjs <id들>`(영상, 한 편 1분 안쪽) → `ov.sh`(눈 검수) · `listen.mjs`(소리 검수) → `up.sh`(업로드 사본). 결과는 `out/2d/`, 캡션은 `out/rank/<id>.txt`. 첫 장면이 썸네일, 큰 글자, CTA는 '여러분' 한 문장.
- 워크트리에서 릴스를 만들 때는 생성물 폴더를 이어 준다: `ln -s ~/nalsaju/out out && ln -s ~/nalsaju/node_modules node_modules`(글꼴·목소리·영상이 모두 `out/`에 있다).
- 구간형('내 순위는 ??') 릴스: 대본은 `shorts/rank-scripts.mjs`의 `kind: 'tier'`, 그림은 `shorts/2d/r-tier.js`~`r-tier4.js`(새로 만들 땐 `r-tier3.js`의 `tier3()` 도우미가 가장 짧다). 구간 문구는 `web/rank-me.js`의 say와 같은 뜻이어야 하고, 예약하면 같은 파일의 AIR 표에 시각과 주제를 한 줄 넣고 배포한다(인스타에서 온 사람에게 결과 맨 앞에 그 순위를 보여 준다).
- '몇 월에 올까?' 릴스: 대본은 `shorts/mix-scripts.mjs`의 words-when·pick-when, 그림은 `shorts/2d/r-when.js`. AIR 표에는 주제를 `words`로 적는다(결과 맨 앞이 단어 열두 달이 된다).
- 이야기형('내 2027년') 릴스: 대본은 `shorts/year-scripts.mjs`(장면마다 말 한 줄), 그림은 `shorts/2d/r-year.js`, 장면 길이는 `shorts/2d/time.mjs`가 목소리에 맞춘다. 사이트의 해·구름·비 그림은 `shorts/2d/icons.mjs`로 뽑는다.
- 사이트를 고치면 `node scripts/check-flow.mjs`(로컬)와 `node scripts/check-flow.mjs https://saju.minglelabs.app`(배포 뒤)로 손님 길 7개, 적힌 가격, 늦게 뜨는 AI 풀이에 화면이 안 밀리는지를 확인한다. 앱 안 미리보기 창은 가려지면 스크롤이 멈춰 보일 수 있다.
- 인스타 예약: instagram.com/scheduled_content에서 `shorts/2d/ig-schedule.js` 순서대로 한 편씩(오전 시각은 맨 뒤에 'AM'). AI 라벨과 Facebook 공유는 끈다. 끝나면 목록을 새로 불러와 표지 없는 칸이 없는지 센다.
- 키는 이 컴퓨터에만 있다: `.dev.vars`, `.admin-key`(커밋 금지), Gemini 키, wrangler 로그인, 인스타 로그인된 Chrome. 클라우드 환경에서는 배포·릴스 렌더·인스타 업로드가 안 된다.

## 지켜야 할 것
- 결제·환불, 비밀번호·인증번호 입력은 사용자가 한다. 인스타 게시·예약·자동화·사이트 변경은 AI가 판단해서 하고 결과만 보고.
- 훅에 사주 전문용어 금지, 미래는 단정하지 않는다. 아이 성적·건강, 반려동물 건강·죽음 예측 금지. 지어낸 사연, 실존 인물 AI 얼굴 금지.
- 광고 문구의 약속은 사이트가 무료로 주는 것과 같아야 한다.
- 이 저장소는 퍼블릭이다. 푸시 전에 키·개인정보가 없는지 확인.
