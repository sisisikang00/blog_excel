import Link from "next/link";
import { ArrowUpRight, Calendar } from "lucide-react";
import { formatKoreanDate, type PostSummary } from "@/lib/posts";

interface PostCardProps {
  post: PostSummary;
}

export function PostCard({ post }: PostCardProps) {
  const displayDate = formatKoreanDate(post.created_at);

  return (
    <article className="group flex flex-col overflow-hidden rounded-xl border border-[#dce5df] bg-white transition-all duration-200 hover:-translate-y-0.5 hover:border-[#107c41] hover:shadow-md">
      <Link
        href={`/posts/${encodeURIComponent(post.slug)}`}
        className="relative block aspect-[16/9] w-full overflow-hidden bg-[#edf4f0]"
      >
        {post.thumbnail ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={post.thumbnail}
            alt={post.title}
            loading="lazy"
            className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
          />
        ) : (
          <div className="sheet-grid-bg flex h-full w-full flex-col items-center justify-center p-4 text-center">
            <span className="rounded-md bg-[#107c41] px-2.5 py-1 font-mono text-xs font-bold text-white">
              =FIX()
            </span>
            <span className="mt-2 text-xs font-semibold text-slate-500">
              {post.category}
            </span>
          </div>
        )}
        <span className="absolute top-3 left-3 rounded-md bg-slate-900/80 px-2.5 py-1 text-[11px] font-bold text-white backdrop-blur-xs">
          {post.category}
        </span>
      </Link>

      <div className="flex flex-1 flex-col p-5">
        <div className="flex items-center justify-between text-xs text-slate-500">
          <span className="inline-flex items-center gap-1 font-mono">
            <Calendar className="h-3.5 w-3.5 text-[#107c41]" />
            {displayDate}
          </span>
          <span className="inline-flex items-center gap-0.5 font-semibold text-[#107c41] opacity-0 transition-opacity group-hover:opacity-100">
            해결법 보기
            <ArrowUpRight className="h-3.5 w-3.5" />
          </span>
        </div>

        <h2 className="mt-2.5 line-clamp-2 text-lg leading-snug font-extrabold tracking-tight text-slate-900 transition-colors group-hover:text-[#107c41]">
          <Link href={`/posts/${encodeURIComponent(post.slug)}`}>
            {post.title}
          </Link>
        </h2>

        {post.excerpt && (
          <p className="mt-2.5 line-clamp-3 flex-1 text-sm leading-relaxed text-slate-600">
            {post.excerpt}
          </p>
        )}
      </div>
    </article>
  );
}
