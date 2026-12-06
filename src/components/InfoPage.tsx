import type { ReactNode } from "react";

interface InfoPageProps {
  title: string;
  children: ReactNode;
}

export function InfoPage({ title, children }: InfoPageProps) {
  return (
    <div className="mx-auto max-w-[900px] px-5 py-12 md:px-12 md:py-20">
      <p className="mb-3 text-sm font-extrabold uppercase tracking-[0.16em] text-[#FF4D00]">
        SISIDETAIL · SheetFix
      </p>
      <h1 className="border-b-4 border-[#111111] pb-5 text-3xl font-black tracking-tight text-[#111111] md:text-4xl">
        {title}
      </h1>
      <div className="space-y-8 pt-8 text-[15px] leading-8 text-[#333333] md:text-base">
        {children}
      </div>
    </div>
  );
}
