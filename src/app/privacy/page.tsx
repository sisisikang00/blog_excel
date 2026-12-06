import type { Metadata } from "next";
import Link from "next/link";
import { InfoPage } from "@/components/InfoPage";

export const metadata: Metadata = {
  title: "개인정보처리방침",
  description: "SheetFix 개인정보처리방침",
};

export default function PrivacyPage() {
  return (
    <InfoPage title="개인정보처리방침">
      <p>SISIDETAIL은 SheetFix 방문자의 정보를 다음과 같이 처리합니다.</p>
      <section>
        <h2 className="mb-3 text-xl font-extrabold text-[#111111]">수집 항목과 목적</h2>
        <p>
          사이트 이용 현황을 확인하기 위해 방문한 페이지 경로와 방문 시각을
          기록합니다. 같은 페이지의 중복 집계를 줄이기 위해 브라우저의 세션
          저장소에 마지막 기록 시각을 일시적으로 저장합니다. 일반 방문자에게
          회원가입이나 개인정보 입력을 요구하지 않습니다.
        </p>
      </section>
      <section>
        <h2 className="mb-3 text-xl font-extrabold text-[#111111]">서비스 제공업체</h2>
        <p>
          웹사이트는 Vercel을 통해 제공되며, 게시글과 방문 통계 데이터는
          Supabase에 저장됩니다. 각 서비스의 운영 과정에서 접속 정보가 처리될
          수 있습니다.
        </p>
      </section>
      <section>
        <h2 className="mb-3 text-xl font-extrabold text-[#111111]">문의</h2>
        <p>
          개인정보 처리에 관한 문의나 삭제 요청은{" "}
          <Link href="/contact" className="font-bold text-[#111111] underline underline-offset-4">
            문의하기
          </Link>
          를 이용해 주세요.
        </p>
      </section>
      <p className="text-sm text-[#666666]">시행일: 2026년 12월 6일</p>
    </InfoPage>
  );
}
