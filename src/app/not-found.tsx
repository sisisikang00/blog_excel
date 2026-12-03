import Link from "next/link";

export default function NotFound() {
  return (
    <div className="mx-auto flex max-w-xl flex-col items-center justify-center px-5 py-24 text-center">
      <div className="border-2 border-[#111111] bg-[#FF4D00] px-5 py-2 font-mono text-lg font-black text-white">
        #REF! 404
      </div>
      <h1 className="mt-6 text-2xl font-black text-[#111111]">
        요청하신 페이지를 찾을 수 없습니다.
      </h1>
      <p className="mt-2 text-sm font-semibold text-[#555555]">
        주소가 변경되었거나 삭제된 문서입니다. 홈으로 돌아가 다시 확인해 주세요.
      </p>
      <Link
        href="/"
        className="mt-6 inline-block border-2 border-[#111111] bg-[#B7FF00] px-6 py-2.5 text-sm font-black text-[#111111] hover:bg-[#FF4D00] hover:text-white"
      >
        SheetFix 홈으로 이동
      </Link>
    </div>
  );
}
