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

export async function chat(name: string, messages: ChatMessage[], temperature = 0.7): Promise<string> {
  if (PROVIDER === "replay") return replay(name, messages);

  if (!API_KEY) throw new Error("LLM_API_KEY(또는 EXAONE_API_KEY)가 없어요");
  let lastErr: unknown;
  for (let attempt = 1; attempt <= 3; attempt++) {
    try {
      const res = await fetch(API_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${API_KEY}` },
        body: JSON.stringify({ model: MODEL, messages, temperature, max_tokens: 8000 }),
      });
      if (!res.ok) throw new Error(`모델 API ${res.status}: ${(await res.text()).slice(0, 300)}`);
      const data = (await res.json()) as { choices?: { message?: { content?: string } }[] };
      const text = data.choices?.[0]?.message?.content?.trim();
      if (!text) throw new Error("모델 답이 비어 있어요");
      return stripThinking(text);
    } catch (err) {
      lastErr = err;
      await new Promise((r) => setTimeout(r, 4000 * attempt));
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
  const first = await chat(name, messages, temperature);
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
    ], 0.2);
    return extractJson<T>(again);
  }
}
