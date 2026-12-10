"use client";
import Link from "next/link";
import { useState } from "react";
import { usePathname } from "next/navigation";
import { GraduationCap, Home, CalendarDays, BookOpen, FileText, ClipboardList, HelpCircle, ClipboardCheck, Award, Megaphone, Settings, Bell, LogOut, Newspaper } from "lucide-react";
import { cn } from "@/lib/utils";
import { SessionGuard, BackToSite } from "@/components/layout/session-guard";
import { AccountMenu } from "@/components/layout/account-menu";
import { CategorySwitchButton } from "@/components/school/category-switcher";
import { HybridBottomNav, HybridCollapseToggle, HybridDrawer, HybridDrawerTrigger, HybridSidebarNav, useHybridNavCollapsed } from "@/components/layout/hybrid-nav";
import { useHideOnScroll } from "@/hooks/use-hide-on-scroll";
import { clearSession } from "@/hooks/use-auto-logout";
import { accountDisplayName, useSessionProfile } from "@/hooks/use-session-profile";

const NAV = [
  { label: "Ringkasan", href: "/guru/dashboard", icon: Home, short: "Home" },
  { label: "Berita & Karya", href: "/guru/berita", icon: Newspaper, short: "Berita" },
  { label: "Jadwal Mengajar", href: "/guru/jadwal", icon: CalendarDays, short: "Jadwal" },
  { label: "Mata Pelajaran", href: "/guru/mata-pelajaran", icon: BookOpen, short: "Mapel" },
  { label: "Materi", href: "/guru/materi", icon: FileText, short: "Materi" },
  { label: "Tugas", href: "/guru/tugas", icon: ClipboardList, short: "Tugas" },
  { label: "Kuis / Ujian", href: "/guru/kuis", icon: HelpCircle, short: "Kuis" },
  { label: "Kehadiran", href: "/guru/kehadiran", icon: ClipboardCheck, short: "Hadir" },
  { label: "Nilai", href: "/guru/nilai", icon: Award, short: "Nilai" },
  { label: "Pengumuman", href: "/guru/pengumuman", icon: Megaphone, short: "Info" },
  { label: "Pengaturan", href: "/guru/pengaturan", icon: Settings, short: "Setelan" },
];

export function GuruShell({ name, subtitle, children, notifications = 0 }: { name: string; subtitle?: string; children: React.ReactNode; notifications?: number }) {
  const pathname = usePathname(); const active = (href: string) => pathname === href || pathname?.startsWith(href + "/");
  const session = useSessionProfile();
  const navAutoHidden = useHideOnScroll();
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [collapsed, toggleCollapsed] = useHybridNavCollapsed("smp453.guruNavCollapsed");
  const offsetClass = collapsed ? "md:ml-20" : "md:ml-64";
  const displayName = accountDisplayName(session?.name, name, "Guru");
  // Menu sidebar menyesuaikan kategori aktif (Guru Mapel = lengkap; jabatan lain hanya menu relevan).
  const NAV_ALLOWED: Record<string, string[]> = {
    WAKA_KURIKULUM: ["/guru/dashboard", "/guru/berita", "/guru/jadwal", "/guru/mata-pelajaran", "/guru/materi", "/guru/pengumuman", "/guru/pengaturan"],
    WAKA_KESISWAAN: ["/guru/dashboard", "/guru/berita", "/guru/jadwal", "/guru/kehadiran", "/guru/pengumuman", "/guru/pengaturan"],
    WAKASEK: ["/guru/dashboard", "/guru/berita", "/guru/jadwal", "/guru/mata-pelajaran", "/guru/kehadiran", "/guru/pengumuman", "/guru/pengaturan"],
    KEPALA_TU: ["/guru/dashboard", "/guru/berita", "/guru/jadwal", "/guru/pengumuman", "/guru/pengaturan"],
    KEPALA_LAB_KOMPUTER: ["/guru/dashboard", "/guru/berita", "/guru/jadwal", "/guru/mata-pelajaran", "/guru/materi", "/guru/pengumuman", "/guru/pengaturan"],
    KEPALA_PERPUSTAKAAN: ["/guru/dashboard", "/guru/berita", "/guru/mata-pelajaran", "/guru/materi", "/guru/pengumuman", "/guru/pengaturan"],
    OPERATOR: ["/guru/dashboard", "/guru/berita", "/guru/jadwal", "/guru/mata-pelajaran", "/guru/pengumuman", "/guru/pengaturan"],
    TENAGA_KEPENDIDIKAN: ["/guru/dashboard", "/guru/berita", "/guru/pengumuman", "/guru/pengaturan"],
  };
  const allowedHrefs = session?.activeCategoryCode ? NAV_ALLOWED[session.activeCategoryCode] : undefined;
  const navItems = allowedHrefs ? NAV.filter((n) => allowedHrefs.includes(n.href)) : NAV;
  const quickItems = navItems.filter((n) => n.href !== "/guru/pengaturan").slice(0, 4);
  const currentLabel = [...navItems].reverse().find((n) => active(n.href))?.label ?? "Ringkasan";
  const logout = () => { clearSession(); window.location.href = "/guru/login"; };
  const brand = (
    <>
      <span className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-royal"><GraduationCap className="h-5 w-5" aria-hidden /></span>
      <span className="min-w-0 leading-tight">
        <span className="block text-sm font-bold">Portal Guru</span>
        <span className="block truncate text-[11px] uppercase tracking-wider text-cyan-soft">SMP Empat Lima 3</span>
      </span>
    </>
  );
  const footerLinks = (
    <>
      <div className="mb-2"><CategorySwitchButton className="w-full justify-center" /></div>
      <div className="mb-1"><BackToSite className="w-full justify-center border-white/20 bg-transparent text-slate-200 hover:bg-white/10 hover:text-white" /></div>
      <Link href="/" onClick={() => setDrawerOpen(false)} className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm text-slate-300 hover:bg-white/5 hover:text-white"><Home className="h-4 w-4" /> Situs sekolah</Link>
      <button type="button" onClick={logout} className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm text-slate-300 hover:bg-white/5 hover:text-white"><LogOut className="h-4 w-4" /> Keluar</button>
    </>
  );
  return (
    <div className="portal-theme min-h-screen bg-cream">
      <aside aria-label="Navigasi guru" className={cn("fixed inset-y-0 left-0 z-30 hidden flex-col theme-sidebar text-white transition-[width] duration-300 md:flex", collapsed ? "w-20" : "w-64")}>
        <div className={cn("flex h-16 items-center border-b border-white/10", collapsed ? "justify-center px-2" : "gap-3 px-4")}>
          <span className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-royal"><GraduationCap className="h-5 w-5" aria-hidden /></span>
          {!collapsed && <div className="min-w-0 leading-tight"><p className="text-sm font-bold">Portal Guru</p><p className="text-[11px] uppercase tracking-wider text-cyan-soft">SMP Empat Lima 3</p></div>}
        </div>
        <HybridSidebarNav items={navItems} collapsed={collapsed} isActive={active} ariaLabel="Menu guru" className="flex-1 overflow-y-auto p-3" />
        <div className="border-t border-white/10 p-3">
          {collapsed ? (
            <div className="flex flex-col items-center gap-1">
              <Link href="/" aria-label="Kembali ke website utama" title="Kembali ke website utama" className="grid h-10 w-10 place-items-center rounded-lg text-slate-300 hover:bg-white/5 hover:text-white"><Home className="h-4 w-4" aria-hidden /></Link>
              <button type="button" onClick={logout} aria-label="Keluar" title="Keluar" className="grid h-10 w-10 place-items-center rounded-lg text-slate-300 hover:bg-white/5 hover:text-white"><LogOut className="h-4 w-4" aria-hidden /></button>
            </div>
          ) : footerLinks}
        </div>
      </aside>

      <header className={cn("theme-hero-band sticky top-0 z-20 flex h-16 items-center justify-between gap-3 px-4 text-white shadow-lg shadow-navy-deep/20 lg:px-6", offsetClass)}>
        <div className="flex min-w-0 items-center gap-2">
          <HybridDrawerTrigger onClick={() => setDrawerOpen(true)} className="text-white hover:bg-white/10 hover:text-white" />
          <HybridCollapseToggle collapsed={collapsed} onToggle={toggleCollapsed} className="text-white hover:bg-white/10 hover:text-white" />
          <span className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-royal md:hidden" aria-hidden><GraduationCap className="h-5 w-5" /></span>
          <div className="min-w-0">
            <p className="truncate text-sm font-bold text-white">{displayName}</p>
            <p className="truncate text-xs text-cyan-100/85">{subtitle ?? currentLabel}</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <CategorySwitchButton />
          <Link href="/guru/pengumuman" aria-label="Notifikasi" className="relative grid h-10 w-10 place-items-center rounded-lg border border-white/25 bg-white/10 text-white hover:bg-white/20"><Bell className="h-5 w-5" aria-hidden />{notifications > 0 && <span className="absolute -right-1 -top-1 grid h-5 min-w-5 place-items-center rounded-full bg-orange-soft px-1 text-[10px] font-bold text-navy-deep">{notifications}</span>}</Link>
          <AccountMenu loginPath="/guru/login" />
        </div>
      </header>

      <div className={offsetClass}><div className="p-4 pb-28 md:pb-6 lg:p-6">{children}</div></div>

      <HybridDrawer
        open={drawerOpen}
        onOpenChange={setDrawerOpen}
        ariaLabel="Menu guru"
        header={<>{brand}<span className="min-w-0 leading-tight"><span className="block truncate text-xs font-semibold text-white">{displayName}</span><span className="block text-[11px] text-cyan-soft">Guru · SMP Empat Lima 3</span></span></>}
        items={navItems}
        isActive={active}
        footer={footerLinks}
      />
      <HybridBottomNav items={quickItems} isActive={active} open={drawerOpen} menuActive={active("/guru/pengaturan")} onMenu={() => setDrawerOpen(true)} autoHidden={navAutoHidden} ariaLabel="Navigasi bawah guru" />
      <SessionGuard loginPath="/guru/login" />
    </div>
  );
}
