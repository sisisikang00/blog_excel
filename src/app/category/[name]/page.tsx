import type { Metadata } from "next";
import { getPublishedPosts } from "@/lib/posts";
import { resolveCategoryMeta, SITE_CONFIG } from "@/lib/site";
import { LatestPosts } from "@/components/LatestPosts";

export const revalidate = 60;

interface CategoryPageProps {
  params: Promise<{ name: string }>;
}

export async function generateMetadata({
  params,
}: CategoryPageProps): Promise<Metadata> {
  const { name } = await params;
  const decoded = decodeURIComponent(name);

  return {
    title: `${decoded} 가이드`,
    description: `${SITE_CONFIG.name} ${decoded} 관련 엑셀·구글시트 오류 해결 가이드`,
  };
}

export default async function CategoryPage({ params }: CategoryPageProps) {
  const { name } = await params;
  const categoryName = decodeURIComponent(name);
  const meta = resolveCategoryMeta(categoryName);
  const posts = await getPublishedPosts({ category: categoryName });

  return (
    <div className="mx-auto max-w-[1440px] px-5 pt-7 pb-6 md:px-12 lg:px-14">
      <section
        className={`flex items-center justify-between border-2 px-6 py-6 sm:px-8 ${
          meta.accent === "orange"
            ? "border-[#FF4D00] bg-[#FFF0E6]"
            : "border-[#111111] bg-[#EFFFD1]"
        }`}
      >
        <div className="flex items-center gap-4">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={meta.icon}
            alt={meta.label}
            className="h-12 w-12 shrink-0"
          />
          <div>
            <span className="inline-block bg-[#111111] px-2.5 py-0.5 text-xs font-extrabold text-[#B7FF00]">
              CATEGORY
            </span>
            <h1 className="mt-1.5 text-2xl font-black tracking-tight text-[#111111] sm:text-3xl">
              {categoryName}
            </h1>
          </div>
        </div>
        <div className="border-2 border-[#111111] bg-[#FFFFFF] px-4 py-2 text-sm font-black text-[#111111]">
          {posts.length}개
        </div>
      </section>

      <LatestPosts
        posts={posts}
        title={`${categoryName} 글 목록`}
        emptyMessage="이 카테고리에 아직 등록된 게시글이 없습니다."
      />
    </div>
  );
}
