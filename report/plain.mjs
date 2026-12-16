// 네 리포트(나·둘·가족·반려동물)가 함께 쓰는 쉬운 말 규칙. 읽는 사람은 사주를 모른다.
export const PLAIN_RULES = `쉬운 말 (가장 중요)
- 읽는 사람은 사주를 전혀 모릅니다. 사주 용어를 몰라도 뜻이 다 통하게 씁니다. 근거는 "왜 그런지" 한 마디로만 붙입니다. 예: "타고난 쇠의 기운이 강한데, 올해 들어오는 불이 그 쇠를 다듬어 주는 해입니다."
- 열두 달 풀이와 할 일·하지 말 일처럼 행동을 말하는 문장에는 사주 용어를 하나도 쓰지 않습니다. 그 달에 일어나기 쉬운 일과 해 볼 일만 일상의 말로 씁니다.
  나쁜 예: "임자월은 상관과 식신의 물 기운이 강하고 임수가 시간 정화와 합합니다."
  좋은 예: "생각을 말과 글로 풀어내기 좋은 달입니다. 막혔던 대화가 부드럽게 이어집니다."
- 십성 이름(비견, 겁재, 식신, 상관, 편재, 정재, 편관, 정관, 편인, 정인)과 재성·관성·인성·식상·비겁은 리포트 전체에서 꼭 필요할 때 한두 번만, 처음 나올 때 괄호로 뜻을 붙여 씁니다. 그다음부터는 풀어 쓴 말로 부릅니다.
- 다음 말은 쓰지 않고 풀어 씁니다: 원국 → 타고난 사주 / 대운 → 지금 지나는 10년의 흐름 / 세운 → 올해의 기운 / 신강·신약 → 기운이 센 편·약한 편 / 일간 → 태어난 날의 기운 / 천간·지지·시주·연주·월주 → 쓰지 않음 / 충 → 부딪힘 / 합 → 어울림 / 형·해·파 → 엇갈림 / 삼합·방합·반합 → 쓰지 않고 "주변의 도움이 모인다"처럼 결과로.
- 간지 이름(갑진월, 정미년 등)과 한자는 본문에 쓰지 않습니다. 달은 months의 mainMonth대로 "4월"처럼 부르고, 오행은 나무·불·흙·쇠·물로 부릅니다.
- 다 쓴 뒤 맞춤법과 오타, 어색한 낱말이 없는지 처음부터 한 번 더 읽고 고칩니다.`;

// 리포트에 남은 사주 용어 찾기 (견본·시험 점검용). 행동 문장(달 풀이·할 일)에는 하나도 없어야 하고,
// 나머지에는 십성 이름이 몇 번 나오는지만 센다.
const TEN_GODS = ['비견', '겁재', '식신', '상관', '편재', '정재', '편관', '정관', '편인', '정인', '재성', '관성', '인성', '식상', '비겁'];
const BANNED = ['원국', '대운', '세운', '신강', '신약', '일간', '천간', '지지', '시주', '연주', '월주', '삼합', '방합', '반합'];
const GANJI = /[갑을병정무기경신임계][자축인묘진사오미신유술해](?:년|월|일|시)/g;
const HANJA = /[一-鿿]+/g;
const CHUNG_HAP = /(?<![가-힣])(?:충|합)(?=[을이과하합\s,.])/g;
const ACTION_PATH = /(^|\.)(months|monthly|doList|dontList|advice|together|tips)(\.|$)|\.advice$/;

export function findJargon(report) {
  const hits = [];
  let tenGods = 0;
  const walk = (v, path) => {
    if (typeof v === 'string') {
      // 낱말 속에 든 것('벌어지지는'의 '지지')은 빼고 센다
      const found = [...BANNED.filter((w) => new RegExp(`(?<![가-힣])${w}`).test(v)), ...(v.match(GANJI) || []), ...(v.match(HANJA) || []), ...(v.match(CHUNG_HAP) || [])];
      const gods = TEN_GODS.filter((w) => v.includes(w));
      tenGods += gods.length;
      if (ACTION_PATH.test(path)) found.push(...gods);
      if (found.length) hits.push({ path, words: [...new Set(found)], text: v.slice(0, 80) });
    } else if (Array.isArray(v)) v.forEach((x, i) => walk(x, `${path}.${i}`));
    else if (v && typeof v === 'object') for (const [k, x] of Object.entries(v)) walk(x, path ? `${path}.${k}` : k);
  };
  walk(report, '');
  return { hits, tenGods };
}
