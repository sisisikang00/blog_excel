// 글 쓰는 모델 호출. OpenAI 방식 chat/completions를 쓰는 곳이면 어디든 된다(EXAONE 기본).
// LLM_PROVIDER=replay 이면 실제 호출 대신 폴더에 프롬프트를 적고, 같은 이름의 답 파일을 읽는다(시험용).
import fs from "node:fs";
import path from "node:path";

export class ReplayPending extends Error {
  constructor(public promptFile: string) {
    super(`모델 답을 기다리는 중: ${promptFile}`);
  }
}

export interface ChatMessage {
  role: "system" | "user" | "assistant";
  content: string;
}

const PROVIDER = process.env.LLM_PROVIDER || "openai-compatible";
const API_URL =
  process.env.LLM_API_URL ||
  process.env.EXAONE_API_URL ||
  "https://api.exaone.ai/v1/chat/completions";
const API_KEY = process.env.LLM_API_KEY || process.env.EXAONE_API_KEY || "";
const MODEL = process.env.LLM_MODEL || process.env.EXAONE_MODEL || "k-exaone_v2.5";
const REPLAY_DIR = process.env.REPLAY_DIR || "";

// EXAONE는 추론형 모델이라 기존 자동 발행처럼 reasoning_effort를 낮춰 부른다(빈 값이면 안 보냄)
const REASONING_EFFORT = process.env.LLM_REASONING_EFFORT ?? "low";
const MAX_TOKENS = Number(process.env.LLM_MAX_TOKENS || 16384);
const MAX_ATTEMPTS = Number(process.env.LLM_MAX_ATTEMPTS || 6);
const RETRY_BASE_MS = Number(process.env.LLM_RETRY_BASE_MS || 20000);

class ApiError extends Error {
  constructor(message: string, public status: number, public retryAfterMs: number | null) {
    super(message);
  }
}

function retryAfter(res: Response): number | null {
  const v = res.headers.get("retry-after");
  if (!v) return null;
  const sec = Number(v);
  if (Number.isFinite(sec)) return Math.min(sec * 1000, 180000);
  const at = Date.parse(v);
  return Number.isFinite(at) ? Math.max(0, Math.min(at - Date.now(), 180000)) : null;
}

/** 429(바쁨)·5xx·네트워크 오류는 점점 길게 기다렸다 다시 부른다. 400대 다른 오류는 바로 멈춘다 */
export async function chat(name: string, messages: ChatMessage[], temperature = 0.7, opts: { json?: boolean } = {}): Promise<string> {
  if (PROVIDER === "replay") return replay(name, messages);

  if (!API_KEY) throw new Error("LLM_API_KEY(또는 EXAONE_API_KEY)가 없어요");
  let lastErr: unknown;
  for (let attempt = 1; attempt <= MAX_ATTEMPTS; attempt++) {
    try {
      const body: Record<string, unknown> = { model: MODEL, messages, temperature, max_tokens: MAX_TOKENS };
      if (REASONING_EFFORT) body.reasoning_effort = REASONING_EFFORT;
      if (opts.json) body.response_format = { type: "json_object" };
      const res = await fetch(API_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${API_KEY}` },
        body: JSON.stringify(body),
      });
      if (!res.ok) {
        throw new ApiError(`모델 API ${res.status}: ${(await res.text()).slice(0, 300)}`, res.status, retryAfter(res));
      }
      const data = (await res.json()) as { choices?: { finish_reason?: string; message?: { content?: string | null } }[] };
      const choice = data.choices?.[0];
      const text = choice?.message?.content?.trim();
      if (!text) throw new Error(`모델 답이 비어 있어요(finish_reason=${choice?.finish_reason ?? "unknown"})`);
      return stripThinking(text);
    } catch (err) {
      lastErr = err;
      const status = err instanceof ApiError ? err.status : 0;
      const retryable = status === 0 || status === 408 || status === 409 || status === 429 || status >= 500;
      if (!retryable || attempt === MAX_ATTEMPTS) break;
      const wait = (err instanceof ApiError && err.retryAfterMs != null) ? Math.max(err.retryAfterMs, 5000) : RETRY_BASE_MS * attempt;
      console.log(`[autopost] ${name}: ${(err as Error).message.slice(0, 120)} → ${Math.round(wait / 1000)}초 뒤 다시 시도 (${attempt}/${MAX_ATTEMPTS})`);
      await new Promise((r) => setTimeout(r, wait));
    }
  }
  throw lastErr;
}

function replay(name: string, messages: ChatMessage[]): string {
  if (!REPLAY_DIR) throw new Error("REPLAY_DIR가 필요해요");
  fs.mkdirSync(REPLAY_DIR, { recursive: true });
  const promptFile = path.join(REPLAY_DIR, `${name}.prompt.txt`);
  const answerFile = path.join(REPLAY_DIR, `${name}.response.txt`);
  fs.writeFileSync(
    promptFile,
    messages.map((m) => `### ${m.role}\n${m.content}`).join("\n\n"),
  );
  if (!fs.existsSync(answerFile)) throw new ReplayPending(promptFile);
  return fs.readFileSync(answerFile, "utf8");
}

/** 추론형 모델이 <think> 블록을 붙이는 경우 걷어낸다 */
function stripThinking(text: string): string {
  return text.replace(/<think>[\s\S]*?<\/think>/g, "").trim();
}

/** 답에서 JSON 하나를 꺼낸다. 코드 블록이나 앞뒤 설명이 붙어도 된다 */
export function extractJson<T>(text: string): T {
  const fenced = text.match(/```(?:json)?\s*([\s\S]*?)```/);
  const body = fenced ? fenced[1] : text;
  const start = body.indexOf("{");
  const end = body.lastIndexOf("}");
  if (start < 0 || end <= start) throw new Error("모델 답에서 JSON을 찾지 못했어요");
  return JSON.parse(body.slice(start, end + 1)) as T;
}

/** JSON 답을 받고, 깨져 있으면 한 번 다시 요청한다 */
export async function chatJson<T>(name: string, messages: ChatMessage[], temperature = 0.7): Promise<T> {
  const first = await chat(name, messages, temperature, { json: true });
  try {
    return extractJson<T>(first);
  } catch (err) {
    const again = await chat(`${name}-json-retry`, [
      ...messages,
      { role: "assistant", content: first },
      {
        role: "user",
        content: `방금 답은 JSON으로 읽히지 않았어요(${(err as Error).message}). 설명 없이 JSON 객체 하나만 다시 보내 주세요.`,
      },
    ], 0.2, { json: true });
    return extractJson<T>(again);
  }
}
