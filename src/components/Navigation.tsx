"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { NAV_CATEGORIES } from "@/lib/site";

export function Navigation() {
  const pathname = usePathname();
  const decodedPath = decodeURIComponent(pathname || "/");
  const isHome = decodedPath === "/";

  return (
    <nav
      aria-label="주 메뉴"
      className="border-b-2 border-[#111111] bg-white"
    >
      <div className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-14">
        <div className="flex items-stretch overflow-x-auto">
          {/* 1. HOME */}
          <Link
            href="/"
            aria-label="HOME"
            aria-current={isHome ? "page" : undefined}
            className={`flex shrink-0 items-center justify-center gap-2 px-6 py-3.5 text-base font-extrabold tracking-tight text-[#111111] transition-colors sm:min-w-[120px] sm:px-8 lg:py-4 lg:text-[18px] ${
              isHome ? "bg-[#B7FF00]" : "bg-white hover:bg-[#F4F4F4]"
            }`}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/assets/icons/home.svg"
              alt="HOME"
              className="h-6 w-6 shrink-0 lg:h-7 lg:w-7"
            />
          </Link>

          {/* 2~5. Categories with thin vertical dividers */}
          {NAV_CATEGORIES.map((cat) => {
            const href = `/category/${encodeURIComponent(cat.slug)}`;
            const isActive = decodedPath === `/category/${cat.slug}`;

            return (
              <div key={cat.slug} className="flex flex-1 shrink-0 items-center">
                <span
                  aria-hidden="true"
                  className="h-6 w-[1.5px] shrink-0 bg-[#111111]"
                />
                <Link
                  href={href}
                  aria-current={isActive ? "page" : undefined}
                  className={`flex h-full w-full items-center justify-center gap-2.5 whitespace-nowrap px-4 py-3.5 text-base font-extrabold tracking-tight text-[#111111] transition-colors sm:px-6 lg:py-4 lg:text-[18px] ${
                    isActive ? "bg-[#B7FF00]" : "bg-white hover:bg-[#F4F4F4]"
                  }`}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={cat.icon}
                    alt=""
                    aria-hidden="true"
                    className="h-6 w-6 shrink-0 lg:h-7 lg:w-7"
                  />
                  <span>{cat.label}</span>
                </Link>
              </div>
            );
          })}
        </div>
      </div>
    </nav>
  );
}
