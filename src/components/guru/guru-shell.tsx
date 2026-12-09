"use client";
import Link from "next/link"; import { usePathname } from "next/navigation";
import { GraduationCap, Home, CalendarDays, BookOpen, FileText, ClipboardList, HelpCircle, ClipboardCheck, Award, Megaphone, Settings, Bell, LogOut, Layers , Newspaper } from "lucide-react";
import { cn } from "@/lib/utils";
import { SessionGuard, BackToSite } from "@/components/layout/session-guard";
import { AccountMenu } from "@/components/layout/account-menu";
import { CategorySwitchButton } from "@/components/school/category-switcher";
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
  return (
    <div className="portal-theme min-h-screen bg-cream">
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 flex-col theme-sidebar text-white lg:flex"><div className="flex h-16 items-center gap-3 border-b border-white/10 px-4"><span className="grid h-9 w-9 place-items-center rounded-lg bg-royal"><GraduationCap className="h-5 w-5" aria-hidden /></span><div className="leading-tight"><p className="text-sm font-bold">Portal Guru</p><p className="text-[11px] uppercase tracking-wider text-cyan-soft">SMP Empat Lima 3</p></div></div><nav aria-label="Menu guru" className="flex-1 overflow-y-auto p-3">{navItems.map((n) => <Link key={n.href} href={n.href} aria-current={active(n.href) ? "page" : undefined} className={cn("mb-1 flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors", active(n.href) ? "bg-gradient-to-r from-royal to-cyan-soft/70 font-semibold text-white shadow-lg shadow-royal/40" : "text-slate-300 hover:bg-white/5 hover:text-white")}><n.icon className="h-4 w-4 shrink-0" aria-hidden />{n.label}</Link>)}</nav><div className="border-t border-white/10 p-3"><div className="mb-2"><CategorySwitchButton className="w-full justify-center" /></div><div className="mb-1"><BackToSite className="w-full justify-center border-white/20 bg-transparent text-slate-200 hover:bg-white/10 hover:text-white" /></div><Link href="/" className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm text-slate-300 hover:bg-white/5 hover:text-white"><Home className="h-4 w-4" /> Situs sekolah</Link><button type="button" onClick={() => { clearSession(); window.location.href = "/guru/login"; }} className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm text-slate-300 hover:bg-white/5 hover:text-white"><LogOut className="h-4 w-4" /> Keluar</button></div></aside>
      <header className="theme-hero-band sticky top-0 z-20 flex h-16 items-center justify-between gap-3 px-4 text-white shadow-lg shadow-navy-deep/20 lg:ml-64 lg:px-6"><div className="min-w-0"><p className="truncate text-sm font-bold text-white">{displayName}</p>{subtitle && <p className="truncate text-xs text-cyan-100/85">{subtitle}</p>}</div><div className="flex items-center gap-2"><CategorySwitchButton /><Link href="/guru/pengumuman" aria-label="Notifikasi" className="relative grid h-10 w-10 place-items-center rounded-lg border border-white/25 bg-white/10 text-white hover:bg-white/20"><Bell className="h-5 w-5" aria-hidden />{notifications > 0 && <span className="absolute -right-1 -top-1 grid h-5 min-w-5 place-items-center rounded-full bg-orange-soft px-1 text-[10px] font-bold text-navy-deep">{notifications}</span>}</Link><AccountMenu loginPath="/guru/login" /></div></header>
      <div className="lg:ml-64"><div className="p-4 lg:p-6">{children}</div></div>
      <nav aria-label="Navigasi bawah" className={`fixed inset-x-0 bottom-0 z-30 border-t bg-white transition-all duration-300 lg:hidden ${navAutoHidden ? "pointer-events-none translate-y-full opacity-0" : "translate-y-0 opacity-100"}`}><div className="grid grid-cols-5">{navItems.filter((n) => n.href !== "/guru/pengaturan").slice(0, 4).map((n) => <Link key={n.href} href={n.href} className={cn("flex flex-col items-center gap-0.5 py-1.5 text-[10px]", active(n.href) ? "text-royal" : "text-muted-foreground")}><n.icon className="h-[18px] w-[18px]" />{n.short}</Link>)}<Link href="/guru/pengaturan" className={cn("flex flex-col items-center gap-0.5 py-1.5 text-[10px]", active("/guru/pengaturan") ? "text-royal" : "text-muted-foreground")}><Layers className="h-[18px] w-[18px]" />Lainnya</Link></div></nav>
      <div className="h-16 lg:hidden" aria-hidden />
      <SessionGuard loginPath="/guru/login" />
    </div>);
}
