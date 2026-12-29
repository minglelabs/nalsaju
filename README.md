# 날사주 — 2027 신년운세 AI 리포트 (가칭)

숏폼 영상으로 유입 → 무료 사주 미리보기 → 유료 전체 리포트(2,900원)를 AI가 자동 작성·납품.

| 폴더 | 내용 |
|---|---|
| `engine/` | 만세력·사주 엔진 (`saju.mjs`), 자체 검증 (`verify.mjs`) |
| `report/` | AI 리포트 생성기 (`generate.mjs`), 출력 스키마, HTML 렌더러 |
| `shorts/` | 쇼츠 제작기 (`make.mjs`), 화면 템플릿, 대본 (`scripts/*.json`) |
| `shorts/2d/` | 지금 쓰는 릴스 제작기: 코드로 그린 캐릭터 인스타툰, 음악·효과음 합성, 검수·예약 도구 |
| `shorts/3d/` | 블렌더로 만드는 3D 릴스 (비교용) |
| `web/` | 랜딩페이지 (정적). `saju.js`는 엔진 번들 |
| `samples/` | 샘플 리포트 |
| `out/` | 생성물 (영상·리포트). git 제외 |

## 실행

```bash
npm install
npm run verify                                   # 엔진 검증
node engine/cli.mjs 1994-03-15 08:30 F           # 사주 계산 (시간 모르면 '-')
npm run report -- --date 1994-03-15 --time 08:30 --gender F --name 지안 --concern "이직 고민"
npm run short -- shorts/scripts/2027-samjae-last-year.json
npm run build:web                                # 엔진 수정 후 랜딩용 번들 갱신
```

리포트 생성에는 Claude API 인증이 필요합니다: `ant auth login` 또는 `ANTHROPIC_API_KEY`.
(`--backend cli`를 붙이면 로그인된 Claude Code CLI로 대신 생성)

## 출시 전 남은 것

- 결제 연동 → 결제 완료 시 리포트 자동 생성·발송 (`web/index.html`의 `CHECKOUT_URL`)
- 사업자 정보·약관·개인정보처리방침·환불 규정 표시
- 상업 이용이 가능한 TTS로 교체 (`shorts/make.mjs`의 `tts()`), 배경음악
- 대본 자동 생성 + 예약 업로드

## 콘텐츠 원칙: 사주를 모르는 사람 기준

- 훅(첫 장면)에는 전문용어를 쓰지 않는다. 띠나 출생연도처럼 누구나 아는 말로 시청자를 부른다.
- 본문에서 용어를 쓰려면 쉬운 말로 먼저 풀고, 대본의 `explains`에 적는다. `shorts/make.mjs`의 `lintScript`가 어기면 제작을 막는다.
- 영상의 약속과 랜딩 첫 화면이 같은 말이어야 한다. 예: "물의 날에 태어났다면 돈 기회" → 랜딩도 "'물'의 날에 태어났습니다".
- 길이는 45초 이하.

## 결제: 사주·운세는 PG 제한 업종 (포트원 가이드, 2026년 9월 기준)

- 불가로 적힌 곳: 이니시스, 키움페이, 엑심베이, 네이버페이(결제형·주문형).
- 조건부 가능으로 적힌 곳: KPN, 갤럭시아머니트리, KG파이낸셜, 다날, KSNET, 헥토파이낸셜. KCP·토스페이먼츠·나이스 등도 가능으로 나열돼 있으나 원문 표가 깨져 있어 직접 확인 필요.
- 통과에 유리한 구조: 건별 즉시결제, 자동 생성 콘텐츠(상담 아님). 현재 상품 구조와 같다.
- 심사 전 사이트에 필요한 것: 사업자 정보, 통신판매업 신고번호, 이용약관, 개인정보처리방침, 환불정책, 미성년자 이용 제한 문구. "확정적 미래 예측" 표현은 피한다.
- 출처: https://blog.portone.io/opi-pg-guide_fortune/

## 출시 전 체크 (`npm run check:launch`)

- `web/business.js`의 빈칸(상호, 대표자, 사업자등록번호, 통신판매업 신고번호, 주소, 전화, 이메일, 보호책임자, 호스팅, PG, 메일 발송, Anthropic 보관 기간, 시행일)을 채운다. 빈칸은 화면에 노란 [입력 필요]로 보인다.
- 약관·환불정책·개인정보처리방침(`web/terms.html`, `refund.html`, `privacy.html`)은 법 조항과 공정위 표준약관 구조를 참고한 초안이다. 법률 검토를 받은 문서가 아니다.
- 구매 버튼은 [필수] 동의 2개(만 19세·약관·환불 제한 / 개인정보·국외 이전)가 있어야 넘어간다.

## 판매 열기 (`bash scripts/go-live.sh`)

- 키는 터미널에 직접 붙여 넣는다. 채팅이나 파일에 남기지 않는다.
- Claude API 키: console.anthropic.com → Settings → API Keys. 먼저 크레딧을 충전해야 한다. 넣으면 `scripts/llm-smoke.mjs`가 나·커플·가족 리포트를 실제로 한 건씩 써 보고, 잘림·거절 여부와 건당 비용을 보여 준다.
- 토스페이먼츠: 전자결제 계약(심사)이 끝나야 라이브 키가 나온다. developers.tosspayments.com → API 키 → **결제위젯 연동 키**(live_gck_ / live_gsk_).
- ADMIN_KEY는 스크립트가 만들어 `.admin-key`에 보관한다. 통계: `curl -H "Authorization: Bearer $(cat .admin-key)" https://saju.minglelabs.app/api/admin/stats`
- 세 키가 모두 있으면 SALES_OPEN을 켜고 배포한다.

## 배포 (Cloudflare Workers, saju.minglelabs.app)

- minglelabs.app의 DNS가 Cloudflare에 있어서, `wrangler.toml`의 `custom_domain = true`로 서브도메인 DNS와 인증서가 배포 때 함께 만들어진다.
- 처음 한 번: `npx wrangler login` (본인이 브라우저에서 로그인)
- 배포: `npm run check:launch && npm run deploy`
- 통신판매업 신고의 도메인(todak.co, 만료됨)을 정부24 변경신고로 `saju.minglelabs.app`으로 바꿔야 PG 심사가 맞는다.
