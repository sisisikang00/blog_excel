import Link from "next/link";
import { SITE_CONFIG } from "@/lib/site";
import { AdminLoginTrigger } from "@/components/AdminLoginTrigger";

export function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className="mt-20 border-t border-[#dce5df] bg-white">
      <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
        <div className="grid gap-8 md:grid-cols-3">
          <div className="md:col-span-2">
            <div className="flex items-center gap-2">
              <span className="inline-flex h-7 w-7 items-center justify-center rounded-md bg-[#107c41] font-mono text-xs font-bold text-white">
                fx
              </span>
              <span className="text-base font-extrabold text-slate-900">
                {SITE_CONFIG.fullName}
              </span>
            </div>
            <p className="mt-3 max-w-xl text-sm leading-relaxed text-slate-600">
              {SITE_CONFIG.description}
            </p>
          </div>

          <div>
            <h2 className="font-mono text-xs font-bold tracking-wider text-slate-400 uppercase">
              Categories
            </h2>
            <ul className="mt-3 space-y-2 text-sm">
              {SITE_CONFIG.categories.map((cat) => (
                <li key={cat}>
                  <Link
                    href={`/category/${encodeURIComponent(cat)}`}
                    className="text-slate-600 transition-colors hover:text-[#107c41]"
                  >
                    {cat}
                  </Link>
                </li>
              ))}
              <li>
                <Link
                  href="/rss.xml"
                  className="text-slate-600 transition-colors hover:text-[#107c41]"
                >
                  RSS 피드 구독
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-8 flex flex-col items-start justify-between gap-2 border-t border-slate-100 pt-6 text-xs text-slate-500 sm:flex-row sm:items-center">
          <p>© {year} {SITE_CONFIG.fullName}. All rights reserved.</p>
          <div className="flex items-center gap-2">
            <p className="font-mono text-[11px] text-slate-400">
              Excel &amp; Google Sheets Troubleshooting Knowledge Base
            </p>
            <AdminLoginTrigger />
          </div>
        </div>
      </div>
    </footer>
  );
}
