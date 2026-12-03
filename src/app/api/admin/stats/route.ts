import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { SITE_ID } from "@/lib/site";
import { getPublicSupabaseClient, getServerSupabaseClient } from "@/lib/supabase";

const ADMIN_EMAIL = (
  process.env.ADMIN_EMAIL || "skygod154@naver.com"
).toLowerCase();

function safeCompare(a: string, b: string): boolean {
  const bufA = Buffer.from(a);
  const bufB = Buffer.from(b);
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

async function isAuthorizedAdmin(request: Request): Promise<boolean> {
  // 1. Check ADMIN_STATS_KEY header
  const configuredKey = process.env.ADMIN_STATS_KEY?.trim();
  const providedKey = request.headers.get("x-admin-key")?.trim();
  if (configuredKey && providedKey && safeCompare(providedKey, configuredKey)) {
    return true;
  }

  // 2. Check Supabase Auth Bearer token (for skygod154@naver.com)
  const authHeader = request.headers.get("authorization") || "";
  if (authHeader.startsWith("Bearer ")) {
    const token = authHeader.slice(7).trim();
    const supabase = getPublicSupabaseClient() || getServerSupabaseClient();
    if (supabase && token) {
      const { data, error } = await supabase.auth.getUser(token);
      if (!error && data.user?.email?.toLowerCase() === ADMIN_EMAIL) {
        return true;
      }
    }
  }

  return false;
}

function getKstTodayStartIso(): string {
  // KST is UTC+9
  const now = new Date();
  const kstOffsetMs = 9 * 60 * 60 * 1000;
  const kstNow = new Date(now.getTime() + kstOffsetMs);
  const kstMidnightUtcMs =
    Date.UTC(
      kstNow.getUTCFullYear(),
      kstNow.getUTCMonth(),
      kstNow.getUTCDate(),
      0,
      0,
      0,
      0
    ) - kstOffsetMs;
  return new Date(kstMidnightUtcMs).toISOString();
}

export async function GET(request: Request) {
  const authorized = await isAuthorizedAdmin(request);
  if (!authorized) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  const supabase = getServerSupabaseClient();
  if (!supabase) {
    return NextResponse.json(
      { siteId: SITE_ID, todayViews: 0, totalViews: 0 },
      { status: 200 }
    );
  }

  const todayStartIso = getKstTodayStartIso();

  const [todayRes, totalRes] = await Promise.all([
    supabase
      .from("page_views")
      .select("id", { count: "exact", head: true })
      .eq("site_id", SITE_ID)
      .gte("created_at", todayStartIso),
    supabase
      .from("page_views")
      .select("id", { count: "exact", head: true })
      .eq("site_id", SITE_ID),
  ]);

  if (todayRes.error || totalRes.error) {
    console.error(
      "[SheetFix] Admin stats query error:",
      todayRes.error?.message || totalRes.error?.message
    );
    return NextResponse.json(
      { error: "Failed to load stats" },
      { status: 500 }
    );
  }

  return NextResponse.json(
    {
      siteId: SITE_ID,
      todayViews: todayRes.count ?? 0,
      totalViews: totalRes.count ?? 0,
    },
    {
      status: 200,
      headers: {
        "Cache-Control": "no-store, max-age=0",
      },
    }
  );
}
