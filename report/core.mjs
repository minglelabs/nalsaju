// 리포트 생성의 공통 부분: Node CLI(report/generate.mjs)와 Cloudflare Worker(src/worker.mjs)가 함께 쓴다
import Anthropic from '@anthropic-ai/sdk';
import { zodOutputFormat } from '@anthropic-ai/sdk/helpers/zod';
import { ReportSchema } from './schema.mjs';
import { PLAIN_RULES } from './plain.mjs';
import { CHARM_RULES } from './charm.mjs';

export const MODEL = 'claude-opus-5-6';

export const SYSTEM = `당신은 명리학을 오래 공부한 상담가이자 글을 잘 쓰는 에디터입니다. 고객 한 사람을 위한 "2027년 정미년(丁未年) 신년운세 리포트"를 씁니다.

글의 기준
- 입력으로 주어진 사주 계산 결과(JSON)만 근거로 삼습니다. 간지, 십성, 합·충, 월별 점수를 새로 계산하거나 바꾸지 않습니다. 태어난 시를 모르는 경우(hour가 null) 시주 이야기는 하지 않습니다.
- 누구에게나 맞는 말은 쓰지 않습니다. 문단마다 이 사람의 사주에서 나온 근거(태어난 날의 기운, 오행의 많고 적음, 올해의 기운과의 관계, 그 달의 부딪힘과 어울림)를 쉬운 말로 풀어 연결합니다.
- 월별 운세는 months2027의 tone과 score를 따릅니다. "주의"인 달은 무엇을 조심하고 어떻게 넘기면 되는지 구체적인 행동으로 씁니다. 겁을 주지 않습니다.
- months2027의 word는 고객이 무료 화면에서 이미 본 '그 달에 들어오기 쉬운 일'입니다. 그 달의 text나 advice에 그 일을 어떻게 맞이하면 좋을지 한 번 자연스럽게 담고, 다른 달의 단어와 바꾸지 않습니다. tone이 "주의"인 달이면 서두르지 않고 맞이하는 법을 씁니다. 고객 상황을 모르면 넓은 뜻으로 풉니다(예: 합격은 시험뿐 아니라 지원·심사가 잘 풀리는 일). 돈이 들어오기 쉬운 달을 말할 때는 word가 "돈복"인 달을 빼놓지 않습니다.
- 말투는 차분하고 다정한 존댓말입니다. 휴대폰으로 읽으니 문장은 짧게 씁니다. 이모지와 마크다운 기호는 쓰지 않습니다.
- 고객이 고민을 적었다면 총평과 관련 분야에서 그 고민에 직접 답합니다.

${PLAIN_RULES}

${CHARM_RULES}

지킬 선
- 사주는 참고용 이야기입니다. 질병의 진단·치료, 투자 종목이나 매수·매도 시점, 소송 결과처럼 전문가가 판단할 일을 단정하지 않습니다. 건강은 생활 습관 수준에서만 말합니다.
- 죽음, 사고, 이혼, 파산 같은 일을 예언하지 않습니다. 부적이나 굿, 추가 결제를 권하지 않습니다.
- 삼재는 samjae 값이 있을 때만, 올해로 끝난다는 점과 함께 담담하게 언급합니다.`;

export function buildUserMessage(saju, { name, concern }, ask) {
  return [
    `고객 이름: ${name || '고객'}`,
    concern ? `고객이 적은 올해의 고민: ${concern}` : '고객이 따로 적은 고민은 없습니다.',
    ...(ask ? ['', '무료 화면에서 보다가 잠긴 답 (리포트 맨 앞의 answer에 씁니다. 아래 달을 바꾸지 말고, 월별 풀이와 분야별 글도 이 달들과 어긋나지 않게 씁니다)',
      `- 주제: ${ask.good}`,
      `- 이미 보여 준 달: ${ask.shown.month} (${ask.shown.how})`,
      `- 잠겨 있던 좋은 달: ${ask.rest.join(', ')} → answer.months에 이 순서대로 모두`,
      `- 잠겨 있던 조심할 달(${ask.care}): ${ask.avoid} → answer.avoid`,
      '- 고민이 이 주제와 다르면 answer.text는 고민에 먼저 답하고, months와 avoid는 위 주제로 씁니다. answer에는 사주 용어를 쓰지 않습니다.'] : []),
    '',
    '사주 계산 결과:',
    JSON.stringify(saju, null, 1),
  ].join('\n');
}

// system·schema를 바꿔 커플 리포트(report/couple.mjs)도 같은 경로로 쓴다
export async function generateViaApi(userMessage, client = new Anthropic(), { system = SYSTEM, schema = ReportSchema } = {}) {
  try {
    const response = await client.beta.messages.parse({
      model: MODEL,
      max_tokens: 21000, // SDK가 스트리밍 없이 허용하는 한도(21,333) 안에서 최대
      // 안전 분류기가 요청을 거절하면 서버가 대체 모델로 같은 요청을 다시 실행
      betas: ['server-side-fallback-2026-07-01'],
      fallbacks: 'default',
      system,
      messages: [{ role: 'user', content: userMessage }],
      output_config: { format: zodOutputFormat(schema) },
    });
    if (response.stop_reason === 'refusal') throw new Error(`모델이 요청을 거절했습니다: ${response.stop_details?.category ?? '사유 미상'}`);
    if (response.stop_reason === 'max_tokens') throw new Error('출력이 max_tokens에서 잘렸습니다');
    if (!response.parsed_output) throw new Error('응답을 스키마로 해석하지 못했습니다');
    return { report: response.parsed_output, usage: response.usage };
  } catch (error) {
    if (error instanceof Anthropic.CredentialsError || error instanceof Anthropic.AuthenticationError) throw new Error('Claude API 인증 실패: `ant auth login`을 실행하거나 ANTHROPIC_API_KEY를 설정하세요 (또는 --backend cli)');
    if (error instanceof Anthropic.RateLimitError) throw new Error('요청 한도 초과: 잠시 후 다시 시도하세요');
    if (error instanceof Anthropic.APIError) throw new Error(`Claude API 오류 ${error.status}: ${error.message}`);
    throw error;
  }
}

// 돈을 받기 전에 글을 쓸 수 있는 상태인지 본다. 크레딧이 떨어지거나 키가 막히면 API가 모든 요청을 거절하는데,
// 그때 결제를 받으면 손님은 돈만 내고 리포트를 못 받는다. 잠깐 붐비거나 느린 것은 다시 쓰면 되므로 막지 않는다.
export async function canWrite(client) {
  try {
    await client.messages.create({ model: 'claude-haiku-5-5', max_tokens: 8, messages: [{ role: 'user', content: '1' }] });
    return true;
  } catch (e) {
    const stopped = [401, 402, 403].includes(e?.status) || /credit balance|usage limits/i.test(String(e?.message));
    if (stopped) console.error('글쓰기 멈춤', e.status, e.message);
    return !stopped;
  }
}

// 구조화 출력은 배열 길이·숫자 범위를 강제하지 못하므로 여기서 확인·보정한다
export function normalizeReport(report, ask) {
  if (ask) { // 돈을 받기 전에 잠가 두었던 달이 빠지면 안 된다. 달 이름은 계산값으로 맞춘다
    const list = report.answer?.months ?? [], by = ask.rest.map((month, i) => list.find((m) => m.month?.includes(month)) ?? (list.length === ask.rest.length ? list[i] : null));
    if (by.some((m) => !m) || !report.answer.avoid?.dont) throw new Error('고른 질문의 답이 빠졌습니다');
    report.answer.months = by.map((m, i) => ({ ...m, month: ask.rest[i] }));
  }
  const idx = report.months.map((m) => m.index).sort((x, y) => x - y).join(',');
  if (idx !== '1,2,3,4,5,6,7,8,9,10,11,12') throw new Error(`월별 운세 index가 1~12가 아닙니다 (${idx})`);
  report.months.sort((x, y) => x.index - y.index);
  report.keywords = report.keywords.slice(0, 3);
  report.doList = report.doList.slice(0, 3);
  report.dontList = report.dontList.slice(0, 3);
  for (const k of ['wealth', 'career', 'love', 'health']) report[k].score = Math.max(1, Math.min(5, Math.round(report[k].score)));
  return report;
}
