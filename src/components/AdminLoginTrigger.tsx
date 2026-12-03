"use client";

import { Lock } from "lucide-react";

export function AdminLoginTrigger() {
  const handleOpen = () => {
    window.dispatchEvent(new CustomEvent("sheetfix:open-admin-login"));
  };

  return (
    <button
      type="button"
      onClick={handleOpen}
      aria-label="관리자 로그인"
      title="Admin"
      className="inline-flex items-center gap-1 rounded px-1.5 py-0.5 text-[11px] text-slate-300 transition-colors hover:text-slate-500"
    >
      <Lock className="h-3 w-3" />
    </button>
  );
}
