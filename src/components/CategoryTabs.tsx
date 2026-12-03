import Link from "next/link";
import { SITE_CONFIG } from "@/lib/site";

interface CategoryTabsProps {
  activeCategory?: string;
}

export function CategoryTabs({ activeCategory = "전체" }: CategoryTabsProps) {
  const tabs = ["전체", ...SITE_CONFIG.categories];

  return (
    <div
      role="tablist"
      aria-label="카테고리 필터"
      className="flex items-center gap-1.5 overflow-x-auto border-b border-[#dce5df] pb-0.5"
    >
      {tabs.map((tab) => {
        const isActive = activeCategory === tab;
        const href =
          tab === "전체" ? "/" : `/category/${encodeURIComponent(tab)}`;

        return (
          <Link
            key={tab}
            href={href}
            role="tab"
            aria-selected={isActive}
            className={`relative shrink-0 rounded-t-lg border-x border-t px-4 py-2.5 text-sm font-bold transition-colors ${
              isActive
                ? "border-[#dce5df] bg-white text-[#107c41] after:absolute after:inset-x-0 after:-bottom-0.5 after:h-0.5 after:bg-white"
                : "border-transparent bg-transparent text-slate-600 hover:bg-[#eaf2ed] hover:text-slate-900"
            }`}
          >
            {tab}
          </Link>
        );
      })}
    </div>
  );
}
