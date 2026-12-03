import Link from "next/link";
import { SITE_CONFIG } from "@/lib/site";

export function Header() {
  return (
    <header className="sticky top-0 z-40 border-b border-[#dce5df] bg-white/95 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
        <Link href="/" className="group flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#107c41] text-white shadow-sm transition-colors group-hover:bg-[#0b5c2f]">
            <svg
              width="20"
              height="20"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.1"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <rect x="3" y="3" width="18" height="18" rx="2" />
              <path d="M3 9h18" />
              <path d="M9 21V9" />
              <path d="m13 15 2 2 4-4" />
            </svg>
          </div>
          <div className="flex flex-col leading-none">
            <span className="text-[1.05rem] font-extrabold tracking-tight text-slate-900">
              {SITE_CONFIG.name}
              <span className="ml-1.5 font-mono text-xs font-semibold text-[#107c41]">
                {SITE_CONFIG.englishName}
              </span>
            </span>
            <span className="mt-0.5 text-[11px] font-medium text-slate-500">
              엑셀 · 구글 시트 오류 해결 노트
            </span>
          </div>
        </Link>

        <nav
          aria-label="주요 카테고리"
          className="hidden items-center gap-1 md:flex"
        >
          <Link
            href="/"
            className="rounded-md px-3 py-1.5 text-sm font-semibold text-slate-700 transition-colors hover:bg-[#eef7f2] hover:text-[#107c41]"
          >
            전체 가이드
          </Link>
          {SITE_CONFIG.categories.map((cat) => (
            <Link
              key={cat}
              href={`/category/${encodeURIComponent(cat)}`}
              className="rounded-md px-3 py-1.5 text-sm font-semibold text-slate-600 transition-colors hover:bg-[#eef7f2] hover:text-[#107c41]"
            >
              {cat}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <Link
            href="/rss.xml"
            className="inline-flex items-center gap-1 rounded-md border border-[#dce5df] bg-[#f8fbf9] px-2.5 py-1.5 font-mono text-xs font-semibold text-slate-600 transition-colors hover:border-[#107c41] hover:text-[#107c41]"
          >
            RSS
          </Link>
        </div>
      </div>
    </header>
  );
}
