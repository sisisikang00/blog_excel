import type { Metadata } from "next";
import { LatestPosts } from "@/components/LatestPosts";
import { getPublishedPosts } from "@/lib/posts";
import { NAV_CATEGORIES, SITE_CONFIG } from "@/lib/site";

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
    description: `${SITE_CONFIG.fullName}의 ${decoded} 관련 엑셀·구글시트 오류 해결 및 실무 가이드를 모아봅니다.`,
  };
}

export default async function CategoryPage({ params }: CategoryPageProps) {
  const { name } = await params;
  const categoryName = decodeURIComponent(name);
  const posts = await getPublishedPosts({ category: categoryName });
  const navMeta = NAV_CATEGORIES.find(
    (c) => c.label === categoryName || c.slug === categoryName
  );

  return (
    <div className="mx-auto max-w-[1440px] px-5 pt-7 pb-8 sm:px-8 lg:px-14">
      <section className="border-2 border-[#111111] bg-white px-6 py-7 sm:px-8">
        <div className="flex items-center gap-3.5">
          {navMeta && (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={navMeta.cardIcon}
              alt=""
              aria-hidden="true"
              className="h-10 w-10 shrink-0"
            />
          )}
          <div>
            <span className="inline-block bg-[#B7FF00] px-2.5 py-0.5 text-xs font-black text-[#111111] uppercase">
              CATEGORY
            </span>
            <h1 className="mt-1 text-2xl font-black tracking-tight text-[#111111] sm:text-3xl">
              {categoryName}
            </h1>
          </div>
        </div>
        <p className="mt-3 text-sm font-semibold text-[#555555]">
          총 <strong className="text-[#111111]">{posts.length}</strong>개의 해결 가이드가 등록되어 있습니다.
        </p>
      </section>

      <LatestPosts
        posts={posts}
        title={`${categoryName} 최신 글`}
        showMoreHref=""
      />
    </div>
  );
}
