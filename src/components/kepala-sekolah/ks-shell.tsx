"use client";
import Link from "next/link";
import { useState } from "react";
import { usePathname } from "next/navigation";
import { GraduationCap, Home, Users, LayoutGrid, Megaphone, Settings, Bell, LogOut, RefreshCw } from "lucide-react";
import type { Headmaster } from "@/types/kepala-sekolah";
import { cn } from "@/lib/utils";
import { SessionGuard, BackToSite } from "@/components/layout/session-guard";
import { AccountMenu } from "@/components/layout/account-menu";
import { HybridBottomNav, HybridCollapseToggle, HybridDrawer, HybridDrawerTrigger, HybridSidebarNav, useHybridNavCollapsed } from "@/components/layout/hybrid-nav";
import { clearSession } from "@/hooks/use-auto-logout";
import { accountDisplayName, useSessionProfile } from "@/hooks/use-session-profile";

const NAV = [
  { label: "Ringkasan Eksekutif", href: "/kepala-sekolah/dashboard", icon: Home, short: "Home" },
  { label: "Pantauan Per Kelas", href: "/kepala-sekolah/kelas", icon: LayoutGrid, short: "Kelas" },
  { label: "Pengumuman", href: "/kepala-sekolah/pengumuman", icon: Megaphone, short: "Info" },
  { label: "Pengaturan", href: "/kepala-sekolah/pengaturan", icon: Settings, short: "Setelan" },
];

export function KsShell({ head, children, notifications = 0, syncLabel }: { head: Headmaster | null; children: React.ReactNode; notifications?: number; syncLabel?: string }) {
  const pathname = usePathname(); const active = (href: string) => pathname === href || pathname?.startsWith(href + "/");
  const session = useSessionProfile();
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [collapsed, toggleCollapsed] = useHybridNavCollapsed("smp453.kepsekNavCollapsed");
  const offsetClass = collapsed ? "md:ml-20" : "md:ml-64";
  const displayName = accountDisplayName(session?.name, head?.name, "Kepala Sekolah");
  const logout = () => { clearSession(); window.location.href = "/kepala-sekolah/login"; };
  const brand = (
    <>
      <span className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-royal"><GraduationCap className="h-5 w-5" aria-hidden /></span>
      <span className="min-w-0 leading-tight">
        <span className="block text-sm font-bold">Kepala Sekolah</span>
        <span className="block truncate text-[11px] uppercase tracking-wider text-cyan-soft">SMP Empat Lima 3</span>
      </span>
    </>
  );
  const footerLinks = (
    <>
      <div className="mb-1"><BackToSite className="w-full justify-center border-white/20 bg-transparent text-slate-200 hover:bg-white/10 hover:text-white" /></div>
      <Link href="/admin" onClick={() => setDrawerOpen(false)} className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm text-slate-300 hover:bg-white/5 hover:text-white"><Users className="h-4 w-4" /> Dashboard Admin</Link>
      <button type="button" onClick={logout} className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm text-slate-300 hover:bg-white/5 hover:text-white"><LogOut className="h-4 w-4" /> Keluar</button>
    </>
  );
  return (
    <div className="portal-theme min-h-screen bg-cream">
      <aside aria-label="Navigasi kepala sekolah" className={cn("fixed inset-y-0 left-0 z-30 hidden flex-col theme-sidebar text-white transition-[width] duration-300 md:flex", collapsed ? "w-20" : "w-64")}>
        <div className={cn("flex h-16 items-center border-b border-white/10", collapsed ? "justify-center px-2" : "gap-3 px-4")}>
          <span className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-royal"><GraduationCap className="h-5 w-5" aria-hidden /></span>
          {!collapsed && <div className="min-w-0 leading-tight"><p className="text-sm font-bold">Kepala Sekolah</p><p className="text-[11px] uppercase tracking-wider text-cyan-soft">SMP Empat Lima 3</p></div>}
        </div>
        <HybridSidebarNav items={NAV} collapsed={collapsed} isActive={active} ariaLabel="Menu kepala sekolah" className="flex-1 overflow-y-auto p-3" />
        <div className="border-t border-white/10 p-3">
          {collapsed ? (
            <div className="flex flex-col items-center gap-1">
              <Link href="/" aria-label="Kembali ke website utama" title="Kembali ke website utama" className="grid h-10 w-10 place-items-center rounded-lg text-slate-300 hover:bg-white/5 hover:text-white"><Home className="h-4 w-4" aria-hidden /></Link>
              <Link href="/admin" aria-label="Dashboard Admin" title="Dashboard Admin" className="grid h-10 w-10 place-items-center rounded-lg text-slate-300 hover:bg-white/5 hover:text-white"><Users className="h-4 w-4" aria-hidden /></Link>
              <button type="button" onClick={logout} aria-label="Keluar" title="Keluar" className="grid h-10 w-10 place-items-center rounded-lg text-slate-300 hover:bg-white/5 hover:text-white"><LogOut className="h-4 w-4" aria-hidden /></button>
            </div>
          ) : footerLinks}
        </div>
      </aside>

      <header className={cn("theme-hero-band sticky top-0 z-20 flex h-16 items-center justify-between gap-3 px-4 text-white shadow-lg shadow-navy-deep/20 lg:px-6", offsetClass)}>
        <div className="flex min-w-0 items-center gap-2">
          <HybridDrawerTrigger onClick={() => setDrawerOpen(true)} className="text-white hover:bg-white/10 hover:text-white" />
          <HybridCollapseToggle collapsed={collapsed} onToggle={toggleCollapsed} className="text-white hover:bg-white/10 hover:text-white" />
          <KsAvatar head={head} size={36} />
          <div className="min-w-0">
            <p className="truncate text-sm font-bold text-white">{displayName}</p>
            <p className="truncate text-xs text-cyan-100/85">{head ? `${head.title} · TP ${head.academicYear}` : " "}</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <span className="hidden items-center gap-1.5 rounded-full border border-white/25 bg-white/10 px-2.5 py-1 text-xs font-medium text-cyan-50 sm:inline-flex" title="Status pembaruan data sistem"><span className={cn("h-2 w-2 rounded-full", syncLabel === "Terhubung" ? "bg-emerald-500" : "bg-amber-500")} aria-hidden /><RefreshCw className="h-3 w-3" aria-hidden />{syncLabel ?? "Status sistem"}</span>
          <Link href="/kepala-sekolah/pengumuman" aria-label="Notifikasi" className="relative grid h-10 w-10 place-items-center rounded-lg border border-white/25 bg-white/10 text-white hover:bg-white/20"><Bell className="h-5 w-5" aria-hidden />{notifications > 0 && <span className="absolute -right-1 -top-1 grid h-5 min-w-5 place-items-center rounded-full bg-orange-soft px-1 text-[10px] font-bold text-navy-deep">{notifications}</span>}</Link>
          <AccountMenu loginPath="/kepala-sekolah/login" />
        </div>
      </header>

      <div className={offsetClass}><div className="p-4 pb-28 md:pb-6 lg:p-6">{children}</div></div>

      <HybridDrawer
        open={drawerOpen}
        onOpenChange={setDrawerOpen}
        ariaLabel="Menu kepala sekolah"
        header={<>{brand}<span className="min-w-0 leading-tight"><span className="block truncate text-xs font-semibold text-white">{displayName}</span><span className="block text-[11px] text-cyan-soft">Kepala Sekolah · SMP Empat Lima 3</span></span></>}
        items={NAV}
        isActive={active}
        footer={footerLinks}
      />
      <HybridBottomNav items={NAV} isActive={active} open={drawerOpen} onMenu={() => setDrawerOpen(true)} ariaLabel="Navigasi bawah kepala sekolah" />
      <SessionGuard loginPath="/kepala-sekolah/login" />
    </div>
  );
}
export function KsAvatar({ head, size = 48 }: { head: Headmaster | null; size?: number }) { return <span className="grid shrink-0 place-items-center overflow-hidden rounded-full border bg-muted" style={{ width: size, height: size }}>{head?.photoUrl ? <img src={head.photoUrl} alt={head.name} className="h-full w-full object-cover" /> : <span className="text-lg font-bold text-royal" aria-hidden>{(head?.name ?? "?").charAt(0)}</span>}</span>; }
