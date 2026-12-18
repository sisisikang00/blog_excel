// SheetFix 자동 발행 v2
// 주제 고르기 → 계획(예제 데이터·수식·예상 결과) → LibreOffice로 실제 계산 → 예상과 대조
// → 계산 결과로 본문 쓰기 → 자동 검사 + 검토자 검사 → 표 그림·예제 파일 만들기 → (PUBLISH=1일 때만) 발행
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { chat, chatJson, ReplayPending, type ChatMessage } from "./llm";
import { SYSTEM, planPrompt, planFixPrompt, writePrompt, reviewPrompt, revisePrompt, extractArticle } from "./prompts";
import { allowedShapes, SHAPES } from "./shapes";
import { computeAll, runChecks, writeWorkbook, parseRef, parseRange } from "./workbook";
import { verifyArticle, buildFacts, setFactNumbers } from "./verify";
import { renderFigure } from "./render";
import { publish, recentTitles } from "./publish";
import type { PlanSpec, HistoryEntry, VerifyIssue, CheckResult, Computed } from "./types";

const ROOT = process.cwd();
const KEYWORDS_PATH = process.env.KEYWORDS_PATH || path.join(ROOT, "data/keywords.json");
const HISTORY_PATH = process.env.HISTORY_PATH || path.join(ROOT, "data/autopost-history.json");
const PUBLISH = process.env.PUBLISH === "1";
const OUT_ROOT = process.env.OUT_DIR || path.join(ROOT, "autopost-out");

interface Keyword { id: number; category: string; keyword: string; status: string; note?: string }

function log(msg: string) {
  console.log(`[autopost] ${msg}`);
}

function readJson<T>(file: string, fallback: T): T {
  try { return JSON.parse(fs.readFileSync(file, "utf8")) as T; } catch { return fallback; }
}

function tokens(s: string): Set<string> {
  return new Set(s.replace(/[^\p{L}\p{N}\s]/gu, " ").split(/\s+/).filter((t) => t.length >= 2));
}

function similar(a: string, b: string): number {
  const A = tokens(a), B = tokens(b);
  const inter = [...A].filter((t) => B.has(t)).length;
  return inter / Math.max(1, Math.min(A.size, B.size));
}

function pickTopic(keywords: Keyword[], titles: string[]): Keyword | null {
  if (process.env.TOPIC) return { id: 0, category: process.env.TOPIC_CATEGORY || "엑셀 오류해결", keyword: process.env.TOPIC, status: "pending" };
  for (const k of keywords) {
    if (k.status !== "pending") continue;
    const dup = titles.find((t) => similar(k.keyword, t) >= 0.6);
    if (dup) { k.status = "done"; k.note = `이미 비슷한 글 있음: ${dup}`; continue; }
    return k;
  }
  return null;
}

function validatePlan(plan: PlanSpec, allowed: string[]): string[] {
  const p: string[] = [];
  if (!allowed.includes(plan.shape)) p.push(`shape "${plan.shape}"는 후보(${allowed.join(", ")})에 없어요`);
  if (!plan.sheets?.length) p.push("sheets가 비었어요");
  const sheetNames = new Set(plan.sheets?.map((s) => s.name));
  for (const s of plan.sheets ?? []) {
    if (s.rows.length < 4 || s.rows.length > 31) p.push(`시트 ${s.name}의 행 수(${s.rows.length})가 너무 적거나 많아요`);
  }
  if ((plan.states?.length ?? 0) < 2) p.push("states가 2개 이상이어야 해요");
  const stateIds = new Set(plan.states?.map((s) => s.id));
  for (const st of plan.states ?? [])
    for (const ref of Object.keys(st.edits)) {
      try { const r = parseRef(ref, plan.sheets[0]?.name); if (!sheetNames.has(r.sheet)) p.push(`${st.id}의 ${ref}: 없는 시트`); }
      catch (e) { p.push((e as Error).message); }
    }
  if ((plan.checks?.length ?? 0) < 3) p.push("checks가 3개 이상이어야 해요");
  for (const c of plan.checks ?? []) if (!stateIds.has(c.state)) p.push(`check ${c.ref}의 상태 ${c.state}가 없어요`);
  if (!plan.figures?.length || plan.figures.length > 3) p.push("figures는 1~3개여야 해요");
  if (!plan.figures?.some((f) => f.states.length === 2)) p.push("전후 비교 그림(states 2개)이 하나는 있어야 해요");
  for (const f of plan.figures ?? []) {
    if (!sheetNames.has(f.sheet)) p.push(`그림 ${f.id}: 없는 시트 ${f.sheet}`);
    for (const s of f.states) if (!stateIds.has(s)) p.push(`그림 ${f.id}: 없는 상태 ${s}`);
    try { const r = parseRange(f.range); if (r.r1 !== 1) p.push(`그림 ${f.id}: 범위는 1행(머리글)부터`); if ((r.r2 - r.r1) > 20 || (r.c2 - r.c1) > 7) p.push(`그림 ${f.id}: 범위가 너무 커요`); }
    catch (e) { p.push((e as Error).message); }
  }
  const h = plan.outline?.map((o) => o.heading) ?? [];
  if (h.length < 3 || h.length > 6) p.push("outline은 3~6개");
  if (h.some((x) => /^\d+[.)]/.test(x) || /자주\s?묻는|Q&A|마무리|결론/.test(x))) p.push("outline에 번호나 흔한 소제목이 있어요");
  return p;
}

/** 계산기(LibreOffice)와 엑셀 결과가 갈릴 수 있는 예제인지 */
function engineRisk(plan: PlanSpec): string | null {
  const digitText = plan.sheets.some((s) => s.rows.slice(1).some((r) => r.some((v) => typeof v === "string" && /^\s*\d+(\.\d+)?\s*$/.test(v))));
  const formulas = plan.states.flatMap((s) => Object.values(s.edits)).filter((v): v is string => typeof v === "string" && v.startsWith("="));
  const lookup = formulas.some((f) => /VLOOKUP|HLOOKUP|XLOOKUP|MATCH|COUNTIF|SUMIF|=\s*[A-Z]+\d+\s*=/.test(f.toUpperCase()));
  if (digitText && lookup) return "글자로 된 숫자를 찾기·조건 함수에 쓰는 예제라 엑셀과 계산기 결과가 다를 수 있어요";
  const gsOnly = formulas.some((f) => /IMPORTRANGE|QUERY\(|GOOGLEFINANCE|IMAGE\(|SPARKLINE/i.test(f));
  if (gsOnly) return "구글 시트 전용 함수라 계산기로 확인할 수 없어요";
  return null;
}

function makeSlug(words: string): string {
  const base = (words || "sheetfix").toLowerCase().replace(/[^a-z0-9-]+/g, "-").replace(/-+/g, "-").replace(/^-|-$/g, "").slice(0, 40) || "sheetfix";
  const d = new Date(Date.now() + 9 * 3600_000).toISOString().slice(0, 10).replace(/-/g, "");
  return `${base}-${d}-${crypto.randomBytes(3).toString("hex")}`;
}

function fillTemplate(md: string, plan: PlanSpec, img: (id: string) => string, file: string): string {
  let out = md;
  for (const f of plan.figures) out = out.replace(`{{fig:${f.id}}}`, `![${f.caption}](${img(f.id)})\n\n*${f.caption}*`);
  out = out.replace("{{download}}", `[예제 파일 내려받기: ${plan.fileName}](${file})`);
  return out;
}

async function main() {
  const runId = new Date().toISOString().replace(/[:.]/g, "-");
  const outDir = path.join(OUT_ROOT, runId);
  fs.mkdirSync(outDir, { recursive: true });
  const report: Record<string, unknown> = { runId, publish: PUBLISH, steps: [] as string[] };
  const step = (s: string) => { (report.steps as string[]).push(s); log(s); };
  const saveReport = () => fs.writeFileSync(path.join(outDir, "report.json"), JSON.stringify(report, null, 2));

  const keywords = readJson<Keyword[]>(KEYWORDS_PATH, []);
  const history = readJson<HistoryEntry[]>(HISTORY_PATH, []);
  const titles = await recentTitles();
  const topic = pickTopic(keywords, titles);
  if (!topic) { step("남은 주제가 없어요. data/keywords.json에 주제를 추가해 주세요"); saveReport(); return; }
  report.topic = topic;
  step(`주제: ${topic.keyword}`);

  const shapes = allowedShapes(history.map((h) => h.shape));
  const allowedIds = shapes.map((s) => s.id);
  const recent = [...new Set([...titles.slice(0, 15), ...history.slice(0, 5).map((h) => h.title)])];

  // 1) 계획 + 계산 + 대조 (최대 3번)
  const planMsgs: ChatMessage[] = [{ role: "system", content: SYSTEM }, { role: "user", content: planPrompt(topic.keyword, topic.category, shapes, recent) }];
  let plan = await chatJson<PlanSpec>("01-plan", planMsgs, 0.8);
  let computed: Computed = {};
  let checks: CheckResult[] = [];
  let planOk = false;
  for (let round = 1; round <= 3; round++) {
    fs.writeFileSync(path.join(outDir, `plan-${round}.json`), JSON.stringify(plan, null, 2));
    if (plan.computable === false) break;
    const problems = validatePlan(plan, allowedIds);
    if (!problems.length) {
      computed = await computeAll(plan, path.join(outDir, `calc-${round}`));
      checks = runChecks(plan, computed);
      step(`계산 ${round}회차: 예상 ${checks.length}개 중 ${checks.filter((c) => c.ok).length}개 일치`);
      if (checks.every((c) => c.ok)) { planOk = true; break; }
    } else step(`계획 ${round}회차 형식 문제 ${problems.length}개`);
    if (round === 3) break;
    planMsgs.push({ role: "assistant", content: JSON.stringify(plan) }, { role: "user", content: planFixPrompt(problems, checks) });
    plan = await chatJson<PlanSpec>(`02-plan-fix-${round}`, planMsgs, 0.4);
  }
  report.checks = checks;
  const skip = (reason: string) => {
    step(`발행 안 함: ${reason}`);
    report.skipped = reason;
    if (topic.id) { topic.status = "skipped"; topic.note = reason; if (PUBLISH) fs.writeFileSync(KEYWORDS_PATH, JSON.stringify(keywords, null, 2) + "\n"); }
    saveReport();
  };
  if (plan.computable === false) return skip(`예제로 계산할 수 없는 주제: ${plan.notComputableReason ?? ""}`);
  if (!planOk) return skip("계획한 예상 결과와 실제 계산이 3번 안에 맞지 않았어요");
  const risk = engineRisk(plan);
  if (risk) return skip(risk);
  const shape = SHAPES.find((s) => s.id === plan.shape)!;

  // 2) 본문 쓰기 + 검사 (최대 3번 고치기)
  const facts = buildFacts(plan, computed);
  setFactNumbers(facts.numbers);
  fs.writeFileSync(path.join(outDir, "facts.txt"), facts.text);
  const writeMsgs: ChatMessage[] = [{ role: "system", content: SYSTEM }, { role: "user", content: writePrompt(topic.keyword, plan, shape, facts.text) }];
  let article = extractArticle(await chat("03-write", writeMsgs, 0.9));
  let remaining: VerifyIssue[] = [];
  for (let round = 1; round <= 3; round++) {
    fs.writeFileSync(path.join(outDir, `article-${round}.md`), article);
    const auto = verifyArticle(article, plan, computed, history);
    const review = await chatJson<{ issues: { quote: string; problem: string; fix: string }[] }>(
      `04-review-${round}`,
      [{ role: "system", content: "당신은 엑셀과 구글 시트를 잘 아는 꼼꼼한 검토자입니다." }, { role: "user", content: reviewPrompt(article, facts.text) }],
      0.2,
    );
    const reviewIssues: VerifyIssue[] = (review.issues ?? []).map((i) => ({ kind: "review", detail: `"${i.quote}" → ${i.problem} / 고칠 방향: ${i.fix}` }));
    remaining = [...auto, ...reviewIssues];
    step(`검사 ${round}회차: 자동 검사 ${auto.length}건, 검토자 지적 ${reviewIssues.length}건`);
    (report as Record<string, unknown>)[`issues-${round}`] = remaining;
    if (!remaining.length) break;
    if (round === 3) break;
    article = extractArticle(await chat(`05-revise-${round}`, [{ role: "system", content: SYSTEM }, { role: "user", content: revisePrompt(article, remaining) }], 0.6));
  }
  if (remaining.length) return skip(`검사를 통과하지 못했어요(${remaining.length}건 남음)`);

  // 3) 그림, 예제 파일
  const slug = makeSlug(plan.slugWords);
  report.slug = slug;
  const imgs = plan.figures.map((f) => {
    const file = path.join(outDir, `${f.id}.png`);
    renderFigure(plan, computed, f, file);
    return { id: f.id, file };
  });
  const firstState = plan.states[0];
  const exampleFile = path.join(outDir, "example.xlsx");
  const guide: (string | number)[][] = [["셀", "글에서 바꾸는 내용"]];
  for (const st of plan.states.slice(1))
    for (const [ref, v] of Object.entries(st.edits)) guide.push([ref, `${st.label}: ${String(v)}`]);
  await writeWorkbook(plan, firstState.id, exampleFile, computed[firstState.id], [{ name: "따라하기", rows: guide }]);
  step(`그림 ${imgs.length}장, 예제 파일 만듦`);

  // 4) 미리보기(발행 안 해도 항상 남김)
  const preview = fillTemplate(article, plan, (id) => `./${id}.png`, "./example.xlsx");
  fs.writeFileSync(path.join(outDir, "article.md"), `# ${plan.title}\n\n> ${plan.excerpt}\n\n${preview}\n`);
  fs.writeFileSync(path.join(outDir, "meta.json"), JSON.stringify({ slug, title: plan.title, excerpt: plan.excerpt, category: plan.category, tags: plan.tags, shape: plan.shape }, null, 2));

  const headings = [...article.matchAll(/^##\s+(.+)$/gm)].map((m) => m[1].trim());
  const entry: HistoryEntry = { date: new Date().toISOString(), slug, title: plan.title, shape: plan.shape, headings, published: false };

  if (!PUBLISH) { step("미리보기만 만들었어요(PUBLISH=1이 아니라서 발행 안 함)"); saveReport(); return; }

  const template = fillTemplate(article, plan, (id) => `{{img:${id}}}`, "{{file}}");
  await publish({ slug, title: plan.title, excerpt: plan.excerpt, category: plan.category, tags: plan.tags, contentTemplate: template, images: imgs, exampleFile, exampleFileName: plan.fileName });
  entry.published = true;
  if (topic.id) { topic.status = "done"; fs.writeFileSync(KEYWORDS_PATH, JSON.stringify(keywords, null, 2) + "\n"); }
  fs.writeFileSync(HISTORY_PATH, JSON.stringify([entry, ...history].slice(0, 50), null, 2) + "\n");
  step(`발행함: ${slug}`);
  saveReport();
}

main().catch((err) => {
  if (err instanceof ReplayPending) { console.log(`[autopost] ${err.message}`); process.exit(3); }
  console.error(err);
  process.exit(1);
});
