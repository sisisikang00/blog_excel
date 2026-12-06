import type { Metadata } from "next";
import { InfoPage } from "@/components/InfoPage";

export const metadata: Metadata = {
  title: "소개",
  description: "SISIDETAIL이 운영하는 SheetFix 소개",
};

export default function AboutPage() {
  return (
    <InfoPage title="소개">
      <section>
        <h2 className="mb-3 text-xl font-extrabold text-[#111111]">SheetFix는</h2>
        <p>
          엑셀과 구글 스프레드시트를 사용하면서 만나는 오류와 함수 사용법을
          이해하기 쉽게 정리하는 정보 사이트입니다. 실제 작업에 적용할 수 있는
          해결 순서와 주의할 점을 중심으로 글을 작성합니다.
        </p>
      </section>
      <section>
        <h2 className="mb-3 text-xl font-extrabold text-[#111111]">운영자</h2>
        <p>SheetFix는 SISIDETAIL이 운영합니다.</p>
      </section>
    </InfoPage>
  );
}
