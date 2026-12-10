import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import dotenv from "dotenv";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";

// Load local settings from .env only. GitHub Actions supplies its own environment.
dotenv.config({ path: path.resolve(process.cwd(), ".env") });

interface KeywordItem {
  id: number;
  category: string;
  keyword: string;
  status: "pending" | "done";
}

interface ImagePlanItem {
  placement: "before_h2_1";
  query: string;
  alt: string;
}

interface GeneratedArticle {
  title: string;
  excerpt: string;
  content: string;
  tags: string[];
  imagePlan: ImagePlanItem[];
}

interface PixabayHit {
  id: number;
  webformatURL: string;
  largeImageURL: string;
  imageWidth: number;
  imageHeight: number;
  tags?: string;
}

interface PixabayResponse {
  hits?: PixabayHit[];
}

const SITE_ID = process.env.NEXT_PUBLIC_SITE_ID || "sheet-fix";
const STORAGE_BUCKET = process.env.SUPABASE_STORAGE_BUCKET || "blog-images";
const KEYWORDS_PATH = path.resolve(process.cwd(), "data/keywords.json");

const EXAONE_API_URL =
  process.env.EXAONE_API_URL || "https://api.exaone.ai/v1/chat/completions";
const EXAONE_MODEL = process.env.EXAONE_MODEL || "k-exaone_v2.5";

const FALLBACK_PIXABAY_QUERIES = [
  "spreadsheet laptop office",
  "data analysis computer",
  "office desk monitor",
  "business chart laptop",
  "keyboard workspace",
  "financial data screen",
];

/**
 * Pixabay 사진이 글 주제(엑셀/IT/업무)와 무관한 손·사람·풍경 사진으로 들어가는 문제를 막는 필터.
 * - 태그에 손/사람/풍경 단어가 있으면 제외
 * - 태그에 업무 관련 단어가 하나도 없으면 제외
 */
const BLOCKED_TAG_WORDS = [
  "hand", "hands", "finger", "fingers", "people", "person", "man", "men", "woman",
  "women", "girl", "boy", "face", "child", "children", "pointing", "holding",
  "portrait", "couple", "team", "meeting", "smile", "smiling", "student", "businessman",
  "businesswoman", "employee", "worker", "typing", "writing",
  "mountain", "mountains", "castle", "landscape", "nature", "sky", "forest", "beach",
  "sea", "ocean", "lake", "river", "sunset", "sunrise", "flower", "flowers", "animal",
  "bird", "cat", "dog", "skyline", "architecture", "travel", "tourism", "holiday",
  "vacation", "snow", "winter", "autumn", "tree", "trees", "field", "garden", "food",
  "fashion", "wedding", "baby", "car", "road", "bridge", "church", "temple", "village",
  "alps", "waterfall", "cloud", "clouds", "fog", "sunlight", "meadow", "farm", "horse",
  "wine", "coffee", "cake", "fruit", "bikini", "nude", "model",
];

const ALLOWED_TAG_WORDS = [
  "laptop", "computer", "office", "desk", "keyboard", "monitor", "screen", "spreadsheet",
  "data", "chart", "business", "work", "workspace", "technology", "notebook", "analysis",
  "analytics", "finance", "coding", "code", "software", "mouse", "calculator", "graph",
  "statistics", "document", "table", "internet", "web", "digital", "programming",
  "developer", "report", "accounting", "tablet", "network", "database", "startup",
];

function isRelevantWorkPhoto(tags: string | undefined): boolean {
  if (!tags) return false;
  const tokens = tags
    .toLowerCase()
    .split(/[,\s]+/)
    .map((t) => t.trim())
    .filter(Boolean);
  if (tokens.some((t) => BLOCKED_TAG_WORDS.includes(t))) return false;
  return tokens.some((t) => ALLOWED_TAG_WORDS.includes(t));
}

/** 검색어에 업무 관련 단어가 없으면 laptop을 붙여서 엉뚱한 결과가 나오지 않게 한다. */
function toSafeQuery(query: string): string {
  const q = query
    .toLowerCase()
    .replace(/[^a-z0-9 ]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
  if (!q) return "office laptop";
  const words = q.split(" ");
  if (words.some((w) => ALLOWED_TAG_WORDS.includes(w))) return q;
  return `${words.slice(0, 2).join(" ")} laptop`;
}

const FAKE_SCREEN_PATTERN =
  /(화면|스크린샷|캡처|메뉴|대화상자|대화 상자|창이|설정 창|결과 화면|단계별|표시된)/;

/** 사진은 실제 화면이 아니므로, 화면을 보여 주는 것처럼 쓴 alt는 주제 기반의 중립 문구로 바꾼다. */
function neutralAlt(alt: string, title: string): string {
  const cleaned = (alt || "").replace(/\s+/g, " ").trim();
  if (!cleaned || FAKE_SCREEN_PATTERN.test(cleaned)) {
    return `${title} 작업을 하는 업무 환경`;
  }
  return cleaned;
}

const SYSTEM_PROMPT = `당신은 실무 엑셀과 구글 스프레드시트 오류 해결 및 함수 활용법을 집필하는 '시트픽스(SheetFix)' 에디터입니다.
추상적 감상이나 겉핥기 요약을 배제하고 실제 메뉴 경로·수식 구문·오류 원인·해결 순서·예외 처리·주의사항을 구체적으로 작성합니다.

[필수 출력 형식 — 순수 JSON 객체만 반환]
코드블록 마크다운(\`\`\`json 등)이나 부연 설명 없이 아래 키를 가진 JSON 객체 1개만 반환하세요:
{
  "title": "글 제목 (25~45자 내외, 검색 키워드가 자연스럽게 들어간 구체적 정보형 제목, 특수문자·낚시성 문구 금지)",
  "excerpt": "메타 요약 (120~150자 한 문단으로 핵심 원인과 해결책 요약)",
  "tags": ["핵심 태그1", "핵심 태그2", "핵심 태그3", "핵심 태그4"],
  "content": "본문 마크다운 (H1 제목은 넣지 말고 도입부부터 시작, ## 1. ~ ## 4. 소제목 4개 + ## Q&A: 자주 묻는 질문)",
  "imagePlan": [
    { "placement": "before_h2_1", "query": "영문 1~3단어", "alt": "구체적 한국어 대체 텍스트" }
  ]
}

[애드센스 & SEO 및 분량 기준 (공백 포함 기준)]
1. 페이지당 H1은 글 제목 하나만 두므로, content 내부에는 '# 제목'을 넣지 말고 도입부 문단부터 시작하세요.
2. 본문 구조:
   - 도입부(첫 '## 1.' 전): 180~250자 (2~3문장, 문제 상황·핵심 원인·해결 방향 제시)
   - 핵심 본문 섹션('## 1. ...' ~ '## 4. ...' H2 정확히 4개): 총 1,150~1,550자 (각 '##' 섹션 약 300~400자 균형 배분, 실제 메뉴 경로·함수 예시·실행 단계·주의사항 포함)
   - Q&A 섹션('## Q&A: 자주 묻는 질문' 아래 '**Q. 질문**' + 바로 다음 줄 답변 2~3개): 총 300~450자
   - 본문 전체 분량(content 순수 텍스트 기준 공백 포함): 총 1,800~2,300자 (최소 1,700자 이상, 최대 2,400자 이하)
3. 문단 및 문장 길이:
   - 한 문단은 2~3문장(공백 포함 110~170자 내외), 한 문장은 40~65자 내외로 끊어 작성하고 문단 사이 빈 줄을 둡니다.
4. 문체 및 금지 표현:
   - 평범하고 정확한 한국어를 사용합니다.
   - 보고서체·홍보문·번역투(~할 수 있습니다, ~를 통해, ~에 있어, ~한 모습이었어요, ~할 수 있었어요) 반복을 금지합니다.
   - 아래 과장·상투 수식어는 문맥상 꼭 필요한 경우가 아니면 절대 쓰지 않습니다:
     일품, 훌륭한, 탁월한, 뛰어난, 우수한, 독보적인, 완벽한, 최적의, 이상적인, 제격인, 손색없는, 남다른, 만족감, 활용성, 실용성, 편의성, 기능성, 안정성, 효율성, 완성도, 라인업, 군더더기, 감각적인, 세련된, 고급스러운, 매력적인, 돋보이는, 조화로운, 은은한, 풍부한.
5. 사진 기획(imagePlan — 반드시 정확히 1개 반환):
   - 글 전체를 대표하는 사진 1장만 도입부 바로 아래(첫 '## 1.' 위)에 넣습니다. 소제목마다 사진을 넣지 않습니다.
   - placement는 "before_h2_1"로 고정합니다.
   - query는 Pixabay 검색용 영문 키워드 1~3단어로 작성합니다. 노트북·모니터·키보드·책상·차트처럼 사물 중심으로 고르고, 손·사람·얼굴이 나오는 단어(hand, people, man, woman, typing 등)는 쓰지 않습니다. (예: "excel spreadsheet laptop", "office desk monitor")
   - 사진은 실제 엑셀 화면이 아니라 분위기용 업무 환경 사진입니다. alt는 화면·메뉴·결과를 보여 주는 것처럼 쓰지 말고, 글 주제를 담은 중립적인 한국어 문구로 작성합니다. "이미지", "사진" 같은 뭉뚱그린 단어도 쓰지 않습니다.
   - content 안에 직접 이미지 마크다운을 넣지 마세요. 스크립트가 imagePlan을 바탕으로 자동 삽입합니다.

[문체·구조 참고용 예시글 — 주제와 세부 내용은 절대 복제하지 말고, 오직 톤앤매너·구조·문단 호흡·Q&A 형식만 참고해 새 키워드로 처음부터 작성하세요]
# 엑셀 VLOOKUP N/A 오류 원인별 해결 방법

엑셀에서 VLOOKUP 함수를 썼는데 값이 분명히 있는데도 \`#N/A\` 오류가 뜨면 데이터 형식이나 참조 범위가 어긋난 경우가 대부분입니다. 수식 자체는 틀리지 않았더라도 공백이나 숫자·텍스트 서식 차이 때문에 값을 찾지 못하는 일이 흔합니다.

오류 원인을 순서대로 짚어 보면 수식을 새로 짜지 않고도 몇 분 안에 정상 값으로 되돌릴 수 있습니다.

## 1. 검색값과 원본 데이터의 형식 일치시키기

가장 흔한 원인은 한쪽은 숫자로 저장되어 있고 다른 한쪽은 텍스트로 저장된 경우입니다. 예를 들어 사번이나 상품 코드가 왼쪽 정렬되어 있다면 텍스트로 인식된 상태이므로 \`ISNUMBER\` 함수나 셀 왼쪽 위 초록색 삼각형 표시로 형식을 먼저 확인합니다.

형식이 다를 때는 해당 열을 선택한 뒤 상단 메뉴에서 \`데이터 > 텍스트 나누기\`를 눌러 마침을 클릭하면 일괄 숫자로 변환됩니다. 반대로 앞자리 0을 유지해야 하는 코드는 양쪽 모두 텍스트 서식으로 통일해야 정확히 일치합니다.

## 2. 앞뒤 공백과 숨은 문자 제거하기

외부 시스템에서 내려받은 엑셀 파일에는 눈에 보이지 않는 앞뒤 공백이 섞여 있는 경우가 많습니다. 눈으로는 같은 글자처럼 보여도 공백 한 칸 차이로 VLOOKUP은 다른 값으로 판단합니다.

이때는 보조 열에 \`=TRIM(CLEAN(A2))\` 수식을 넣어 불필요한 공백과 줄바꿈 문자를 정리한 뒤 값만 복사해 덮어씁니다. 검색값과 기준표 첫 번째 열 모두 같은 방식으로 정리해야 오류가 재발하지 않습니다.

## 3. 절대참조 고정과 열 번호 범위 점검하기

수식을 아래 행으로 채우기 핸들로 내릴 때 참조 범위가 함께 밀리면 아래쪽 행부터 \`#N/A\` 오류가 연달아 발생합니다. 범위 지정 시 \`F4\` 키를 눌러 \`$B$2:$E$100\`처럼 절대참조로 고정했는지 확인해야 합니다.

또한 VLOOKUP은 지정한 범위의 가장 왼쪽 첫 번째 열에서만 기준값을 찾습니다. 찾으려는 기준 열이 반환할 열보다 오른쪽에 있다면 열 순서를 바꾸거나 \`INDEX\`와 \`MATCH\` 조합으로 전환하는 편이 정확합니다.

## 4. 유사 일치 옵션과 예외 처리 적용하기

VLOOKUP의 네 번째 인수를 생략하거나 \`TRUE\`로 두면 오름차순 정렬을 전제로 근삿값을 찾다가 엉뚱한 결과나 오류를 냅니다. 정확한 코드나 이름을 찾을 때는 반드시 마지막 인수를 \`FALSE\` 또는 \`0\`으로 지정해야 합니다.

실제로 원본 목록에 없는 신규 항목이라 \`#N/A\`가 뜨는 상황이라면 \`=IFERROR(VLOOKUP(A2,$D$2:$F$50,2,FALSE),"미등록")\`처럼 감싸 두면 보고서 표가 깔끔하게 유지됩니다.

## Q&A: 자주 묻는 질문

**Q. 눈으로 보기엔 똑같은 글자인데 왜 계속 N/A가 뜨나요?**
대부분 셀 앞뒤에 숨은 공백이 있거나 숫자와 텍스트 형식이 서로 달라서 생기는 문제입니다. \`TRIM\` 함수로 공백을 지우고 \`텍스트 나누기\`로 서식을 맞추면 대부분 해결됩니다.

**Q. 기준 열이 오른쪽에 있을 때는 어떻게 찾나요?**
VLOOKUP은 왼쪽에서 오른쪽으로만 검색하므로 기준 열이 오른쪽에 있다면 작동하지 않습니다. 이때는 \`XLOOKUP\` 함수를 쓰거나 \`INDEX\`와 \`MATCH\` 함수를 조합해 사용해야 합니다.

**Q. 오류가 난 칸을 빈칸이나 안내 문구로 바꿀 수 있나요?**
수식 바깥을 \`IFERROR\` 함수로 감싸고 마지막에 \`""\` 또는 \`"확인필요"\`를 넣으면 오류 코드 대신 원하는 문구가 표시됩니다.`;

function requireEnv(name: string): string {
  const val = process.env[name]?.trim();
  if (!val) {
    throw new Error(`필수 환경변수가 설정되지 않았습니다: ${name}`);
  }
  return val;
}

function getSupabaseAdmin(): SupabaseClient {
  const url = requireEnv("NEXT_PUBLIC_SUPABASE_URL");
  const rawServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim() || "";
  const serviceKey = rawServiceKey.startsWith("your-") ? "" : rawServiceKey;
  const key = serviceKey || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.trim();
  if (!key) {
    throw new Error(
      "SUPABASE_SERVICE_ROLE_KEY 또는 NEXT_PUBLIC_SUPABASE_ANON_KEY가 필요합니다."
    );
  }
  return createClient(url, key, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}

function generateSlug(title: string, id: number): string {
  const datePart = new Date().toISOString().slice(0, 10).replace(/-/g, "");
  const asciiPart = title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 36);
  const shortHash = crypto
    .createHash("md5")
    .update(`${SITE_ID}-${id}-${title}-${Date.now()}`)
    .digest("hex")
    .slice(0, 6);

  return asciiPart
    ? `${asciiPart}-${datePart}-${shortHash}`
    : `sheetfix-guide-${id}-${datePart}-${shortHash}`;
}

function parseJsonFromLlm(rawText: string): GeneratedArticle {
  const trimmed = rawText.trim();
  const fencedMatch = trimmed.match(/```(?:json)?\s*([\s\S]*?)```/i);
  const candidate = fencedMatch ? fencedMatch[1].trim() : trimmed;

  const firstBrace = candidate.indexOf("{");
  const lastBrace = candidate.lastIndexOf("}");
  if (firstBrace === -1 || lastBrace === -1) {
    throw new Error("EXAONE 응답에서 JSON 객체를 찾을 수 없습니다.");
  }

  const parsed = JSON.parse(candidate.slice(firstBrace, lastBrace + 1)) as Partial<GeneratedArticle>;

  if (!parsed.title || !parsed.excerpt || !parsed.content) {
    throw new Error("EXAONE JSON 응답에 title, excerpt, content 중 누락된 필드가 있습니다.");
  }

  // 사진은 글 전체를 대표하는 1장만 사용합니다.
  const placements: ImagePlanItem["placement"][] = ["before_h2_1"];

  const rawPlan = Array.isArray(parsed.imagePlan) ? parsed.imagePlan : [];
  const normalizedPlan: ImagePlanItem[] = placements.map((placement, idx) => {
    const item = rawPlan[idx];
    return {
      placement,
      query:
        item?.query?.trim() ||
        FALLBACK_PIXABAY_QUERIES[idx % FALLBACK_PIXABAY_QUERIES.length],
      alt: item?.alt?.trim() || `${parsed.title} 작업을 하는 업무 환경`,
    };
  });

  // Remove accidental leading H1 from content
  const cleanContent = parsed.content.replace(/^\s*#\s+[^\r\n]+\r?\n+/, "").trim();

  const cleanTags = Array.isArray(parsed.tags)
    ? parsed.tags
        .map((t) => String(t).trim())
        .filter(Boolean)
        .slice(0, 6)
    : [];

  return {
    title: parsed.title.trim(),
    excerpt: parsed.excerpt.trim(),
    content: cleanContent,
    tags: cleanTags.length > 0 ? cleanTags : ["엑셀", "구글 스프레드시트", "오류해결"],
    imagePlan: normalizedPlan,
  };
}

async function generateArticleWithExaone(
  item: KeywordItem
): Promise<GeneratedArticle> {
  const apiKey = requireEnv("EXAONE_API_KEY");

  const userPrompt = [
    `카테고리: ${item.category}`,
    `타깃 키워드: ${item.keyword}`,
    "",
    "위 타깃 키워드를 주제로 '시트픽스(SheetFix)' 블로그에 즉시 공개할 실무 해결 가이드를 작성하세요.",
    "시스템 프롬프트의 분량 기준(도입부 180~250자, ## 1.~## 4. 각 300~400자, Q&A 300~450자, 전체 1,800~2,300자), 문체, 금지어, imagePlan 1개 규칙을 정확히 지키고 JSON 객체만 반환하세요.",
  ].join("\n");

  const response = await fetch(EXAONE_API_URL, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model: EXAONE_MODEL,
      temperature: 0.55,
      max_tokens: 16384,
      reasoning_effort: "low",
      response_format: { type: "json_object" },
      messages: [
        { role: "system", content: SYSTEM_PROMPT },
        { role: "user", content: userPrompt },
      ],
    }),
  });

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(
      `EXAONE API 요청 실패 (${response.status}): ${errorText.slice(0, 400)}`
    );
  }

  const data = (await response.json()) as {
    choices?: Array<{
      finish_reason?: string;
      message?: { content?: string | null; reasoning_content?: string | null };
    }>;
  };

  const firstChoice = data.choices?.[0];
  const rawContent = firstChoice?.message?.content?.trim();
  if (!rawContent) {
    throw new Error(
      `EXAONE API 최종 응답(content)이 비어 있습니다. (finish_reason=${firstChoice?.finish_reason ?? "unknown"})`
    );
  }

  return parseJsonFromLlm(rawContent);
}

async function fetchPixabayHits(
  query: string,
  apiKey: string,
  category?: string
): Promise<PixabayHit[]> {
  const url = new URL("https://pixabay.com/api/");
  url.searchParams.set("key", apiKey);
  url.searchParams.set("q", query);
  url.searchParams.set("image_type", "photo");
  url.searchParams.set("orientation", "horizontal");
  url.searchParams.set("safesearch", "true");
  url.searchParams.set("per_page", "30");
  if (category) url.searchParams.set("category", category);

  const res = await fetch(url.toString());
  if (!res.ok) {
    console.warn(`[Pixabay] 검색 실패 (${res.status}) - query: ${query}`);
    return [];
  }

  const json = (await res.json()) as PixabayResponse;
  return json.hits || [];
}

async function searchPixabayImage(
  query: string,
  apiKey: string,
  usedIds: Set<number>,
  usedUrls: Set<string>
): Promise<{ id: number; url: string } | null> {
  const safeQuery = toSafeQuery(query);

  // 컴퓨터 카테고리를 먼저 보고, 없으면 전체 카테고리에서 찾는다.
  for (const category of ["computer", undefined]) {
    const hits = (await fetchPixabayHits(safeQuery, apiKey, category)).filter(
      (hit) => isRelevantWorkPhoto(hit.tags)
    );

    // Prefer horizontal landscape images that are not yet used
    const sorted = [...hits].sort((a, b) => {
      const ratioA = a.imageWidth / Math.max(1, a.imageHeight);
      const ratioB = b.imageWidth / Math.max(1, b.imageHeight);
      return Math.abs(ratioA - 1.6) - Math.abs(ratioB - 1.6);
    });

    for (const hit of sorted) {
      // Prefer webformatURL (640px, lightweight for fast mobile LCP) over huge 1920px largeImageURL
      const chosenUrl = hit.webformatURL || hit.largeImageURL;
      if (!chosenUrl) continue;
      if (usedIds.has(hit.id) || usedUrls.has(chosenUrl)) continue;
      usedIds.add(hit.id);
      usedUrls.add(chosenUrl);
      return { id: hit.id, url: chosenUrl };
    }
  }

  return null;
}

async function ensureStorageBucket(supabase: SupabaseClient): Promise<void> {
  const { data: buckets, error } = await supabase.storage.listBuckets();
  if (error) {
    console.warn(`[Storage] 버킷 목록 조회 건너뜀: ${error.message}`);
    return;
  }
  const exists = buckets?.some((b) => b.name === STORAGE_BUCKET);
  if (!exists) {
    const { error: createErr } = await supabase.storage.createBucket(
      STORAGE_BUCKET,
      { public: true }
    );
    if (createErr) {
      console.warn(`[Storage] 버킷 생성 실패(폴백 가능): ${createErr.message}`);
    } else {
      console.log(`[Storage] 공개 버킷 생성 완료: ${STORAGE_BUCKET}`);
    }
  }
}

async function uploadImageToSupabase(
  supabase: SupabaseClient,
  sourceUrl: string,
  slug: string,
  index: number
): Promise<string> {
  try {
    const res = await fetch(sourceUrl);
    if (!res.ok) {
      throw new Error(`이미지 다운로드 실패 (${res.status})`);
    }
    const contentType = res.headers.get("content-type") || "image/jpeg";
    const ext = contentType.includes("png")
      ? "png"
      : contentType.includes("webp")
        ? "webp"
        : "jpg";
    const buffer = Buffer.from(await res.arrayBuffer());
    const storagePath = `${SITE_ID}/${slug}-${index + 1}.${ext}`;

    const { error: uploadError } = await supabase.storage
      .from(STORAGE_BUCKET)
      .upload(storagePath, buffer, {
        contentType,
        upsert: true,
      });

    if (uploadError) {
      throw uploadError;
    }

    const { data } = supabase.storage
      .from(STORAGE_BUCKET)
      .getPublicUrl(storagePath);

    if (data?.publicUrl) {
      return data.publicUrl;
    }
    return sourceUrl;
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    console.warn(
      `[Storage] ${index + 1}번 이미지 업로드 실패 -> Pixabay 원본 URL로 폴백 (${msg})`
    );
    return sourceUrl;
  }
}

async function fetchAndPrepareImages(
  supabase: SupabaseClient,
  imagePlan: ImagePlanItem[],
  slug: string,
  title: string
): Promise<Array<{ placement: ImagePlanItem["placement"]; alt: string; url: string }>> {
  const pixabayKey = requireEnv("PIXABAY_API_KEY");
  await ensureStorageBucket(supabase);

  const usedIds = new Set<number>();
  const usedUrls = new Set<string>();
  const results: Array<{
    placement: ImagePlanItem["placement"];
    alt: string;
    url: string;
  }> = [];

  for (let i = 0; i < imagePlan.length; i++) {
    const plan = imagePlan[i];
    let found = await searchPixabayImage(
      plan.query,
      pixabayKey,
      usedIds,
      usedUrls
    );

    if (!found) {
      for (const fallbackQuery of FALLBACK_PIXABAY_QUERIES) {
        found = await searchPixabayImage(
          fallbackQuery,
          pixabayKey,
          usedIds,
          usedUrls
        );
        if (found) break;
      }
    }

    // 글과 어울리는 사진이 없으면 엉뚱한 사진을 넣지 않고 사진 없이 발행한다.
    if (!found) {
      console.warn(
        `[SheetFix] 조건에 맞는 Pixabay 사진을 찾지 못해 사진 없이 발행합니다. (query: ${plan.query})`
      );
      continue;
    }

    const finalUrl = await uploadImageToSupabase(supabase, found.url, slug, i);
    results.push({
      placement: plan.placement,
      alt: neutralAlt(plan.alt, title),
      url: finalUrl,
    });
  }

  return results;
}

/**
 * 대표 사진 1장을 도입부 바로 아래(첫 번째 H2 소제목 위)에 넣습니다.
 * 소제목마다 사진을 끼우지 않습니다.
 */
function insertLeadImage(
  markdown: string,
  images: Array<{ alt: string; url: string }>
): string {
  const img = images[0];
  if (!img) return markdown;

  const imageBlock = `![${img.alt.replace(/[\[\]]/g, "")}](${img.url})\n\n`;
  const firstH2 = markdown.match(/^##\s+.+$/m);

  let updated: string;
  if (firstH2 && typeof firstH2.index === "number") {
    updated =
      markdown.slice(0, firstH2.index) +
      imageBlock +
      markdown.slice(firstH2.index);
  } else {
    updated = `${markdown}\n\n${imageBlock}`;
  }

  return updated.replace(/\n{3,}/g, "\n\n").trim();
}

async function insertPostImmediatelyPublished(
  supabase: SupabaseClient,
  payload: {
    site_id: string;
    title: string;
    slug: string;
    excerpt: string;
    content: string;
    category: string;
    tags: string[];
    thumbnail: string | null;
    published: true;
    status: "published";
  }
): Promise<void> {
  // Always publish immediately with published: true, status: "published", and site_id. Never use "draft".
  const { error } = await supabase.from("posts").insert(payload);

  if (!error) {
    return;
  }

  // Fallback if status column has not been added to posts yet (still requires site_id + published: true)
  if (error.message.includes("status")) {
    const { status: _omit, ...withoutStatus } = payload;
    const { error: retryErr } = await supabase
      .from("posts")
      .insert(withoutStatus);
    if (!retryErr) {
      return;
    }
    throw new Error(`Supabase posts INSERT 실패: ${retryErr.message}`);
  }

  throw new Error(`Supabase posts INSERT 실패: ${error.message}`);
}

async function main() {
  if (!fs.existsSync(KEYWORDS_PATH)) {
    throw new Error(`키워드 파일을 찾을 수 없습니다: ${KEYWORDS_PATH}`);
  }

  const keywords: KeywordItem[] = JSON.parse(
    fs.readFileSync(KEYWORDS_PATH, "utf-8")
  );
  const targetIndex = keywords.findIndex((item) => item.status === "pending");

  if (targetIndex === -1) {
    console.log("[SheetFix] 대기 중(pending)인 키워드가 모두 소진되었습니다.");
    return;
  }

  const target = keywords[targetIndex];
  console.log(
    `[SheetFix] 발행 시작 -> #${target.id} [${target.category}] "${target.keyword}" (site_id=${SITE_ID})`
  );

  const supabase = getSupabaseAdmin();

  // 1. Generate article + image plan via EXAONE API
  console.log("[SheetFix] 1/4 EXAONE API로 글 본문 및 사진 기획 생성 중...");
  const article = await generateArticleWithExaone(target);
  const slug = generateSlug(article.title, target.id);
  console.log(
    `[SheetFix] 글 생성 완료: "${article.title}" (본문 ${article.content.length}자)`
  );

  // 2. Fetch one relevant horizontal image from Pixabay & upload to Supabase Storage
  console.log("[SheetFix] 2/4 Pixabay API 대표 이미지 1장 확보 및 업로드 중...");
  const images = await fetchAndPrepareImages(
    supabase,
    article.imagePlan,
    slug,
    article.title
  );

  // 3. Insert the single image right above the first H2 (after the intro)
  console.log("[SheetFix] 3/4 도입부 바로 아래에 대표 이미지 배치 중...");
  const finalContent = insertLeadImage(article.content, images);
  const thumbnailUrl = images[0]?.url ?? null;

  // 4. Immediately publish to Supabase posts table (status: "published", site_id: SITE_ID)
  console.log(
    `[SheetFix] 4/4 Supabase posts 테이블에 즉시 공개 저장 중 (status="published", site_id="${SITE_ID}")...`
  );
  await insertPostImmediatelyPublished(supabase, {
    site_id: SITE_ID,
    title: article.title,
    slug,
    excerpt: article.excerpt,
    content: finalContent,
    category: target.category,
    tags: article.tags,
    thumbnail: thumbnailUrl,
    published: true,
    status: "published",
  });

  // 5. Mark keyword as "done" only after DB publish succeeds
  keywords[targetIndex].status = "done";
  fs.writeFileSync(
    KEYWORDS_PATH,
    `${JSON.stringify(keywords, null, 2)}\n`,
    "utf-8"
  );

  console.log(
    `[SheetFix] 발행 완료! slug="${slug}", thumbnail="${thumbnailUrl ?? "없음"}", keywords.json #${target.id} -> "done"`
  );
}

main().catch((err) => {
  console.error("[SheetFix] 자동 발행 오류:", err);
  process.exit(1);
});
