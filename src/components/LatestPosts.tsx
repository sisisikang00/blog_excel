import Link from "next/link";
import type { PostSummary } from "@/lib/posts";
import { PostCard } from "@/components/PostCard";

interface LatestPostsProps {
  posts: PostSummary[];
  title?: string;
  showMoreHref?: string;
  query?: string;
}

export function LatestPosts({
  posts,
  title = "최신 글",
  showMoreHref = "/category/%EC%97%91%EC%85%80",
  query,
}: LatestPostsProps) {
  return (
    <section aria-label={title} className="mt-9">
      {/* Section Header */}
      <div className="mb-4 flex items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <span
            aria-hidden="true"
            className="inline-block h-7 w-2.5 shrink-0 bg-[#FF4D00]"
          />
          <h2 className="text-2xl font-black tracking-tight text-[#111111] lg:text-[26px]">
            {title}
          </h2>
        </div>

        {showMoreHref && !query && (
          <Link
            href={showMoreHref}
            className="inline-flex items-center gap-1 text-sm font-extrabold text-[#111111] transition-colors hover:text-[#FF4D00] sm:text-base"
          >
            <span>더보기</span>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/assets/icons/arrow-right.svg"
              alt=""
              aria-hidden="true"
              className="h-4 w-4"
            />
          </Link>
        )}
      </div>

      {/* Real Published Posts Grid (PC 3 cols / Tablet 2 cols / Mobile 1 col) */}
      {posts.length === 0 ? (
        <div className="border-2 border-[#111111] bg-[#F4F4F4] px-6 py-12 text-center">
          <p className="text-base font-extrabold text-[#111111]">
            {query
              ? `"${query}" 검색 결과가 없습니다.`
              : "아직 등록된 게시글이 없습니다."}
          </p>
          {query && (
            <Link
              href="/"
              className="mt-4 inline-block border-2 border-[#111111] bg-[#B7FF00] px-5 py-2 text-sm font-extrabold text-[#111111] hover:bg-[#FF4D00] hover:text-white"
            >
              전체 글 보기
            </Link>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3 lg:gap-5">
          {posts.map((post) => (
            <PostCard key={post.id} post={post} />
          ))}
        </div>
      )}
    </section>
  );
}
