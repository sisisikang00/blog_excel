import { resolveDbCategories, SITE_ID } from "@/lib/site";
import { getPublicSupabaseClient, getServerSupabaseClient } from "@/lib/supabase";

export interface BlogPost {
  id: string;
  site_id?: string;
  title: string;
  slug: string;
  excerpt: string | null;
  content: string;
  category: string;
  tags?: string[] | null;
  thumbnail: string | null;
  published: boolean;
  status?: string;
  created_at: string;
  updated_at?: string | null;
}

export interface PostSummary {
  id: string;
  title: string;
  slug: string;
  excerpt: string | null;
  category: string;
  tags?: string[] | null;
  thumbnail: string | null;
  created_at: string;
  updated_at?: string | null;
}

function getReadClient() {
  return getServerSupabaseClient() || getPublicSupabaseClient();
}

export async function getPublishedPosts(options?: {
  category?: string;
  query?: string;
  limit?: number;
}): Promise<PostSummary[]> {
  const supabase = getReadClient();
  if (!supabase) return [];

  let q = supabase
    .from("posts")
    .select("id, title, slug, excerpt, category, tags, thumbnail, created_at, updated_at")
    .eq("site_id", SITE_ID)
    .eq("published", true)
    .order("created_at", { ascending: false });

  if (options?.category && options.category !== "전체") {
    const matched = resolveDbCategories(options.category);
    if (matched.length === 1) {
      q = q.eq("category", matched[0]);
    } else {
      q = q.in("category", matched);
    }
  }

  if (options?.query && options.query.trim()) {
    const term = options.query.trim().replace(/[%_]/g, "");
    if (term) {
      q = q.or(`title.ilike.%${term}%,excerpt.ilike.%${term}%,content.ilike.%${term}%`);
    }
  }

  if (options?.limit) {
    q = q.limit(options.limit);
  }

  const { data, error } = await q;
  if (error || !data) {
    console.warn("[SheetFix] Failed to fetch published posts:", error?.message);
    return [];
  }

  return data as PostSummary[];
}

export async function getPublishedPostBySlug(slug: string): Promise<BlogPost | null> {
  const supabase = getReadClient();
  if (!supabase) return null;

  const decodedSlug = decodeURIComponent(slug);

  const { data, error } = await supabase
    .from("posts")
    .select("*")
    .eq("site_id", SITE_ID)
    .eq("published", true)
    .eq("slug", decodedSlug)
    .maybeSingle();

  if (error || !data) {
    if (error) {
      console.warn("[SheetFix] Failed to fetch post by slug:", error.message);
    }
    return null;
  }

  return data as BlogPost;
}

export async function getRelatedPosts(
  currentSlug: string,
  category: string,
  limit = 3
): Promise<PostSummary[]> {
  const supabase = getReadClient();
  if (!supabase) return [];

  const { data, error } = await supabase
    .from("posts")
    .select("id, title, slug, excerpt, category, tags, thumbnail, created_at, updated_at")
    .eq("site_id", SITE_ID)
    .eq("published", true)
    .eq("category", category)
    .neq("slug", currentSlug)
    .order("created_at", { ascending: false })
    .limit(limit);

  if (error || !data) return [];
  return data as PostSummary[];
}

export async function getAllPublishedPostsForFeed(): Promise<
  Array<{
    title: string;
    slug: string;
    excerpt: string | null;
    category: string;
    created_at: string;
    updated_at?: string | null;
  }>
> {
  const supabase = getReadClient();
  if (!supabase) return [];

  const { data, error } = await supabase
    .from("posts")
    .select("title, slug, excerpt, category, created_at, updated_at")
    .eq("site_id", SITE_ID)
    .eq("published", true)
    .order("created_at", { ascending: false });

  if (error || !data) return [];
  return data;
}

export function formatKoreanDate(dateString: string | null | undefined): string {
  if (!dateString) return "";
  const date = new Date(dateString);
  if (Number.isNaN(date.getTime())) return "";
  const parts = new Intl.DateTimeFormat("ko-KR", {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    timeZone: "Asia/Seoul",
  }).formatToParts(date);
  const y = parts.find((p) => p.type === "year")?.value || "";
  const m = parts.find((p) => p.type === "month")?.value || "";
  const d = parts.find((p) => p.type === "day")?.value || "";
  return `${y}.${m}.${d}`;
}

export function estimateReadingMinutes(content: string): number {
  const plain = content
    .replace(/!\[[^\]]*\]\([^)]*\)/g, "")
    .replace(/[#*`>_~-]/g, "")
    .replace(/\s+/g, "");
  return Math.max(2, Math.round(plain.length / 450));
}

export interface TocHeading {
  id: string;
  text: string;
}

export function extractH2Headings(markdown: string): TocHeading[] {
  const lines = markdown.split(/\r?\n/);
  const headings: TocHeading[] = [];
  for (const line of lines) {
    const match = line.match(/^##\s+(.+?)\s*$/);
    if (match) {
      const text = match[1].trim();
      headings.push({
        id: headingToId(text),
        text,
      });
    }
  }
  return headings;
}

export function headingToId(text: string): string {
  return (
    "sec-" +
    text
      .toLowerCase()
      .replace(/[^\p{L}\p{N}\s-]/gu, "")
      .trim()
      .replace(/\s+/g, "-")
  );
}
