// 사주 데이터 → AI가 쓴 2027 신년운세 리포트(JSON) → HTML
// 사용: node report/generate.mjs --date 1994-03-15 --time 08:30 --gender F --name 지안 [--concern "이직"] [--backend api|cli]
//   api: Anthropic SDK (운영용. ANTHROPIC_API_KEY 또는 `ant auth login` 필요)
//   cli: 이 컴퓨터의 Claude Code CLI (개발·초기 수동 납품용. 키 불필요)
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { z } from 'zod';
import { computeSaju } from '../engine/saju.mjs';
import { withWords } from '../engine/words.mjs';
import { ReportSchema } from './schema.mjs';
import { renderReport } from './render.mjs';
import { SYSTEM, buildUserMessage, generateViaApi, normalizeReport } from './core.mjs';

export function generateViaCli(userMessage, { system = SYSTEM, schema: zschema = ReportSchema, model } = {}) {
  const { $schema, ...schema } = z.toJSONSchema(zschema); // CLI 검사기는 2020-12 표기를 모른다
  const res = spawnSync('claude', [
    '-p', '--output-format', 'json', '--tools', '', '--no-session-persistence', '--strict-mcp-config',
    ...(model ? ['--model', model] : []),
    '--system-prompt', system,
    '--json-schema', JSON.stringify(schema),
  ], { input: userMessage, encoding: 'utf8', maxBuffer: 32 * 1024 * 1024, timeout: 10 * 60 * 1000 });
  let out;
  try { out = JSON.parse(res.stdout); } catch { throw new Error(`claude CLI 실패(${res.status}): ${(res.stderr || res.stdout || '').slice(0, 500)}`); }
  if (out.is_error || res.status !== 0) {
    const hint = /authenticate|OAuth|login/i.test(out.result ?? '') ? ' → 터미널에서 `claude`를 실행해 /login 하세요' : '';
    throw new Error(`claude CLI 오류: ${out.result}${hint}`);
  }
  const raw = out.structured_output ?? JSON.parse(String(out.result).replace(/^[^{]*/, '').replace(/[^}]*$/, ''));
  return { report: zschema.parse(raw), usage: out.usage };
}

export async function generateReport(input, { backend = process.env.LLM_BACKEND || 'api' } = {}) {
  const saju = withWords(computeSaju(input));
  const userMessage = buildUserMessage(saju, input);
  const { report, usage } = backend === 'cli' ? generateViaCli(userMessage) : await generateViaApi(userMessage);
  normalizeReport(report);
  return { saju, report, usage };
}

// ── CLI ────────────────────────────────────────────────
if (process.argv[1] && fileURLToPath(import.meta.url) === fs.realpathSync(process.argv[1])) {
  const args = Object.fromEntries(process.argv.slice(2).join(' ').split(/\s*--/).filter(Boolean).map((kv) => {
    const [k, ...v] = kv.split(' ');
    return [k, v.join(' ').replace(/^"|"$/g, '') || true];
  }));
  const [year, month, day] = String(args.date).split('-').map(Number);
  const [hour, minute] = args.time ? String(args.time).split(':').map(Number) : [null, 0];
  const input = { year, month, day, hour, minute, gender: args.gender || 'F', calendar: args.lunar ? 'lunar' : 'solar', name: args.name, concern: args.concern };
  const outDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', args.out || 'out');
  fs.mkdirSync(outDir, { recursive: true });
  const slug = `report-${args.date}-${args.name || 'guest'}`;

  let data;
  if (args['dump-prompt']) {
    // 모델에 보내는 프롬프트를 그대로 파일로 저장 (프롬프트 점검·수동 생성용)
    const saju = withWords(computeSaju(input));
    fs.writeFileSync(args['dump-prompt'], JSON.stringify({ system: SYSTEM, user: buildUserMessage(saju, input), saju }, null, 1));
    console.log(`프롬프트 저장: ${args['dump-prompt']}`);
    process.exit(0);
  }
  if (args.from) {
    // 이미 생성된 JSON으로 HTML만 다시 그리기
    data = JSON.parse(fs.readFileSync(args.from, 'utf8'));
  } else {
    const t0 = Date.now();
    data = await generateReport(input, { backend: args.backend });
    data.meta = { name: input.name, seconds: Math.round((Date.now() - t0) / 1000), backend: args.backend || process.env.LLM_BACKEND || 'api' };
    fs.writeFileSync(path.join(outDir, `${slug}.json`), JSON.stringify(data, null, 1));
  }
  fs.writeFileSync(path.join(outDir, `${slug}.html`), renderReport(data));
  console.log(`완료: ${path.join(outDir, `${slug}.html`)} (${data.meta?.seconds ?? '-'}초, ${data.meta?.backend ?? '-'})`);
}
