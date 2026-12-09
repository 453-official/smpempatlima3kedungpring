"use client";

import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { Bell, GraduationCap, Home, CalendarDays, BookOpen, ClipboardList, Award, BarChart3, HelpCircle, Megaphone, Settings, LogOut , PenLine } from "lucide-react";
import type { Student } from "@/types/student";
import { cn } from "@/lib/utils";
import { SessionGuard, BackToSite } from "@/components/layout/session-guard";
import { AccountMenu } from "@/components/layout/account-menu";
import { clearSession } from "@/hooks/use-auto-logout";
import { accountDisplayName, useSessionProfile } from "@/hooks/use-session-profile";
import { useHideOnScroll } from "@/hooks/use-hide-on-scroll";

const NAV = [
  { label: "Ringkasan", href: "/siswa/dashboard", icon: Home, short: "Home" },
  { label: "Jadwal", href: "/siswa/jadwal", icon: CalendarDays, short: "Jadwal" },
  { label: "Mata Pelajaran", href: "/siswa/mata-pelajaran", icon: BookOpen, short: "Mapel" },
  { label: "Tugas", href: "/siswa/tugas", icon: ClipboardList, short: "Tugas" },
  { label: "Kuis", href: "/siswa/kuis", icon: HelpCircle, short: "Kuis" },
  { label: "Nilai", href: "/siswa/nilai", icon: Award, short: "Nilai" },
  { label: "Kehadiran", href: "/siswa/kehadiran", icon: BarChart3, short: "Hadir" },
  { label: "Karya & Artikel", href: "/siswa/karya", icon: PenLine, short: "Karya" },
  { label: "Pengumuman", href: "/siswa/pengumuman", icon: Megaphone, short: "Info" },
  { label: "Pengaturan", href: "/siswa/pengaturan", icon: Settings, short: "Setelan" },
];

export function StudentShell({ student, children, notifications = 0 }: { student: Student | null; children: React.ReactNode; notifications?: number }) {
  const pathname = usePathname();
  const isActive = (href: string) => pathname === href || pathname?.startsWith(href + "/");
  const session = useSessionProfile();
  const navAutoHidden = useHideOnScroll();
  const displayName = accountDisplayName(session?.name, student?.name, "Siswa");
  // Alumni hanya melihat arsip personalnya (ringkasan, riwayat pelajaran/nilai, pengaturan) —
  // tanpa jadwal, tugas, karya, kehadiran berjalan, dan pengumuman kegiatan sekolah.
  const isAlumni = session?.activeCategoryCode === "ALUMNI";
  const navItems = (isAlumni ? NAV.filter((n) => ["/siswa/dashboard", "/siswa/mata-pelajaran", "/siswa/nilai", "/siswa/pengaturan"].includes(n.href)) : NAV).map((n) =>
    isAlumni && n.href === "/siswa/mata-pelajaran" ? { ...n, label: "Riwayat Pelajaran", short: "Riwayat" } : n,
  );

  return (
    <div className="portal-theme min-h-screen bg-cream">
      {/* Sidebar desktop */}
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 flex-col theme-sidebar text-white lg:flex">
        <div className="flex h-16 items-center gap-3 border-b border-white/10 px-4">
          <span className="grid h-9 w-9 place-items-center rounded-lg bg-royal"><GraduationCap className="h-5 w-5" aria-hidden /></span>
          <div className="leading-tight"><p className="text-sm font-bold">Akun Siswa</p><p className="text-[11px] uppercase tracking-wider text-cyan-soft">SMP Empat Lima 3</p></div>
        </div>
        <nav aria-label="Menu siswa" className="flex-1 overflow-y-auto p-3">
          {navItems.map((n) => (
            <Link key={n.href} href={n.href} aria-current={isActive(n.href) ? "page" : undefined}
              className={cn("mb-1 flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors", isActive(n.href) ? "bg-gradient-to-r from-royal to-cyan-soft/70 font-semibold text-white shadow-lg shadow-royal/40" : "text-slate-300 hover:bg-white/5 hover:text-white")}>
              <n.icon className="h-4 w-4 shrink-0" aria-hidden />{n.label}
            </Link>
          ))}
        </nav>
        <div className="border-t border-white/10 p-3">
          <Link href="/" className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm text-slate-300 hover:bg-white/5 hover:text-white"><Home className="h-4 w-4" /> Situs sekolah</Link>
          <button type="button" onClick={() => { clearSession(); window.location.href = "/login"; }} className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm text-slate-300 hover:bg-white/5 hover:text-white"><LogOut className="h-4 w-4" /> Keluar</button>
        </div>
      </aside>

      {/* Header */}
      <header className="theme-hero-band sticky top-0 z-20 flex h-16 items-center justify-between gap-3 px-4 text-white shadow-lg shadow-navy-deep/20 lg:ml-64 lg:px-6">
        <div className="flex min-w-0 items-center gap-3">
          <StudentAvatar student={student} size={36} />
          <div className="min-w-0">
          <p className="truncate text-sm font-bold text-white">{displayName}</p>
          <p className="truncate text-xs text-cyan-100/85">{student ? (student.isSimulation ? `Siswa · TP ${student.academicYear}` : `NIS ${student.nis} · NISN ${student.nisn} · ${student.className} · TP ${student.academicYear}`) : " "}</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          {!isAlumni && (
          <Link href="/siswa/pengumuman" aria-label="Notifikasi" className="relative grid h-10 w-10 place-items-center rounded-lg border border-white/25 bg-white/10 text-white hover:bg-white/20">
            <Bell className="h-5 w-5" aria-hidden />
            {notifications > 0 && <span className="absolute -right-1 -top-1 grid h-5 min-w-5 place-items-center rounded-full bg-orange-soft px-1 text-[10px] font-bold text-navy-deep">{notifications}</span>}
          </Link>
          )}
          <AccountMenu loginPath="/login" />
        </div>
      </header>

      {/* Profil header (mobile + ringkasan) */}
      <div className="lg:ml-64">
        <div className="p-4 lg:p-6">{children}</div>
      </div>

      {/* Bottom bar mobile */}
      <nav aria-label="Navigasi bawah" className={`fixed inset-x-0 bottom-0 z-30 border-t bg-white transition-all duration-300 lg:hidden ${navAutoHidden ? "pointer-events-none translate-y-full opacity-0" : "translate-y-0 opacity-100"}`}>
        <div className="grid grid-cols-4">
          {navItems.filter((n) => n.href !== "/siswa/pengaturan").slice(0, 4).map((n) => (
            <Link key={n.href} href={n.href} className={cn("flex flex-col items-center gap-0.5 py-1.5 text-[10px]", isActive(n.href) ? "text-royal" : "text-muted-foreground")}>
              <n.icon className="h-[18px] w-[18px]" aria-hidden />{n.short}
            </Link>
          ))}
          <Link href="/siswa/pengaturan" className={cn("flex flex-col items-center gap-0.5 py-1.5 text-[10px]", pathname?.startsWith("/siswa") && !["/siswa/dashboard","/siswa/jadwal","/siswa/mata-pelajaran","/siswa/tugas"].some(p=>pathname===p) ? "text-royal" : "text-muted-foreground")}>
            <Settings className="h-[18px] w-[18px]" aria-hidden />Lainnya
          </Link>
        </div>
      </nav>
      {/* spacing for bottom bar */}
      <div className="h-16 lg:hidden" aria-hidden />
      <SessionGuard loginPath="/login" />
    </div>
  );
}

export function StudentAvatar({ student, size = 48 }: { student: Student | null; size?: number }) {
  return (
    <span className="grid shrink-0 place-items-center overflow-hidden rounded-full border bg-muted" style={{ width: size, height: size }}>
      {student?.photoUrl ? <Image src={student.photoUrl} alt={student.name} width={size} height={size} className="h-full w-full object-cover" /> : <span className="text-lg font-bold text-royal" aria-hidden>{(student?.name ?? "?").charAt(0)}</span>}
    </span>
  );
}
