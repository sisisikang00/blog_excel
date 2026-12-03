"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";
import { BarChart3, Lock, LogOut, RefreshCw, X } from "lucide-react";
import { getBrowserSupabaseClient } from "@/lib/supabase-browser";

interface VisitorStats {
  siteId: string;
  todayViews: number;
  totalViews: number;
}

const ADMIN_KEY_STORAGE = "sheetfix_admin_key";

export function AdminVisitorWidget() {
  const [stats, setStats] = useState<VisitorStats | null>(null);
  const [loading, setLoading] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [email, setEmail] = useState("skygod154@naver.com");
  const [password, setPassword] = useState("");
  const [authError, setAuthError] = useState<string | null>(null);
  const [signingIn, setSigningIn] = useState(false);

  const fetchStatsWithHeaders = useCallback(
    async (headers: Record<string, string>) => {
      setLoading(true);
      try {
        const res = await fetch("/api/admin/stats", {
          headers,
          cache: "no-store",
        });
        if (!res.ok) {
          setStats(null);
          return false;
        }
        const data = (await res.json()) as VisitorStats;
        setStats(data);
        console.info(
          `[SheetFix Admin | ${data.siteId}] 오늘 방문자: ${data.todayViews.toLocaleString()} / 누적 방문자: ${data.totalViews.toLocaleString()}`
        );
        return true;
      } catch {
        setStats(null);
        return false;
      } finally {
        setLoading(false);
      }
    },
    []
  );

  const checkExistingAuth = useCallback(async () => {
    // 1. Check Supabase logged-in admin session first
    const supabase = getBrowserSupabaseClient();
    if (supabase) {
      const { data } = await supabase.auth.getSession();
      const token = data.session?.access_token;
      if (token) {
        const ok = await fetchStatsWithHeaders({
          Authorization: `Bearer ${token}`,
        });
        if (ok) return;
      }
    }

    // 2. Fallback: admin_key in URL or localStorage
    try {
      const params = new URLSearchParams(window.location.search);
      const urlKey = params.get("admin_key")?.trim();
      if (urlKey) {
        window.localStorage.setItem(ADMIN_KEY_STORAGE, urlKey);
        params.delete("admin_key");
        const cleanQuery = params.toString();
        const cleanUrl = `${window.location.pathname}${cleanQuery ? `?${cleanQuery}` : ""}${window.location.hash}`;
        window.history.replaceState({}, "", cleanUrl);
        await fetchStatsWithHeaders({ "x-admin-key": urlKey });
        return;
      }

      const savedKey = window.localStorage.getItem(ADMIN_KEY_STORAGE)?.trim();
      if (savedKey) {
        await fetchStatsWithHeaders({ "x-admin-key": savedKey });
      }
    } catch {
      // ignore
    }
  }, [fetchStatsWithHeaders]);

  useEffect(() => {
    void checkExistingAuth();
  }, [checkExistingAuth]);

  useEffect(() => {
    const onOpenModal = () => {
      setAuthError(null);
      setModalOpen(true);
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.ctrlKey && e.shiftKey && e.key.toLowerCase() === "l") {
        e.preventDefault();
        setAuthError(null);
        setModalOpen(true);
      }
    };

    window.addEventListener("sheetfix:open-admin-login", onOpenModal);
    window.addEventListener("keydown", onKeyDown);
    return () => {
      window.removeEventListener("sheetfix:open-admin-login", onOpenModal);
      window.removeEventListener("keydown", onKeyDown);
    };
  }, []);

  const handleLogin = async (e: FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    setSigningIn(true);

    try {
      const supabase = getBrowserSupabaseClient();
      if (!supabase) {
        setAuthError("Supabase 환경변수가 설정되지 않았습니다.");
        return;
      }

      const { data, error } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      });

      if (error || !data.session?.access_token) {
        setAuthError("아이디 또는 비밀번호가 올바르지 않습니다.");
        return;
      }

      const ok = await fetchStatsWithHeaders({
        Authorization: `Bearer ${data.session.access_token}`,
      });

      if (!ok) {
        await supabase.auth.signOut();
        setAuthError("관리자 권한이 없는 계정입니다.");
        return;
      }

      setPassword("");
      setModalOpen(false);
    } catch {
      setAuthError("로그인 처리 중 오류가 발생했습니다.");
    } finally {
      setSigningIn(false);
    }
  };

  const handleLogout = async () => {
    const supabase = getBrowserSupabaseClient();
    if (supabase) {
      await supabase.auth.signOut();
    }
    try {
      window.localStorage.removeItem(ADMIN_KEY_STORAGE);
    } catch {
      // ignore
    }
    setStats(null);
  };

  // 일반 방문자 화면과 HTML에는 아무것도 렌더링하지 않음
  if (!stats && !modalOpen) {
    return null;
  }

  return (
    <>
      {modalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="관리자 로그인"
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#111111]/60 p-4"
        >
          <div className="w-full max-w-sm border-2 border-[#111111] bg-[#FFFFFF] p-6">
            <div className="flex items-center justify-between border-b-2 border-[#111111] pb-3">
              <div className="flex items-center gap-2 text-sm font-black text-[#111111]">
                <span className="inline-flex h-7 w-7 items-center justify-center bg-[#B7FF00] text-[#111111] border border-[#111111]">
                  <Lock className="h-3.5 w-3.5" />
                </span>
                SheetFix 관리자 로그인
              </div>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="border border-[#111111] p-1 text-[#111111] hover:bg-[#B7FF00]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleLogin} className="mt-5 space-y-3.5">
              <div>
                <label className="block text-xs font-extrabold text-[#111111]">
                  관리자 이메일
                </label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="mt-1 w-full border-2 border-[#111111] bg-[#FFFFFF] px-3 py-2 text-sm font-medium text-[#111111] focus:bg-[#F4F4F4] focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-extrabold text-[#111111]">
                  비밀번호
                </label>
                <input
                  type="password"
                  required
                  autoFocus
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Supabase 계정 비밀번호"
                  className="mt-1 w-full border-2 border-[#111111] bg-[#FFFFFF] px-3 py-2 text-sm font-medium text-[#111111] focus:bg-[#F4F4F4] focus:outline-none"
                />
              </div>

              {authError && (
                <p className="border-2 border-[#FF4D00] bg-[#FFF0E6] px-3 py-2 text-xs font-bold text-[#FF4D00]">
                  {authError}
                </p>
              )}

              <button
                type="submit"
                disabled={signingIn}
                className="w-full border-2 border-[#111111] bg-[#FF4D00] py-2.5 text-sm font-black text-[#FFFFFF] transition-colors hover:bg-[#111111] disabled:opacity-60"
              >
                {signingIn ? "로그인 중..." : "관리자 로그인"}
              </button>
            </form>
          </div>
        </div>
      )}

      {stats && (
        <aside
          aria-label="관리자 방문자 통계"
          className="fixed right-4 bottom-4 z-50 w-60 border-2 border-[#111111] bg-[#111111] p-3.5 text-[#FFFFFF]"
        >
          <div className="flex items-center justify-between border-b border-[#FFFFFF]/20 pb-2">
            <div className="flex items-center gap-1.5 font-mono text-[11px] font-bold text-[#B7FF00]">
              <BarChart3 className="h-3.5 w-3.5" />
              ADMIN · {stats.siteId}
            </div>
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => void checkExistingAuth()}
                disabled={loading}
                title="새로고침"
                className="p-1 text-[#FFFFFF]/70 transition-colors hover:bg-[#FFFFFF]/10 hover:text-[#FFFFFF]"
              >
                <RefreshCw className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`} />
              </button>
              <button
                type="button"
                onClick={() => void handleLogout()}
                title="관리자 로그아웃"
                className="p-1 text-[#FFFFFF]/70 transition-colors hover:bg-[#FFFFFF]/10 hover:text-[#FFFFFF]"
              >
                <LogOut className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>

          <div className="mt-2.5 grid grid-cols-2 gap-2 text-center">
            <div className="border border-[#FFFFFF]/20 bg-[#1c1c1c] px-2 py-2">
              <div className="text-[10px] font-bold text-[#FFFFFF]/70">오늘 방문</div>
              <div className="mt-0.5 font-mono text-base font-black text-[#B7FF00]">
                {stats.todayViews.toLocaleString()}
              </div>
            </div>
            <div className="border border-[#FFFFFF]/20 bg-[#1c1c1c] px-2 py-2">
              <div className="text-[10px] font-bold text-[#FFFFFF]/70">누적 방문</div>
              <div className="mt-0.5 font-mono text-base font-black text-[#FFFFFF]">
                {stats.totalViews.toLocaleString()}
              </div>
            </div>
          </div>
        </aside>
      )}
    </>
  );
}
