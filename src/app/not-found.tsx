import Link from "next/link";

export default function NotFound() {
  return (
    <div className="mx-auto flex max-w-xl flex-col items-center justify-center px-5 py-24 text-center">
      <div className="border-2 border-[#111111] bg-[#FF4D00] px-5 py-2 font-mono text-lg font-black text-[#FFFFFF]">
        #REF! 404
      </div>
      <h1 className="mt-5 text-2xl font-black text-[#111111]">
        요청하신 페이지를 찾을 수 없습니다.
      </h1>
      <p className="mt-2 text-sm font-medium text-[#666666]">
        주소가 변경되었거나 삭제된 문서입니다. 홈에서 다시 검색해 보세요.
      </p>
      <Link
        href="/"
        className="mt-6 inline-flex border-2 border-[#111111] bg-[#B7FF00] px-6 py-3 text-sm font-black text-[#111111] transition-colors hover:bg-[#111111] hover:text-[#FFFFFF]"
      >
        SheetFix 홈으로 이동
      </Link>
    </div>
  );
}
