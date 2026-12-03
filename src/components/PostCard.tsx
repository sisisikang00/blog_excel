import Link from "next/link";
import { formatKoreanDate, type PostSummary } from "@/lib/posts";
import { getDisplayCategoryMeta } from "@/lib/site";

interface PostCardProps {
  post: PostSummary;
}

export function PostCard({ post }: PostCardProps) {
  const displayDate = formatKoreanDate(post.created_at);
  const meta = getDisplayCategoryMeta(post.category);

  return (
    <article className="group h-full border-2 border-[#111111] bg-white transition-colors hover:bg-[#F4F4F4]">
      <Link
        href={`/posts/${encodeURIComponent(post.slug)}`}
        className="flex h-full items-stretch gap-4 p-4"
      >
        {/* Left Square Thumbnail or Category Icon */}
        <div className="flex h-[92px] w-[92px] shrink-0 items-center justify-center overflow-hidden border border-[#111111]/15 bg-[#F4F4F4] sm:h-[108px] sm:w-[108px]">
          {post.thumbnail ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={post.thumbnail}
              alt={post.title}
              loading="lazy"
              className="h-full w-full object-cover"
            />
          ) : (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={meta.icon}
              alt={meta.label}
              className="h-14 w-14 sm:h-16 sm:w-16"
            />
          )}
        </div>

        {/* Right Info Stack: Category Tag -> 2-line Title -> Date */}
        <div className="flex min-w-0 flex-1 flex-col justify-between">
          <div>
            <span className="inline-block bg-[#B7FF00] px-2.5 py-0.5 text-xs font-extrabold text-[#111111]">
              {meta.label}
            </span>

            <h3 className="mt-2 line-clamp-2 text-[16px] leading-snug font-extrabold tracking-tight text-[#111111] group-hover:underline sm:text-[18px]">
              {post.title}
            </h3>
          </div>

          <div className="mt-3 flex items-center gap-1.5 text-xs font-semibold text-[#555555]">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/assets/icons/calendar.svg"
              alt=""
              aria-hidden="true"
              className="h-3.5 w-3.5 shrink-0"
            />
            <time dateTime={post.created_at}>{displayDate}</time>
          </div>
        </div>
      </Link>
    </article>
  );
}
