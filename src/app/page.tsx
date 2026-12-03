import Link from "next/link";
import { FormulaHero } from "@/components/FormulaHero";
import { CategoryTabs } from "@/components/CategoryTabs";
import { PostCard } from "@/components/PostCard";
import { getPublishedPosts } from "@/lib/posts";

export const revalidate = 60;

interface HomePageProps {
  searchParams: Promise<{ q?: string; category?: string }>;
}

export default async function HomePage({ searchParams }: HomePageProps) {
  const params = await searchParams;
  const query = params.q?.trim() || "";
  const category = params.category?.trim() || "전체";

  const [posts, allPosts] = await Promise.all([
    getPublishedPosts({
      category: category !== "전체" ? category : undefined,
      query: query || undefined,
    }),
    query || category !== "전체" ? getPublishedPosts() : Promise.resolve(null),
  ]);

  const totalCount = allPosts ? allPosts.length : posts.length;

  return (
    <>
      <FormulaHero initialQuery={query} totalPosts={totalCount} />

      <section className="mx-auto max-w-6xl px-4 pt-8 sm:px-6">
        <CategoryTabs activeCategory={category} />

        {query && (
          <div className="mt-6 flex items-center justify-between rounded-lg border border-[#c7ddd0] bg-[#eef7f2] px-4 py-3 text-sm">
            <p className="text-slate-700">
              <span className="font-mono font-bold text-[#0b5c2f]">
                &ldquo;{query}&rdquo;
              </span>{" "}
              검색 결과 <strong className="text-slate-900">{posts.length}</strong>건
            </p>
            <Link
              href="/"
              className="text-xs font-bold text-[#107c41] underline underline-offset-4"
            >
              검색 초기화
            </Link>
          </div>
        )}

        {posts.length === 0 ? (
          <div className="mt-10 rounded-2xl border border-dashed border-[#c7ddd0] bg-white px-6 py-16 text-center">
            <div className="mx-auto inline-flex h-12 w-12 items-center justify-center rounded-xl bg-[#eef7f2] font-mono text-sm font-bold text-[#107c41]">
              #N/A
            </div>
            <h2 className="mt-4 text-lg font-bold text-slate-900">
              {query
                ? "일치하는 오류 해결 가이드를 찾지 못했습니다."
                : "아직 발행된 가이드가 없습니다."}
            </h2>
            <p className="mt-2 text-sm text-slate-500">
              {query
                ? "다른 함수명이나 오류 코드(예: VLOOKUP, QUERY, CSV)로 검색해 보세요."
                : "자동 발행 스크립트(npm run auto-post)를 실행하면 첫 번째 시트픽스 가이드가 즉시 공개됩니다."}
            </p>
            {query && (
              <Link
                href="/"
                className="mt-5 inline-flex rounded-lg bg-[#107c41] px-4 py-2 text-sm font-bold text-white transition-colors hover:bg-[#0b5c2f]"
              >
                전체 가이드 보기
              </Link>
            )}
          </div>
        ) : (
          <div className="mt-7 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {posts.map((post) => (
              <PostCard key={post.id} post={post} />
            ))}
          </div>
        )}
      </section>
    </>
  );
}
