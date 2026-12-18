// 자동 발행 v2에서 주고받는 자료 형태

/** 셀에 넣을 값. "="로 시작하는 문자열은 수식, 그 밖의 문자열은 텍스트, 숫자는 숫자 */
export type CellInput = string | number | boolean | null;

export interface SheetSpec {
  name: string;
  /** 1행(머리글)부터 순서대로 */
  rows: CellInput[][];
}

export interface StateSpec {
  /** before / after / methodA 같은 짧은 영문 id */
  id: string;
  /** 글과 그림에 쓰는 이름 (예: "고치기 전") */
  label: string;
  /** "시트!B2" -> 값 또는 수식. 기본 데이터 위에 덮어씀 */
  edits: Record<string, CellInput>;
}

export interface CheckSpec {
  state: string;
  /** "시트!E3" 처럼 셀 하나 */
  ref: string;
  /** 계획 단계에서 모델이 예상한 결과. 오류는 "#N/A"처럼 문자열 */
  expect: string | number | boolean;
  why: string;
}

export interface FigureSpec {
  id: string;
  /** 상태 하나면 표 한 장, 두 개면 나란히 비교 */
  states: string[];
  sheet: string;
  /** "A1:E9" */
  range: string;
  /** 강조할 셀 ("E3") */
  highlight: string[];
  caption: string;
}

export interface OutlineItem {
  heading: string;
  covers: string;
}

export interface PlanSpec {
  title: string;
  slugWords: string;
  category: string;
  tags: string[];
  excerpt: string;
  shape: string;
  shapeReason: string;
  reader: string;
  computable: boolean;
  notComputableReason?: string;
  fileName: string;
  sheets: SheetSpec[];
  states: StateSpec[];
  checks: CheckSpec[];
  figures: FigureSpec[];
  outline: OutlineItem[];
}

export type CellValue = string | number | boolean | null | { error: string };

export interface ComputedCell {
  value: CellValue;
  formula?: string;
}

/** state id -> "시트!A1" -> 결과 */
export type Computed = Record<string, Record<string, ComputedCell>>;

export interface CheckResult extends CheckSpec {
  actual: CellValue;
  ok: boolean;
}

export interface HistoryEntry {
  date: string;
  slug: string;
  title: string;
  shape: string;
  headings: string[];
  published: boolean;
}

export interface VerifyIssue {
  kind: string;
  detail: string;
}
