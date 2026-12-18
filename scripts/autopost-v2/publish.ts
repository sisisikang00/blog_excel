// 실제 발행. PUBLISH=1 일 때만 부른다.
import fs from "node:fs";
import path from "node:path";
import { createClient } from "@supabase/supabase-js";

export interface PublishInput {
  slug: string;
  title: string;
  excerpt: string;
  category: string;
  tags: string[];
  /** {{img:fig1}} / {{file}} 자리가 남아 있는 본문 */
  contentTemplate: string;
  images: { id: string; file: string }[];
  exampleFile: string;
  exampleFileName: string;
}

export async function publish(input: PublishInput): Promise<string> {
  // 이중 안전장치: PUBLISH=1 이 아니면 어떤 경우에도 올리지 않는다
  if (process.env.PUBLISH !== "1") throw new Error("PUBLISH=1 이 아니어서 발행하지 않아요");
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  const siteId = process.env.NEXT_PUBLIC_SITE_ID || "sheet-fix";
  const bucket = process.env.SUPABASE_STORAGE_BUCKET || "blog-images";
  if (!url || !key) throw new Error("Supabase 주소나 키가 없어요");
  const sb = createClient(url, key, { auth: { persistSession: false } });

  const { data: dup } = await sb.from("posts").select("id").eq("slug", input.slug).maybeSingle();
  if (dup) throw new Error(`같은 주소의 글이 이미 있어요: ${input.slug}`);

  const publicUrl = (p: string) => sb.storage.from(bucket).getPublicUrl(p).data.publicUrl;
  let content = input.contentTemplate;
  let thumbnail = "";
  for (const img of input.images) {
    const p = `${siteId}/${input.slug}/${img.id}.png`;
    const { error } = await sb.storage.from(bucket).upload(p, fs.readFileSync(img.file), { contentType: "image/png", upsert: false });
    if (error) throw new Error(`그림 올리기 실패(${img.id}): ${error.message}`);
    content = content.replaceAll(`{{img:${img.id}}}`, publicUrl(p));
    if (!thumbnail) thumbnail = publicUrl(p);
  }
  const fp = `${siteId}/${input.slug}/${path.basename(input.exampleFile)}`;
  const { error: fileErr } = await sb.storage.from(bucket).upload(fp, fs.readFileSync(input.exampleFile), {
    contentType: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
    upsert: false,
  });
  if (fileErr) throw new Error(`예제 파일 올리기 실패: ${fileErr.message}`);
  content = content.replaceAll("{{file}}", publicUrl(fp));

  const now = new Date().toISOString();
  const { error } = await sb.from("posts").insert({
    slug: input.slug,
    title: input.title,
    excerpt: input.excerpt,
    content,
    thumbnail,
    category: input.category,
    tags: input.tags,
    published: true,
    status: "published",
    site_id: siteId,
    created_at: now,
    updated_at: now,
  });
  if (error) throw new Error(`글 저장 실패: ${error.message}`);
  return input.slug;
}

/** 최근 발행 글 제목 (중복 주제 피하기용). 키가 없으면 빈 목록 */
export async function recentTitles(limit = 40): Promise<string[]> {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) {
    // 시험 실행용: 키 없이 돌릴 때 제목 목록 파일을 읽는다
    const f = process.env.RECENT_TITLES_FILE;
    return f && fs.existsSync(f) ? (JSON.parse(fs.readFileSync(f, "utf8")) as string[]) : [];
  }
  const sb = createClient(url, key, { auth: { persistSession: false } });
  const { data } = await sb
    .from("posts")
    .select("title")
    .eq("site_id", process.env.NEXT_PUBLIC_SITE_ID || "sheet-fix")
    .order("created_at", { ascending: false })
    .limit(limit);
  return (data ?? []).map((r: { title: string }) => r.title);
}
