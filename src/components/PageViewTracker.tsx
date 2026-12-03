"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";

const THROTTLE_MS = 10 * 60 * 1000; // 10분 이내 동일 경로 중복 새로고침 방지

export function PageViewTracker() {
  const pathname = usePathname();

  useEffect(() => {
    if (!pathname) return;

    const storageKey = `sf_pv_${pathname}`;
    const now = Date.now();

    try {
      const lastRecorded = Number(window.sessionStorage.getItem(storageKey) || "0");
      if (lastRecorded && now - lastRecorded < THROTTLE_MS) {
        return;
      }
      window.sessionStorage.setItem(storageKey, String(now));
    } catch {
      // sessionStorage가 비활성화된 환경에서도 정상 동작
    }

    fetch("/api/views", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ path: pathname }),
      keepalive: true,
    }).catch(() => {
      // 트래킹 실패는 사용자 경험에 영향을 주지 않음
    });
  }, [pathname]);

  return null;
}
