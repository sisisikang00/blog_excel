"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";

interface SearchBarProps {
  onClose?: () => void;
  initialQuery?: string;
}

export function SearchBar({ onClose, initialQuery = "" }: SearchBarProps) {
  const router = useRouter();
  const [query, setQuery] = useState(initialQuery);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const trimmed = query.trim();
    if (trimmed) {
      router.push(`/?q=${encodeURIComponent(trimmed)}`);
    } else {
      router.push("/");
    }
    onClose?.();
  };

  return (
    <div className="border-b-2 border-[#111111] bg-[#F4F4F4]">
      <div className="mx-auto max-w-[1440px] px-5 py-4 sm:px-8 lg:px-14">
        <form onSubmit={handleSubmit} className="flex items-stretch gap-2">
          <div className="flex flex-1 items-center border-2 border-[#111111] bg-white px-3">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/assets/icons/search.svg"
              alt=""
              aria-hidden="true"
              className="mr-2.5 h-5 w-5 shrink-0"
            />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              autoFocus
              placeholder="엑셀, 구글시트, #N/A, VLOOKUP, 오류 키워드를 입력하세요"
              className="w-full bg-white py-2.5 text-sm font-semibold text-[#111111] placeholder:font-normal placeholder:text-[#666666] focus:outline-none sm:text-base"
            />
          </div>
          <button
            type="submit"
            className="shrink-0 border-2 border-[#111111] bg-[#B7FF00] px-5 py-2.5 text-sm font-extrabold text-[#111111] transition-colors hover:bg-[#FF4D00] hover:text-white sm:px-7 sm:text-base"
          >
            검색
          </button>
          {onClose && (
            <button
              type="button"
              onClick={onClose}
              aria-label="검색창 닫기"
              className="shrink-0 border-2 border-[#111111] bg-white px-3.5 py-2.5 text-sm font-extrabold text-[#111111] hover:bg-[#111111] hover:text-white"
            >
              ✕
            </button>
          )}
        </form>
      </div>
    </div>
  );
}
