import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Calendar, Clock, FolderOpen, List } from "lucide-react";
import {
  estimateReadingMinutes,
  extractH2Headings,
  formatKoreanDate,
  getPublishedPostBySlug,
  getRelatedPosts,
} from "@/lib/posts";
import { SITE_CONFIG } from "@/lib/site";
import { MarkdownRenderer } from "@/components/MarkdownRenderer";
import { PostCard } from "@/components/PostCard";

export const revalidate = 60;

interface PostPageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({
  params,
}: PostPageProps): Promise<Metadata> {
  const { slug } = await params;
  const post = await getPublishedPostBySlug(slug);

  if (!post) {
    return {
      title: "문서를 찾을 수 없습니다",
    };
  }

  const canonicalUrl = `${SITE_CONFIG.url}/posts/${encodeURIComponent(post.slug)}`;

  return {
    title: post.title,
    description: post.excerpt || SITE_CONFIG.description,
    alternates: {
      canonical: canonicalUrl,
    },
    openGraph: {
      type: "article",
      url: canonicalUrl,
      title: post.title,
      description: post.excerpt || SITE_CONFIG.description,
      publishedTime: post.created_at,
      images: post.thumbnail ? [{ url: post.thumbnail, alt: post.title }] : undefined,
    },
    twitter: {
      card: "summary_large_image",
      title: post.title,
      description: post.excerpt || SITE_CONFIG.description,
      images: post.thumbnail ? [post.thumbnail] : undefined,
    },
  };
}

export default async function PostDetailPage({ params }: PostPageProps) {
  const { slug } = await params;
  const post = await getPublishedPostBySlug(slug);

  if (!post) {
    notFound();
  }

  const [relatedPosts] = await Promise.all([
    getRelatedPosts(post.slug, post.category, 3),
  ]);

  const headings = extractH2Headings(post.content);
  const readingMinutes = estimateReadingMinutes(post.content);
  const displayDate = formatKoreanDate(post.created_at);

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-10">
      {/* Breadcrumb */}
      <nav
        aria-label="현재 위치"
        className="mb-6 flex flex-wrap items-center gap-2 text-xs font-medium text-slate-500"
      >
        <Link href="/" className="hover:text-[#107c41]">
          홈
        </Link>
        <span>/</span>
        <Link
          href={`/category/${encodeURIComponent(post.category)}`}
          className="hover:text-[#107c41]"
        >
          {post.category}
        </Link>
        <span>/</span>
        <span className="line-clamp-1 text-slate-700">{post.title}</span>
      </nav>

      <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_260px]">
        {/* Main Article Card */}
        <article className="overflow-hidden rounded-2xl border border-[#dce5df] bg-white shadow-2xs">
          <header className="sheet-grid-bg border-b border-[#dce5df] px-6 py-7 sm:px-10 sm:py-9">
            <div className="flex flex-wrap items-center gap-2.5 text-xs">
              <Link
                href={`/category/${encodeURIComponent(post.category)}`}
                className="inline-flex items-center gap-1 rounded-md bg-[#107c41] px-2.5 py-1 font-bold text-white transition-colors hover:bg-[#0b5c2f]"
              >
                <FolderOpen className="h-3.5 w-3.5" />
                {post.category}
              </Link>
              <span className="inline-flex items-center gap-1 font-mono text-slate-600">
                <Calendar className="h-3.5 w-3.5 text-[#107c41]" />
                {displayDate}
              </span>
              <span className="inline-flex items-center gap-1 font-mono text-slate-600">
                <Clock className="h-3.5 w-3.5 text-[#107c41]" />
                약 {readingMinutes}분 읽기
              </span>
            </div>

            {/* Single H1 per page */}
            <h1 className="mt-4 text-2xl leading-tight font-extrabold tracking-tight text-slate-900 sm:text-3xl">
              {post.title}
            </h1>

            {post.excerpt && (
              <p className="mt-4 rounded-xl border border-[#cde3d5] bg-white/90 px-4 py-3 text-sm leading-relaxed text-slate-700">
                {post.excerpt}
              </p>
            )}
          </header>

          {/* Mobile TOC */}
          {headings.length > 0 && (
            <div className="border-b border-[#e5ede8] bg-[#f8fbf9] px-6 py-4 lg:hidden">
              <div className="flex items-center gap-1.5 text-xs font-bold text-[#0b5c2f]">
                <List className="h-3.5 w-3.5" />
                목차 바로가기
              </div>
              <ul className="mt-2 space-y-1.5 text-sm">
                {headings.map((h) => (
                  <li key={h.id}>
                    <a
                      href={`#${h.id}`}
                      className="text-slate-700 hover:text-[#107c41]"
                    >
                      {h.text}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Article Body */}
          <div className="px-6 py-8 sm:px-10 sm:py-10">
            <MarkdownRenderer content={post.content} />
          </div>

          {/* Back to list */}
          <div className="border-t border-[#e5ede8] bg-[#f8fbf9] px-6 py-5 sm:px-10">
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 text-sm font-bold text-[#107c41] hover:text-[#0b5c2f]"
            >
              <ArrowLeft className="h-4 w-4" />
              전체 오류 해결 목록으로 돌아가기
            </Link>
          </div>
        </article>

        {/* Desktop Sticky TOC Sidebar */}
        <aside className="hidden lg:block">
          <div className="sticky top-24 space-y-5">
            {headings.length > 0 && (
              <div className="rounded-xl border border-[#dce5df] bg-white p-5">
                <div className="flex items-center gap-1.5 font-mono text-xs font-bold tracking-wide text-[#107c41] uppercase">
                  <List className="h-3.5 w-3.5" />
                  On This Sheet
                </div>
                <nav aria-label="글 목차" className="mt-3">
                  <ul className="space-y-2 border-l-2 border-[#e2ebe5] pl-3 text-[13px] leading-snug">
                    {headings.map((h) => (
                      <li key={h.id}>
                        <a
                          href={`#${h.id}`}
                          className="block text-slate-600 transition-colors hover:font-semibold hover:text-[#107c41]"
                        >
                          {h.text}
                        </a>
                      </li>
                    ))}
                  </ul>
                </nav>
              </div>
            )}

            <div className="rounded-xl border border-[#cde3d5] bg-[#f0f9f4] p-5">
              <div className="font-mono text-xs font-bold text-[#0b5c2f]">
                SheetFix Tip
              </div>
              <p className="mt-2 text-xs leading-relaxed text-slate-700">
                수식 오류를 점검할 때는 원본 시트를 복사해 둔 뒤 단계별로
                적용하면 데이터 손실 없이 안전하게 복구할 수 있습니다.
              </p>
            </div>
          </div>
        </aside>
      </div>

      {/* Related Posts */}
      {relatedPosts.length > 0 && (
        <section className="mt-14">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-extrabold tracking-tight text-slate-900">
              같은 카테고리의 오류 해결 가이드
            </h2>
            <Link
              href={`/category/${encodeURIComponent(post.category)}`}
              className="text-sm font-bold text-[#107c41] hover:underline"
            >
              더 보기
            </Link>
          </div>
          <div className="mt-5 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {relatedPosts.map((rel) => (
              <PostCard key={rel.id} post={rel} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
