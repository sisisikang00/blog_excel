export const SITE_ID = process.env.NEXT_PUBLIC_SITE_ID || "sheet-fix";

export const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL || "https://sheetfix.vercel.app"
).replace(/\/$/, "");

export const SITE_CONFIG = {
  id: SITE_ID,
  name: "시트픽스",
  englishName: "SheetFix",
  fullName: "시트픽스(SheetFix)",
  tagline: "엑셀·구글 스프레드시트 오류 해결 & 함수 실무 가이드",
  description:
    "실무에서 자주 만나는 엑셀 #N/A, #DIV/0!, 서식 깨짐, 피벗테이블 오류부터 구글 스프레드시트 IMPORTRANGE, QUERY, ARRAYFORMULA 문제까지 원인과 해결 순서를 정확하게 정리하는 시트픽스(SheetFix)입니다.",
  url: SITE_URL,
  locale: "ko_KR",
  categories: [
    "엑셀 오류해결",
    "엑셀 함수·서식",
    "엑셀 실무팁",
    "구글 스프레드시트",
  ] as const,
  quickTags: [
    { label: "#N/A 오류", query: "N/A" },
    { label: "#DIV/0!", query: "IFERROR" },
    { label: "VLOOKUP / XLOOKUP", query: "LOOKUP" },
    { label: "IMPORTRANGE", query: "IMPORTRANGE" },
    { label: "QUERY 함수", query: "QUERY" },
    { label: "피벗테이블", query: "피벗테이블" },
    { label: "CSV 한글깨짐", query: "CSV" },
  ],
};

export type SheetFixCategory = (typeof SITE_CONFIG.categories)[number];
