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
import { resolveCategoryMeta, SITE_CONFIG } from "@/lib/site";
import { MarkdownRenderer } from "@/components/MarkdownRenderer";
import { LatestPosts } from "@/components/LatestPosts";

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

function extractFaqItems(markdown: string): Array<{ question: string; answer: string }> {
  const items: Array<{ question: string; answer: string }> = [];
  const regex = /\*\*Q\.\s*([^\n*]+)\*\*\s*\r?\n+([^\n#]+(?:\r?\n(?!\*\*Q\.|##)[^\n#]+)*)/g;
  let match: RegExpExecArray | null;
  while ((match = regex.exec(markdown)) !== null) {
    const question = match[1].trim();
    const answer = match[2].replace(/\s+/g, " ").trim();
    if (question && answer) {
      items.push({ question, answer });
    }
  }
  return items;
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
  const displayDate = formatKoreanDate(post.created_at).replace(/\.$/, "");
  const catMeta = resolveCategoryMeta(post.category);
  const canonicalUrl = `${SITE_CONFIG.url}/posts/${encodeURIComponent(post.slug)}`;
  const faqItems = extractFaqItems(post.content);

  const articleJsonLd = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: post.title,
    description: post.excerpt || SITE_CONFIG.description,
    image: post.thumbnail ? [post.thumbnail] : undefined,
    datePublished: post.created_at,
    dateModified: post.updated_at || post.created_at,
    author: {
      "@type": "Organization",
      name: SITE_CONFIG.name,
      url: SITE_CONFIG.url,
    },
    publisher: {
      "@type": "Organization",
      name: SITE_CONFIG.name,
      url: SITE_CONFIG.url,
    },
    mainEntityOfPage: canonicalUrl,
  };

  const faqJsonLd =
    faqItems.length > 0
      ? {
          "@context": "https://schema.org",
          "@type": "FAQPage",
          mainEntity: faqItems.map((item) => ({
            "@type": "Question",
            name: item.question,
            acceptedAnswer: {
              "@type": "Answer",
              text: item.answer,
            },
          })),
        }
      : null;

  return (
    <div className="mx-auto max-w-[1440px] px-5 pt-7 pb-6 md:px-12 lg:px-14">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(articleJsonLd) }}
      />
      {faqJsonLd && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }}
        />
      )}
      {/* Breadcrumb */}
      <nav
        aria-label="현재 위치"
        className="mb-5 flex flex-wrap items-center gap-2 text-xs font-extrabold text-[#666666]"
      >
        <Link href="/" className="hover:text-[#111111]">
          HOME
        </Link>
        <span>/</span>
        <Link
          href={`/category/${encodeURIComponent(catMeta.slug)}`}
          className="hover:text-[#111111]"
        >
          {catMeta.label}
        </Link>
        <span>/</span>
        <span className="line-clamp-1 text-[#111111]">{post.title}</span>
      </nav>

      <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_280px]">
        {/* Main Article Container */}
        <article className="border-2 border-[#111111] bg-[#FFFFFF]">
          <header className="border-b-2 border-[#111111] bg-[#F4F4F4] px-6 py-7 sm:px-10 sm:py-9">
            <div className="flex flex-wrap items-center gap-3 text-xs font-extrabold">
              <Link
                href={`/category/${encodeURIComponent(catMeta.slug)}`}
                className="inline-flex items-center gap-1.5 border-2 border-[#111111] bg-[#B7FF00] px-3 py-1 text-[#111111]"
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={catMeta.icon} alt="" className="h-4 w-4" />
                {catMeta.label}
              </Link>
              <span className="inline-flex items-center gap-1.5 text-[#111111]">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src="/assets/icons/calendar.svg" alt="" className="h-3.5 w-3.5" />
                {displayDate}
              </span>
              <span className="text-[#666666]">약 {readingMinutes}분 읽기</span>
            </div>

            {/* Single H1 */}
            <h1 className="mt-4 text-2xl leading-tight font-black tracking-tight text-[#111111] sm:text-3xl">
              {post.title}
            </h1>

            {post.excerpt && (
              <p className="mt-4 border-l-4 border-[#FF4D00] bg-[#FFFFFF] px-4 py-3 text-sm leading-relaxed font-medium text-[#111111]">
                {post.excerpt}
              </p>
            )}
          </header>

          {/* Mobile TOC */}
          {headings.length > 0 && (
            <div className="border-b-2 border-[#111111] bg-[#EFFFD1] px-6 py-4 lg:hidden">
              <div className="text-xs font-black text-[#111111]">목차</div>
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

          {/* Markdown Body */}
          <div className="px-6 py-8 sm:px-10 sm:py-10">
            <MarkdownRenderer content={post.content} />
          </div>

          <div className="border-t-2 border-[#111111] bg-[#F4F4F4] px-6 py-5 sm:px-10">
            <Link
              href="/"
              className="inline-flex items-center gap-2 border-2 border-[#111111] bg-[#B7FF00] px-4 py-2 text-sm font-black text-[#111111] transition-colors hover:bg-[#111111] hover:text-[#FFFFFF]"
            >
              ← 전체 글 목록으로
            </Link>
          </div>
        </article>

        {/* Sticky Desktop TOC */}
        <aside className="hidden lg:block">
          <div className="sticky top-[188px] space-y-5">
            {headings.length > 0 && (
              <div className="border-2 border-[#111111] bg-[#FFFFFF] p-5">
                <div className="inline-block bg-[#B7FF00] px-2.5 py-0.5 text-xs font-black text-[#111111]">
                  목차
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
          </div>
        </aside>
      </div>

      {relatedPosts.length > 0 && (
        <LatestPosts
          posts={relatedPosts}
          title="관련 글"
          showMoreHref={`/category/${encodeURIComponent(catMeta.slug)}`}
        />
      )}
    </div>
  );
}
