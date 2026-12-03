export function HeroBanner() {
  return (
    <section
      aria-label="SheetFix 메인 배너"
      className="relative overflow-hidden border-2 border-[#111111] bg-[#FFFFFF]"
    >
      {/* Right diagonal Lime Green wedge (PC) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 right-0 hidden w-[48%] bg-[#B7FF00] lg:block"
        style={{ clipPath: "polygon(34% 0, 100% 0, 100% 100%, 0% 100%)" }}
      />

      {/* Top-center lime pixel spark decoration */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src="/assets/decorations/pixel-spark.svg"
        alt=""
        aria-hidden="true"
        className="pointer-events-none absolute top-5 left-[48%] hidden h-10 w-10 lg:block"
      />

      {/* Bottom-right white pixel squares inside lime area */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute right-5 bottom-5 hidden lg:block"
      >
        <div className="flex justify-end">
          <span className="h-3.5 w-3.5 bg-[#FFFFFF]" />
        </div>
        <div className="flex justify-end gap-3.5">
          <span className="h-3.5 w-3.5 bg-[#FFFFFF]" />
          <span className="h-3.5 w-3.5 bg-transparent" />
        </div>
        <div className="flex justify-end">
          <span className="mr-7 h-3.5 w-3.5 bg-[#FFFFFF]" />
        </div>
      </div>

      {/* Main 55:45 Split Layout */}
      <div className="relative z-10 grid grid-cols-1 items-center lg:grid-cols-[55%_45%]">
        {/* Left Text Block (55%) */}
        <div className="px-6 py-8 sm:px-10 sm:py-10 lg:px-12 lg:py-11">
          <div className="sf-skew-tag bg-[#B7FF00] px-3.5 py-1">
            <span className="text-xs font-black tracking-wide text-[#111111] italic sm:text-sm">
              EXCEL · GOOGLE SHEETS
            </span>
          </div>

          <h1 className="mt-3.5 text-[30px] leading-[1.18] font-black tracking-tight text-[#111111] sm:text-[42px] lg:text-[48px]">
            <span className="block">엑셀·구글시트</span>
            <span className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1.5">
              <span>막히는 오류,</span>
              <span className="relative inline-block">
                <span className="sf-skew-tag bg-[#FF4D00] px-3.5 py-0.5 text-[#FFFFFF]">
                  <span className="italic">여기서 해결!</span>
                </span>
                {/* Small orange click burst rays above the highlight */}
                <svg
                  aria-hidden="true"
                  viewBox="0 0 40 30"
                  className="pointer-events-none absolute -top-5 -right-5 hidden h-6 w-8 sm:block"
                >
                  <polygon points="4,2 10,0 11,16 5,17" fill="#FF4D00" />
                  <polygon points="18,4 26,0 22,16 16,14" fill="#FF4D00" />
                  <polygon points="28,15 39,12 37,20 27,21" fill="#FF4D00" />
                </svg>
              </span>
            </span>
          </h1>

          <p className="mt-4 truncate text-sm font-bold text-[#111111] sm:text-[17px]">
            함수·오류·설정까지 실무에 바로 쓰는 해결 가이드
          </p>
        </div>

        {/* Right Graphic Block (45%) */}
        <div className="relative flex items-center justify-center bg-[#B7FF00] px-6 py-6 lg:bg-transparent lg:py-4">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/assets/decorations/hero-graphic.svg"
            alt="엑셀 및 구글시트 아이콘과 클릭 커서"
            className="h-auto w-[230px] sm:w-[290px] lg:w-[340px]"
          />
        </div>
      </div>
    </section>
  );
}
