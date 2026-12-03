import { NextResponse } from "next/server";
import { createAdminSupabase } from "@/lib/supabase/admin";
export async function GET(req: Request) {
  const q = new URL(req.url).searchParams.get("q")?.trim() ?? "";
  if (q.length < 2) return NextResponse.json({ results: [] });
  const sb = createAdminSupabase();
  if (!sb) return NextResponse.json({ results: [], simulated: true });
  const like = `%${q}%`;
  const [news, ann, programs] = await Promise.all([
    sb.from("news").select("slug,title,category").eq("status", "published").or(`title.ilike.${like},summary.ilike.${like}`).limit(10),
    sb.from("announcements").select("title,type").eq("status", "published").ilike("title", like).limit(10),
    sb.from("programs").select("slug,title,category").eq("status", "published").ilike("title", like).limit(10),
  ]);
  return NextResponse.json({ results: { news: news.data ?? [], announcements: ann.data ?? [], programs: programs.data ?? [] } });
}
