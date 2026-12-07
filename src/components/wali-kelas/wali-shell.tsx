"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { GraduationCap, Home, Users, BookOpen, StickyNote, Megaphone, Settings, Bell, LogOut, ClipboardCheck, FileText } from "lucide-react";
import type { WaliKelas } from "@/types/wali-kelas";
import { cn } from "@/lib/utils";
import { SessionGuard, BackToSite } from "@/components/layout/session-guard";
import { AccountMenu } from "@/components/layout/account-menu";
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
  const displayName = accountDisplayName(session?.name, wali?.name, "Wali Kelas");
  return (
    <div className="portal-theme min-h-screen bg-cream">
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 flex-col theme-sidebar text-white lg:flex">
        <div className="flex h-16 items-center gap-3 border-b border-white/10 px-4"><span className="grid h-9 w-9 place-items-center rounded-lg bg-royal"><GraduationCap className="h-5 w-5" aria-hidden /></span><div className="leading-tight"><p className="text-sm font-bold">Wali Kelas</p><p className="text-[11px] uppercase tracking-wider text-cyan-soft">SMP Empat Lima 3</p></div></div>
        <nav aria-label="Menu wali kelas" className="flex-1 overflow-y-auto p-3">{NAV.map((n) => <Link key={n.href + n.label} href={n.href} aria-current={active(n.href) ? "page" : undefined} className={cn("mb-1 flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors", active(n.href) ? "bg-gradient-to-r from-royal to-cyan-soft/70 font-semibold text-white shadow-lg shadow-royal/40" : "text-slate-300 hover:bg-white/5 hover:text-white")}><n.icon className="h-4 w-4 shrink-0" aria-hidden />{n.label}</Link>)}</nav>
        <div className="border-t border-white/10 p-3"><div className="mb-1"><BackToSite className="w-full justify-center border-white/20 bg-transparent text-slate-200 hover:bg-white/10 hover:text-white" /></div><Link href="/" className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm text-slate-300 hover:bg-white/5 hover:text-white"><Home className="h-4 w-4" /> Situs sekolah</Link><button type="button" onClick={() => { clearSession(); window.location.href = "/wali-kelas/login"; }} className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm text-slate-300 hover:bg-white/5 hover:text-white"><LogOut className="h-4 w-4" /> Keluar</button></div>
      </aside>

      <header className="theme-hero-band sticky top-0 z-20 flex h-16 items-center justify-between gap-3 px-4 text-white shadow-lg shadow-navy-deep/20 lg:ml-64 lg:px-6">
        <div className="flex min-w-0 items-center gap-3"><WaliAvatar wali={wali} size={36} /><div className="min-w-0"><p className="truncate text-sm font-bold text-white">{displayName}</p><p className="truncate text-xs text-cyan-100/85">{wali ? `Wali Kelas · ${wali.className} · TP ${wali.academicYear}` : " "}</p></div></div>
        <div className="flex items-center gap-2"><Link href="/wali-kelas/pengumuman" aria-label="Notifikasi" className="relative grid h-10 w-10 place-items-center rounded-lg border border-white/25 bg-white/10 text-white hover:bg-white/20"><Bell className="h-5 w-5" aria-hidden />{notifications > 0 && <span className="absolute -right-1 -top-1 grid h-5 min-w-5 place-items-center rounded-full bg-orange-soft px-1 text-[10px] font-bold text-navy-deep">{notifications}</span>}</Link><AccountMenu loginPath="/wali-kelas/login" /></div>
      </header>

      <div className="lg:ml-64"><div className="p-4 lg:p-6">{children}</div></div>

      <nav aria-label="Navigasi bawah" className="fixed inset-x-0 bottom-0 z-30 border-t bg-white lg:hidden"><div className="grid grid-cols-4">
        <Link href="/wali-kelas/dashboard" className={cn("flex flex-col items-center gap-1 py-2 text-[11px]", active("/wali-kelas/dashboard") ? "text-royal" : "text-muted-foreground")}><Home className="h-5 w-5" />Home</Link>
        <Link href="/wali-kelas/siswa" className={cn("flex flex-col items-center gap-1 py-2 text-[11px]", active("/wali-kelas/siswa") ? "text-royal" : "text-muted-foreground")}><Users className="h-5 w-5" />Siswa</Link>
        <Link href="/wali-kelas/catatan" className={cn("flex flex-col items-center gap-1 py-2 text-[11px]", active("/wali-kelas/catatan") ? "text-royal" : "text-muted-foreground")}><StickyNote className="h-5 w-5" />Catatan</Link>
        <Link href="/wali-kelas/pengaturan" className={cn("flex flex-col items-center gap-1 py-2 text-[11px]", active("/wali-kelas/pengaturan") ? "text-royal" : "text-muted-foreground")}><Settings className="h-5 w-5" />Setelan</Link>
      </div></nav>
      <div className="h-16 lg:hidden" aria-hidden />
      <SessionGuard loginPath="/wali-kelas/login" />
    </div>
  );
}

export function WaliAvatar({ wali, size = 48 }: { wali: WaliKelas | null; size?: number }) {
  return <span className="grid shrink-0 place-items-center overflow-hidden rounded-full border bg-muted" style={{ width: size, height: size }}>{wali?.photoUrl ? <img src={wali.photoUrl} alt={wali.name} className="h-full w-full object-cover" /> : <span className="text-lg font-bold text-royal" aria-hidden>{(wali?.name ?? "?").charAt(0)}</span>}</span>;
}
