# SheetFix 자동 발행 v2 (예제·계산 결과 넣는 방식)

지금 쓰는 자동 발행(`.github/workflows/auto-post.yml` + `scripts/auto-post.ts`)은 한 가지 고정 지시문으로
EXAONE에게 글을 쓰게 하고 Pixabay 사진을 붙입니다. 그래서 모든 글이 "## 1. … ## 4. … Q&A" 같은 틀로 나옵니다.

v2는 글 한 편을 이렇게 만듭니다.

1. **주제 고르기**: `data/keywords.json`에서 pending인 주제를 고르되, 이미 올라간 글과 제목이 많이 겹치면 건너뜀
2. **계획**: 모델이 주제에 맞는 예제 데이터, 넣을 수식, 결과가 몇이 나와야 하는지(예상값), 그림 3장, 글 흐름을 JSON으로 냄
   - 글 흐름은 8가지(따라가기·원인 진단·비교 실험·전후 비교·차근차근·오해 바로잡기·수식 뜯어보기·사례 확인) 중 최근 3편과 다른 것으로
3. **실제 계산**: 예제를 xlsx로 만들고 LibreOffice로 다시 계산해서 예상값과 대조. 안 맞으면 모델에게 고치게 하고, 3번 안에 못 맞추면 그날은 **발행 안 함**
4. **본문 쓰기**: 계산에서 나온 숫자·수식만 쓰게 함
5. **검사**: 본문의 숫자가 실제 계산값에 있는지, 수식이 계획한 수식과 같은지, "제가 해 보니" 같은 꾸민 경험담·"알아보겠습니다" 같은 상투어·"캡처/스크린샷" 같은 가짜 화면 표현이 없는지, 번호 붙은 소제목·Q&A 틀이 없는지 자동 검사 + 모델 검토. 최대 3번 고치고, 그래도 문제가 남으면 **발행 안 함**
6. **그림·예제 파일**: 계산 결과를 표 그림(PNG)으로 그리고, 독자가 받을 예제 파일(xlsx)을 만듦. 엑셀 창을 흉내 낸 그림은 만들지 않음
7. **발행**: `PUBLISH=1`일 때만 Supabase에 그림·예제 파일을 올리고 posts에 새 줄을 넣음. 기존 글은 건드리지 않음

## 시험해 보는 법

- 이 코드가 들어간 PR이 열리면 GitHub가 자동으로 미리보기를 한 번 만듭니다(발행 안 함).
- 병합한 뒤에는 Actions → "SheetFix Auto Post v2" → Run workflow 에서 publish 를 체크하지 않고 돌리면 미리보기만 만들어집니다.
- 실행 화면 아래 Artifacts 의 `autopost-out` 을 내려받으면 article.md, 그림, 예제 파일, report.json 이 들어 있습니다.
- 로컬에서는 `.env` 에 키를 넣고 `npm run auto-post:v2` (LibreOffice 필요, `PUBLISH=1` 을 안 주면 발행 안 함).

## 새 방식으로 바꿀 때

- `auto-post-v2.yml` 의 `schedule` 두 줄 앞 `#` 를 지움
- 기존 `auto-post.yml` 의 `schedule` 부분을 주석 처리 (둘 다 켜 두면 하루 6편이 올라감)

## 필요한 비밀값·설정 (기존과 같음)

`EXAONE_API_KEY`(secret), `EXAONE_API_URL`·`EXAONE_MODEL`(vars), `NEXT_PUBLIC_SUPABASE_URL`(vars), `SUPABASE_SERVICE_ROLE_KEY`(secret),
`SUPABASE_STORAGE_BUCKET`, `NEXT_PUBLIC_SITE_ID`. Pixabay 키는 v2에서 쓰지 않습니다.
다른 모델을 쓰고 싶으면 `LLM_API_URL`, `LLM_API_KEY`, `LLM_MODEL` 로 OpenAI 호환 주소를 넣으면 됩니다.

## 알아 둘 점

- 계산이 안 맞거나 검사를 통과 못 하면 그 회차는 글이 올라가지 않고, 주제는 keywords.json에 `skipped` 와 이유가 적힙니다. 하루 3번 중 일부가 비는 날이 생길 수 있어요.
- 피벗·파워쿼리·구글 시트 전용 함수처럼 예제 파일로 계산할 수 없는 주제도 건너뜁니다.
- `data/keywords.json` 에 남은 pending 주제가 없으면 아무것도 올리지 않습니다. 새 주제는 같은 형식(`id`, `category`, `keyword`, `status: "pending"`)으로 추가하면 됩니다. 이미 올라간 글과 제목이 많이 겹치는 주제는 자동으로 건너뜁니다.
- 처음 만들 때 COUNTIF 주제로 발행 없이 시험했을 때는 EXAONE 키가 없어서 모델 답변을 Claude가 대신 써 넣었고, 계산·대조·자동 검사·그림·예제 파일 만들기는 실제 코드가 돌았습니다. EXAONE로 돌렸을 때 글 품질은 PR 미리보기 결과로 확인합니다.
