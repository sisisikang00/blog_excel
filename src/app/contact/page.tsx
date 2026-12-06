import type { Metadata } from "next";
import { InfoPage } from "@/components/InfoPage";

export const metadata: Metadata = {
  title: "문의하기",
  description: "SISIDETAIL SheetFix 문의처",
};

export default function ContactPage() {
  return (
    <InfoPage title="문의하기">
      <p>SheetFix의 콘텐츠, 사이트 이용, 개인정보 처리에 관한 문의는 아래 주소로 보내주세요.</p>
      <a
        href="mailto:skygod15444@gmail.com"
        className="inline-block border-b-2 border-[#FF4D00] pb-1 text-lg font-bold text-[#111111] hover:text-[#FF4D00]"
      >
        skygod15444@gmail.com
      </a>
      <p className="text-sm text-[#666666]">운영: SISIDETAIL</p>
    </InfoPage>
  );
}
