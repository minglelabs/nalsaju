// 친구 초대: 무료 결과의 카드 공유 버튼 아래에 '링크로 보내기'와 다른 상품 바로가기를 붙인다.
// 링크만 보내면 카카오톡 등에서 미리보기(og 이미지)가 떠서 받은 사람이 바로 눌러 보기 쉽다.
(() => {
  const btn = document.getElementById('share-btn');
  if (!btn) return;
  const path = location.pathname.replace(/\.html$/, '').replace(/^\/index$/, '/');
  const PAGE = {
    '/': { text: '띠 말고 생년월일로 보는 2027년이래. 너도 해 봐! (무료)', next: ['/couple', '♥ 친구·연인과 우리 둘의 2027 보기 →'] },
    '/couple': { text: '생년월일 두 개로 보는 우리 둘의 2027. 너희도 해 봐! (무료)', next: ['/family', '★ 우리 가족 2027도 보기 →'] },
    '/family': { text: '생년월일로 보는 우리 가족 2027. 너희 집도 해 봐! (무료)', next: ['/couple', '♥ 우리 둘의 2027 보기 →'] },
    '/kid': { text: '생일로 보는 우리 아이 2027. 칭찬 한마디까지 알려 줘요 (무료)', next: ['/family', '★ 온 가족 2027 보기 →'] },
    '/pet': { text: '생일 하나로 보는 우리 강아지·고양이 2027. 너희 애도 해 봐! (무료)', next: ['/couple', '♥ 우리 둘의 2027 보기 →'] },
  }[path];
  if (!PAGE) return;
  const url = `https://saju.minglelabs.app${path === '/' ? '/' : path}?ref=friend`;

  const box = document.createElement('div');
  box.style.cssText = 'margin-top:10px;display:grid;gap:8px';
  box.innerHTML = `<button type="button" class="invite-link" style="height:48px;border-radius:12px;border:1.5px solid #1B1F3B;background:#fff;color:#1B1F3B;font:inherit;font-weight:800;cursor:pointer">친구에게 링크 보내기</button>
<a href="${PAGE.next[0]}?ref=invite" style="display:block;padding:12px;border-radius:12px;background:#FBEDEB;color:#C8372D;font-weight:800;text-decoration:none;text-align:center">${PAGE.next[1]}</a>`;
  btn.insertAdjacentElement('afterend', box);

  const linkBtn = box.querySelector('.invite-link');
  linkBtn.addEventListener('click', async () => {
    if (navigator.share) {
      try { await navigator.share({ title: '날사주 2027', text: PAGE.text, url }); window.Track?.ev('share', 'link'); return; }
      catch (e) { if (e.name === 'AbortError') return; }
    }
    const t = `${PAGE.text}\n${url}`;
    let ok = false;
    try { await navigator.clipboard.writeText(t); ok = true; } catch {}
    window.Track?.ev('share', 'link_copy');
    linkBtn.textContent = ok ? '링크를 복사했어요. 카톡에 붙여 넣으세요' : url;
    setTimeout(() => { linkBtn.textContent = '친구에게 링크 보내기'; }, 4000);
  });
})();
