import type { Metadata } from "next";
import Link from "next/link";
import { InfoPage } from "@/components/InfoPage";

export const metadata: Metadata = {
  title: "이용약관",
  description: "SheetFix 이용약관",
};

export default function TermsPage() {
  return (
    <InfoPage title="이용약관">
      <section>
        <h2 className="mb-3 text-xl font-extrabold text-[#111111]">서비스 안내</h2>
        <p>
          SheetFix는 SISIDETAIL이 운영하는 엑셀 및 구글 스프레드시트 관련
          정보 사이트입니다. 별도 회원가입 없이 게시글을 읽을 수 있습니다.
        </p>
      </section>
      <section>
        <h2 className="mb-3 text-xl font-extrabold text-[#111111]">콘텐츠 이용</h2>
        <p>
          게시글은 일반적인 정보 제공을 목적으로 합니다. 프로그램 버전과
          사용 환경에 따라 설명이나 결과가 달라질 수 있으므로 중요한 작업에는
          원본 데이터를 백업하고 직접 확인해 주세요. 사이트 콘텐츠를 무단으로
          복제하거나 재배포하지 말아 주세요.
        </p>
      </section>
      <section>
        <h2 className="mb-3 text-xl font-extrabold text-[#111111]">문의</h2>
        <p>
          사이트 이용 또는 콘텐츠에 관한 문의는{" "}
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
