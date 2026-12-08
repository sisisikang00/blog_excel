import React from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { headingToId } from "@/lib/posts";
import { normalizeContent } from "@/lib/normalize-content";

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
  const normalized = normalizeContent(stripLeadingH1(content));
  let imageIndex = 0;

  return (
    <div className="sheetfix-prose">
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        components={{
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
            const isFirst = imageIndex === 0;
            imageIndex += 1;
            return (
              <figure className="my-7 border-2 border-[#111111] bg-[#F4F4F4]">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={String(src)}
                  alt={alt || "SheetFix 실무 참고 화면"}
                  width={960}
                  height={540}
                  loading={isFirst ? "eager" : "lazy"}
                  decoding={isFirst ? "sync" : "async"}
                  fetchPriority={isFirst ? "high" : "auto"}
                  className="aspect-[16/9] w-full object-cover"
                />
                {alt && (
                  <figcaption className="border-t-2 border-[#111111] bg-[#FFFFFF] px-4 py-2 text-center text-xs font-bold text-[#111111]">
                    {alt}
                  </figcaption>
                )}
              </figure>
            );
          },
          pre: ({ children }) => (
            <pre className="my-5 overflow-x-auto border-2 border-[#111111] bg-[#F4F4F4] p-4 text-sm leading-7">
              {children}
            </pre>
          ),
          a: ({ href, children }) => {
            const isExternal = href?.startsWith("http");
            return (
              <a
                href={href}
                target={isExternal ? "_blank" : undefined}
                rel={isExternal ? "noopener noreferrer" : undefined}
                className="font-extrabold text-[#FF4D00] underline decoration-2 underline-offset-4 hover:bg-[#B7FF00] hover:text-[#111111]"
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
