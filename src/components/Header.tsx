"use client";

import Link from "next/link";
import { useState } from "react";
import { NAV_CATEGORIES, SITE_CONFIG } from "@/lib/site";
import { SearchBar } from "@/components/SearchBar";

export function Header() {
  const [searchOpen, setSearchOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <header className="relative bg-white">
      {/* Subtle neon-orange pixel accent at top-left matching reference */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-2 left-2 hidden sm:block"
      >
        <div className="h-2.5 w-2.5 translate-x-2.5 bg-[#FF4D00]" />
        <div className="h-2.5 w-2.5 bg-[#FF4D00]" />
      </div>

      {/* Main Header Bar (~112px on PC) */}
      <div className="border-b-2 border-[#111111]">
        <div className="mx-auto flex h-20 max-w-[1440px] items-center justify-between gap-4 px-5 sm:h-24 sm:px-8 lg:h-[112px] lg:px-14">
          {/* Left: Logo + Vertical Divider + Tagline with Lime Underline */}
          <div className="flex min-w-0 items-center gap-4 sm:gap-6">
            <Link
              href="/"
              className="block shrink-0"
              aria-label={`${SITE_CONFIG.name} 홈`}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/assets/logo/sheetfix-logo.svg"
                alt="SheetFix"
                className="h-10 w-auto sm:h-12 lg:h-[56px]"
              />
            </Link>

            <div
              aria-hidden="true"
              className="hidden h-9 w-[2px] shrink-0 bg-[#111111] md:block"
            />

            <div className="hidden flex-col justify-center md:flex">
              <span className="text-base font-extrabold tracking-tight text-[#111111] lg:text-[21px]">
                {SITE_CONFIG.tagline}
              </span>
              <span
                aria-hidden="true"
                className="mt-1 block h-[6px] w-full bg-[#B7FF00]"
              />
            </div>
          </div>

          {/* Right: Search Icon + Hamburger Menu Icon */}
          <div className="flex shrink-0 items-center gap-3 sm:gap-5">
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
                  : "border-transparent bg-white hover:border-[#111111] hover:bg-[#F4F4F4]"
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
              aria-label="전체 메뉴 열기"
              aria-expanded={menuOpen}
              className={`flex h-11 w-11 items-center justify-center border-2 transition-colors ${
                menuOpen
                  ? "border-[#111111] bg-[#B7FF00]"
                  : "border-transparent bg-white hover:border-[#111111] hover:bg-[#F4F4F4]"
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
      </div>

      {/* Expandable Search Bar */}
      {searchOpen && <SearchBar onClose={() => setSearchOpen(false)} />}

      {/* Expandable Drawer Menu (for Hamburger button) */}
      {menuOpen && (
        <div className="border-b-2 border-[#111111] bg-white">
          <div className="mx-auto max-w-[1440px] px-5 py-4 sm:px-8 lg:px-14">
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
              <Link
                href="/"
                onClick={() => setMenuOpen(false)}
                className="flex items-center justify-center gap-2 border-2 border-[#111111] bg-[#B7FF00] px-4 py-3 text-sm font-extrabold text-[#111111]"
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src="/assets/icons/home.svg" alt="" className="h-5 w-5" />
                <span>HOME</span>
              </Link>
              {NAV_CATEGORIES.map((cat) => (
                <Link
                  key={cat.slug}
                  href={`/category/${encodeURIComponent(cat.slug)}`}
                  onClick={() => setMenuOpen(false)}
                  className="flex items-center justify-center gap-2 border-2 border-[#111111] bg-white px-4 py-3 text-sm font-extrabold text-[#111111] hover:bg-[#B7FF00]"
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={cat.icon} alt="" className="h-5 w-5" />
                  <span>{cat.label}</span>
                </Link>
              ))}
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
