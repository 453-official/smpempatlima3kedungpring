import { NextResponse } from "next/server";
import { createServerSupabase } from "@/lib/supabase/server";

/**
 * Sesi saat ini + kategori akses aktif pengguna.
 * isSuperAdmin: profil administrator ATAU kategori berlegacy_role administrator.
 * isRestrictedAdmin: bukan Super Administrator, tetapi admin konten
 * (profil admin_pengelola atau kategori Admin) — menu/aksesnya dibatasi whitelist konten.
 */
export async function GET() {
  const sb = await createServerSupabase();
  if (!sb) return NextResponse.json({ user: null, simulated: true });
  const { data: { user } } = await sb.auth.getUser();
  if (!user) return NextResponse.json({ user: null });
  const { data: profile } = await sb.from("profiles").select("name,role,active").eq("id", user.id).maybeSingle();

  let categories: { code: string; label: string; legacy_role: string }[] = [];
  try {
    const { data: rels } = await sb.from("user_categories").select("category_id").eq("user_id", user.id).is("revoked_at", null);
    const ids = ((rels ?? []) as { category_id?: string }[]).map((r) => r.category_id).filter((x): x is string => Boolean(x));
    if (ids.length > 0) {
      const { data: cats } = await sb.from("access_categories").select("code,label,legacy_role,active").in("id", ids);
      categories = (((cats ?? []) as { code?: string; label?: string; legacy_role?: string; active?: boolean }[])
        .filter((c) => c.active !== false)
        .map((c) => ({ code: String(c.code ?? ""), label: String(c.label ?? ""), legacy_role: String(c.legacy_role ?? "") })));
    }
  } catch { /* kategori opsional bila tabel belum tersedia */ }

  const legacyRoles = categories.map((c) => c.legacy_role);
  const isSuperAdmin = profile?.role === "administrator" || legacyRoles.includes("administrator");
  const isRestrictedAdmin = !isSuperAdmin && (profile?.role === "admin_pengelola" || legacyRoles.includes("admin_pengelola"));

  return NextResponse.json({
    user: {
      id: user.id,
      email: user.email,
      emailConfirmed: Boolean(user.email_confirmed_at),
      name: profile?.name,
      role: profile?.role,
      active: profile?.active,
      categories,
      isSuperAdmin,
      isRestrictedAdmin,
    },
  });
}
