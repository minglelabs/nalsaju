#!/usr/bin/env bash
# 판매 열기. 키는 이 터미널에 직접 붙여 넣는다 (채팅·파일에 남기지 않는다).
#   1) Claude API 키 → 실제 리포트 3건 시험 → 워커 비밀값
#   2) 토스페이먼츠 라이브 키 → 워커 비밀값 / wrangler.toml
#   3) 관리자 키 자동 생성
#   4) 키가 다 있으면 판매를 켜고 배포
# 사용: bash scripts/go-live.sh   (없는 키는 Enter로 건너뛰고 나중에 다시 실행)
set -euo pipefail
cd "$(dirname "$0")/.."

secret() { local v; read -r -s -p "$1: " v; echo >&2; printf '%s' "$v"; }
put() { printf '%s' "$2" | npx wrangler secret put "$1" >/dev/null && echo "  → $1 저장됨"; }
has() { npx wrangler secret list 2>/dev/null | grep -q "\"$1\""; }

echo
echo "== 1/3 Claude API 키  (console.anthropic.com → Settings → API Keys → Create Key)"
CLAUDE_KEY=$(secret "sk-ant-로 시작하는 키 (건너뛰기: Enter)")
if [ -n "$CLAUDE_KEY" ]; then
  [[ "$CLAUDE_KEY" == sk-ant-* ]] || { echo "sk-ant-로 시작하는 키가 아닙니다."; exit 1; }
  read -r -p "실제 리포트 3건(나·커플·가족)으로 시험합니다. 비용 약 1,000~2,500원. 진행할까요? [Y/n] " yn
  if [[ "${yn:-Y}" =~ ^[Yy]$ ]]; then
    ANTHROPIC_API_KEY="$CLAUDE_KEY" node scripts/llm-smoke.mjs || { echo "시험 실패: 키는 저장하지 않았습니다. 위 메시지를 Claude에게 보여 주세요."; exit 1; }
  fi
  put ANTHROPIC_API_KEY "$CLAUDE_KEY"
fi

echo
echo "== 2/3 토스페이먼츠 라이브 키  (developers.tosspayments.com → 내 개발정보 → API 키 → '결제위젯 연동 키')"
echo "   라이브 키는 전자결제 계약(심사)이 끝나야 보입니다. 아직이면 Enter로 건너뛰세요."
if grep -q '^TOSS_CLIENT_KEY = "live_gck_' wrangler.toml; then
  echo "   클라이언트 키는 이미 라이브 키입니다 (밍글랩스 상점). 같은 화면의 '시크릿 키 → 보기'를 복사하세요."
  TOSS_CK=skip
else
  read -r -p "클라이언트 키 (live_gck_로 시작): " TOSS_CK
fi
if [ -n "$TOSS_CK" ]; then
  if [ "$TOSS_CK" != skip ]; then
    [[ "$TOSS_CK" == live_gck_* ]] || { echo "live_gck_로 시작하는 '결제위젯' 클라이언트 키가 아닙니다."; exit 1; }
    sed -i '' "s/^TOSS_CLIENT_KEY = \".*\"/TOSS_CLIENT_KEY = \"$TOSS_CK\"/" wrangler.toml
    sed -i '' "s/pg: '결제 서비스 오픈 시 고지',/pg: '토스페이먼츠(주)',/" web/business.js
    echo "  → wrangler.toml 클라이언트 키 교체"
  fi
  TOSS_SK=$(secret "시크릿 키 (live_gsk_로 시작, 건너뛰기: Enter)")
  if [ -n "$TOSS_SK" ]; then
    [[ "$TOSS_SK" == live_gsk_* ]] || { echo "live_gsk_로 시작하는 '결제위젯' 시크릿 키가 아닙니다."; exit 1; }
    put TOSS_SECRET_KEY "$TOSS_SK"
  fi
fi

echo
echo "== 3/3 관리자 키 (매출 통계용, 자동 생성)"
if ! has ADMIN_KEY; then
  [ -f .admin-key ] || openssl rand -hex 16 > .admin-key
  put ADMIN_KEY "$(cat .admin-key)"
  echo "  → 이 폴더의 .admin-key 파일에 보관 (git에 안 올라감)"
else
  echo "  → 이미 있음"
fi

echo
if has ANTHROPIC_API_KEY && has TOSS_SECRET_KEY && grep -q '^TOSS_CLIENT_KEY = "live_gck_' wrangler.toml; then
  read -r -p "키가 모두 있습니다. 실제 결제를 받도록 판매를 열까요? [y/N] " yn
  if [[ "$yn" =~ ^[Yy]$ ]]; then
    sed -i '' 's/^SALES_OPEN = "0"/SALES_OPEN = "1"/' wrangler.toml
    sed -i '' "s/mailer: '결제 서비스 오픈 시 고지',/mailer: '없음 (리포트 링크는 결제 완료 화면에서 제공)',/" web/business.js
    npm run check:launch && npm run deploy
    curl -s https://saju.minglelabs.app/api/config; echo
    echo "판매가 열렸습니다. 첫 실결제는 본인 카드로 2,900원을 결제해 보고 토스 상점관리자에서 취소하세요."
  fi
else
  echo "아직 없는 키가 있어 판매는 닫아 둡니다. 키가 생기면 이 스크립트를 다시 실행하세요."
  has ANTHROPIC_API_KEY && echo "  ✓ Claude API 키" || echo "  ✗ Claude API 키"
  has TOSS_SECRET_KEY && echo "  ✓ 토스 시크릿 키" || echo "  ✗ 토스 시크릿 키"
  grep -q '^TOSS_CLIENT_KEY = "live_gck_' wrangler.toml && echo "  ✓ 토스 클라이언트 키" || echo "  ✗ 토스 클라이언트 키 (라이브)"
fi
