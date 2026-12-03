import React from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { headingToId } from "@/lib/posts";

interface MarkdownRendererProps {
  content: string;
}

function stripLeadingH1(markdown: string): string {
  return markdown.replace(/^\s*#\s+[^\r\n]+\r?\n+/, "");
}

function extractText(node: React.ReactNode): string {
  if (typeof node === "string" || typeof node === "number") {
    return String(node);
  }
  if (Array.isArray(node)) {
    return node.map(extractText).join("");
  }
  if (React.isValidElement<{ children?: React.ReactNode }>(node)) {
    return extractText(node.props.children);
  }
  return "";
}

export function MarkdownRenderer({ content }: MarkdownRendererProps) {
  const normalized = stripLeadingH1(content);

  return (
    <div className="sheetfix-prose">
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        components={{
          // Never emit a second H1 inside the article body
          h1: ({ children }) => {
            const text = extractText(children);
            return <h2 id={headingToId(text)}>{children}</h2>;
          },
          h2: ({ children }) => {
            const text = extractText(children);
            return <h2 id={headingToId(text)}>{children}</h2>;
          },
          img: ({ src, alt }) => {
            if (!src) return null;
            return (
              <figure className="my-7 overflow-hidden rounded-xl border border-[#dce5df] bg-[#f8fbf9]">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={String(src)}
                  alt={alt || "시트픽스 실무 참고 이미지"}
                  loading="lazy"
                  className="w-full object-cover"
                />
                {alt && (
                  <figcaption className="border-t border-[#e5ede8] px-4 py-2.5 text-center text-xs font-medium text-slate-500">
                    {alt}
                  </figcaption>
                )}
              </figure>
            );
          },
          a: ({ href, children }) => {
            const isExternal = href?.startsWith("http");
            return (
              <a
                href={href}
                target={isExternal ? "_blank" : undefined}
                rel={isExternal ? "noopener noreferrer" : undefined}
                className="font-semibold text-[#107c41] underline decoration-[#9ed3b5] underline-offset-4 transition-colors hover:text-[#0b5c2f]"
              >
                {children}
              </a>
            );
          },
        }}
      >
        {normalized}
      </ReactMarkdown>
    </div>
  );
}
