// 반려동물 "우리 아이와 나의 2027": 보호자와 반려동물의 사주를 각각 계산해
// 아이의 타고난 성향(태어난 날 열 가지 타입), 둘의 찰떡 지수, 2027년 열두 달을 겹쳐 본다.
// 생일을 모르면 우리 집에 온 날로 본다. 무료 화면(브라우저)과 유료 리포트(서버)가 함께 쓴다.
import { computeSaju } from './saju.mjs';
import { PLAIN, ORDER, STEM_HAP, pair, branchRel, josa, FIRE_MEANS } from './couple.mjs';

// '나무'가 처럼 따옴표 안 낱말에 조사를 붙인다
const q = (w, a, b) => `'${w}'${josa(w, a, b).slice(w.length)}`;

export const SPECIES = { dog: '강아지', cat: '고양이', other: '반려동물' };

// 태어난 날의 글자(10가지)로 보는 아이의 타입. 사주의 일간 비유를 반려동물 말로 옮겼다.
export const PET_TYPES = {
  甲: { image: '큰 나무', type: '앞장서는 대장', traits: ['새 길을 먼저 가 보는 편', '자기 자리를 확실히 정하는 편', '칭찬을 들으면 더 신나는 편'] },
  乙: { image: '덩굴꽃', type: '애교로 다 해내는 사교왕', traits: ['사람 곁에 붙어 있기 좋아하는 편', '눈빛으로 원하는 걸 얻는 편', '낯선 곳도 금방 익히는 편'] },
  丙: { image: '한낮의 해', type: '모두를 반기는 햇살', traits: ['반가움을 온몸으로 표현하는 편', '에너지가 넘치는 편', '혼자 있는 시간을 심심해하는 편'] },
  丁: { image: '작은 촛불', type: '보호자만 바라보는 다정이', traits: ['좋아하는 사람이 분명한 편', '조용히 곁을 지키는 편', '분위기를 잘 알아채는 편'] },
  戊: { image: '큰 산', type: '꿈쩍 않는 듬직이', traits: ['쉽게 놀라지 않는 편', '자기 속도대로 움직이는 편', '익숙한 자리를 좋아하는 편'] },
  己: { image: '포근한 텃밭', type: '집이 최고인 포근이', traits: ['담요와 쿠션을 좋아하는 편', '밥시간을 정확히 기억하는 편', '천천히 마음을 여는 편'] },
  庚: { image: '단단한 바위', type: '하고 싶은 건 하는 고집쟁이', traits: ['좋고 싫음이 분명한 편', '놀 때는 화끈하게 노는 편', '한번 정한 습관을 잘 바꾸지 않는 편'] },
  辛: { image: '반짝이는 보석', type: '깔끔하고 섬세한 귀족', traits: ['자기 물건에 예민한 편', '깨끗한 자리를 좋아하는 편', '작은 변화도 금방 알아채는 편'] },
  壬: { image: '넓은 강', type: '어디든 가 보는 모험가', traits: ['궁금한 건 꼭 확인하는 편', '넓은 곳을 좋아하는 편', '기분이 금방 풀리는 편'] },
  癸: { image: '이슬비', type: '눈치 백단 감성파', traits: ['보호자 기분을 잘 알아채는 편', '조용한 곳에서 편해지는 편', '부드러운 목소리에 약한 편'] },
};

/**
 * @param {object} owner 보호자 (computeSaju 입력 + name)
 * @param {object} pet { year, month, day, calendar, name, species: dog|cat|other, sex: M|F|'', dateKind: birth|adopt }
 */
export function computePet(owner, pet) {
  const so = computeSaju({ ...owner, gender: owner.gender || 'F' });
  const sp = computeSaju({ year: pet.year, month: pet.month, day: pet.day, hour: null, minute: 0, gender: pet.sex === 'M' ? 'M' : 'F', calendar: pet.calendar || 'solar', name: pet.name });
  const petName = pet.name || '우리 아이';
  const on = owner.name ? `${owner.name}님` : '보호자';
  const eo = so.dayMaster.element, ep = sp.dayMaster.element;
  const io = ORDER.indexOf(eo), ip = ORDER.indexOf(ep);
  const po = PLAIN[eo], pp = PLAIN[ep];
  const t = PET_TYPES[sp.dayMaster.hanja];

  // 둘 사이: 태어난 날의 기운끼리
  let bond;
  if (pair(STEM_HAP, so.dayMaster.hanja, sp.dayMaster.hanja)) bond = { type: 'hap', title: '서로 알아본 운명의 짝', line: '태어난 날의 글자끼리 끌어당기는 사이', desc: `${josa(on, '과', '와')} ${josa(petName, '은', '는')} 태어난 날의 글자끼리 짝을 이루는, 사주에서 끌림이 아주 강하다고 보는 조합입니다. 처음 만난 날부터 서로를 알아본 사이일 수 있어요.` };
  else if (eo === ep) bond = { type: 'same', title: '말 안 해도 통하는 닮은꼴', line: `둘 다 '${pp}'의 날에 태어난 사이`, desc: `${josa(on, '과', '와')} ${josa(petName, '은', '는')} 둘 다 '${pp}'의 날에 태어났습니다. 좋아하는 것과 싫어하는 것이 닮기 쉬워요. 대신 둘 다 고집을 부릴 때는 보호자가 먼저 한 발 물러서 주세요.` };
  else if ((io + 1) % 5 === ip) bond = { type: 'ownerGives', title: '듬뿍 받고 쑥쑥 크는 사이', line: `${q(po, '이', '가')} ${q(pp, '을', '를')} 키워 주는 사이`, desc: `'${po}'의 날에 태어난 ${josa(on, '이', '가')} '${pp}'의 날에 태어난 ${josa(petName, '을', '를')} 북돋아 주는 사이입니다. 보호자의 손길이 닿을수록 아이가 밝아지기 쉬워요.` };
  else if ((ip + 1) % 5 === io) bond = { type: 'petGives', title: '아이가 보호자를 살리는 사이', line: `${q(pp, '이', '가')} ${q(po, '을', '를')} 키워 주는 사이`, desc: `'${pp}'의 날에 태어난 ${josa(petName, '이', '가')} '${po}'의 날에 태어난 ${josa(on, '을', '를')} 북돋아 주는 사이입니다. 지친 날 아이 곁에 있으면 마음이 풀리는, 힐링 담당이 따로 있는 집이에요.` };
  else if ((io + 2) % 5 === ip) bond = { type: 'ownerLeads', title: '보호자가 길을 잡아 주는 사이', line: '보호자가 방향을 잡아 주는 사이', desc: `${josa(on, '이', '가')} ${petName}의 생활 리듬을 잡아 주기 쉬운 사이입니다. 규칙을 정해 주면 아이가 오히려 편안해해요. 다만 혼낼 때보다 칭찬할 때 더 잘 통합니다.` };
  else bond = { type: 'petLeads', title: '아이가 보호자를 꽉 잡은 사이', line: '아이가 보호자를 길들이는 사이', desc: `${josa(petName, '이', '가')} ${on}의 하루를 쥐락펴락하기 쉬운 사이입니다. 보호자의 생활이 아이 덕분에 규칙적으로 바뀌는 집이에요. 가끔은 보호자도 쉬어야 한다는 걸 알려 주세요.` };

  // 열두 달 겹쳐 보기 (아이의 달은 날짜만으로 본 흐름이라 참고 정도로만 쓴다)
  const months = so.months2027.map((m, k) => {
    const o = sp.months2027[k];
    const fun = m.tone === '기회' || o.tone === '기회';
    const rest = m.tone === '주의' || o.tone === '주의';
    return { index: m.index, mainMonth: m.mainMonth, period: m.period, owner: m.tone, pet: o.tone, sum: Math.round((m.score + o.score) * 10) / 10, low: Math.min(m.score, o.score), tag: rest ? '쉬어 가기' : fun ? '함께 신나는 달' : '평온' };
  });
  const pool = months.filter((m) => m.tag !== '쉬어 가기');
  const best = [...(pool.length >= 2 ? pool : months)].sort((x, y) => y.sum - x.sum || y.low - x.low).slice(0, 2).sort((x, y) => x.index - y.index);
  const rest = [...months].sort((x, y) => x.sum - y.sum || x.low - y.low)[0];

  // 2027 찰떡 지수 (재미로 보는 지표, 81~99%)
  const life = branchRel(so.pillars.day.hanja[1], sp.pillars.day.hanja[1]);
  let s = 86 + { hap: 7, same: 5, ownerGives: 6, petGives: 6, ownerLeads: 3, petLeads: 4 }[bond.type];
  s += { good: 3, same: 2, clash: -2, plain: 0 }[life] + Math.min(3, months.filter((m) => m.tag === '함께 신나는 달').length);
  s += (so.pillars.day.hanja.charCodeAt(0) + sp.pillars.day.hanja.charCodeAt(1)) % 4 - 1;
  const score = Math.max(81, Math.min(99, Math.round(s)));

  return {
    owner: { name: owner.name || '', element: eo, plain: po, fireGod: so.year2027.stemTenGod, fireMeans: FIRE_MEANS[so.year2027.stemTenGod] },
    pet: {
      name: pet.name || '', species: SPECIES[pet.species] ? pet.species : 'other', speciesLabel: SPECIES[pet.species] || SPECIES.other,
      sex: pet.sex === 'M' || pet.sex === 'F' ? pet.sex : '', dateKind: pet.dateKind === 'adopt' ? 'adopt' : 'birth',
      element: ep, plain: pp, zodiac: sp.zodiac.label, ...t,
    },
    bond, life, months, best, rest, score,
    saju: { owner: so, pet: sp },
  };
}

// 리포트를 쓰는 AI에게 넘길 요약 (생년월일·대운은 뺀다. 아이는 시간을 모르므로 시주도 없다)
export function petForPrompt(c) {
  const slim = (s) => ({
    pillars: s.pillars, dayMaster: s.dayMaster, elements: s.elements, strength: s.strength,
    favorable: s.favorable.elements, year2027: s.year2027,
    months2027: s.months2027.map(({ index, mainMonth, period, stemTenGod, relations, score, tone }) => ({ index, mainMonth, period, stemTenGod, relations, score, tone })),
    timeKnown: s.input.timeKnown,
  });
  const { image, type, traits, name, speciesLabel, sex, dateKind } = c.pet;
  return {
    bond: { type: c.bond.type, title: c.bond.title, summary: c.bond.desc }, life: c.life, score: c.score,
    bestMonths: c.best.map((m) => m.mainMonth), restMonth: c.rest.mainMonth,
    months: c.months.map(({ index, mainMonth, owner, pet, tag }) => ({ index, mainMonth, toneOwner: owner, tonePet: pet, tag })),
    owner: { name: c.owner.name, ...slim(c.saju.owner) },
    pet: { name, species: speciesLabel, sex: sex === 'M' ? '수컷' : sex === 'F' ? '암컷' : '모름', dateKind: dateKind === 'adopt' ? '우리 집에 온 날' : '태어난 날', petType: { image, type, traits }, ...slim(c.saju.pet) },
  };
}
