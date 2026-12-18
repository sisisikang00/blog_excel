// 모델에게 주는 지시문. 고정된 글 틀은 주지 않고, 지켜야 할 규칙과 계산된 사실만 준다.
import type { Shape } from "./shapes";
import type { PlanSpec, CheckResult, VerifyIssue } from "./types";

export const SYSTEM = `당신은 엑셀·구글 시트 문제 해결 블로그 SheetFix의 필자입니다.
독자는 회사에서 표를 다루다 막힌 사람입니다. 예제 파일 하나로 문제를 재현하고, 계산된 결과로 설명합니다.
모르는 것은 지어내지 않습니다. 확실하지 않은 메뉴 위치나 버전별 차이는 "버전에 따라 다를 수 있어요"처럼 밝힙니다.
존댓말로 쓰되 딱딱하지 않게, 실제 사람이 쓴 블로그처럼 씁니다.`;

const PLAN_SCHEMA = `{
  "title": "검색하는 사람이 쓸 말로 된 제목 (40자 안팎)",
  "slugWords": "주소에 쓸 영문 소문자 단어 2~4개, 하이픈으로 (예: countif-trailing-space)",
  "category": "엑셀 오류해결 | 엑셀 함수·서식 | 엑셀 실무팁 | 구글 스프레드시트 중 하나",
  "tags": ["태그 3~5개"],
  "excerpt": "글 요약 2문장. 예제 숫자 하나는 넣기",
  "shape": "아래 후보 중 고른 흐름 id",
  "shapeReason": "이 주제에 그 흐름이 맞는 이유 한 줄",
  "reader": "이 글이 도울 독자와 상황 한 줄",
  "computable": true,
  "notComputableReason": "computable이 false일 때만",
  "fileName": "예제 파일 이름.xlsx (한글 가능)",
  "sheets": [{ "name": "시트이름", "rows": [["머리글1","머리글2"], ["값", 123]] }],
  "states": [
    { "id": "before", "label": "고치기 전", "edits": { "시트이름!C2": "=수식" } },
    { "id": "after", "label": "고친 뒤", "edits": { "시트이름!C2": "=고친 수식" } }
  ],
  "checks": [{ "state": "before", "ref": "시트이름!C2", "expect": "#N/A 또는 숫자", "why": "글에서 이 결과로 말하려는 것" }],
  "figures": [{ "id": "fig1", "states": ["before","after"], "sheet": "시트이름", "range": "A1:C8", "highlight": ["C3"], "caption": "그림 설명 한 줄" }],
  "outline": [{ "heading": "소제목", "covers": "이 부분에서 다룰 내용" }]
}`;

export function planPrompt(keyword: string, category: string, shapes: Shape[], recentTitles: string[]): string {
  return `다음 주제로 SheetFix 글 한 편을 계획해 주세요.

주제: ${keyword}
분류 참고: ${category}

## 글 흐름 후보 (하나를 고르세요. 최근 글과 겹치지 않게 고른 후보예요)
${shapes.map((s) => `- ${s.id} (${s.name}): ${s.flow}`).join("\n")}

## 최근 제목 (비슷한 제목·같은 내용은 피하세요)
${recentTitles.map((t) => `- ${t}`).join("\n") || "- 없음"}

## 예제 만들기 규칙
- 이 주제의 문제를 그대로 재현하는 작은 예제를 만드세요. 시트 1~2개, 데이터 6~15줄, 열 3~6개.
- 데이터는 그럴듯한 한국 회사 업무 자료(가상)로. 실존 회사·사람 이름은 쓰지 마세요.
- 값은 JSON 타입으로 구분합니다. 숫자는 숫자, 글자는 문자열, "="로 시작하는 문자열은 수식입니다. 날짜는 "=DATE(2026,11,3)"처럼 수식으로 넣으세요.
- 문제를 만들려면 데이터 안에 원인을 직접 넣으세요(예: "사과 "처럼 뒤에 공백이 붙은 값).
- states에는 최소 "문제 상태"와 "고친 상태" 두 가지. 방법을 비교하는 흐름이면 방법마다 상태를 하나씩.
- edits는 기본 데이터 위에 덮어쓸 셀입니다. 수식은 엑셀과 구글 시트에서 같은 결과가 나오는 일반 함수만 쓰세요.
- IMPORTRANGE, QUERY, GOOGLEFINANCE, 매크로, 파워 쿼리, 피벗 새로고침처럼 계산기로 재현할 수 없는 기능이 주제의 핵심이면 computable을 false로 하고 이유를 쓰세요(나머지는 비워도 됩니다).
- 글자로 된 숫자("1004")와 진짜 숫자(1004)를 찾기·비교하는 결과에 의존하는 예제는 계산기마다 결과가 달라서 쓰지 마세요.
- checks에는 글에서 말할 핵심 결과 3~8개를 예상값과 함께 적으세요. 계산기가 실제로 돌려서 맞는지 확인하고, 틀리면 다시 물어봅니다.
- figures는 1~3개. 그중 하나는 states 두 개를 나란히 놓는 전후 비교로. range는 머리글(1행)부터 포함하세요.
- 메뉴 조작이나 대화상자 같은 화면은 그림으로 만들지 않습니다. 글로만 설명합니다.

## 소제목 규칙
- 고른 흐름에 맞게 3~6개. 이 주제와 예제에서만 나올 말로 쓰세요.
- 번호(1. 2. 3.)를 붙이지 말고, "원인", "해결 방법", "자주 묻는 질문", "마무리" 같은 어느 글에나 붙는 소제목은 쓰지 마세요.

JSON 객체 하나로만 답하세요. 형식:
${PLAN_SCHEMA}`;
}

export function planFixPrompt(problems: string[], checks: CheckResult[]): string {
  const bad = checks.filter((c) => !c.ok);
  return `계획을 예제 계산기로 돌려 봤는데 고칠 점이 있어요.

${problems.length ? `## 계획 형식 문제\n${problems.map((p) => `- ${p}`).join("\n")}\n` : ""}
${bad.length ? `## 예상과 다른 계산 결과\n${bad.map((c) => `- ${c.state} ${c.ref}: 예상 ${JSON.stringify(c.expect)}, 실제 ${JSON.stringify(c.actual)} (${c.why})`).join("\n")}` : ""}

예상이 틀렸다면 왜 그렇게 계산됐는지 생각해 보세요. 예제 데이터나 수식이 의도와 다르게 만들어졌으면 예제를 고치고, 계산 결과가 맞고 예상이 틀렸다면 expect를 실제 값으로 바꾸되 그 결과로 말할 내용(why, outline)도 맞게 고치세요.
계획 JSON 전체를 다시 보내 주세요.`;
}

export function writePrompt(keyword: string, plan: PlanSpec, shape: Shape, facts: string): string {
  return `아래 계획과 계산 결과로 SheetFix 글 본문을 써 주세요.

주제: ${keyword}
제목: ${plan.title}
독자: ${plan.reader}
글 흐름: ${shape.name} - ${shape.flow}

## 소제목 계획 (흐름이 자연스러우면 조금 바꿔도 됩니다)
${plan.outline.map((o) => `- ${o.heading}: ${o.covers}`).join("\n")}

## 예제 파일: ${plan.fileName}
${plan.sheets.map((s) => `시트 "${s.name}" (머리글 포함 ${s.rows.length}행): ${JSON.stringify(s.rows)}`).join("\n")}

## 상태
${plan.states.map((s) => `- ${s.id} "${s.label}": ${JSON.stringify(s.edits)}`).join("\n")}

## 계산기로 실제 계산한 결과 (글의 숫자와 수식은 여기서만 가져오세요)
${facts}

## 그림 (계산 결과를 그린 표예요. 엑셀 화면이 아닙니다)
${plan.figures.map((f) => `- {{fig:${f.id}}}: ${f.caption} (상태 ${f.states.join(" → ")}, 범위 ${f.sheet}!${f.range})`).join("\n")}

## 꼭 지킬 것
- 마크다운 본문만 쓰세요. 맨 위 # 제목은 쓰지 않습니다. 소제목은 ## 와 ### 만.
- 첫 문단은 예제 상황으로 바로 시작하세요. "~할 때가 있습니다" 같은 흔한 도입은 쓰지 마세요.
- 본문의 숫자는 위 계산 결과와 예제 데이터에 있는 숫자만 쓰세요. 수식은 위에 있는 수식을 글자 그대로 \`=...\` 또는 코드 블록으로 쓰세요. 새 수식을 만들어 넣지 마세요.
- 그림 자리 {{fig:id}}를 각각 정확히 한 번, 혼자 한 줄에 넣으세요. 그림 설명은 자동으로 붙으니 따로 쓰지 마세요.
- 예제 파일 내려받기 자리 {{download}}를 한 번, 혼자 한 줄에 넣으세요. 바로 앞 문장에서 파일로 무엇을 따라 할 수 있는지 말해 주세요.
- 그림을 "캡처", "스크린샷", "화면"이라고 부르지 마세요. "아래 표", "예제 결과" 처럼 부르세요.
- 직접 해 본 경험처럼 쓰지 마세요("제가 해 보니", "써 보니", "저는"). 독자에게 "해 보세요"라고 권하는 건 괜찮아요.
- 메뉴 위치처럼 계산으로 확인할 수 없는 설명은 확실한 것만 쓰고, 버전마다 다를 수 있으면 그렇다고 쓰세요.
- 엑셀과 구글 시트에서 다르게 동작하는 부분이 있으면 짚어 주세요.
- 소제목에 번호 금지. "자주 묻는 질문", "Q&A", "마무리", "결론" 소제목 금지.
- 쓰지 말 표현: 알아보겠습니다, 살펴보겠습니다, 이번 글에서는, 오늘은, 결론적으로, 마무리하며, 도움이 되셨길, 꿀팁, 총정리, 완벽 정리.
- 공백 빼고 1,800~3,500자. 문장 길이와 문단 길이를 섞어서, 같은 모양의 문단이 반복되지 않게 하세요.

본문 마크다운만 <article> 와 </article> 사이에 넣어 답하세요.`;
}

export function reviewPrompt(article: string, facts: string): string {
  return `아래 엑셀·구글 시트 블로그 글을 꼼꼼한 검토자로서 읽어 주세요.

## 계산기로 확인한 사실
${facts}

## 글
${article}

## 찾을 것
- 엑셀이나 구글 시트의 동작을 틀리게 설명한 문장 (함수 동작, 메뉴 이름, 단축키, 버전 차이)
- 위 사실과 맞지 않는 설명
- 확인할 수 없는데 단정한 문장
- 독자가 따라 하다 막힐 만큼 빠진 단계

확실한 문제만 적으세요. 문체 취향은 적지 마세요. 문제가 없으면 빈 배열로 답하세요.
JSON 하나로만 답하세요: {"issues": [{"quote": "문제 문장 그대로", "problem": "무엇이 틀렸는지", "fix": "어떻게 고칠지"}]}`;
}

export function revisePrompt(article: string, issues: VerifyIssue[]): string {
  return `아래 글에서 고칠 점이 나왔어요. 지적된 부분만 고치고 나머지 흐름은 살려서 본문 전체를 다시 써 주세요.
규칙은 처음과 같습니다(숫자·수식은 계산 결과에 있는 것만, 그림·내려받기 자리 유지, 1인칭 경험 금지).

## 고칠 점
${issues.map((i) => `- [${i.kind}] ${i.detail}`).join("\n")}

## 지금 글
${article}

고친 본문 마크다운만 <article> 와 </article> 사이에 넣어 답하세요.`;
}

export function extractArticle(text: string): string {
  const m = text.match(/<article>([\s\S]*?)<\/article>/);
  return (m ? m[1] : text).trim().replace(/^#\s+[^\n]+\n+/, "");
}
