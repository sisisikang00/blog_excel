/**
 * 생성된 마크다운 본문을 읽기 좋게 정리합니다. (저장 전·렌더링 시 둘 다 사용)
 * - 소제목(##, ###) 뒤에 빈 줄을 넣어 본문과 분리
 * - 목록(-, 1.), 표(|), 코드블록(```)은 건드리지 않음
 * - 한 문단이 너무 길면 문장 단위로 쪼갬 (문단당 최대 3문장, 약 170자)
 */

const MAX_SENTENCES = 3;
const MAX_CHARS = 170;

function splitSentences(text: string): string[] {
  // 마침표·물음표·느낌표 뒤 공백에서 분리 (소수점·셀 주소 A1:D100 등은 공백이 없어 유지됨)
  return text.split(/(?<=[.!?])\s+(?=[가-힣A-Z0-9"'`(\[])/).filter(Boolean);
}

function splitLongParagraph(paragraph: string): string[] {
  const sentences = splitSentences(paragraph);
  if (paragraph.length <= MAX_CHARS && sentences.length <= MAX_SENTENCES) {
    return [paragraph];
  }
  if (sentences.length <= 1) return [paragraph];

  const chunks: string[] = [];
  let current: string[] = [];
  let len = 0;
  for (const s of sentences) {
    if (current.length >= MAX_SENTENCES || (len + s.length > MAX_CHARS && current.length > 0)) {
      chunks.push(current.join(" "));
      current = [];
      len = 0;
    }
    current.push(s);
    len += s.length + 1;
  }
  if (current.length) chunks.push(current.join(" "));
  return chunks;
}

const LIST_LINE = /^\s*(?:[-*•]\s+|\d+[.)]\s+)/;
const TABLE_LINE = /^\s*\|.*\|\s*$/;
const HEADING_LINE = /^#{1,4}\s+/;
const IMAGE_LINE = /^!\[[^\]]*\]\([^)]+\)\s*$/;

export function normalizeContent(raw: string): string {
  const lines = raw.replace(/\r\n/g, "\n").split("\n");
  const out: string[] = [];
  let inCode = false;
  let para: string[] = [];

  const pushBlank = () => {
    if (out.length && out[out.length - 1] !== "") out.push("");
  };
  const flushPara = () => {
    if (!para.length) return;
    const joined = para.join(" ").replace(/\s+/g, " ").trim();
    para = [];
    if (!joined) return;
    // **Q. 질문** 바로 다음 줄의 답변은 질문과 붙여 둠
    if (/^\*\*Q\./.test(out[out.length - 1] ?? "")) {
      out.push(joined);
      return;
    }
    pushBlank();
    const chunks = splitLongParagraph(joined);
    chunks.forEach((c, i) => {
      if (i > 0) pushBlank();
      out.push(c);
    });
  };

  for (const line of lines) {
    if (/^\s*```/.test(line)) {
      if (!inCode) {
        flushPara();
        pushBlank();
      }
      out.push(line.trimEnd());
      inCode = !inCode;
      if (!inCode) pushBlank();
      continue;
    }
    if (inCode) {
      out.push(line);
      continue;
    }
    const t = line.trim();
    if (!t) {
      flushPara();
      pushBlank();
      continue;
    }
    if (HEADING_LINE.test(t)) {
      flushPara();
      pushBlank();
      out.push(t);
      pushBlank();
      continue;
    }
    if (IMAGE_LINE.test(t)) {
      flushPara();
      pushBlank();
      out.push(t);
      pushBlank();
      continue;
    }
    if (LIST_LINE.test(line) || TABLE_LINE.test(line)) {
      flushPara();
      // 같은 목록/표 안에서는 빈 줄 없이 이어 붙임
      const prev = out[out.length - 1] ?? "";
      const prevIsSame =
        (LIST_LINE.test(prev) && LIST_LINE.test(line)) ||
        (TABLE_LINE.test(prev) && TABLE_LINE.test(line));
      if (!prevIsSame) pushBlank();
      out.push(t);
      continue;
    }
    // **Q. 질문** 줄은 단독 줄로 두고 답변은 다음 줄
    if (/^\*\*Q\./.test(t)) {
      flushPara();
      pushBlank();
      out.push(t);
      continue;
    }
    para.push(t);
  }
  flushPara();
  return out.join("\n").replace(/\n{3,}/g, "\n\n").trim();
}
