// '제일 궁금한 것'의 답. 무료 화면은 좋은 달이 몇 번인지와 그중 하나를 보여 주고, 나머지 달과 조심할 달은 잠근다.
// 유료 리포트도 같은 함수로 계산한 달을 맨 앞에 적으므로, 잠근 내용은 결제하면 반드시 나온다. (여기를 바꾸면 npm run build:web도 다시)
import { yearWords, wordFit } from './words.mjs';

const GROUP = { 비견: 0, 겁재: 0, 식신: 1, 상관: 1, 편재: 2, 정재: 2, 편관: 3, 정관: 3, 편인: 4, 정인: 4 };
// how: 그 달의 기운이 나에게 무엇인지(비겁·식상·재·관·인)에 따라 그 일이 어떻게 오기 쉬운지. bad: 조심할 달을 고르는 같은 순서의 점수
export const ASKS = {
  love: { label: '💘 새 인연', text: '2027년에 새로운 인연이 들어올까요?', word: '설렘', good: '새 인연이 들어오기 쉬운 달', care: '인연을 서두르면 어긋나기 쉬운 달', bad: [2, 1, 0, 0, 1],
    how: ['친구나 동료와 함께 있는 자리에서 시작되기 쉬워요', '내가 먼저 건넨 말 한마디에서 시작되기 쉬워요', '처음 가 본 곳에서 자꾸 눈이 가는 사람이 생기기 쉬워요', '일이나 모임으로 알던 사람이 먼저 다가오기 쉬워요', '아는 사람이 소개해 주는 자리에서 시작되기 쉬워요'] },
  ex: { label: '🫥 그 사람', text: '이 사람이랑 계속 가도 될까요? 언제 얘기하면 좋을까요?', word: '고백', good: '그 사람과 속마음을 얘기하기 좋은 달', care: '그 사람과 말이 엇나가기 쉬운 달', bad: [2, 1.5, 0, 1, .5],
    how: ['같이 아는 친구가 있을 때 말이 편하게 나오기 쉬워요', '미뤄 둔 말이 자연스럽게 먼저 나오기 쉬워요', '밥 한 끼 하자는 가벼운 약속에서 풀리기 쉬워요', '앞으로 어떻게 할지 진지하게 얘기하기 좋아요', '하고 싶은 말을 글로 먼저 정리하면 잘 전해지기 쉬워요'] },
  money: { label: '💰 돈', text: '2027년에 돈은 언제 모으고 언제 조심해야 할까요?', word: '돈복', good: '돈이 들어오기 쉬운 달', care: '돈이 새기 쉬운 달', bad: [3, .5, 0, 1, .5],
    how: ['사람을 통해 돈 되는 얘기가 들어오기 쉬워요', '그동안 만들어 둔 것이나 잘하는 일이 돈이 되기 쉬워요', '기다리던 돈이나 뜻밖의 제안이 들어오기 쉬워요', '맡은 일을 끝낸 값이 들어오기 쉬워요', '계약이나 서류를 정리하다가 챙길 돈이 보이기 쉬워요'] },
  job: { label: '💼 이직 · 취업', text: '이직이나 취업, 언제 움직이면 좋을까요?', word: '승진', good: '일자리가 움직이기 좋은 달', care: '그만둔다는 말을 미뤄야 할 달', bad: [1, 3, .5, 0, 0],
    how: ['같이 일했던 사람한테서 자리 얘기가 나오기 쉬워요', '내가 해 온 일을 보여 줄 기회가 생기기 쉬워요', '조건을 두고 얘기가 오가기 쉬워요', '내 이름이 먼저 불리는 일이 생기기 쉬워요', '윗사람이 나를 추천해 주는 일이 생기기 쉬워요'] },
  exam: { label: '📚 시험', text: '준비하는 시험이 있어요. 언제 힘을 내면 좋을까요?', word: '합격', good: '공부한 게 결과로 나오기 쉬운 달', care: '집중이 흐트러지기 쉬운 달', bad: [1.5, 1.5, 3, 0, 0],
    how: ['같이 준비하는 사람이 있으면 속도가 붙기 쉬워요', '배운 걸 직접 써 보고 풀어 볼수록 잘 남기 쉬워요', '점수가 되는 부분부터 고르면 잘 풀리기 쉬워요', '시간을 정해 놓고 실전처럼 할수록 잘 되기 쉬워요', '외운 게 머리에 오래 남기 쉬워요'] },
};

/** @returns {{topic, good, care, shown: {month, word, how}, rest: string[], avoid: string}} 달은 '5월'처럼. rest는 달 순서대로 1~3개 */
export function askAnswer(saju, topic) {
  const a = ASKS[topic]; if (!a) return null;
  const M = saju.months2027, first = M[yearWords(saju).indexOf(a.word)];
  // 단어 달력에서 이미 보여 준 달은 꼭 들어간다. 나머지는 어울림이 큰 순서로, 조심할 달은 빼고 1~3개
  const more = M.filter((m) => m !== first && m.tone !== '주의').map((m) => [wordFit(a.word, m), m]).sort((x, y) => y[0] - x[0] || x[1].index - y[1].index);
  const top = Math.max(more[0][0], wordFit(a.word, first));
  const rest = more.filter(([v], i) => i < 1 || (i < 3 && v >= top * .68)).map(([, m]) => m).sort((x, y) => x.index - y.index);
  const care = (m) => a.bad[GROUP[m.stemTenGod]] + 1.1 * a.bad[GROUP[m.branchTenGod]] - m.score * .4 + (m.tone === '주의' ? 1 : 0);
  const avoid = M.filter((m) => m !== first && !rest.includes(m)).sort((x, y) => care(y) - care(x) || x.index - y.index)[0];
  return { topic, good: a.good, care: a.care, rest: rest.map((m) => m.mainMonth), avoid: avoid.mainMonth,
    shown: { month: first.mainMonth, word: a.word, how: a.how[GROUP[first.stemTenGod]] + (first.tone === '주의' ? '. 다만 이 달은 서두르지 마세요' : '') } };
}
