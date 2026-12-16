-- 이용 통계 한 줄 = 한 사람(탭)이 한 단계에 닿은 기록. 이름·생년월일·이메일·IP는 넣지 않는다.
CREATE TABLE IF NOT EXISTS ev (
  ts   INTEGER NOT NULL,          -- 받은 시각 (unix ms)
  day  TEXT    NOT NULL,          -- 한국 날짜 YYYY-MM-DD
  page TEXT    NOT NULL,          -- single | couple | family | pet | unknown
  step TEXT    NOT NULL,          -- view, calc, teaser, buy_seen, buy_click, checkout, paid, pay_err, pay_fail, share, sample
  ref  TEXT    NOT NULL DEFAULT '', -- 유입 채널 (?ref=ig 등, 없으면 '')
  sid  TEXT    NOT NULL,          -- 탭을 닫으면 사라지는 임의 번호
  dev  TEXT,                      -- m(휴대폰) | d(PC)
  app  TEXT,                      -- 앱 안 브라우저: ig, threads, fb, kakao, naver, line, yt, ''(일반 브라우저)
  cc   TEXT,                      -- 국가 코드 (Cloudflare 기준)
  x    TEXT                       -- 덧붙임 (공유 결과 등)
);
CREATE INDEX IF NOT EXISTS ev_day ON ev(day);
