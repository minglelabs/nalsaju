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

// 무료 화면에서 답을 보다가 잠긴 질문이 있는 주문. 달은 engine/ask.mjs가 정하고, 글만 여기서 쓴다
export const AskedSchema = ReportSchema.extend({
  answer: z.object({
    title: z.string().describe('고객 질문에 대한 한 줄 답. 22자 이내, 마침표 없이'),
    text: z.string().describe('고객이 적은 고민에 대한 직접 답 3~4문장'),
    months: z.array(z.object({
      month: z.string().describe('무료 화면에서 잠겨 있던 좋은 달. 주어진 그대로'),
      how: z.string().describe('그 달에 그 일이 어떻게 오기 쉬운지 2문장. 구체적인 일상 장면'),
      act: z.string().describe('그 달에 하면 좋은 행동 한 가지. 한 문장'),
    })).describe('주어진 잠긴 달과 같은 개수, 같은 순서'),
    avoid: z.object({
      why: z.string().describe('조심할 달에 어떤 일이 생기기 쉬운지 1~2문장. 겁주지 않게'),
      dont: z.string().describe('그 달에 미루거나 피하면 좋은 일 한 가지. 한 문장'),
    }),
  }).describe('리포트 맨 앞에 나오는, 고객이 고른 질문의 답'),
});
