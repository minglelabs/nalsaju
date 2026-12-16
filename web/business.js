// 사업자 정보: 랜딩 하단과 약관·환불정책·개인정보처리방침이 모두 이 값을 쓴다.
// 빈 값은 화면에 [입력 필요]로 보이고, `npm run check:launch`가 실패한다.
window.BIZ = {
  brand: '날사주',
  domain: 'saju.minglelabs.app', // 통신판매업 변경신고에 넣을 주소
  company: '밍글랩스',  // 상호 (공정위 통신판매사업자 조회 결과)
  ceo: '남형걸',       // 대표자 성명 (공정위 조회 결과)
  bizNo: '748-02-02818', // 사업자등록번호 (검증번호 확인함)
  mailOrderNo: '제2025-서울중랑-0543호', // 통신판매업 신고번호 (2025-03-21 신고)
  address: '서울특별시 중랑구 동일로139다길 24', // 사업장 주소
  phone: '010-2456-5741', // 고객센터 전화번호
  email: 'biz@minglelabs.app', // 고객센터 이메일 (별칭으로 받음)
  privacyOfficer: '남형걸', // 개인정보 보호책임자 (따로 지정하지 않으면 대표자)
  hosting: 'Cloudflare, Inc.', // 호스팅 서비스 제공자 (Cloudflare Workers)
  pg: '토스페이먼츠(주)',             // 결제대행사 (PG 계약 후)
  mailer: '없음 (리포트 링크는 결제 완료 화면에서 제공)',         // 리포트 이메일 발송 서비스
  aiRetention: '받은 날부터 30일 안에 삭제 (이용 정책 위반으로 분류된 경우 최대 2년, 법령상 보관 의무가 있는 경우 예외)', // Anthropic 개인정보 센터 기준, 2026-12-12 확인
  effectiveDate: '2026-12-12',  // 약관·방침 시행일 YYYY-MM-DD
};

(function fill() {
  const B = window.BIZ;
  const run = () => {
    document.querySelectorAll('[data-biz]').forEach((el) => {
      const key = el.dataset.biz;
      const value = B[key];
      el.textContent = value || `[입력 필요: ${el.dataset.label || key}]`;
      el.classList.toggle('todo', !value);
    });
    // 공정위 사업자정보 확인 링크 (전자상거래법상 사이버몰 표시사항)
    document.querySelectorAll('[data-biz-check]').forEach((a) => {
      const no = (B.bizNo || '').replace(/\D/g, '');
      if (no) a.href = `https://www.ftc.go.kr/bizCommPop.do?wrkr_no=${no}`;
      else a.remove();
    });
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', run);
  else run();
})();
