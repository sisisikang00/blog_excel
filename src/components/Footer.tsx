import Link from "next/link";
import { AdminLoginTrigger } from "@/components/AdminLoginTrigger";

const footerLinks = [
  { href: "/about", label: "소개" },
  { href: "/privacy", label: "개인정보처리방침" },
  { href: "/terms", label: "이용약관" },
  { href: "/contact", label: "문의하기" },
];

export function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className="mt-14 border-t-2 border-[#111111] bg-[#FFFFFF]">
      <div className="mx-auto max-w-[1440px] px-5 py-6 md:px-12 lg:px-14">
        <nav aria-label="푸터 메뉴" className="flex flex-wrap items-center gap-x-3 gap-y-2 text-sm text-[#555555]">
          {footerLinks.map((link, index) => (
            <span key={link.href} className="inline-flex items-center gap-3">
              {index > 0 && <span aria-hidden="true" className="text-[#AAAAAA]">|</span>}
              <Link href={link.href} className="hover:text-[#111111] hover:underline">
                {link.label}
              </Link>
            </span>
          ))}
        </nav>

        <div className="mt-6 flex flex-wrap items-end justify-between gap-4 border-t border-[#E5E5E5] pt-5">
          <div className="text-sm leading-relaxed text-[#666666]">
            <p>SheetFix 운영: SISIDETAIL</p>
            <p>© {year} SISIDETAIL. All rights reserved.</p>
          </div>
          <div className="flex items-center gap-3">
            <AdminLoginTrigger />
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/assets/decorations/lime-stripe.svg"
              alt=""
              aria-hidden="true"
              className="h-5 w-auto"
            />
          </div>
        </div>
      </div>
      <div className="h-2 w-full bg-[#FF4D00]" />
    </footer>
  );
}
