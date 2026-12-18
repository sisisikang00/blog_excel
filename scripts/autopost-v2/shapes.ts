// 글 흐름 후보. 소제목 이름을 정해 두는 틀이 아니라 "어떤 순서로 설명할지"만 정한다.
// 최근에 쓴 흐름은 빼고 고르게 해서 글마다 구성이 달라지게 한다.

export interface Shape {
  id: string;
  name: string;
  flow: string;
}

export const SHAPES: Shape[] = [
  {
    id: "trace",
    name: "한 줄씩 따라가며 추적",
    flow: "문제가 난 예제 표를 먼저 보여 주고, 결과가 틀린 행을 하나씩 골라 왜 그 값이 나왔는지 따라간다. 원인마다 고치는 방법이 붙는다.",
  },
  {
    id: "diagnose",
    name: "증상 먼저 고르기",
    flow: "같은 오류처럼 보이는 증상 두세 가지를 예제 결과로 나란히 보여 주고, 독자가 자기 경우를 고르게 한 뒤 해당 원인과 해결로 바로 보낸다.",
  },
  {
    id: "experiment",
    name: "방법 비교 실험",
    flow: "같은 데이터에 방법 두세 개를 적용한 결과를 표로 비교한다. 어떤 방법이 어떤 경우에 맞고 어디서 틀어지는지 결과 숫자로 말한다.",
  },
  {
    id: "before-after",
    name: "전후 비교 중심",
    flow: "고치기 전과 후를 같은 범위로 나란히 놓고, 바뀐 셀과 바뀐 이유만 짚는다. 과정 설명은 짧게.",
  },
  {
    id: "walkthrough",
    name: "예제 파일로 순서대로 따라 하기",
    flow: "예제 파일을 연 상태에서 한 단계씩 진행한다. 각 단계 뒤에 그 시점의 결과 숫자를 확인시킨다. 번호 목록은 실제 조작 순서 한 곳에만 쓴다.",
  },
  {
    id: "myth",
    name: "흔한 오해 확인",
    flow: "많이들 믿는 설명 하나를 예제로 직접 확인해 보고, 실제 동작이 어떤지 결과로 보여 준 뒤 올바른 방법을 정리한다.",
  },
  {
    id: "anatomy",
    name: "수식 뜯어보기",
    flow: "핵심 수식 하나를 인수별로 나눠 각 부분이 예제에서 어떤 값을 내는지 보여 준다. 어느 부분에서 결과가 틀어지는지 짚고 고친다.",
  },
  {
    id: "case-then-check",
    name: "사례 하나 풀고 점검표",
    flow: "예제 사례 하나를 처음부터 끝까지 푼 뒤, 비슷한 표에서 확인할 것들을 짧은 점검 목록으로 마무리한다.",
  },
];

/** 최근 n편에 쓴 흐름은 빼고 남은 후보를 돌려준다 */
export function allowedShapes(recentShapeIds: string[], avoidLast = 3): Shape[] {
  const recent = new Set(recentShapeIds.slice(0, avoidLast));
  const left = SHAPES.filter((s) => !recent.has(s.id));
  return left.length >= 2 ? left : SHAPES;
}
