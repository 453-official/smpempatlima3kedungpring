import { NextResponse } from "next/server";
import { createAdminSupabase } from "@/lib/supabase/admin";
import { createServerSupabase } from "@/lib/supabase/server";

/**
 * Penerbitan/penghapusan Cerita beranda (1×24 jam) lewat server.
 * Insert langsung dari klien ditolak RLS pada tabel social_posts di database live,
 * jadi route ini memverifikasi sesi pengguna (peran administrator/admin pengelola/
 * kepala sekolah, akun aktif — sama seperti is_admin()) lalu menulis dengan
 * service role. URL media berasal dari unggahan admin ke bucket `media`.
 */
async function requireAdmin() {
  const userSb = await createServerSupabase();
  if (!userSb) return { error: NextResponse.json({ error: "Supabase belum dikonfigurasi." }, { status: 503 }) };
  const { data: { user } } = await userSb.auth.getUser();
  if (!user) return { error: NextResponse.json({ error: "Silakan login terlebih dahulu." }, { status: 401 }) };
  const { data: profile } = await userSb.from("profiles").select("role,active").eq("id", user.id).maybeSingle();
  const role = String((profile as { role?: string } | null)?.role ?? "");
  const ADMIN_ROLES = ["administrator", "admin_pengelola", "kepala_sekolah"];
  let allowed = (profile as { active?: boolean } | null)?.active !== false && ADMIN_ROLES.includes(role);
  if (!allowed) {
    // Akun multi-kategori: kategori Admin/administrator yang ditetapkan sekolah juga berhak.
    const { data: rels } = await userSb.from("user_categories").select("category_id").eq("user_id", user.id).is("revoked_at", null);
    const ids = ((rels ?? []) as { category_id?: string }[]).map((r) => r.category_id).filter((x): x is string => Boolean(x));
    if (ids.length > 0) {
      const { data: cats } = await userSb.from("access_categories").select("legacy_role,active").in("id", ids);
      allowed = ((cats ?? []) as { legacy_role?: string; active?: boolean }[]).some(
        (c) => c.active !== false && ADMIN_ROLES.includes(String(c.legacy_role ?? "")),
      );
    }
  }
  if (!allowed) {
    return { error: NextResponse.json({ error: "Hanya admin sekolah yang dapat menerbitkan cerita." }, { status: 403 }) };
  }
  const sb = createAdminSupabase();
  if (!sb) return { error: NextResponse.json({ error: "Supabase belum dikonfigurasi." }, { status: 503 }) };
  return { sb };
}

export async function POST(req: Request) {
  const auth = await requireAdmin();
  if (auth.error) return auth.error;
  const sb = auth.sb!;

  let body: { action?: string; url?: string; caption?: string; link?: string; id?: string };
  try { body = (await req.json()) as typeof body; }
  catch { return NextResponse.json({ error: "Permintaan tidak valid." }, { status: 400 }); }

  if (body.action === "delete") {
    const id = String(body.id ?? "").trim();
    if (!id || id.length > 80) return NextResponse.json({ error: "Cerita tidak ditemukan." }, { status: 400 });
    const { error } = await sb.from("social_posts").delete().eq("id", id).eq("type", "story");
    if (error) return NextResponse.json({ error: error.message }, { status: 500 });
    return NextResponse.json({ ok: true });
  }

  // action create (default)
  const url = String(body.url ?? "").trim();
  if (!url || url.length > 2000 || !(/^(https?:\/\/|\/)/i.test(url))) {
    return NextResponse.json({ error: "Media cerita belum terunggah dengan benar." }, { status: 400 });
  }
  const link = String(body.link ?? "").trim();
  if (link && !/^https?:\/\//i.test(link)) {
    return NextResponse.json({ error: "Tautan cerita harus diawali http:// atau https://." }, { status: 400 });
  }
  const { data, error } = await sb.from("social_posts").insert({
    platform: "lainnya",
    author: "SMP Empat Lima 3 Kedungpring",
    caption: String(body.caption ?? "").trim().slice(0, 1000),
    thumbnail_url: url,
    url: link || null,
    published_at: new Date().toISOString(),
    type: "story",
    is_simulation: false,
  }).select("id").single();
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ ok: true, id: data?.id ?? null });
}
