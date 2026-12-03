import Link from "next/link";
import { HeroBanner } from "@/components/HeroBanner";
import { CategoryShortcut } from "@/components/CategoryShortcut";
import { LatestPosts } from "@/components/LatestPosts";
import { getPublishedPosts } from "@/lib/posts";

export const revalidate = 60;

interface HomePageProps {
  searchParams: Promise<{ q?: string; all?: string }>;
}

export default async function HomePage({ searchParams }: HomePageProps) {
  const params = await searchParams;
  const query = params.q?.trim() || "";
  const showAll = params.all === "1";

  const posts = await getPublishedPosts({
    query: query || undefined,
    limit: query || showAll ? undefined : 9,
  });

  return (
    <div className="mx-auto max-w-[1440px] px-5 pt-7 pb-6 md:px-12 lg:px-14">
      {!query && (
        <>
          <HeroBanner />
          <CategoryShortcut />
        </>
      )}

      {query && (
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3 border-2 border-[#111111] bg-[#B7FF00] px-5 py-3.5">
          <p className="text-sm font-extrabold text-[#111111] sm:text-base">
            &ldquo;{query}&rdquo; 검색 결과 ({posts.length}건)
          </p>
          <Link
            href="/"
            className="border-2 border-[#111111] bg-[#FFFFFF] px-3.5 py-1.5 text-xs font-extrabold text-[#111111] hover:bg-[#111111] hover:text-[#FFFFFF]"
          >
            전체 보기
          </Link>
        </div>
      )}

      <LatestPosts
        posts={posts}
        title={query ? "검색 결과" : "최신 글"}
        showMoreHref={!query && !showAll ? "/?all=1" : undefined}
        emptyMessage={
          query
            ? "검색어와 일치하는 게시글이 없습니다."
            : "아직 등록된 게시글이 없습니다."
        }
      />
    </div>
  );
}
