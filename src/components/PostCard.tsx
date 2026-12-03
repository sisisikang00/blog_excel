import Link from "next/link";
import { formatKoreanDate, type PostSummary } from "@/lib/posts";
import { resolveCategoryMeta } from "@/lib/site";

interface PostCardProps {
  post: PostSummary;
}

export function PostCard({ post }: PostCardProps) {
  const catMeta = resolveCategoryMeta(post.category);
  const rawDate = formatKoreanDate(post.created_at).replace(/\.$/, "");

  return (
    <article className="h-full border-2 border-[#111111] bg-[#FFFFFF] transition-colors hover:bg-[#F4F4F4]">
      <Link
        href={`/posts/${encodeURIComponent(post.slug)}`}
        className="flex h-full items-stretch gap-4 p-4"
      >
        {/* Left Square Thumbnail or Category Icon */}
        <div
          className={`flex h-[92px] w-[92px] shrink-0 items-center justify-center overflow-hidden border border-[#111111] sm:h-[104px] sm:w-[104px] ${
            catMeta.accent === "orange" ? "bg-[#FFF0E6]" : "bg-[#EFFFD1]"
          }`}
        >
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
              src={catMeta.icon}
              alt={catMeta.label}
              className="h-14 w-14"
            />
          )}
        </div>

        {/* Right Info: Category Tag + Max 2-line Title + Date */}
        <div className="flex min-w-0 flex-1 flex-col justify-between py-0.5">
          <div>
            <span className="inline-block bg-[#B7FF00] px-2.5 py-0.5 text-xs font-black text-[#111111]">
              {catMeta.label}
            </span>
            <h3 className="mt-2 line-clamp-2 text-[16px] leading-snug font-extrabold tracking-tight text-[#111111] sm:text-[18px]">
              {post.title}
            </h3>
          </div>

          <div className="mt-2.5 flex items-center gap-1.5 text-xs font-bold text-[#666666]">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/assets/icons/calendar.svg"
              alt=""
              aria-hidden="true"
              className="h-3.5 w-3.5 shrink-0"
            />
            <time dateTime={post.created_at}>{rawDate}</time>
          </div>
        </div>
      </Link>
    </article>
  );
}
