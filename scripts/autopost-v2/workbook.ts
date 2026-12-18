// 예제 데이터를 실제 xlsx로 만들고 LibreOffice(헤드리스)로 계산해서 결과값을 읽는다.
// 모델이 "이렇게 나올 것"이라고 한 값이 아니라 계산기가 낸 값을 글에 쓰기 위한 단계.
import fs from "node:fs";
import path from "node:path";
import os from "node:os";
import { execFileSync } from "node:child_process";
import ExcelJS from "exceljs";
import type { CellInput, CellValue, Computed, ComputedCell, PlanSpec, CheckResult } from "./types";

export interface CellRef {
  sheet: string;
  col: number; // 1부터
  row: number; // 1부터
}

export function colToNum(col: string): number {
  let n = 0;
  for (const ch of col.toUpperCase()) n = n * 26 + (ch.charCodeAt(0) - 64);
  return n;
}

export function numToCol(n: number): string {
  let s = "";
  while (n > 0) {
    const m = (n - 1) % 26;
    s = String.fromCharCode(65 + m) + s;
    n = Math.floor((n - 1) / 26);
  }
  return s;
}

export function parseRef(ref: string, defaultSheet?: string): CellRef {
  const m = ref.trim().match(/^(?:'?([^'!]+)'?!)?\$?([A-Za-z]{1,3})\$?(\d+)$/);
  if (!m) throw new Error(`셀 주소를 읽지 못했어요: ${ref}`);
  const sheet = m[1] ?? defaultSheet;
  if (!sheet) throw new Error(`시트 이름이 없는 셀 주소: ${ref}`);
  return { sheet, col: colToNum(m[2]), row: Number(m[3]) };
}

export function refKey(r: CellRef): string {
  return `${r.sheet}!${numToCol(r.col)}${r.row}`;
}

export function parseRange(range: string): { c1: number; r1: number; c2: number; r2: number } {
  const [a, b] = range.split(":");
  const p1 = parseRef(a, "_");
  const p2 = parseRef(b ?? a, "_");
  return {
    c1: Math.min(p1.col, p2.col),
    r1: Math.min(p1.row, p2.row),
    c2: Math.max(p1.col, p2.col),
    r2: Math.max(p1.row, p2.row),
  };
}

/** 계획의 기본 데이터 + 상태별 수정 사항을 합친 셀 목록 */
export function cellsForState(plan: PlanSpec, stateId: string): Map<string, CellInput> {
  const cells = new Map<string, CellInput>();
  for (const sheet of plan.sheets) {
    sheet.rows.forEach((row, ri) =>
      row.forEach((v, ci) => {
        if (v !== null && v !== "") cells.set(refKey({ sheet: sheet.name, col: ci + 1, row: ri + 1 }), v);
      }),
    );
  }
  const state = plan.states.find((s) => s.id === stateId);
  if (!state) throw new Error(`없는 상태: ${stateId}`);
  for (const [ref, v] of Object.entries(state.edits)) {
    const key = refKey(parseRef(ref, plan.sheets[0]?.name));
    if (v === null || v === "") cells.delete(key);
    else cells.set(key, v);
  }
  return cells;
}

function toExcelValue(v: CellInput, result?: CellValue): ExcelJS.CellValue {
  if (typeof v === "string" && v.startsWith("=")) {
    const formula = v.slice(1);
    if (result === undefined) return { formula } as ExcelJS.CellFormulaValue;
    const r =
      result && typeof result === "object" && "error" in result
        ? ({ error: result.error } as ExcelJS.CellErrorValue)
        : (result as string | number | boolean);
    return { formula, result: r } as ExcelJS.CellFormulaValue;
  }
  return v as ExcelJS.CellValue;
}

export async function writeWorkbook(
  plan: PlanSpec,
  stateId: string,
  file: string,
  results?: Record<string, ComputedCell>,
  extraSheets: { name: string; rows: (string | number)[][] }[] = [],
): Promise<void> {
  const wb = new ExcelJS.Workbook();
  const cells = cellsForState(plan, stateId);
  for (const sheet of plan.sheets) {
    const ws = wb.addWorksheet(sheet.name);
    ws.getRow(1).font = { bold: true };
  }
  for (const [key, v] of cells) {
    const r = parseRef(key);
    const ws = wb.getWorksheet(r.sheet);
    if (!ws) throw new Error(`없는 시트에 값을 넣으려 했어요: ${key}`);
    ws.getCell(r.row, r.col).value = toExcelValue(v, results?.[key]?.value);
  }
  for (const sheet of plan.sheets) {
    const ws = wb.getWorksheet(sheet.name)!;
    ws.columns.forEach((c) => {
      let w = 8;
      c.eachCell?.({ includeEmpty: false }, (cell) => {
        const t = String(cell.text ?? "");
        w = Math.max(w, Math.min(40, displayWidth(t) + 2));
      });
      c.width = w;
    });
  }
  for (const extra of extraSheets) {
    const ws = wb.addWorksheet(extra.name);
    extra.rows.forEach((row) => ws.addRow(row));
    ws.getColumn(1).width = 14;
    ws.getColumn(2).width = 60;
  }
  await wb.xlsx.writeFile(file);
}

export function displayWidth(s: string): number {
  let w = 0;
  for (const ch of s) w += /[\u1100-\u11ff\u3000-\u9fff\uac00-\ud7af\uff00-\uffef]/.test(ch) ? 2 : 1;
  return w;
}

function normalize(v: ExcelJS.CellValue): ComputedCell {
  if (v === null || v === undefined) return { value: null };
  if (typeof v === "number" || typeof v === "string" || typeof v === "boolean") return { value: v };
  if (v instanceof Date) return { value: v.toISOString().slice(0, 10) };
  if (typeof v === "object") {
    if ("formula" in v || "sharedFormula" in v) {
      const fv = v as ExcelJS.CellFormulaValue;
      const inner = normalize((fv.result ?? null) as ExcelJS.CellValue);
      return { value: inner.value, formula: fv.formula ? `=${fv.formula}` : undefined };
    }
    if ("error" in v) return { value: { error: String((v as ExcelJS.CellErrorValue).error) } };
    if ("richText" in v) return { value: (v as ExcelJS.CellRichTextValue).richText.map((t) => t.text).join("") };
    if ("text" in v) return { value: String((v as { text: string }).text) };
  }
  return { value: String(v) };
}

/** soffice 위치. 없으면 계산 단계를 할 수 없다 */
export function findSoffice(): string {
  const candidates = [process.env.SOFFICE_PATH, "/usr/bin/soffice", "/usr/bin/libreoffice", "/usr/local/bin/soffice"];
  for (const c of candidates) if (c && fs.existsSync(c)) return c;
  throw new Error("LibreOffice(soffice)를 찾지 못했어요. 워크플로에서 libreoffice-calc 설치가 필요해요");
}

/** 모든 상태를 한꺼번에 계산해서 값을 돌려준다 */
export async function computeAll(plan: PlanSpec, workDir: string): Promise<Computed> {
  const inDir = path.join(workDir, "calc-in");
  const outDir = path.join(workDir, "calc-out");
  fs.mkdirSync(inDir, { recursive: true });
  fs.mkdirSync(outDir, { recursive: true });
  const files: string[] = [];
  for (const st of plan.states) {
    const f = path.join(inDir, `${st.id}.xlsx`);
    await writeWorkbook(plan, st.id, f);
    files.push(f);
  }
  const profile = fs.mkdtempSync(path.join(os.tmpdir(), "lo-profile-"));
  execFileSync(
    findSoffice(),
    [`-env:UserInstallation=file://${profile}`, "--headless", "--calc", "--convert-to", "xlsx", "--outdir", outDir, ...files],
    { stdio: "pipe", timeout: 180_000 },
  );

  const computed: Computed = {};
  for (const st of plan.states) {
    const wb = new ExcelJS.Workbook();
    await wb.xlsx.readFile(path.join(outDir, `${st.id}.xlsx`));
    const values: Record<string, ComputedCell> = {};
    const inputCells = cellsForState(plan, st.id);
    wb.eachSheet((ws) => {
      ws.eachRow({ includeEmpty: false }, (row, rn) => {
        row.eachCell({ includeEmpty: false }, (cell, cn) => {
          const key = refKey({ sheet: ws.name, col: cn, row: rn });
          const c = normalize(cell.value);
          // 수식은 계산기가 다시 쓴 모양(FALSE() 등) 말고 원래 쓴 모양으로 둔다
          const original = inputCells.get(key);
          if (typeof original === "string" && original.startsWith("=")) c.formula = original;
          values[key] = c;
        });
      });
    });
    computed[st.id] = values;
  }
  fs.rmSync(profile, { recursive: true, force: true });
  return computed;
}

export function valueOf(computed: Computed, state: string, ref: string, defaultSheet: string): CellValue {
  const key = refKey(parseRef(ref, defaultSheet));
  return computed[state]?.[key]?.value ?? null;
}

export function formatValue(v: CellValue): string {
  if (v === null) return "";
  if (typeof v === "object") return v.error;
  if (typeof v === "number") return Number.isInteger(v) ? v.toLocaleString("en-US") : String(Math.round(v * 10000) / 10000);
  if (typeof v === "boolean") return v ? "TRUE" : "FALSE";
  return v;
}

function same(expect: string | number | boolean, actual: CellValue): boolean {
  if (actual && typeof actual === "object") return String(expect).trim().toUpperCase() === actual.error.toUpperCase();
  if (typeof expect === "number" && typeof actual === "number") return Math.abs(expect - actual) < 1e-9;
  if (typeof expect === "boolean") return expect === actual;
  return String(expect) === String(actual);
}

/** 모델이 예상한 값과 계산 결과를 맞춰 본다 */
export function runChecks(plan: PlanSpec, computed: Computed): CheckResult[] {
  const def = plan.sheets[0]?.name;
  return plan.checks.map((c) => {
    const actual = valueOf(computed, c.state, c.ref, def);
    return { ...c, actual, ok: same(c.expect, actual) };
  });
}
