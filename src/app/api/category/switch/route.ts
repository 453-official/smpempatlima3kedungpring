import { NextResponse } from "next/server";
import { createServerSupabase } from "@/lib/supabase/server";
import { createAdminSupabase } from "@/lib/supabase/admin";
import { ACTIVE_CATEGORY_COOKIE } from "../me/route";

export async function POST(req: Request) {
  const sb = await createServerSupabase();
  if (!sb) return NextResponse.json({ error: "Sesi tidak tersedia." }, { status: 503 });
  const { data: { user } } = await sb.auth.getUser();
  if (!user) return NextResponse.json({ error: "Silakan login terlebih dahulu." }, { status: 401 });

  const b = (await req.json().catch(() => ({}))) as { categoryId?: string; code?: string };
  const db = createAdminSupabase() ?? sb;

  let query = db
    .from("user_categories")
    .select("id, category_id, access_categories(code,label,dashboard_path)")
    .eq("user_id", user.id)
    .is("revoked_at", null);
  query = b.categoryId ? query.eq("category_id", b.categoryId) : query;
  const { data: rels } = await query;
  const rel = ((rels ?? []) as unknown as { access_categories: Record<string, unknown> | null }[]).find((r) =>
    b.code ? r.access_categories?.code === b.code : true
  );
  const cat = rel?.access_categories;
  if (!cat) return NextResponse.json({ error: "Kategori akses tidak ditemukan atau sudah dicabut administrator." }, { status: 403 });

  const res = NextResponse.json({ ok: true, category: cat });
  res.cookies.set(ACTIVE_CATEGORY_COOKIE, String(cat.code), {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 30,
    secure: process.env.NODE_ENV === "production",
  });

  await db.from("audit_logs").insert({
    actor_id: user.id,
    action: "category_switch",
    entity: "profile",
    entity_id: user.id,
    meta: { code: cat.code, label: cat.label },
  }).then(() => {}, () => {});

  return res;
}
