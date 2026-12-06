export const SITE_ID = process.env.NEXT_PUBLIC_SITE_ID || "sheet-fix";

export const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL || "https://sheetfix-blog.vercel.app"
).replace(/\/$/, "");

export interface CategoryMeta {
  slug: string;
  label: string;
  icon: string;
  accent: "lime" | "orange";
  /** DB의 기존 카테고리 문자열과 호환 매핑 */
  dbMatches: string[];
}

export const NAV_CATEGORIES: CategoryMeta[] = [
  {
    slug: "엑셀",
    label: "엑셀",
    icon: "/assets/icons/excel.svg",
    accent: "lime",
    dbMatches: ["엑셀", "엑셀 오류해결", "엑셀 함수·서식", "엑셀 실무팁"],
  },
  {
    slug: "구글시트",
    label: "구글시트",
    icon: "/assets/icons/google-sheets.svg",
    accent: "lime",
    dbMatches: ["구글시트", "구글 스프레드시트"],
  },
  {
    slug: "오류 해결",
    label: "오류 해결",
    icon: "/assets/icons/error.svg",
    accent: "orange",
    dbMatches: ["오류 해결", "엑셀 오류해결", "구글 스프레드시트"],
  },
  {
    slug: "자동화",
    label: "자동화",
    icon: "/assets/icons/automation.svg",
    accent: "lime",
    dbMatches: ["자동화", "엑셀 실무팁", "엑셀 함수·서식"],
  },
];

export function resolveDbCategories(categoryParam: string): string[] {
  const normalized = categoryParam.trim();
  const matched = NAV_CATEGORIES.find(
    (c) => c.label === normalized || c.slug === normalized
  );
  if (matched) return matched.dbMatches;
  return [normalized];
}

export function resolveCategoryMeta(rawCategory: string): CategoryMeta {
  const normalized = rawCategory.trim();
  const exact = NAV_CATEGORIES.find(
    (c) => c.label === normalized || c.slug === normalized
  );
  if (exact) return exact;

  if (normalized.includes("구글")) return NAV_CATEGORIES[1];
  if (normalized.includes("오류")) return NAV_CATEGORIES[2];
  if (normalized.includes("자동화") || normalized.includes("실무")) {
    return NAV_CATEGORIES[3];
  }
  return NAV_CATEGORIES[0];
}

export const SITE_CONFIG = {
  id: SITE_ID,
  name: "SheetFix",
  koreanName: "시트픽스",
  fullName: "SheetFix",
  tagline: "엑셀·구글시트 오류 해결",
  description:
    "함수·오류·설정까지 실무에 바로 쓰는 엑셀·구글시트 오류 해결 가이드",
  url: SITE_URL,
  locale: "ko_KR",
  categories: NAV_CATEGORIES.map((c) => c.label),
};
