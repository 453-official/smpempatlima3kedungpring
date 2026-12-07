"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { BookOpen, GraduationCap, Home, MessageCircle, Newspaper } from "lucide-react";
import { cn } from "@/lib/utils";

function whatsappHref(raw?: string | null): string {
  const digits = (raw ?? "").replace(/\D/g, "");
  if (!digits) return "/kontak";
  const intl = digits.startsWith("0") ? `62${digits.slice(1)}` : digits;
  return `https://wa.me/${intl}`;
}

export function BottomNav({ whatsapp }: { whatsapp?: string | null }) {
  const pathname = usePathname();
  const hidden =
    pathname?.startsWith("/admin") ||
    pathname?.startsWith("/login") ||
    pathname?.startsWith("/siswa") ||
    pathname?.startsWith("/wali-kelas") ||
    pathname?.startsWith("/kepala-sekolah") ||
    pathname?.startsWith("/guru");
  if (hidden) return null;

  const wa = whatsappHref(whatsapp);
  const waExternal = wa.startsWith("https://");
  const isActive = (href: string) => (href === "/" ? pathname === "/" : Boolean(pathname?.startsWith(href)));

  const dockItem = (active: boolean) =>
    cn(
      "flex min-w-0 flex-1 flex-col items-center justify-center gap-1 rounded-2xl px-1 py-2 text-[10px] font-bold leading-none transition-all duration-300",
      active
        ? "bg-gradient-to-br from-royal to-cyan-soft text-white shadow-md shadow-royal/40"
        : "text-slate-300 hover:bg-white/10 hover:text-white"
    );

  return (
    <>
      <div aria-hidden className="h-[5.6rem] md:hidden" />
      <nav
        aria-label="Navigasi bawah mobile"
        className="fixed inset-x-3 bottom-3 z-40 md:hidden"
        style={{ paddingBottom: "env(safe-area-inset-bottom)" }}
      >
        <div className="relative rounded-[1.75rem] bg-navy-deep/92 shadow-2xl shadow-navy-deep/50 ring-1 ring-white/15 backdrop-blur-xl">
          <div aria-hidden className="absolute inset-x-8 top-0 h-px bg-gradient-to-r from-transparent via-cyan-soft to-transparent" />
          <div className="flex items-stretch justify-around px-2 pb-2 pt-2.5">
            <Link href="/" aria-current={isActive("/") ? "page" : undefined} className={dockItem(isActive("/"))}>
              <Home className="h-5 w-5" aria-hidden />
              <span>Beranda</span>
            </Link>

            <Link href="/program" aria-current={isActive("/program") ? "page" : undefined} className={dockItem(isActive("/program"))}>
              <BookOpen className="h-5 w-5" aria-hidden />
              <span>Program</span>
            </Link>

            {/* PPDB — tombol perisai (terinspirasi logo sekolah), bukan lingkaran */}
            <Link
              href="/ppdb"
              aria-current={isActive("/ppdb") ? "page" : undefined}
              aria-label="PPDB — Pendaftaran Peserta Didik Baru"
              className="group relative flex w-[4.6rem] shrink-0 flex-col items-center"
            >
              <span
                className="anim-pulse-ring -mt-8 flex h-[4.4rem] w-[3.9rem] flex-col items-center justify-center gap-0.5 bg-gradient-to-b from-gold via-orange-soft to-amber-600 text-navy-deep shadow-lg shadow-orange-soft/40 transition-transform duration-300 group-active:scale-95"
                style={{ clipPath: "polygon(50% 0%, 100% 16%, 100% 58%, 50% 100%, 0% 58%, 0% 16%)" }}
              >
                <GraduationCap className="mt-1.5 h-6 w-6" aria-hidden />
                <span className="text-[10px] font-black tracking-wide">PPDB</span>
              </span>
            </Link>

            <Link href="/berita" aria-current={isActive("/berita") ? "page" : undefined} className={dockItem(isActive("/berita"))}>
              <Newspaper className="h-5 w-5" aria-hidden />
              <span>Berita</span>
            </Link>

            {waExternal ? (
              <a href={wa} target="_blank" rel="noopener noreferrer" aria-label="Chat WhatsApp sekolah" className={dockItem(false)}>
                <MessageCircle className="h-5 w-5" aria-hidden />
                <span>WA CS</span>
              </a>
            ) : (
              <Link href={wa} className={dockItem(false)}>
                <MessageCircle className="h-5 w-5" aria-hidden />
                <span>WA CS</span>
              </Link>
            )}
          </div>
        </div>
      </nav>
    </>
  );
}
