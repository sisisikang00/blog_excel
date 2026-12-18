// 발행 전 검사. 하나라도 걸리면 글을 고치게 하고, 끝내 안 되면 발행하지 않는다.
import type { Computed, PlanSpec, VerifyIssue, HistoryEntry } from "./types";
import { formatValue } from "./workbook";

/** 지어낸 1인칭 경험으로 읽히는 표현 */
const FIRST_PERSON = [
  /(?<![가-힣])제가\s/, /(?<![가-힣])저는\s/, /(?<![가-힣])저도\s/, /(?<![가-힣])제\s?경험/, /경험상/,
  /(해|써|돌려|만들어|확인해|열어)\s?(봤|보았|봤더니|보니|봤는데)/,
  /실제로\s?(해|써)\s?(보니|봤)/, /직접\s?(해|써|돌려)\s?(봤|본\s결과|보니)/,
  /우리\s?(회사|팀)/,
];

/** 사람 글처럼 읽히지 않는 상투적 표현 */
const STOCK_PHRASES = [
  "알아보겠습니다", "살펴보겠습니다", "알아볼게요", "살펴볼게요", "마무리하며", "결론적으로",
  "도움이 되셨", "도움이 되길", "완벽 정리", "총정리", "꿀팁", "이번 포스팅", "이번 글에서는",
  "오늘은 ", "많은 분들이 궁금해", "지금까지 ", "에 대해 자세히",
];

/** 그림을 실제 화면처럼 말하는 표현 (그림은 계산 결과 표일 뿐이다) */
const FAKE_SCREEN = [/캡처/, /스크린\s?샷/, /화면\s?(처럼|그대로)/, /엑셀\s?창/];

function stripCode(md: string): string {
  return md.replace(/```[\s\S]*?```/g, " ").replace(/`[^`]*`/g, " ");
}

function normFormula(f: string): string {
  // 따옴표 안은 그대로, 밖은 공백 제거·대문자
  let out = "";
  let inQ = false;
  for (const ch of f.trim()) {
    if (ch === '"') inQ = !inQ;
    if (!inQ && /\s/.test(ch)) continue;
    out += inQ ? ch : ch.toUpperCase();
  }
  return out.replace(/^=/, "");
}

/** 글에 나온 수식들 (인라인 코드·코드 블록에서 =로 시작하는 것) */
export function formulasInArticle(md: string): string[] {
  const found: string[] = [];
  for (const m of md.matchAll(/```[^\n]*\n([\s\S]*?)```/g))
    for (const line of m[1].split("\n")) if (line.trim().startsWith("=")) found.push(line.trim());
  for (const m of md.replace(/```[\s\S]*?```/g, "").matchAll(/`(=[^`]+)`/g)) found.push(m[1].trim());
  return found;
}

/** 글에 써도 되는 숫자: 계산 결과, 예제 데이터, 그로부터 나온 개수·합계 */
export function allowedNumbers(plan: PlanSpec, computed: Computed): Set<string> {
  const ok = new Set<string>();
  const add = (n: number) => {
    ok.add(String(n));
    ok.add(n.toLocaleString("en-US"));
    if (!Number.isInteger(n)) ok.add(String(Math.round(n * 100) / 100));
  };
  for (const st of Object.values(computed))
    for (const c of Object.values(st)) {
      if (typeof c.value === "number") add(c.value);
      if (typeof c.value === "string") for (const m of c.value.matchAll(/\d+(?:\.\d+)?/g)) add(Number(m[0]));
      if (c.formula) for (const m of c.formula.matchAll(/\d+(?:\.\d+)?/g)) add(Number(m[0]));
    }
  for (const sh of plan.sheets) {
    add(sh.rows.length);
    add(sh.rows.length - 1); // 머리글 뺀 데이터 행 수
    add(sh.rows[0]?.length ?? 0);
  }
  // 그림 범위 안의 오류 개수·빈칸 아닌 개수 등은 facts에서 미리 계산해 넘긴다
  for (const f of factNumbers) add(f);
  for (let i = 0; i <= 5; i++) add(i); // 단계 수, "두세 가지" 같은 작은 수
  return ok;
}

let factNumbers: number[] = [];
export function setFactNumbers(nums: number[]) {
  factNumbers = nums;
}

export function verifyArticle(
  md: string,
  plan: PlanSpec,
  computed: Computed,
  history: HistoryEntry[],
): VerifyIssue[] {
  const issues: VerifyIssue[] = [];
  const prose = stripCode(md);

  // 1) 그림과 예제 파일 자리
  for (const fig of plan.figures) {
    const n = md.split(`{{fig:${fig.id}}}`).length - 1;
    if (n !== 1) issues.push({ kind: "figure", detail: `{{fig:${fig.id}}} 자리가 ${n}번 나왔어요(1번이어야 해요)` });
  }
  if (!md.includes("{{download}}")) issues.push({ kind: "download", detail: "{{download}} 자리가 없어요" });
  if (/!\[[^\]]*\]\((?!\{\{)/.test(md)) issues.push({ kind: "image", detail: "정해 준 그림 말고 다른 이미지를 넣었어요" });

  // 2) 수식 검산: 글의 수식은 실제로 계산해 본 수식과 같아야 한다
  const known = new Set<string>();
  for (const st of plan.states) for (const v of Object.values(st.edits)) if (typeof v === "string" && v.startsWith("=")) known.add(normFormula(v));
  for (const sh of plan.sheets) for (const row of sh.rows) for (const v of row) if (typeof v === "string" && v.startsWith("=")) known.add(normFormula(v));
  for (const f of formulasInArticle(md)) {
    if (!known.has(normFormula(f))) issues.push({ kind: "formula", detail: `예제에서 계산해 보지 않은 수식이 글에 있어요: ${f}` });
  }

  // 3) 숫자 검산: 본문 숫자는 계산 결과나 예제 데이터에 있는 숫자여야 한다
  const ok = allowedNumbers(plan, computed);
  const titleNums = new Set([...(plan.title.match(/\d[\d,]*/g) ?? [])]);
  const proseNoRefs = prose
    .replace(/\{\{[^}]+\}\}/g, " ")
    .replace(/\$?[A-Z]{1,3}\$?\d+(:\$?[A-Z]{1,3}\$?\d+)?/g, " ") // 셀 주소
    .replace(/#[A-Z/0!?]+/g, " ") // #N/A 같은 오류 이름
    .replace(/^\s*\d+\.\s/gm, " ") // 번호 목록 머리
    .replace(/\d+\s?(행|열)/g, (m) => m); // "3행"은 그대로 검사
  for (const m of proseNoRefs.matchAll(/(?<![\w.])\d[\d,]*(?:\.\d+)?/g)) {
    const raw = m[0].replace(/,$/, "");
    if (titleNums.has(raw)) continue;
    const plain = raw.replace(/,/g, "");
    if (!ok.has(raw) && !ok.has(plain) && !ok.has(Number(plain).toLocaleString("en-US"))) {
      issues.push({ kind: "number", detail: `예제 계산 결과에 없는 숫자예요: ${raw} (…${prose.slice(Math.max(0, m.index! - 20), m.index! + 20).replace(/\s+/g, " ")}…)` });
    }
  }

  // 4) 지어낸 경험, 상투적 표현, 가짜 화면
  for (const re of FIRST_PERSON) {
    const m = prose.match(re);
    if (m) issues.push({ kind: "first-person", detail: `직접 겪은 일처럼 읽히는 표현: "${m[0]}"` });
  }
  for (const p of STOCK_PHRASES) if (prose.includes(p)) issues.push({ kind: "stock", detail: `상투적인 표현: "${p.trim()}"` });
  for (const re of FAKE_SCREEN) {
    const m = prose.match(re);
    if (m) issues.push({ kind: "fake-screen", detail: `그림을 실제 화면처럼 말하는 표현: "${m[0]}"` });
  }

  // 5) 같은 틀 반복 막기
  const h2 = [...md.matchAll(/^##\s+(.+)$/gm)].map((m) => m[1].trim());
  const numbered = h2.filter((h) => /^\d+[.)]/.test(h)).length;
  if (numbered >= 2) issues.push({ kind: "template", detail: "소제목에 번호를 매겼어요(1. 2. 3. 틀 금지)" });
  if (h2.some((h) => /자주\s?묻는|Q\s?&\s?A|FAQ/i.test(h))) issues.push({ kind: "template", detail: "Q&A 소제목은 쓰지 않아요" });
  if (h2.length < 2 || h2.length > 7) issues.push({ kind: "template", detail: `소제목이 ${h2.length}개예요(2~7개)` });
  const recent = history.slice(0, 3);
  for (const h of recent) {
    const overlap = h2.filter((x) => h.headings.includes(x)).length;
    if (overlap >= 2) issues.push({ kind: "template", detail: `최근 글(${h.slug})과 소제목이 ${overlap}개 겹쳐요` });
  }
  const firstPara = prose.trim().split(/\n\s*\n/)[0] ?? "";
  if (/^(엑셀|구글)[^.]*(때|경우)[^.]*있(습니다|어요|죠)/.test(firstPara))
    issues.push({ kind: "template", detail: "첫 문장이 '~할 때가 있습니다' 식의 흔한 도입이에요. 예제 상황으로 바로 시작해 주세요" });

  // 6) 길이
  const chars = prose.replace(/\s/g, "").length;
  if (chars < 1200) issues.push({ kind: "length", detail: `본문이 너무 짧아요(공백 빼고 ${chars}자)` });

  return issues;
}

/** 계산 결과를 모델에게 넘길 사실 목록으로 정리 */
export function buildFacts(plan: PlanSpec, computed: Computed): { text: string; numbers: number[] } {
  const lines: string[] = [];
  const nums: number[] = [];
  for (const st of plan.states) {
    lines.push(`\n[상태 ${st.id}: ${st.label}]`);
    const vals = computed[st.id];
    for (const sh of plan.sheets) {
      const keys = Object.keys(vals).filter((k) => k.startsWith(`${sh.name}!`));
      for (const k of keys) {
        const c = vals[k];
        const f = c.formula ? `  (수식 ${c.formula})` : "";
        const v = typeof c.value === "string" && /^\s|\s$/.test(c.value) ? `"${c.value}" (앞뒤 공백 있음)` : formatValue(c.value);
        if (c.formula) lines.push(`${k} = ${v}${f}`);
        else if (st === plan.states[0] && typeof c.value === "string" && /^\s|\s$/.test(c.value)) lines.push(`${k} = ${v} (입력값)`);
      }
      // 열별 요약: 오류 개수, 숫자 합계
      const cols = new Map<string, { err: number; sum: number; nums: number }>();
      for (const k of keys) {
        const m = k.match(/!([A-Z]+)(\d+)$/)!;
        if (m[2] === "1") continue;
        const s = cols.get(m[1]) ?? { err: 0, sum: 0, nums: 0 };
        const v = vals[k].value;
        if (v && typeof v === "object") s.err++;
        if (typeof v === "number") { s.sum += v; s.nums++; }
        cols.set(m[1], s);
      }
      for (const [col, s] of cols) {
        if (s.err) { lines.push(`${sh.name} ${col}열 오류 ${s.err}개`); nums.push(s.err); }
        if (s.nums > 1) { lines.push(`${sh.name} ${col}열 숫자 ${s.nums}개 합계 ${formatValue(s.sum)}`); nums.push(s.sum, s.nums); }
      }
    }
  }
  return { text: lines.join("\n"), numbers: nums };
}
