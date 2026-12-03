"use client";

import { useState } from "react";
import Link from "next/link";
import { NAV_CATEGORIES } from "@/lib/site";
import { Navigation } from "@/components/Navigation";
import { SearchBar } from "@/components/SearchBar";

export function Header() {
  const [searchOpen, setSearchOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <div className="sticky top-0 z-40 bg-[#FFFFFF]">
      <header className="relative border-b-2 border-[#111111] bg-[#FFFFFF]">
        {/* Top-left subtle neon orange pixel accent matching reference */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-0 left-0 hidden sm:block"
        >
          <span className="block h-2.5 w-2.5 bg-[#FF4D00]" />
          <span className="ml-2.5 block h-2.5 w-2.5 bg-[#FF4D00]" />
        </div>

        <div className="mx-auto flex h-[84px] max-w-[1440px] items-center justify-between gap-4 px-5 md:h-[112px] md:px-12 lg:px-14">
          {/* Left: SheetFix Logo + Vertical Divider + Tagline */}
          <div className="flex items-center gap-4 md:gap-6">
            <Link
              href="/"
              aria-label="SheetFix 홈"
              className="inline-flex shrink-0 items-center"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/assets/logo/sheetfix-logo.svg"
                alt="SheetFix"
                className="h-[44px] w-auto sm:h-[54px] md:h-[62px]"
              />
            </Link>

            <span
              aria-hidden="true"
              className="hidden h-8 w-[1.5px] bg-[#111111] md:block"
            />

            <div className="hidden flex-col md:flex">
              <span className="text-[19px] leading-tight font-extrabold tracking-tight text-[#111111]">
                엑셀·구글시트 오류 해결
              </span>
              <span
                aria-hidden="true"
                className="mt-1 block h-[7px] w-full -skew-x-12 bg-[#B7FF00]"
              />
            </div>
          </div>

          {/* Right: Search Icon + Hamburger Menu */}
          <div className="flex items-center gap-3 md:gap-5">
            <button
              type="button"
              onClick={() => {
                setSearchOpen((prev) => !prev);
                setMenuOpen(false);
              }}
              aria-label="검색 열기"
              aria-expanded={searchOpen}
              className={`flex h-11 w-11 items-center justify-center border-2 transition-colors ${
                searchOpen
                  ? "border-[#111111] bg-[#B7FF00]"
                  : "border-transparent bg-transparent hover:border-[#111111] hover:bg-[#F4F4F4]"
              }`}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/assets/icons/search.svg"
                alt="검색"
                className="h-7 w-7"
              />
            </button>

            <button
              type="button"
              onClick={() => {
                setMenuOpen((prev) => !prev);
                setSearchOpen(false);
              }}
              aria-label="메뉴 열기"
              aria-expanded={menuOpen}
              className={`flex h-11 w-11 items-center justify-center border-2 transition-colors ${
                menuOpen
                  ? "border-[#111111] bg-[#B7FF00]"
                  : "border-transparent bg-transparent hover:border-[#111111] hover:bg-[#F4F4F4]"
              }`}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/assets/icons/menu.svg"
                alt="메뉴"
                className="h-7 w-7"
              />
            </button>
          </div>
        </div>
      </header>

      {/* Horizontal Navigation directly below Header */}
      <Navigation />

      {/* Toggleable SearchBar */}
      {searchOpen && <SearchBar onClose={() => setSearchOpen(false)} />}

      {/* Toggleable Menu Drawer */}
      {menuOpen && (
        <div className="border-b-2 border-[#111111] bg-[#FFFFFF]">
          <div className="mx-auto max-w-[1440px] px-5 py-4 md:px-12 lg:px-14">
            <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-5">
              <Link
                href="/"
                onClick={() => setMenuOpen(false)}
                className="flex items-center justify-center gap-2 border-2 border-[#111111] bg-[#B7FF00] px-4 py-3 text-sm font-extrabold text-[#111111]"
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src="/assets/icons/home.svg" alt="" className="h-5 w-5" />
                HOME
              </Link>
              {NAV_CATEGORIES.map((cat) => (
                <Link
                  key={cat.slug}
                  href={`/category/${encodeURIComponent(cat.slug)}`}
                  onClick={() => setMenuOpen(false)}
                  className="flex items-center justify-center gap-2 border-2 border-[#111111] bg-[#FFFFFF] px-4 py-3 text-sm font-extrabold text-[#111111] transition-colors hover:bg-[#B7FF00]"
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={cat.icon} alt="" className="h-5 w-5" />
                  {cat.label}
                </Link>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
