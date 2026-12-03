import Link from "next/link";
import { NAV_CATEGORIES, SITE_CONFIG } from "@/lib/site";
import { AdminLoginTrigger } from "@/components/AdminLoginTrigger";

export function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className="relative mt-20 overflow-hidden border-t-2 border-[#111111] bg-white">
      <div className="mx-auto max-w-[1440px] px-5 py-10 sm:px-8 lg:px-14">
        <div className="flex flex-col justify-between gap-8 md:flex-row md:items-center">
          <div>
            <Link href="/" className="inline-block">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/assets/logo/sheetfix-logo.svg"
                alt="SheetFix"
                className="h-9 w-auto"
              />
            </Link>
            <p className="mt-3 max-w-lg text-sm font-medium text-[#444444]">
              {SITE_CONFIG.description}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {NAV_CATEGORIES.map((cat) => (
              <Link
                key={cat.slug}
                href={`/category/${encodeURIComponent(cat.slug)}`}
                className="border-2 border-[#111111] bg-white px-3.5 py-1.5 text-xs font-extrabold text-[#111111] transition-colors hover:bg-[#B7FF00]"
              >
                {cat.label}
              </Link>
            ))}
          </div>
        </div>

        <div className="mt-8 flex flex-col items-start justify-between gap-2 border-t border-[#111111]/20 pt-5 text-xs text-[#555555] sm:flex-row sm:items-center">
          <p className="font-semibold text-[#111111]">
            © {year} {SITE_CONFIG.fullName}. All rights reserved.
          </p>
          <div className="flex items-center gap-2">
            <span className="font-mono text-[11px] text-[#666666]">
              EXCEL · GOOGLE SHEETS TROUBLESHOOTING
            </span>
            <AdminLoginTrigger />
          </div>
        </div>
      </div>

      {/* Bottom-right lime diagonal stripe decoration matching reference */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src="/assets/decorations/lime-stripe.svg"
        alt=""
        aria-hidden="true"
        className="pointer-events-none absolute right-2 bottom-0 h-7 w-auto"
      />
    </footer>
  );
}
