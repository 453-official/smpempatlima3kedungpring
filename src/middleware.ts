import { NextResponse, type NextRequest } from "next/server";
import { createServerClient } from "@supabase/ssr";
import { SUPABASE_URL, SUPABASE_ANON_KEY, isSupabaseConfigured } from "@/lib/supabase/env";
import { isAdminPengelolaPath } from "@/types/roles";

/**
 * Guard server-side (aktif hanya bila:
 *  - Supabase dikonfigurasi (key sb_publishable_...), DAN
 *  - NEXT_PUBLIC_AUTH_ENFORCE === "true" (aktifkan setelah skema+akun siap).
 * Sebelum itu → mode simulasi Fase 1 tetap berjalan.
 */
const ENFORCE = process.env.NEXT_PUBLIC_AUTH_ENFORCE === "true";

const ALL_ROLES = ["administrator", "admin_pengelola", "kepala_sekolah", "wali_kelas", "guru", "siswa", "alumni", "viewer"];
const PROTECTED: { prefix: string; login: string; roles: string[] }[] = [
  { prefix: "/admin", login: "/admin/login", roles: ["administrator", "admin_pengelola", "kepala_sekolah"] },
  { prefix: "/siswa", login: "/login", roles: ["siswa"] },
  { prefix: "/wali-kelas", login: "/wali-kelas/login", roles: ["wali_kelas"] },
  { prefix: "/kepala-sekolah", login: "/kepala-sekolah/login", roles: ["kepala_sekolah"] },
  { prefix: "/guru", login: "/guru/login", roles: ["guru"] },
  { prefix: "/akun", login: "/login", roles: ALL_ROLES },
  { prefix: "/pilih-kategori", login: "/login", roles: ALL_ROLES },
];

export async function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;
  if (!ENFORCE || !isSupabaseConfigured()) return NextResponse.next();
  if (pathname.includes("/login") || pathname.startsWith("/auth/")) return NextResponse.next();

  const rule = PROTECTED.find((p) => pathname === p.prefix || pathname.startsWith(p.prefix + "/"));
  if (!rule) return NextResponse.next();

  const res = NextResponse.next({ request: req });
  const sb = createServerClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
    cookies: {
      getAll: () => req.cookies.getAll(),
      setAll: (items) => items.forEach(({ name, value, options }) => res.cookies.set(name, value, options)),
    },
  });

  const { data: { user } } = await sb.auth.getUser();
  if (!user) {
    const url = new URL(rule.login, req.url);
    url.searchParams.set("next", pathname);
    return NextResponse.redirect(url);
  }

  const { data: profile } = await sb.from("profiles").select("role,active").eq("id", user.id).maybeSingle();
  if (profile?.active === false) return NextResponse.redirect(new URL(rule.login, req.url));
  // Fail-closed untuk area admin: sesi tanpa profil/role tidak lolos hanya karena
  // pemeriksaan role di bawah dilewati bila role kosong. Portal lain tidak diubah
  // (akun baru multi-kategori bisa saja belum mempunyai role utama).
  if (rule.prefix === "/admin" && !profile?.role) {
    const url = new URL(rule.login, req.url);
    url.searchParams.set("next", pathname);
    return NextResponse.redirect(url);
  }
  if (profile?.role && !rule.roles.includes(profile.role)) {
    // Pengguna multi-kategori: kategori aktif (cookie) yang masih ditetapkan
    // administrator dapat membuka dashboard kategorinya sendiri.
    const code = req.cookies.get("smp453_active_category")?.value;
    let allowedByCategory = false;
    if (code) {
      const { data: cat } = await sb.from("access_categories").select("legacy_role,active").eq("code", code).maybeSingle();
      if (cat?.active && rule.roles.includes(String(cat.legacy_role))) {
        const { data: cats } = await sb.from("access_categories").select("id").eq("code", code).maybeSingle();
        if (cats?.id) {
          const { data: rel } = await sb
            .from("user_categories")
            .select("id")
            .eq("user_id", user.id)
            .eq("category_id", cats.id)
            .is("revoked_at", null)
            .maybeSingle();
          allowedByCategory = Boolean(rel);
        }
      }
    }
    if (!allowedByCategory) return NextResponse.redirect(new URL(rule.login, req.url));
  }
  if (profile?.role === "admin_pengelola" && !isAdminPengelolaPath(pathname)) {
    return NextResponse.redirect(new URL("/admin", req.url));
  }
  return res;
}

export const config = { matcher: ["/admin/:path*", "/siswa/:path*", "/wali-kelas/:path*", "/kepala-sekolah/:path*", "/guru/:path*", "/akun/:path*", "/pilih-kategori/:path*"] };
