import { NextResponse } from "next/server";
import { SITE_ID } from "@/lib/site";
import { getServerSupabaseClient } from "@/lib/supabase";

export async function POST(request: Request) {
  try {
    const body = (await request.json().catch(() => ({}))) as { path?: unknown };
    const rawPath = typeof body.path === "string" ? body.path.trim() : "/";
    const safePath = rawPath.startsWith("/") ? rawPath.slice(0, 300) : "/";

    const supabase = getServerSupabaseClient();
    if (!supabase) {
      return NextResponse.json({ ok: false }, { status: 200 });
    }

    const { error } = await supabase.from("page_views").insert({
      site_id: SITE_ID,
      path: safePath,
    });

    if (error) {
      console.error("[SheetFix] page_views insert error:", error.message);
      return NextResponse.json({ ok: false }, { status: 200 });
    }

    return NextResponse.json({ ok: true }, { status: 200 });
  } catch {
    return NextResponse.json({ ok: false }, { status: 200 });
  }
}
