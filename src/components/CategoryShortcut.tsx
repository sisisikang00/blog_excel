import Link from "next/link";
import { NAV_CATEGORIES } from "@/lib/site";

export function CategoryShortcut() {
  return (
    <section aria-label="카테고리 바로가기" className="mt-6">
      <div className="grid grid-cols-2 gap-3.5 sm:gap-4 lg:grid-cols-4">
        {NAV_CATEGORIES.map((cat) => {
          const isOrange = cat.accent === "orange";

          return (
            <Link
              key={cat.slug}
              href={`/category/${encodeURIComponent(cat.slug)}`}
              className={`group flex h-[68px] items-center justify-between border-2 px-4 transition-colors sm:h-[76px] sm:px-6 ${
                isOrange
                  ? "border-[#FF4D00] bg-[#FFF0E6] text-[#111111] hover:bg-[#FF4D00] hover:text-[#FFFFFF]"
                  : "border-[#111111] bg-[#EFFFD1] text-[#111111] hover:bg-[#B7FF00]"
              }`}
            >
              {/* Left Icon */}
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={cat.icon}
                alt=""
                aria-hidden="true"
                className="h-9 w-9 shrink-0 sm:h-10 sm:w-10"
              />

              {/* Center Label */}
              <span className="px-2 text-center text-[17px] font-black tracking-tight sm:text-[21px]">
                {cat.label}
              </span>

              {/* Right Arrow */}
              <svg
                width="16"
                height="16"
                viewBox="0 0 20 20"
                fill="none"
                aria-hidden="true"
                className="h-4 w-4 shrink-0"
              >
                <polyline
                  points="6,3 14,10 6,17"
                  stroke="currentColor"
                  strokeWidth="2.8"
                  strokeLinecap="square"
                  strokeLinejoin="miter"
                />
              </svg>
            </Link>
          );
        })}
      </div>
    </section>
  );
}
