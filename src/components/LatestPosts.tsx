import Link from "next/link";
import type { PostSummary } from "@/lib/posts";
import { PostCard } from "@/components/PostCard";

interface LatestPostsProps {
  posts: PostSummary[];
  title?: string;
  showMoreHref?: string;
  emptyMessage?: string;
}

export function LatestPosts({
  posts,
  title = "최신 글",
  showMoreHref,
  emptyMessage = "아직 등록된 게시글이 없습니다.",
}: LatestPostsProps) {
  return (
    <section aria-label={title} className="mt-8">
      {/* Section Header: Orange vertical bar + Title on left, 더보기 > on right */}
      <div className="flex items-center justify-between pb-4">
        <div className="flex items-center gap-3">
          <span
            aria-hidden="true"
            className="block h-7 w-2 bg-[#FF4D00]"
          />
          <h2 className="text-[22px] leading-none font-black tracking-tight text-[#111111] sm:text-[26px]">
            {title}
          </h2>
        </div>

        {showMoreHref && (
          <Link
            href={showMoreHref}
            className="inline-flex items-center gap-1 text-sm font-extrabold text-[#111111] transition-colors hover:text-[#FF4D00] sm:text-base"
          >
            <span>더보기</span>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/assets/icons/chevron-right.svg"
              alt=""
              aria-hidden="true"
              className="h-3.5 w-3.5"
            />
          </Link>
        )}
      </div>

      {/* Posts Grid: PC 3 cols, Tablet 2 cols, Mobile 1 col */}
      {posts.length === 0 ? (
        <div className="border-2 border-[#111111] bg-[#F4F4F4] px-6 py-14 text-center">
          <p className="text-base font-extrabold text-[#111111]">
            {emptyMessage}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
          {posts.map((post) => (
            <PostCard key={post.id} post={post} />
          ))}
        </div>
      )}
    </section>
  );
}
