"use client";

import { useCallback, useEffect, useState } from "react";
import { BarChart3, RefreshCw, X } from "lucide-react";

interface VisitorStats {
  siteId: string;
  todayViews: number;
  totalViews: number;
}

const ADMIN_KEY_STORAGE = "sheetfix_admin_key";

export function AdminVisitorWidget() {
  const [stats, setStats] = useState<VisitorStats | null>(null);
  const [loading, setLoading] = useState(false);

  const fetchStats = useCallback(async (adminKey: string) => {
    if (!adminKey) return;
    setLoading(true);
    try {
      const res = await fetch("/api/admin/stats", {
        headers: { "x-admin-key": adminKey },
        cache: "no-store",
      });
      if (!res.ok) {
        setStats(null);
        return;
      }
      const data = (await res.json()) as VisitorStats;
      setStats(data);
      console.info(
        `[SheetFix Admin | ${data.siteId}] 오늘 방문자: ${data.todayViews.toLocaleString()} / 누적 방문자: ${data.totalViews.toLocaleString()}`
      );
    } catch {
      setStats(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    try {
      const params = new URLSearchParams(window.location.search);
      const urlKey = params.get("admin_key")?.trim();

      if (urlKey) {
        window.localStorage.setItem(ADMIN_KEY_STORAGE, urlKey);
        params.delete("admin_key");
        const cleanQuery = params.toString();
        const cleanUrl = `${window.location.pathname}${cleanQuery ? `?${cleanQuery}` : ""}${window.location.hash}`;
        window.history.replaceState({}, "", cleanUrl);
        void fetchStats(urlKey);
        return;
      }

      const savedKey = window.localStorage.getItem(ADMIN_KEY_STORAGE)?.trim();
      if (savedKey) {
        void fetchStats(savedKey);
      }
    } catch {
      // localStorage 접근 불가 시 조용히 무시
    }
  }, [fetchStats]);

  // 관리자 단축키 (Ctrl + Shift + L)로 키 입력 토글
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.ctrlKey && e.shiftKey && e.key.toLowerCase() === "l") {
        e.preventDefault();
        const input = window.prompt("SheetFix 관리자 통계 키를 입력하세요:");
        if (input && input.trim()) {
          try {
            window.localStorage.setItem(ADMIN_KEY_STORAGE, input.trim());
          } catch {
            // ignore
          }
          void fetchStats(input.trim());
        }
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [fetchStats]);

  // 일반 방문자에게는 DOM 자체를 렌더링하지 않음
  if (!stats) {
    return null;
  }

  const handleRefresh = () => {
    const savedKey = window.localStorage.getItem(ADMIN_KEY_STORAGE)?.trim();
    if (savedKey) {
      void fetchStats(savedKey);
    }
  };

  const handleClose = () => {
    try {
      window.localStorage.removeItem(ADMIN_KEY_STORAGE);
    } catch {
      // ignore
    }
    setStats(null);
  };

  return (
    <aside
      aria-label="관리자 방문자 통계"
      className="fixed right-4 bottom-4 z-50 w-60 rounded-xl border border-[#107c41]/30 bg-slate-900/95 p-3.5 text-white shadow-xl backdrop-blur-md"
    >
      <div className="flex items-center justify-between border-b border-slate-700/80 pb-2">
        <div className="flex items-center gap-1.5 font-mono text-[11px] font-bold text-emerald-400">
          <BarChart3 className="h-3.5 w-3.5" />
          ADMIN · {stats.siteId}
        </div>
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={handleRefresh}
            disabled={loading}
            title="새로고침"
            className="rounded p-1 text-slate-400 transition-colors hover:bg-slate-800 hover:text-white"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`} />
          </button>
          <button
            type="button"
            onClick={handleClose}
            title="관리자 위젯 숨기기"
            className="rounded p-1 text-slate-400 transition-colors hover:bg-slate-800 hover:text-white"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      <div className="mt-2.5 grid grid-cols-2 gap-2 text-center">
        <div className="rounded-lg bg-slate-800/90 px-2 py-2">
          <div className="text-[10px] font-medium text-slate-400">오늘 방문</div>
          <div className="mt-0.5 font-mono text-base font-extrabold text-emerald-400">
            {stats.todayViews.toLocaleString()}
          </div>
        </div>
        <div className="rounded-lg bg-slate-800/90 px-2 py-2">
          <div className="text-[10px] font-medium text-slate-400">누적 방문</div>
          <div className="mt-0.5 font-mono text-base font-extrabold text-white">
            {stats.totalViews.toLocaleString()}
          </div>
        </div>
      </div>
    </aside>
  );
}
