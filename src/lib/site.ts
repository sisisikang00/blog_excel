export const SITE_ID = process.env.NEXT_PUBLIC_SITE_ID || "sheet-fix";

export const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL || "https://sheetfix.vercel.app"
).replace(/\/$/, "");

export interface NavCategoryItem {
  label: string;
  slug: string;
  icon: string;
  cardIcon: string;
  accent: "lime" | "orange";
  /** DB categories matched when filtering this primary category */
  dbCategories: string[];
}

export const NAV_CATEGORIES: NavCategoryItem[] = [
  {
    label: "엑셀",
    slug: "엑셀",
    icon: "/assets/icons/excel.svg",
    cardIcon: "/assets/icons/excel.svg",
    accent: "lime",
    dbCategories: ["엑셀", "엑셀 오류해결", "엑셀 함수·서식", "엑셀 실무팁"],
  },
  {
    label: "구글시트",
    slug: "구글시트",
    icon: "/assets/icons/google-sheets.svg",
    cardIcon: "/assets/icons/google-sheets.svg",
    accent: "lime",
    dbCategories: ["구글시트", "구글 스프레드시트"],
  },
  {
    label: "오류 해결",
    slug: "오류 해결",
    icon: "/assets/icons/error.svg",
    cardIcon: "/assets/icons/error-solid.svg",
    accent: "orange",
    dbCategories: ["오류 해결", "엑셀 오류해결"],
  },
  {
    label: "자동화",
    slug: "자동화",
    icon: "/assets/icons/automation.svg",
    cardIcon: "/assets/icons/automation.svg",
    accent: "lime",
    dbCategories: ["자동화", "엑셀 실무팁", "엑셀 함수·서식"],
  },
];

export function resolveDbCategories(categoryParam: string): string[] {
  const matched = NAV_CATEGORIES.find(
    (c) => c.label === categoryParam || c.slug === categoryParam
  );
  if (matched) return matched.dbCategories;
  return [categoryParam];
}

export function getDisplayCategoryMeta(dbCategory: string): {
  label: string;
  icon: string;
  accent: "lime" | "orange";
} {
  if (dbCategory.includes("구글")) {
    return {
      label: "구글시트",
      icon: "/assets/icons/google-sheets.svg",
      accent: "lime",
    };
  }
  if (dbCategory.includes("오류")) {
    return {
      label: "오류 해결",
      icon: "/assets/icons/error-solid.svg",
      accent: "orange",
    };
  }
  if (dbCategory.includes("자동화") || dbCategory.includes("실무팁")) {
    return {
      label: "자동화",
      icon: "/assets/icons/automation.svg",
      accent: "lime",
    };
  }
  return {
    label: "엑셀",
    icon: "/assets/icons/excel.svg",
    accent: "lime",
  };
}

export const SITE_CONFIG = {
  id: SITE_ID,
  name: "SheetFix",
  koreanName: "시트픽스",
  fullName: "SheetFix",
  tagline: "엑셀·구글시트 오류 해결",
  description:
    "함수·오류·설정까지 실무에 바로 쓰는 엑셀·구글시트 오류 해결 가이드 SheetFix입니다.",
  url: SITE_URL,
  locale: "ko_KR",
  categories: NAV_CATEGORIES.map((c) => c.label),
};
