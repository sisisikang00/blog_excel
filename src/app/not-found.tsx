import Link from "next/link";

export default function NotFound() {
  return (
    <div className="mx-auto flex max-w-xl flex-col items-center justify-center px-4 py-24 text-center">
      <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-2 font-mono text-lg font-extrabold text-red-700">
        #REF! 404
      </div>
      <h1 className="mt-5 text-2xl font-extrabold text-slate-900">
        요청하신 셀(페이지)을 찾을 수 없습니다.
      </h1>
      <p className="mt-2 text-sm text-slate-600">
        주소가 변경되었거나 삭제된 문서입니다. 홈에서 필요한 오류 해결 가이드를
        검색해 보세요.
      </p>
      <Link
        href="/"
        className="mt-6 inline-flex rounded-lg bg-[#107c41] px-5 py-2.5 text-sm font-bold text-white transition-colors hover:bg-[#0b5c2f]"
      >
        시트픽스 홈으로 이동
      </Link>
    </div>
  );
}
