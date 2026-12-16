// 인스타 업로드 묶음: out/upload/에 날짜 순서대로 영상과, 그대로 붙여 넣을 글(UPLOAD.md)을 만든다.
// 사용: node scripts/make-upload-kit.mjs
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const dir = path.join(root, 'out', 'upload');
fs.rmSync(dir, { recursive: true, force: true });
fs.mkdirSync(dir, { recursive: true });

const PROMO = {
  'couple-launch': '연인이랑 2027년 여행 가기 좋은 달, 생년월일 두 개면 나와요 ♥\n👉 saju.minglelabs.app/couple (무료)\n\n#커플운세 #2027운세 #궁합 #커플여행 #연애운 #신년운세',
  'kids-five-days': '우리 아이는 무슨 날일까요? 🌱🔥⛰️⚙️💧\n아이 생년월일로 2027년 강점을 무료로 볼 수 있어요.\n👉 saju.minglelabs.app/family (무료)\n\n#육아 #육아맘 #육아대디 #아이사주 #2027운세 #육아소통',
  'solo-2027': "같은 띠인데 2027년이 다른 이유.\n띠 말고 태어난 '날'로 보는 내 2027 열두 달\n👉 saju.minglelabs.app (무료)\n\n#2027운세 #신년운세 #사주 #무료사주 #2027신년운세",
  'family-launch': '가족 2~5명 생년월일로 온 가족이 좋은 달과 서로 챙길 달을 한 번에 🙌\n가족 여행 날짜 잡을 때 써 보세요.\n👉 saju.minglelabs.app/family (무료)\n\n#가족여행 #육아 #2027운세 #가족운세 #신년운세',
  'couple-temp': '우리 둘의 2027 온도, 몇 도 나왔어요? 댓글로 알려 주세요 🔥\n👉 saju.minglelabs.app/couple (무료)\n\n#2027운세 #커플운세 #궁합테스트 #커플 #연애',
};
const shortCaption = (id) => {
  const d = JSON.parse(fs.readFileSync(path.join(root, 'shorts', 'scripts', `${id}.json`), 'utf8'));
  const desc = d.description.replace(/프로필 링크에서 /g, '').replace(/ 프로필 링크에서 무료로 확인하세요\./, ' 무료로 확인하세요.');
  return `${d.title.replace(/ \| 2027 신년운세$/, '')}\n\n${desc}\n👉 saju.minglelabs.app (무료)\n\n${d.hashtags.join(' ')}`;
};
// 계획서(marketing/PLAN.md)의 첫 2주 순서
const DAYS = [
  ['promo', 'couple-launch'], ['promo', 'kids-five-days'], ['promo', 'solo-2027'], ['promo', 'family-launch'], ['promo', 'couple-temp'],
  ['shorts', 'five-days-water'], ['shorts', 'five-days-metal'], ['shorts', 'five-days-earth'], ['shorts', 'five-days-wood'], ['shorts', 'five-days-fire'], ['shorts', 'five-days-overview'],
];

const lines = [
  '# 날사주 인스타 업로드 묶음',
  '',
  '하루에 하나씩, 저녁 8~9시에 릴스로 올린다. 영상을 고르고 아래 글을 그대로 붙여 넣으면 끝.',
  '',
  '## 처음 한 번: 프로필',
  '- 아이디: `nalsaju` (없으면 `nalsaju.2027`)',
  '- 이름: `날사주 | 2027 신년운세`',
  '- 소개:',
  '```',
  '띠 말고 내 생년월일로 보는 2027년',
  '나 · 연인 · 우리 가족 열두 달 무료',
  '↓ 생년월일만 넣으면 10초',
  '```',
  '- 링크 (인스타 앱에서만 가능: 프로필 편집 → 링크 → 링크 추가, 기존 링크는 그대로 두고 추가)',
  '  1. 나의 2027: `https://saju.minglelabs.app/?ref=ig`',
  '  2. 우리 둘의 2027: `https://saju.minglelabs.app/couple?ref=ig`',
  '  3. 우리 가족 2027: `https://saju.minglelabs.app/family?ref=ig`',
  '- 프로페셔널 계정(크리에이터)으로 전환하면 조회수·프로필 방문 통계를 볼 수 있다.',
  '',
];
DAYS.forEach(([kind, id], i) => {
  const n = String(i + 1).padStart(2, '0');
  const src = path.join(root, 'out', kind, `${id}.mp4`);
  if (!fs.existsSync(src)) throw new Error(`영상이 없습니다: ${src}`);
  fs.copyFileSync(src, path.join(dir, `${n}-${id}.mp4`));
  lines.push(`## ${n}일째: ${n}-${id}.mp4`, '```', kind === 'promo' ? PROMO[id] : shortCaption(id), '```', '');
});
lines.push('## 12~14일째', '1~11일째 중 조회수 상위 3편을 골라 다시 올린다 (첫 문장만 바꿔서).', '',
  '## 매일 함께', '- 스토리 1개: 사이트에서 만든 공유 카드 + 링크 스티커 `https://saju.minglelabs.app/?ref=ig`', '- 댓글에는 꼭 답글 달기');
fs.writeFileSync(path.join(dir, 'UPLOAD.md'), lines.join('\n'));
console.log(fs.readdirSync(dir).join('\n'));
