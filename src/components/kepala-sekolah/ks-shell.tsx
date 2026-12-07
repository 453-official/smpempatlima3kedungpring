"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { GraduationCap, Home, Users, LayoutGrid, Megaphone, Settings, Bell, LogOut, RefreshCw } from "lucide-react";
import type { Headmaster } from "@/types/kepala-sekolah";
import { cn } from "@/lib/utils";
import { SessionGuard, BackToSite } from "@/components/layout/session-guard";
import { AccountMenu } from "@/components/layout/account-menu";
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
  const displayName = accountDisplayName(session?.name, head?.name, "Kepala Sekolah");
  return (
    <div className="portal-theme min-h-screen bg-cream">
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 flex-col theme-sidebar text-white lg:flex">
        <div className="flex h-16 items-center gap-3 border-b border-white/10 px-4"><span className="grid h-9 w-9 place-items-center rounded-lg bg-royal"><GraduationCap className="h-5 w-5" aria-hidden /></span><div className="leading-tight"><p className="text-sm font-bold">Kepala Sekolah</p><p className="text-[11px] uppercase tracking-wider text-cyan-soft">SMP Empat Lima 3</p></div></div>
        <nav aria-label="Menu kepala sekolah" className="flex-1 overflow-y-auto p-3">{NAV.map((n) => <Link key={n.href} href={n.href} aria-current={active(n.href) ? "page" : undefined} className={cn("mb-1 flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors", active(n.href) ? "bg-gradient-to-r from-royal to-cyan-soft/70 font-semibold text-white shadow-lg shadow-royal/40" : "text-slate-300 hover:bg-white/5 hover:text-white")}><n.icon className="h-4 w-4 shrink-0" aria-hidden />{n.label}</Link>)}</nav>
        <div className="border-t border-white/10 p-3"><div className="mb-1"><BackToSite className="w-full justify-center border-white/20 bg-transparent text-slate-200 hover:bg-white/10 hover:text-white" /></div><Link href="/admin" className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm text-slate-300 hover:bg-white/5 hover:text-white"><Users className="h-4 w-4" /> Dashboard Admin</Link><button type="button" onClick={() => { clearSession(); window.location.href = "/kepala-sekolah/login"; }} className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm text-slate-300 hover:bg-white/5 hover:text-white"><LogOut className="h-4 w-4" /> Keluar</button></div>
      </aside>

      <header className="theme-hero-band sticky top-0 z-20 flex h-16 items-center justify-between gap-3 px-4 text-white shadow-lg shadow-navy-deep/20 lg:ml-64 lg:px-6">
        <div className="flex min-w-0 items-center gap-3"><KsAvatar head={head} size={36} /><div className="min-w-0"><p className="truncate text-sm font-bold text-white">{displayName}</p><p className="truncate text-xs text-cyan-100/85">{head ? `${head.title} · TP ${head.academicYear}` : " "}</p></div></div>
        <div className="flex items-center gap-2"><span className="hidden items-center gap-1.5 rounded-full border border-white/25 bg-white/10 px-2.5 py-1 text-xs font-medium text-cyan-50 sm:inline-flex" title="Status pembaruan data sistem"><span className={cn("h-2 w-2 rounded-full", syncLabel === "Terhubung" ? "bg-emerald-500" : "bg-amber-500")} aria-hidden /><RefreshCw className="h-3 w-3" aria-hidden />{syncLabel ?? "Status sistem"}</span><Link href="/kepala-sekolah/pengumuman" aria-label="Notifikasi" className="relative grid h-10 w-10 place-items-center rounded-lg border border-white/25 bg-white/10 text-white hover:bg-white/20"><Bell className="h-5 w-5" aria-hidden />{notifications > 0 && <span className="absolute -right-1 -top-1 grid h-5 min-w-5 place-items-center rounded-full bg-orange-soft px-1 text-[10px] font-bold text-navy-deep">{notifications}</span>}</Link><AccountMenu loginPath="/kepala-sekolah/login" /></div>
      </header>

      <div className="lg:ml-64"><div className="p-4 lg:p-6">{children}</div></div>
      <nav aria-label="Navigasi bawah" className="fixed inset-x-0 bottom-0 z-30 border-t bg-white lg:hidden"><div className="grid grid-cols-4">{NAV.map((n) => <Link key={n.href} href={n.href} className={cn("flex flex-col items-center gap-1 py-2 text-[11px]", active(n.href) ? "text-royal" : "text-muted-foreground")}><n.icon className="h-5 w-5" />{n.short}</Link>)}</div></nav>
      <div className="h-16 lg:hidden" aria-hidden />
      <SessionGuard loginPath="/kepala-sekolah/login" />
    </div>
  );
}
export function KsAvatar({ head, size = 48 }: { head: Headmaster | null; size?: number }) { return <span className="grid shrink-0 place-items-center overflow-hidden rounded-full border bg-muted" style={{ width: size, height: size }}>{head?.photoUrl ? <img src={head.photoUrl} alt={head.name} className="h-full w-full object-cover" /> : <span className="text-lg font-bold text-royal" aria-hidden>{(head?.name ?? "?").charAt(0)}</span>}</span>; }
