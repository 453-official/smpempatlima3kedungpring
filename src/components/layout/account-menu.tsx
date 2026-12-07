"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Home, Layers, LayoutDashboard, Loader2, LogOut, Settings, UserRound } from "lucide-react";
import { clearSession } from "@/hooks/use-auto-logout";
import { landingForRole, signOut } from "@/lib/supabase/sign-in";
import { USER_ROLES } from "@/types/roles";
import { cn } from "@/lib/utils";

interface MeData {
  user: { name?: string; role?: string } | null;
  categories?: { code: string; label: string; isPrimary?: boolean }[];
  activeCategory?: { code: string; label: string } | null;
}

const roleLabel = (role?: string) => USER_ROLES.find((r) => r.id === role)?.label ?? "Akun Sekolah";

const initialsOf = (name?: string, role?: string) => {
  const src = (name ?? "").trim();
  if (src) return src.split(/\s+/).slice(0, 2).map((w) => w[0]?.toUpperCase() ?? "").join("") || "A";
  return roleLabel(role).slice(0, 1).toUpperCase();
};

/**
 * Menu akun untuk pengguna yang sudah login: Profil Akun, Pengaturan Dasar,
 * Dashboard Saya, dan Keluar. Dipakai di dashboard administrator, portal
 * guru/wali kelas/kepala sekolah/siswa, dan header situs publik.
 * Alamat email sesi tidak pernah ditampilkan.
 */
export function AccountMenu({ loginPath = "/login", fallback = null }: { loginPath?: string; fallback?: React.ReactNode }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [me, setMe] = useState<MeData | "loading">("loading");

  useEffect(() => {
    let cancelled = false;
    fetch("/api/category/me", { cache: "no-store" })
      .then((r) => r.json())
      .then((d: MeData) => { if (!cancelled) setMe(d?.user ? d : { user: null }); })
      .catch(() => { if (!cancelled) setMe({ user: null }); });
    return () => { cancelled = true; };
  }, []);

  const logout = async () => {
    try { clearSession(); } catch {}
    await signOut();
    window.location.assign(loginPath);
  };

  if (me === "loading") {
    if (fallback) return <>{fallback}</>;
    return (
      <span className="grid h-9 w-9 place-items-center rounded-full bg-royal/15 text-royal" aria-label="Memuat akun">
        <Loader2 className="h-4 w-4 animate-spin" aria-hidden />
      </span>
    );
  }

  if (!me.user) {
    if (fallback) return <>{fallback}</>;
    // Area terproteksi tanpa data sesi: menu generik tetap menawarkan jalan ke profil & keluar.
  }

  const user = me.user ?? undefined;
  const landing = landingForRole(user?.role);
  const multiCategory = (me.categories?.length ?? 0) > 1;

  return (
    <div className="relative">
      <button
        type="button"
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label="Menu akun"
        onClick={() => setOpen((v) => !v)}
        className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-royal text-xs font-bold text-white shadow-sm ring-2 ring-white/30 transition hover:bg-royal/90 focus:outline-none focus-visible:ring-cyan-soft"
      >
        {initialsOf(user?.name, user?.role)}
      </button>
      {open && (
        <>
          <button type="button" aria-hidden tabIndex={-1} className="fixed inset-0 z-40 cursor-default" onClick={() => setOpen(false)} />
          <div role="menu" className="absolute right-0 z-50 mt-2 w-64 overflow-hidden rounded-2xl border bg-white shadow-xl">
            <div className="border-b bg-cream px-4 py-3">
              <p className="truncate text-sm font-bold text-navy-deep">{user?.name || "Akun Saya"}</p>
              <p className="text-xs text-muted-foreground">{roleLabel(user?.role)}</p>
              {multiCategory && me.activeCategory && (
                <p className="mt-0.5 text-xs text-muted-foreground">Kategori aktif: <strong className="text-navy-deep">{me.activeCategory.label}</strong></p>
              )}
            </div>
            <nav className="p-1.5 text-sm" aria-label="Menu akun">
              <Link href="/akun" role="menuitem" onClick={() => setOpen(false)} className="flex items-center gap-2.5 rounded-lg px-3 py-2 font-medium text-navy-deep hover:bg-cream">
                <UserRound className="h-4 w-4 text-royal" aria-hidden /> Profil Akun
              </Link>
              <Link href="/akun#pengaturan" role="menuitem" onClick={() => setOpen(false)} className="flex items-center gap-2.5 rounded-lg px-3 py-2 font-medium text-navy-deep hover:bg-cream">
                <Settings className="h-4 w-4 text-royal" aria-hidden /> Pengaturan Dasar
              </Link>
              {landing !== pathname && (
                <Link href={landing} role="menuitem" onClick={() => setOpen(false)} className="flex items-center gap-2.5 rounded-lg px-3 py-2 font-medium text-navy-deep hover:bg-cream">
                  <LayoutDashboard className="h-4 w-4 text-royal" aria-hidden /> Dashboard Saya
                </Link>
              )}
              {multiCategory && (
                <Link href="/pilih-kategori" role="menuitem" onClick={() => setOpen(false)} className="flex items-center gap-2.5 rounded-lg px-3 py-2 font-medium text-navy-deep hover:bg-cream">
                  <Layers className="h-4 w-4 text-royal" aria-hidden /> Pilih Kategori
                </Link>
              )}
              <Link href="/" role="menuitem" onClick={() => setOpen(false)} className="flex items-center gap-2.5 rounded-lg px-3 py-2 font-medium text-navy-deep hover:bg-cream">
                <Home className="h-4 w-4 text-royal" aria-hidden /> Website Utama
              </Link>
              <div className="my-1 h-px bg-slate-100" aria-hidden />
              <button type="button" role="menuitem" onClick={logout} className={cn("flex w-full items-center gap-2.5 rounded-lg px-3 py-2 font-semibold text-red-600 hover:bg-red-50")}>
                <LogOut className="h-4 w-4" aria-hidden /> Keluar
              </button>
            </nav>
          </div>
        </>
      )}
    </div>
  );
}
