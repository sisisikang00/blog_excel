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
              className={`group flex h-[68px] items-center justify-between border-2 px-4 transition-colors sm:h-[78px] sm:px-6 ${
                isOrange
                  ? "border-[#FF4D00] bg-[#FFF1E8] text-[#111111] hover:bg-[#FF4D00] hover:text-white"
                  : "border-[#111111] bg-[#F1FAD7] text-[#111111] hover:bg-[#B7FF00]"
              }`}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={cat.cardIcon}
                alt=""
                aria-hidden="true"
                className="h-8 w-8 shrink-0 sm:h-10 sm:w-10"
              />
              <span className="px-2 text-center text-base font-black tracking-tight sm:text-xl lg:text-[22px]">
                {cat.label}
              </span>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/assets/icons/arrow-right.svg"
                alt=""
                aria-hidden="true"
                className="h-4 w-4 shrink-0 sm:h-5 sm:w-5"
              />
            </Link>
          );
        })}
      </div>
    </section>
  );
}
