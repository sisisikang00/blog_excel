export function HeroBanner() {
  return (
    <section
      aria-label="SheetFix 메인 배너"
      className="relative overflow-hidden border-2 border-[#111111] bg-white"
    >
      {/* Right-side bold diagonal Neon Lime wedge (PC & Tablet) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 right-0 hidden w-[56%] bg-[#B7FF00] md:block"
        style={{ clipPath: "polygon(92% 0, 100% 0, 100% 100%, 28% 100%)" }}
      />

      {/* Mobile bottom lime accent strip */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-28 bg-[#B7FF00] md:hidden"
        style={{ clipPath: "polygon(0 45%, 100% 0, 100% 100%, 0 100%)" }}
      />

      {/* Top-center lime pixel spark decoration */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src="/assets/decorations/pixel-spark.svg"
        alt=""
        aria-hidden="true"
        className="pointer-events-none absolute top-5 left-[48%] hidden h-12 w-12 md:block lg:h-14 lg:w-14"
      />

      {/* Bottom-right white pixel squares on the lime wedge */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute right-6 bottom-5 hidden gap-1.5 md:flex"
      >
        <div className="mt-4 h-3.5 w-3.5 bg-white" />
        <div className="mt-2 h-3.5 w-3.5 bg-white" />
        <div className="h-3.5 w-3.5 bg-white" />
      </div>

      {/* 55:45 Split Layout */}
      <div className="relative z-10 grid items-center gap-8 px-6 py-8 sm:px-10 sm:py-10 md:grid-cols-[55%_45%] md:gap-4 lg:px-12 lg:py-11">
        {/* Left 55%: Copy */}
        <div className="min-w-0">
          <div className="sf-skew-badge bg-[#B7FF00] px-4 py-1">
            <span className="text-xs font-black tracking-wider text-[#111111] uppercase italic sm:text-sm lg:text-[16px]">
              EXCEL · GOOGLE SHEETS
            </span>
          </div>

          <h1 className="mt-4 text-[30px] leading-[1.18] font-black tracking-tight text-[#111111] sm:text-[42px] lg:text-[52px]">
            <span className="block">엑셀·구글시트</span>
            <span className="mt-1.5 flex flex-wrap items-center gap-x-2.5 gap-y-2">
              <span>막히는 오류,</span>
              <span className="relative inline-block">
                <span className="sf-skew-badge bg-[#FF4D00] px-3.5 py-0.5 text-white italic sm:px-5">
                  <span>여기서 해결!</span>
                </span>
                {/* Orange click burst at top-right of highlight */}
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/assets/decorations/click-burst.svg"
                  alt=""
                  aria-hidden="true"
                  className="pointer-events-none absolute -top-6 -right-7 hidden h-8 w-10 sm:block"
                />
              </span>
            </span>
          </h1>

          <p className="mt-4 truncate text-sm font-bold tracking-tight text-[#111111] sm:text-base lg:text-[18px]">
            함수·오류·설정까지 실무에 바로 쓰는 해결 가이드
          </p>
        </div>

        {/* Right 45%: Composed Individual SVG Graphics */}
        <div className="relative mx-auto flex h-[170px] w-full max-w-[380px] items-center justify-center sm:h-[210px] lg:h-[240px] lg:max-w-[440px]">
          {/* Excel Icon */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/assets/icons/excel.svg"
            alt="엑셀"
            className="relative z-10 h-28 w-28 -rotate-3 sm:h-36 sm:w-36 lg:h-44 lg:w-44"
          />

          {/* Google Sheets Icon */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/assets/icons/google-sheets.svg"
            alt="구글시트"
            className="relative z-10 -ml-3 h-32 w-32 rotate-6 sm:h-40 sm:w-40 lg:h-48 lg:w-48"
          />

          {/* Click Burst + Cursor Overlay */}
          <div className="pointer-events-none absolute bottom-1 left-[44%] z-20 flex flex-col items-center sm:bottom-2">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/assets/decorations/click-burst.svg"
              alt=""
              aria-hidden="true"
              className="-mb-3 -ml-5 h-9 w-12 sm:h-11 sm:w-14"
            />
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/assets/icons/cursor.svg"
              alt=""
              aria-hidden="true"
              className="h-14 w-14 sm:h-16 sm:w-16 lg:h-20 lg:w-20"
            />
          </div>
        </div>
      </div>
    </section>
  );
}
