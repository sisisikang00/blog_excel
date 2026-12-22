// @ts-nocheck
// 글 내용을 설명하는 그림(1200x675 PNG)을 만듭니다. 외부 사진을 쓰지 않습니다.
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { pathToFileURL } from "node:url";

const THEMES = {
  picklenote: { bg: "#ffffff", ink: "#14172b", sub: "#5a6079", line: "#d3d9ee", soft: "#eef1ff", main: "#172bdb", onMain: "#ffffff" },
  "sheet-fix": { bg: "#ffffff", ink: "#111111", sub: "#565656", line: "#bdbdbd", soft: "#efefea", main: "#111111", onMain: "#ffffff" },
};
const BAD = "#c93a26";
const esc = (s) => String(s ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
/** `코드`만 허용하고 나머지는 모두 글자로 처리 */
const inline = (s) => esc(s).replace(/`([^`]+)`/g, "<code>$1</code>");

function steps(spec) {
  return `<ol class="steps n${spec.steps.length}">${spec.steps
    .map((s, i) => `<li><b>${i + 1}</b><div><h2>${inline(s.title)}</h2>${s.detail ? `<p>${inline(s.detail)}</p>` : ""}</div></li>`)
    .join("")}</ol>`;
}
function compare(spec) {
  const card = (c, k) => `<section class="${k}"><h2>${inline(c.title)}</h2><ul>${c.items.map((x) => `<li>${inline(x)}</li>`).join("")}</ul></section>`;
  return `<div class="cmp">${card(spec.left, "l")}${card(spec.right, "r")}</div>`;
}
function grid(spec) {
  const panel = (p) => {
    const cols = p.rows[0].length;
    const mark = (r, c) => {
      const a = String.fromCharCode(65 + c) + (r + (p.start ?? 1));
      return (p.bad ?? []).includes(a) ? "bad" : (p.good ?? []).includes(a) ? "good" : "";
    };
    return `<div class="panel"><h2>${inline(p.title)}</h2><table><tr><th></th>${Array.from({ length: cols }, (_, i) => `<th>${String.fromCharCode(65 + i)}</th>`).join("")}</tr>${p.rows
      .map((row, r) => `<tr><th>${r + (p.start ?? 1)}</th>${row.map((v, c) => `<td class="${mark(r, c)}${r === 0 && !p.noHead ? " h" : ""}">${esc(v)}</td>`).join("")}</tr>`)
      .join("")}</table>${p.note ? `<p>${inline(p.note)}</p>` : ""}</div>`;
  };
  const n = Math.max(...spec.panels.map((p) => p.rows.length));
  return `<div class="grids g${spec.panels.length}" style="--h:${Math.min(96, Math.floor(345 / n))}px">${spec.panels.map(panel).join("")}</div>`;
}

/** 깃허브 액션 서버에는 한글 글꼴이 없어서 패키지에 든 글꼴을 씁니다. */
const FONT_DIR = path.join(process.cwd(), "node_modules/pretendard/dist/public/static");
const fontFaces = [[400, "Regular"], [700, "Bold"], [800, "ExtraBold"]]
  .map(([w, n]) => `@font-face{font-family:Pretendard;font-weight:${w};src:url("${pathToFileURL(path.join(FONT_DIR, `Pretendard-${n}.otf`)).href}")}`)
  .join("");

export function figureHtml(spec, siteId) {
  const t = THEMES[siteId] ?? THEMES.picklenote;
  const body = spec.type === "grid" ? grid(spec) : spec.type === "compare" ? compare(spec) : steps(spec);
  return `<!DOCTYPE html><html lang="ko"><meta charset="utf-8"><style>${fontFaces}
*{box-sizing:border-box;margin:0;padding:0}
body{width:1200px;height:675px;overflow:hidden;background:${t.bg};color:${t.ink};font-family:Pretendard,"Noto Sans CJK KR","Noto Sans KR",sans-serif;padding:50px 76px 46px;display:flex;flex-direction:column;word-break:keep-all;overflow-wrap:anywhere}
h1{font-size:41px;line-height:1.25;font-weight:800;letter-spacing:-.8px;margin-bottom:28px}
main{flex:1;display:flex;min-height:0}main>*{flex:1}
code{font-family:inherit;font-weight:700;background:${t.soft};color:${t.main};padding:1px 9px;border-radius:5px}
.steps{list-style:none;display:flex;flex-direction:column}
.steps li{flex:1;display:flex;align-items:center;gap:26px;border-top:2px solid ${t.line}}
.steps b{flex:none;width:52px;height:52px;border-radius:50%;background:${t.main};color:${t.onMain};font-size:27px;line-height:52px;text-align:center}
.steps h2{font-size:35px;line-height:1.35;font-weight:700}.steps p{font-size:28px;line-height:1.45;color:${t.sub};margin-top:4px}
.n5 h2{font-size:30px}.n5 p{font-size:24px;margin-top:0}
.cmp{display:grid;grid-template-columns:1fr 1fr;gap:28px}
.cmp section{border:2px solid ${t.line};border-radius:14px;padding:32px 34px 22px;display:flex;flex-direction:column}.cmp .r{background:${t.main};border-color:${t.main};color:${t.onMain}}
.cmp h2{font-size:37px;line-height:1.3;font-weight:800;margin-bottom:18px}.cmp ul{list-style:none;flex:1;display:flex;flex-direction:column}.cmp li{flex:1;display:block;align-content:center;font-size:31px;line-height:1.4;border-top:1px solid ${t.line}}.cmp .r li{border-color:#ffffff55}.cmp .r code{background:#ffffff26;color:#fff}
.grids{display:grid;gap:30px;align-content:start}.g1{grid-template-columns:1fr}.g2{grid-template-columns:1fr 1fr}.g3{grid-template-columns:1fr 1fr 1fr;gap:24px}
.panel h2{font-size:31px;line-height:1.35;font-weight:700;margin-bottom:12px}.panel table{border-collapse:collapse;width:100%;font-size:28px;background:#fff}
.panel td,.panel th{border:1px solid ${t.line};height:var(--h);padding:0 14px;text-align:left}.panel th{background:${t.soft};color:${t.sub};font-weight:500;font-size:21px;text-align:center;width:46px;padding:0 6px;white-space:nowrap}.panel tr:first-child th{height:36px;width:auto}
.panel td.h{font-weight:700}.panel td.bad{background:#ffe3dd;box-shadow:inset 0 0 0 3px ${BAD}}.panel td.good{background:#d5f0e0;box-shadow:inset 0 0 0 3px #107c41;font-weight:700}
.panel p{font-size:27px;line-height:1.5;margin-top:18px}.panel p code{font-size:.9em}.g3 table{font-size:26px}.g3 p{font-size:24px}
</style><body><h1>${inline(spec.title)}</h1><main>${body}</main></body></html>`;
}

const s = (v, max) => typeof v === "string" && v.trim().length > 0 && v.trim().length <= max;
/** 형식과 글자 수가 틀에 맞는지 확인. 맞지 않으면 이유를 돌려줍니다. */
export function checkFigure(f) {
  if (!f || typeof f !== "object") return "figure가 없습니다";
  if (!s(f.title, 32)) return "그림 제목은 1~32자여야 합니다";
  if (f.type === "steps") return Array.isArray(f.steps) && f.steps.length >= 3 && f.steps.length <= 5 && f.steps.every((x) => s(x?.title, 34) && (x.detail == null || x.detail === "" || s(x.detail, 60))) ? null : "steps 형식이 맞지 않습니다";
  if (f.type === "compare") return [f.left, f.right].every((c) => s(c?.title, 22) && Array.isArray(c.items) && c.items.length >= 2 && c.items.length <= 4 && c.items.every((x) => s(x, 42))) ? null : "compare 형식이 맞지 않습니다";
  if (f.type === "grid") return Array.isArray(f.panels) && f.panels.length >= 1 && f.panels.length <= 3 && f.panels.every((p) => s(p?.title, 24) && Array.isArray(p.rows) && p.rows.length >= 2 && p.rows.length <= 6 && p.rows.every((r) => Array.isArray(r) && r.length === p.rows[0].length && r.length >= 1 && r.length <= 4)) ? null : "grid 형식이 맞지 않습니다";
  return "알 수 없는 그림 종류입니다";
}

export function renderFigure(spec, siteId, outFile) {
  const chrome = process.env.CHROME_PATH || ["/usr/bin/google-chrome", "/usr/bin/chromium", "/usr/bin/chromium-browser"].find((p) => fs.existsSync(p));
  if (!chrome) throw new Error("크롬을 찾지 못해 그림을 만들 수 없습니다.");
  if (!fs.existsSync(path.join(FONT_DIR, "Pretendard-Bold.otf"))) throw new Error("한글 글꼴이 없어 그림을 만들 수 없습니다.");
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "figure-"));
  const html = path.join(dir, "f.html");
  fs.writeFileSync(html, figureHtml(spec, siteId));
  execFileSync(chrome, ["--headless=new", "--no-sandbox", "--disable-gpu", "--hide-scrollbars", "--window-size=1200,675", `--screenshot=${path.resolve(outFile)}`, pathToFileURL(html).href], { stdio: "ignore", timeout: 60000 });
  fs.rmSync(dir, { recursive: true, force: true });
  if (!fs.existsSync(outFile)) throw new Error("그림 파일이 만들어지지 않았습니다.");
}

/** AI가 준 그림 구성이 틀에 맞지 않으면 본문 소제목으로 순서 그림을 만듭니다. 그것도 안 되면 null. */
export function pickFigure(raw, title, content) {
  const reason = checkFigure(raw);
  if (!reason) return raw;
  console.warn(`[figure] AI가 준 그림 구성을 쓰지 않습니다: ${reason}`);
  const heads = [...String(content).matchAll(/^##\s+\d+[.)]\s*(.+)$/gm)].map((m) => m[1].replace(/[`*]/g, "").trim());
  const shortTitle = String(title).split(/[,:]/)[0].trim();
  const spec = { type: "steps", title: shortTitle, steps: heads.slice(0, 5).map((t) => ({ title: t })) };
  return checkFigure(spec) ? null : spec;
}
