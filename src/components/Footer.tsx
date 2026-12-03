import { AdminLoginTrigger } from "@/components/AdminLoginTrigger";

export function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className="mt-14 bg-[#FFFFFF]">
      <div className="mx-auto flex max-w-[1440px] items-center justify-between px-5 py-5 md:px-12 lg:px-14">
        <p className="text-xs font-bold text-[#666666]">
          © {year} SheetFix. All rights reserved.
        </p>

        <div className="flex items-center gap-3">
          <AdminLoginTrigger />
          {/* Bottom-right lime diagonal stripe accent matching reference */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/assets/decorations/lime-stripe.svg"
            alt=""
            aria-hidden="true"
            className="h-5 w-auto"
          />
        </div>
      </div>
      {/* Bottom neon orange strip matching reference */}
      <div className="h-2 w-full bg-[#FF4D00]" />
    </footer>
  );
}
