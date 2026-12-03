import type { Metadata } from "next";
import Link from "next/link";
import { CategoryTabs } from "@/components/CategoryTabs";
import { PostCard } from "@/components/PostCard";
import { getPublishedPosts } from "@/lib/posts";
import { SITE_CONFIG } from "@/lib/site";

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
    title: `${decoded} 가이드 모음`,
    description: `${SITE_CONFIG.fullName}의 ${decoded} 관련 엑셀·구글 스프레드시트 오류 해결 및 실무 가이드를 모아봅니다.`,
  };
}

export default async function CategoryPage({ params }: CategoryPageProps) {
  const { name } = await params;
  const categoryName = decodeURIComponent(name);
  const posts = await getPublishedPosts({ category: categoryName });

  return (
    <div>
      <section className="sheet-grid-bg border-b border-[#dce5df]">
        <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
          <span className="inline-flex rounded-md bg-[#107c41] px-2.5 py-1 font-mono text-xs font-bold text-white">
            CATEGORY
          </span>
          <h1 className="mt-3 text-3xl font-extrabold tracking-tight text-slate-900">
            {categoryName}
          </h1>
          <p className="mt-2 text-sm text-slate-600">
            총 <strong>{posts.length}</strong>개의 실무 해결 가이드가 등록되어
            있습니다.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 pt-8 sm:px-6">
        <CategoryTabs activeCategory={categoryName} />

        {posts.length === 0 ? (
          <div className="mt-10 rounded-2xl border border-dashed border-[#c7ddd0] bg-white px-6 py-16 text-center">
            <p className="text-base font-bold text-slate-800">
              이 카테고리에 아직 발행된 글이 없습니다.
            </p>
            <Link
              href="/"
              className="mt-4 inline-flex rounded-lg bg-[#107c41] px-4 py-2 text-sm font-bold text-white hover:bg-[#0b5c2f]"
            >
              전체 가이드 보기
            </Link>
          </div>
        ) : (
          <div className="mt-7 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {posts.map((post) => (
              <PostCard key={post.id} post={post} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
