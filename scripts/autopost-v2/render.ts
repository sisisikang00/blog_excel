// 계산 결과를 표 그림(PNG)으로 그린다. 엑셀 창을 흉내 내지 않고, 예제 데이터 표만 그린다.
import fs from "node:fs";
import { Resvg } from "@resvg/resvg-js";
import type { Computed, FigureSpec, PlanSpec, CellValue } from "./types";
import { parseRange, numToCol, refKey, formatValue, displayWidth, parseRef } from "./workbook";

const FONT_CANDIDATES = [
  process.env.FIGURE_FONT,
  "/usr/share/fonts/truetype/nanum/NanumGothic.ttf",
  "/usr/share/fonts/truetype/nanum/NanumBarunGothic.ttf",
  "/usr/share/fonts/opentype/noto/NotoSansCJK-Regular.ttc",
  "/usr/share/fonts/truetype/wqy/wqy-zenhei.ttc",
];

function fontFiles(): string[] {
  const found = FONT_CANDIDATES.filter((f): f is string => !!f && fs.existsSync(f));
  if (!found.length) throw new Error("한글 글꼴을 찾지 못했어요. 워크플로에서 fonts-nanum 설치가 필요해요");
  return found;
}

const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

const C = {
  bg: "#ffffff",
  head: "#f1f3f5",
  line: "#d0d5db",
  text: "#1f2328",
  sub: "#59636e",
  hl: "#fff3b0",
  hlLine: "#e0a800",
  err: "#c62828",
  num: "#1f2328",
};

interface Panel {
  svg: string;
  width: number;
  height: number;
}

function panel(plan: PlanSpec, computed: Computed, fig: FigureSpec, stateId: string, x0: number, y0: number): Panel {
  const { c1, r1, c2, r2 } = parseRange(fig.range);
  const values = computed[stateId] ?? {};
  const state = plan.states.find((s) => s.id === stateId);
  const hl = new Set(fig.highlight.map((h) => refKey(parseRef(h, fig.sheet))));

  const cellText = (col: number, row: number): { text: string; v: CellValue } => {
    const c = values[refKey({ sheet: fig.sheet, col, row })];
    const v = c?.value ?? null;
    return { text: formatValue(v), v };
  };

  const rowNumW = 36;
  const colW: number[] = [];
  for (let c = c1; c <= c2; c++) {
    let w = 4;
    for (let r = r1; r <= r2; r++) w = Math.max(w, displayWidth(cellText(c, r).text));
    colW.push(Math.min(260, Math.max(64, w * 8.2 + 20)));
  }
  const rowH = 30;
  const headH = 26;
  const tableW = rowNumW + colW.reduce((a, b) => a + b, 0);

  // 위쪽: 상태 이름, 강조 셀의 수식
  const formulaCell = fig.highlight
    .map((h) => refKey(parseRef(h, fig.sheet)))
    .find((k) => values[k]?.formula);
  const labelH = 28;
  const fxH = formulaCell ? 30 : 0;

  let s = "";
  let y = y0;
  if (fig.states.length > 1 || state) {
    s += `<text x="${x0}" y="${y + 18}" font-size="15" font-weight="bold" fill="${C.text}">${esc(state?.label ?? stateId)}</text>`;
  }
  y += labelH;
  if (formulaCell) {
    const f = values[formulaCell].formula!;
    const shortRef = formulaCell.split("!")[1];
    s += `<rect x="${x0}" y="${y}" width="${tableW}" height="24" fill="${C.head}" stroke="${C.line}"/>`;
    s += `<text x="${x0 + 8}" y="${y + 17}" font-size="13" fill="${C.sub}">${esc(shortRef)}</text>`;
    s += `<text x="${x0 + 52}" y="${y + 17}" font-size="13" fill="${C.text}" font-family="monospace">${esc(f)}</text>`;
    y += fxH;
  }

  // 열 머리
  s += `<rect x="${x0}" y="${y}" width="${rowNumW}" height="${headH}" fill="${C.head}" stroke="${C.line}"/>`;
  let x = x0 + rowNumW;
  for (let c = c1; c <= c2; c++) {
    const w = colW[c - c1];
    s += `<rect x="${x}" y="${y}" width="${w}" height="${headH}" fill="${C.head}" stroke="${C.line}"/>`;
    s += `<text x="${x + w / 2}" y="${y + 17}" font-size="12" fill="${C.sub}" text-anchor="middle">${numToCol(c)}</text>`;
    x += w;
  }
  y += headH;

  for (let r = r1; r <= r2; r++) {
    s += `<rect x="${x0}" y="${y}" width="${rowNumW}" height="${rowH}" fill="${C.head}" stroke="${C.line}"/>`;
    s += `<text x="${x0 + rowNumW / 2}" y="${y + 20}" font-size="12" fill="${C.sub}" text-anchor="middle">${r}</text>`;
    x = x0 + rowNumW;
    for (let c = c1; c <= c2; c++) {
      const w = colW[c - c1];
      const key = refKey({ sheet: fig.sheet, col: c, row: r });
      const { text, v } = cellText(c, r);
      const isHl = hl.has(key);
      const isHeader = r === 1;
      s += `<rect x="${x}" y="${y}" width="${w}" height="${rowH}" fill="${isHl ? C.hl : C.bg}" stroke="${C.line}"/>`;
      const isErr = v !== null && typeof v === "object";
      const isNum = typeof v === "number";
      // 앞뒤 공백이 보이도록 가운데점으로 표시
      const shown = text.replace(/^ +| +$/g, (m) => "·".repeat(m.length));
      const tx = isNum ? x + w - 8 : x + 8;
      const anchor = isNum ? "end" : "start";
      s += `<text x="${tx}" y="${y + 20}" font-size="14" text-anchor="${anchor}" fill="${isErr ? C.err : C.text}"${isHeader ? ' font-weight="bold"' : ""}>${esc(shown)}</text>`;
      x += w;
    }
    y += rowH;
  }
  // 강조 셀 테두리는 마지막에 덧그려야 가려지지 않는다
  for (const key of hl) {
    const p = parseRef(key);
    if (p.sheet !== fig.sheet || p.col < c1 || p.col > c2 || p.row < r1 || p.row > r2) continue;
    const hx = x0 + rowNumW + colW.slice(0, p.col - c1).reduce((a, b) => a + b, 0);
    const hy = y0 + labelH + fxH + headH + (p.row - r1) * rowH;
    s += `<rect x="${hx + 1}" y="${hy + 1}" width="${colW[p.col - c1] - 2}" height="${rowH - 2}" fill="none" stroke="${C.hlLine}" stroke-width="2"/>`;
  }
  return { svg: s, width: tableW, height: y - y0 };
}

export function renderFigure(plan: PlanSpec, computed: Computed, fig: FigureSpec, outFile: string): void {
  const pad = 24;
  const gap = 36;
  const panels: Panel[] = [];
  let x = pad;
  for (const st of fig.states) {
    const p = panel(plan, computed, fig, st, x, pad);
    panels.push(p);
    x += p.width + gap;
  }
  const width = x - gap + pad;
  const footH = 26;
  const height = pad + Math.max(...panels.map((p) => p.height)) + footH + 8;
  let body = panels.map((p) => p.svg).join("");
  if (panels.length === 2) {
    const ax = pad + panels[0].width + gap / 2;
    body += `<text x="${ax}" y="${pad + 60}" font-size="20" fill="${C.sub}" text-anchor="middle">→</text>`;
  }
  body += `<text x="${pad}" y="${height - 12}" font-size="12" fill="${C.sub}">예제 파일 「${esc(plan.fileName)}」 계산 결과 · 앞뒤 공백은 · 로 표시</text>`;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" font-family="NanumGothic, Noto Sans CJK KR, WenQuanYi Zen Hei, sans-serif"><rect width="100%" height="100%" fill="${C.bg}"/>${body}</svg>`;
  const png = new Resvg(svg, {
    fitTo: { mode: "zoom", value: 2 },
    font: { fontFiles: fontFiles(), loadSystemFonts: false, defaultFontFamily: "NanumGothic" },
  })
    .render()
    .asPng();
  fs.writeFileSync(outFile, png);
  fs.writeFileSync(outFile.replace(/\.png$/, ".svg"), svg);
}
