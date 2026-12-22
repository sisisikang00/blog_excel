import type { Metadata } from "next";
import { InfoPage } from "@/components/InfoPage";

export const metadata: Metadata = {
  title: "문의하기",
  description: "SISIDETAIL SheetFix 문의처",
};

export default function ContactPage() {
  // 문의 메일 주소는 코드에 적지 않고 환경변수(NEXT_PUBLIC_CONTACT_EMAIL)로 넣습니다.
  const email = process.env.NEXT_PUBLIC_CONTACT_EMAIL || "";

  return (
    <InfoPage title="문의하기">
      <p>SheetFix의 콘텐츠, 사이트 이용, 개인정보 처리에 관한 문의는 아래 주소로 보내주세요.</p>
      {email ? (
        <a
          href={`mailto:${email}`}
          className="inline-block border-b-2 border-[#FF4D00] pb-1 text-lg font-bold text-[#111111] hover:text-[#FF4D00]"
        >
          {email}
        </a>
      ) : (
        <p className="text-[#666666]">문의 메일 주소를 준비하고 있습니다.</p>
      )}
      <p className="text-sm text-[#666666]">운영: SISIDETAIL</p>
    </InfoPage>
  );
}
