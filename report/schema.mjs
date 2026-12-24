import { z } from 'zod';
import { CHARM_FIELDS } from './charm.mjs';

const scored = z.object({
  score: z.number().describe('1~5 정수. 5가 가장 좋음'),
  title: z.string().describe('이 분야의 2027년을 한 구절로 (15자 이내)'),
  text: z.string().describe('3~5문장. 사주 근거를 한 번은 언급'),
});

export const ReportSchema = z.object({
  headline: z.string().describe('2027년 한 줄 총평. 공유 카드에 쓰임. 24자 이내, 마침표 없이'),
  keywords: z.array(z.string()).describe('2027년 키워드 정확히 3개. 각 2~6자'),
  summary: z.array(z.string()).describe('총평 3문단. 문단당 2~4문장'),
  nature: z.array(z.string()).describe('타고난 기질 2문단. 일간과 오행 분포를 근거로'),
  // 무료 화면이 '돈이 들어오기/새기 쉬운 달'을 알려 준다고 안내하므로 꼭 들어가야 한다
  wealth: scored.extend({ text: z.string().describe('3~5문장. 사주 근거를 한 번은 언급. 돈이 들어오기 쉬운 달과 새기 쉬운 달을 각각 하나 이상 "○월"로 꼭 짚음') }),
  career: scored,
  love: scored,
  health: scored,
  months: z.array(z.object({
    index: z.number().describe('입력 months2027의 index 그대로 (1~12)'),
    title: z.string().describe('그 달의 한 줄 제목 (14자 이내)'),
    text: z.string().describe('2~3문장'),
    advice: z.string().describe('실천할 행동 한 가지. 한 문장'),
  })).describe('정확히 12개, index 1~12 순서대로'),
  lucky: z.object({
    color: z.string(), direction: z.string(), number: z.string(),
    item: z.string().describe('지니면 좋은 물건 한 가지'),
    habit: z.string().describe('2027년에 들이면 좋은 습관 한 가지'),
  }),
  doList: z.array(z.string()).describe('올해 꼭 할 것 3가지'),
  dontList: z.array(z.string()).describe('올해 피할 것 3가지'),
  closing: z.string().describe('마무리 응원 2~3문장'),
  ...CHARM_FIELDS,
});
