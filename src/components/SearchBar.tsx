"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";

interface SearchBarProps {
  initialQuery?: string;
  onClose?: () => void;
}

export function SearchBar({ initialQuery = "", onClose }: SearchBarProps) {
  const router = useRouter();
  const [value, setValue] = useState(initialQuery);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const q = value.trim();
    if (q) {
      router.push(`/?q=${encodeURIComponent(q)}`);
    } else {
      router.push("/");
    }
    onClose?.();
  };

  return (
    <div className="border-b-2 border-[#111111] bg-[#F4F4F4]">
      <div className="mx-auto max-w-[1440px] px-5 py-4 md:px-12 lg:px-14">
        <form onSubmit={handleSubmit} className="flex items-stretch gap-2">
          <input
            type="search"
            value={value}
            onChange={(e) => setValue(e.target.value)}
            autoFocus
            placeholder="엑셀, 구글시트 오류 코드나 함수명을 검색하세요 (예: VLOOKUP, #N/A, IMPORTRANGE)"
            className="w-full border-2 border-[#111111] bg-[#FFFFFF] px-4 py-3 text-sm font-medium text-[#111111] placeholder:text-[#666666] focus:outline-none"
          />
          <button
            type="submit"
            className="shrink-0 border-2 border-[#111111] bg-[#FF4D00] px-6 py-3 text-sm font-extrabold text-[#FFFFFF] transition-colors hover:bg-[#111111]"
          >
            검색
          </button>
          {onClose && (
            <button
              type="button"
              onClick={onClose}
              aria-label="검색창 닫기"
              className="shrink-0 border-2 border-[#111111] bg-[#FFFFFF] px-4 py-3 text-sm font-extrabold text-[#111111] transition-colors hover:bg-[#B7FF00]"
            >
              닫기
            </button>
          )}
        </form>
      </div>
    </div>
  );
}
