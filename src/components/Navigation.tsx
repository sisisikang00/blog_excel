"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { NAV_CATEGORIES } from "@/lib/site";

export function Navigation() {
  const pathname = usePathname() || "/";
  const isHome = pathname === "/";

  const decodedPath = (() => {
    try {
      return decodeURIComponent(pathname);
    } catch {
      return pathname;
    }
  })();

  return (
    <nav
      aria-label="주요 메뉴"
      className="border-b-2 border-[#111111] bg-[#FFFFFF]"
    >
      <div className="mx-auto max-w-[1440px] px-5 md:px-12 lg:px-14">
        <div className="flex items-stretch overflow-x-auto">
          {/* HOME */}
          <Link
            href="/"
            aria-label="HOME"
            className={`flex shrink-0 items-center justify-center gap-2 px-7 py-3.5 text-[17px] font-extrabold text-[#111111] transition-colors ${
              isHome ? "bg-[#B7FF00]" : "bg-[#FFFFFF] hover:bg-[#F4F4F4]"
            }`}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/assets/icons/home.svg"
              alt="HOME"
              className="h-7 w-7 shrink-0"
            />
          </Link>

          {/* Category Items with thin vertical dividers */}
          {NAV_CATEGORIES.map((cat) => {
            const targetPath = `/category/${encodeURIComponent(cat.slug)}`;
            const isActive =
              decodedPath === `/category/${cat.slug}` ||
              decodedPath === `/category/${cat.label}`;

            return (
              <div key={cat.slug} className="flex flex-1 items-center">
                <span
                  aria-hidden="true"
                  className="h-6 w-[1.5px] shrink-0 bg-[#111111]"
                />
                <Link
                  href={targetPath}
                  className={`flex h-full w-full min-w-[120px] items-center justify-center gap-2.5 px-5 py-3.5 text-[17px] font-extrabold whitespace-nowrap text-[#111111] transition-colors ${
                    isActive
                      ? "bg-[#B7FF00]"
                      : "bg-[#FFFFFF] hover:bg-[#F4F4F4]"
                  }`}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={cat.icon}
                    alt=""
                    aria-hidden="true"
                    className="h-7 w-7 shrink-0"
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
