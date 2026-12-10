"use client";
import Link from "next/link";
import { useState } from "react";
import { usePathname } from "next/navigation";
import { GraduationCap, Home, Users, BookOpen, StickyNote, Megaphone, Settings, Bell, LogOut, ClipboardCheck, FileText } from "lucide-react";
import type { WaliKelas } from "@/types/wali-kelas";
import { cn } from "@/lib/utils";
import { SessionGuard, BackToSite } from "@/components/layout/session-guard";
import { AccountMenu } from "@/components/layout/account-menu";
import { HybridBottomNav, HybridCollapseToggle, HybridDrawer, HybridDrawerTrigger, HybridSidebarNav, useHybridNavCollapsed } from "@/components/layout/hybrid-nav";
import { clearSession } from "@/hooks/use-auto-logout";
import { accountDisplayName, useSessionProfile } from "@/hooks/use-session-profile";

const NAV = [
  { label: "Ringkasan", href: "/wali-kelas/dashboard", icon: Home, short: "Home" },
  { label: "Siswa Kelas", href: "/wali-kelas/siswa", icon: Users, short: "Siswa" },
  { label: "Kehadiran", href: "/wali-kelas/siswa", icon: ClipboardCheck, short: "Hadir" },
  { label: "Akademik", href: "/wali-kelas/siswa", icon: BookOpen, short: "Akademik" },
  { label: "Rapor", href: "/wali-kelas/rapor", icon: FileText, short: "Rapor" },
  { label: "Catatan Wali", href: "/wali-kelas/catatan", icon: StickyNote, short: "Catatan" },
  { label: "Pengumuman", href: "/wali-kelas/pengumuman", icon: Megaphone, short: "Info" },
  { label: "Pengaturan", href: "/wali-kelas/pengaturan", icon: Settings, short: "Setelan" },
];

export function WaliShell({ wali, children, notifications = 0 }: { wali: WaliKelas | null; children: React.ReactNode; notifications?: number }) {
  const pathname = usePathname();
  const active = (href: string) => pathname === href || pathname?.startsWith(href + "/");
  const session = useSessionProfile();
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [collapsed, toggleCollapsed] = useHybridNavCollapsed("smp453.waliNavCollapsed");
  const offsetClass = collapsed ? "md:ml-20" : "md:ml-64";
  const displayName = accountDisplayName(session?.name, wali?.name, "Wali Kelas");
  const quickItems = ["/wali-kelas/dashboard", "/wali-kelas/siswa", "/wali-kelas/catatan", "/wali-kelas/pengaturan"]
    .map((href) => NAV.find((n) => n.href === href))
    .filter((n): n is (typeof NAV)[number] => Boolean(n));
  const logout = () => { clearSession(); window.location.href = "/wali-kelas/login"; };
  const brand = (
    <>
      <span className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-royal"><GraduationCap className="h-5 w-5" aria-hidden /></span>
      <span className="min-w-0 leading-tight">
        <span className="block text-sm font-bold">Wali Kelas</span>
        <span className="block truncate text-[11px] uppercase tracking-wider text-cyan-soft">SMP Empat Lima 3</span>
      </span>
    </>
  );
  const footerLinks = (
    <>
      <div className="mb-1"><BackToSite className="w-full justify-center border-white/20 bg-transparent text-slate-200 hover:bg-white/10 hover:text-white" /></div>
      <Link href="/" onClick={() => setDrawerOpen(false)} className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm text-slate-300 hover:bg-white/5 hover:text-white"><Home className="h-4 w-4" /> Situs sekolah</Link>
      <button type="button" onClick={logout} className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm text-slate-300 hover:bg-white/5 hover:text-white"><LogOut className="h-4 w-4" /> Keluar</button>
    </>
  );
  return (
    <div className="portal-theme min-h-screen bg-cream">
      <aside aria-label="Navigasi wali kelas" className={cn("fixed inset-y-0 left-0 z-30 hidden flex-col theme-sidebar text-white transition-[width] duration-300 md:flex", collapsed ? "w-20" : "w-64")}>
        <div className={cn("flex h-16 items-center border-b border-white/10", collapsed ? "justify-center px-2" : "gap-3 px-4")}>
          <span className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-royal"><GraduationCap className="h-5 w-5" aria-hidden /></span>
          {!collapsed && <div className="min-w-0 leading-tight"><p className="text-sm font-bold">Wali Kelas</p><p className="text-[11px] uppercase tracking-wider text-cyan-soft">SMP Empat Lima 3</p></div>}
        </div>
        <HybridSidebarNav items={NAV} collapsed={collapsed} isActive={active} ariaLabel="Menu wali kelas" className="flex-1 overflow-y-auto p-3" />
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
          <WaliAvatar wali={wali} size={36} />
          <div className="min-w-0">
            <p className="truncate text-sm font-bold text-white">{displayName}</p>
            <p className="truncate text-xs text-cyan-100/85">{wali ? `Wali Kelas · ${wali.className} · TP ${wali.academicYear}` : " "}</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Link href="/wali-kelas/pengumuman" aria-label="Notifikasi" className="relative grid h-10 w-10 place-items-center rounded-lg border border-white/25 bg-white/10 text-white hover:bg-white/20"><Bell className="h-5 w-5" aria-hidden />{notifications > 0 && <span className="absolute -right-1 -top-1 grid h-5 min-w-5 place-items-center rounded-full bg-orange-soft px-1 text-[10px] font-bold text-navy-deep">{notifications}</span>}</Link>
          <AccountMenu loginPath="/wali-kelas/login" />
        </div>
      </header>

      <div className={offsetClass}><div className="p-4 pb-28 md:pb-6 lg:p-6">{children}</div></div>

      <HybridDrawer
        open={drawerOpen}
        onOpenChange={setDrawerOpen}
        ariaLabel="Menu wali kelas"
        header={<>{brand}<span className="min-w-0 leading-tight"><span className="block truncate text-xs font-semibold text-white">{displayName}</span><span className="block text-[11px] text-cyan-soft">Wali Kelas · SMP Empat Lima 3</span></span></>}
        items={NAV}
        isActive={active}
        footer={footerLinks}
      />
      <HybridBottomNav items={quickItems} isActive={active} open={drawerOpen} onMenu={() => setDrawerOpen(true)} ariaLabel="Navigasi bawah wali kelas" />
      <SessionGuard loginPath="/wali-kelas/login" />
    </div>
  );
}

export function WaliAvatar({ wali, size = 48 }: { wali: WaliKelas | null; size?: number }) {
  return <span className="grid shrink-0 place-items-center overflow-hidden rounded-full border bg-muted" style={{ width: size, height: size }}>{wali?.photoUrl ? <img src={wali.photoUrl} alt={wali.name} className="h-full w-full object-cover" /> : <span className="text-lg font-bold text-royal" aria-hidden>{(wali?.name ?? "?").charAt(0)}</span>}</span>;
}
