import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  estimateReadingMinutes,
  extractH2Headings,
  formatKoreanDate,
  getPublishedPostBySlug,
  getRelatedPosts,
} from "@/lib/posts";
import { getDisplayCategoryMeta, SITE_CONFIG } from "@/lib/site";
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
    return { title: "문서를 찾을 수 없습니다" };
  }

  const canonicalUrl = `${SITE_CONFIG.url}/posts/${encodeURIComponent(post.slug)}`;

  return {
    title: post.title,
    description: post.excerpt || SITE_CONFIG.description,
    alternates: { canonical: canonicalUrl },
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

  const relatedPosts = await getRelatedPosts(post.slug, post.category, 3);
  const headings = extractH2Headings(post.content);
  const readingMinutes = estimateReadingMinutes(post.content);
  const displayDate = formatKoreanDate(post.created_at);
  const catMeta = getDisplayCategoryMeta(post.category);

  return (
    <div className="mx-auto max-w-[1440px] px-5 py-7 sm:px-8 lg:px-14 lg:py-9">
      {/* Breadcrumb */}
      <nav
        aria-label="현재 위치"
        className="mb-5 flex flex-wrap items-center gap-2 text-xs font-bold text-[#555555]"
      >
        <Link href="/" className="hover:text-[#111111] hover:underline">
          HOME
        </Link>
        <span>/</span>
        <Link
          href={`/category/${encodeURIComponent(catMeta.label)}`}
          className="hover:text-[#111111] hover:underline"
        >
          {catMeta.label}
        </Link>
        <span>/</span>
        <span className="line-clamp-1 text-[#111111]">{post.title}</span>
      </nav>

      <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_280px]">
        {/* Main Article Container */}
        <article className="border-2 border-[#111111] bg-white">
          <header className="border-b-2 border-[#111111] bg-white px-6 py-7 sm:px-10 sm:py-9">
            <div className="flex flex-wrap items-center gap-3 text-xs font-extrabold">
              <Link
                href={`/category/${encodeURIComponent(catMeta.label)}`}
                className="inline-block bg-[#B7FF00] px-3 py-1 text-[#111111] hover:bg-[#FF4D00] hover:text-white"
              >
                {catMeta.label}
              </Link>
              <span className="inline-flex items-center gap-1.5 text-[#555555]">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/assets/icons/calendar.svg"
                  alt=""
                  aria-hidden="true"
                  className="h-3.5 w-3.5"
                />
                {displayDate}
              </span>
              <span className="text-[#555555]">약 {readingMinutes}분 읽기</span>
            </div>

            {/* Single H1 per page */}
            <h1 className="mt-4 text-2xl leading-tight font-black tracking-tight text-[#111111] sm:text-3xl lg:text-[34px]">
              {post.title}
            </h1>

            {post.excerpt && (
              <p className="mt-4 border-l-4 border-[#FF4D00] bg-[#F4F4F4] px-4 py-3 text-sm leading-relaxed font-semibold text-[#111111]">
                {post.excerpt}
              </p>
            )}
          </header>

          {/* Mobile TOC */}
          {headings.length > 0 && (
            <div className="border-b-2 border-[#111111] bg-[#F4F4F4] px-6 py-4 lg:hidden">
              <div className="text-xs font-black text-[#111111] uppercase">
                목차 바로가기
              </div>
              <ul className="mt-2 space-y-1.5 text-sm font-bold">
                {headings.map((h) => (
                  <li key={h.id}>
                    <a href={`#${h.id}`} className="text-[#111111] hover:text-[#FF4D00]">
                      {h.text}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Body */}
          <div className="px-6 py-8 sm:px-10 sm:py-10">
            <MarkdownRenderer content={post.content} />
          </div>

          {/* Back link */}
          <div className="border-t-2 border-[#111111] bg-[#F4F4F4] px-6 py-5 sm:px-10">
            <Link
              href="/"
              className="inline-block border-2 border-[#111111] bg-[#B7FF00] px-4 py-2 text-sm font-extrabold text-[#111111] hover:bg-[#FF4D00] hover:text-white"
            >
              ← 최신 글 목록으로 돌아가기
            </Link>
          </div>
        </article>

        {/* Desktop Sticky TOC */}
        <aside className="hidden lg:block">
          <div className="sticky top-6 space-y-5">
            {headings.length > 0 && (
              <div className="border-2 border-[#111111] bg-white p-5">
                <div className="inline-block bg-[#B7FF00] px-2.5 py-0.5 text-xs font-black text-[#111111] uppercase">
                  INDEX
                </div>
                <nav aria-label="글 목차" className="mt-3">
                  <ul className="space-y-2.5 border-l-2 border-[#111111] pl-3 text-[13px] leading-snug font-bold">
                    {headings.map((h) => (
                      <li key={h.id}>
                        <a
                          href={`#${h.id}`}
                          className="block text-[#111111] transition-colors hover:text-[#FF4D00]"
                        >
                          {h.text}
                        </a>
                      </li>
                    ))}
                  </ul>
                </nav>
              </div>
            )}

            <div className="border-2 border-[#111111] bg-[#F4F4F4] p-5">
              <div className="inline-block bg-[#FF4D00] px-2 py-0.5 text-xs font-black text-white">
                SHEETFIX TIP
              </div>
              <p className="mt-2.5 text-xs leading-relaxed font-semibold text-[#111111]">
                수식 오류를 수정하기 전 시트를 복사해 두면 원본 데이터 손실 없이
                안전하게 단계별로 검증할 수 있습니다.
              </p>
            </div>
          </div>
        </aside>
      </div>

      {/* Related Posts */}
      {relatedPosts.length > 0 && (
        <section className="mt-12">
          <div className="mb-4 flex items-center gap-3">
            <span aria-hidden="true" className="inline-block h-7 w-2.5 bg-[#FF4D00]" />
            <h2 className="text-2xl font-black tracking-tight text-[#111111]">
              관련 해결 가이드
            </h2>
          </div>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3 lg:gap-5">
            {relatedPosts.map((rel) => (
              <PostCard key={rel.id} post={rel} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
