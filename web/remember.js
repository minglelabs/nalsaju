// 입력 기억: 무료 풀이에 넣은 생년월일 등을 이 브라우저(localStorage)에만 저장해 다음 방문 때 채운다.
// 서버로는 보내지 않는다. '나'는 혼자·둘·가족·반려동물 화면이 함께 쓴다.
window.Remember = (() => {
  const KEYS = { me: 'nalsaju.me', partner: 'nalsaju.partner', family: 'nalsaju.family', pet: 'nalsaju.pet' };
  const get = (k) => { try { return JSON.parse(localStorage.getItem(KEYS[k]) || 'null'); } catch { return null; } };
  const set = (k, v) => { try { localStorage.setItem(KEYS[k], JSON.stringify(v)); } catch { /* 사생활 보호 모드 등: 기억 없이 동작 */ } };
  const has = () => Object.keys(KEYS).some((k) => get(k));
  const clear = () => { try { Object.values(KEYS).forEach((k) => localStorage.removeItem(k)); } catch { /* 무시 */ } };

  // 화면 입력값 → 저장 형식 (생년월일은 숫자 8자리, 시간은 'HH:MM' 또는 '')
  const digits = (v) => String(v || '').replace(/\D/g, '').slice(0, 8);
  // 값을 넣고 input 이벤트를 보내 날짜 점 찍기 같은 화면 처리를 그대로 태운다
  const fill = (el, v) => { if (!el || v == null || v === '') return; el.value = v; el.dispatchEvent(new Event('input', { bubbles: true })); };
  const pick = (name, v) => {
    const r = v && document.querySelector(`input[name="${name}"][value="${v}"]`);
    if (r) { r.checked = true; r.dispatchEvent(new Event('change', { bubbles: true })); }
  };
  // '나'는 화면마다 아는 항목이 달라(성별은 혼자 화면에만) 있던 값에 덮어쓴다
  const saveMe = (p) => set('me', { ...(get('me') || {}), ...p });

  // 폼 아래 안내 한 줄과 지우기 버튼
  function note(form, onClear) {
    const p = document.createElement('p');
    p.className = 'fine remember';
    p.innerHTML = '다음에 다시 쓰지 않도록 입력한 내용은 이 기기에만 기억해 둡니다. <button type="button">지우기</button>';
    const btn = p.querySelector('button');
    btn.style.cssText = 'border:0;background:none;padding:0;font:inherit;color:inherit;text-decoration:underline;cursor:pointer';
    const sync = () => { btn.hidden = !has(); };
    btn.addEventListener('click', () => { clear(); onClear(); sync(); });
    form.appendChild(p);
    sync();
    return sync;
  }

  return { get, set, saveMe, has, clear, digits, fill, pick, note };
})();
