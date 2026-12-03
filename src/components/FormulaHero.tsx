import Link from "next/link";
import { Search } from "lucide-react";
import { SITE_CONFIG } from "@/lib/site";

interface FormulaHeroProps {
  initialQuery?: string;
  totalPosts: number;
}

export function FormulaHero({ initialQuery = "", totalPosts }: FormulaHeroProps) {
  return (
    <section className="sheet-grid-bg border-b border-[#dce5df]">
      <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 sm:py-14">
        <div className="max-w-3xl">
          <div className="inline-flex items-center gap-2 rounded-full border border-[#c3dfd0] bg-white px-3 py-1 text-xs font-semibold text-[#0b5c2f] shadow-2xs">
            <span className="h-2 w-2 rounded-full bg-[#107c41]" />
            실무 스프레드시트 오류 해결 아카이브 · 총 {totalPosts}개 가이드
          </div>

          <h1 className="mt-4 text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
            막히는 엑셀·구글 시트 오류,
            <br className="hidden sm:block" />
            <span className="text-[#107c41]">원인부터 해결 순서까지</span> 한 번에 정리합니다.
          </h1>

          <p className="mt-3 text-base leading-relaxed text-slate-600">
            <code className="rounded bg-red-50 px-1.5 py-0.5 font-mono text-sm font-semibold text-red-700">
              #N/A
            </code>{" "}
            <code className="rounded bg-amber-50 px-1.5 py-0.5 font-mono text-sm font-semibold text-amber-700">
              #DIV/0!
            </code>{" "}
            오류부터 서식 깨짐, 피벗테이블,{" "}
            <code className="rounded bg-[#eef7f2] px-1.5 py-0.5 font-mono text-sm font-semibold text-[#0b5c2f]">
              IMPORTRANGE
            </code>
            ·
            <code className="rounded bg-[#eef7f2] px-1.5 py-0.5 font-mono text-sm font-semibold text-[#0b5c2f]">
              QUERY
            </code>{" "}
            실무 문제까지 실제 메뉴 경로와 수식으로 해결하세요.
          </p>
        </div>

        {/* Excel Formula Bar styled Search */}
        <form
          action="/"
          method="GET"
          className="mt-7 flex max-w-2xl items-stretch overflow-hidden rounded-xl border-2 border-[#c7ddd0] bg-white shadow-sm transition-colors focus-within:border-[#107c41]"
        >
          <div className="hidden items-center border-r border-[#e2ebe5] bg-[#f4f8f5] px-3.5 font-mono text-xs font-bold text-slate-500 sm:flex">
            A1
          </div>
          <div className="flex items-center border-r border-[#e2ebe5] bg-[#f8fbf9] px-3 font-mono text-sm font-bold italic text-[#107c41]">
            fx
          </div>
          <input
            type="search"
            name="q"
            defaultValue={initialQuery}
            placeholder="오류 코드, 함수명, 증상을 검색하세요 (예: VLOOKUP, 앞자리 0, IMPORTRANGE)"
            className="w-full px-3.5 py-3 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none"
          />
          <button
            type="submit"
            className="inline-flex shrink-0 items-center gap-1.5 bg-[#107c41] px-4 py-3 text-sm font-bold text-white transition-colors hover:bg-[#0b5c2f]"
          >
            <Search className="h-4 w-4" />
            <span>검색</span>
          </button>
        </form>

        {/* Quick Error/Function Pills */}
        <div className="mt-4 flex flex-wrap items-center gap-2">
          <span className="font-mono text-xs font-semibold text-slate-500">
            자주 찾는 키워드:
          </span>
          {SITE_CONFIG.quickTags.map((tag) => (
            <Link
              key={tag.label}
              href={`/?q=${encodeURIComponent(tag.query)}`}
              className="rounded-md border border-[#d4e3da] bg-white px-2.5 py-1 font-mono text-xs font-medium text-slate-700 transition-colors hover:border-[#107c41] hover:bg-[#eef7f2] hover:text-[#0b5c2f]"
            >
              {tag.label}
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
