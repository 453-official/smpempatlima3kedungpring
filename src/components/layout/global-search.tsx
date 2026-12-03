"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { Search, FileText, Image as ImageIcon, Megaphone, CalendarDays, Layers, Trophy } from "lucide-react";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { PUBLISHED_NEWS } from "@/lib/data/news";
import { MOCK_ANNOUNCEMENTS, MOCK_EVENTS, MOCK_PHOTOS, MOCK_PROGRAMS, MOCK_ACHIEVEMENTS } from "@/lib/data/content";
import { NAV_ITEMS } from "@/lib/site";

interface SearchResult {
  id: string;
  title: string;
  subtitle?: string;
  href: string;
  type: "Halaman" | "Berita" | "Pengumuman" | "Kegiatan" | "Galeri" | "Program" | "Prestasi";
}

const ICONS: Record<SearchResult["type"], typeof FileText> = {
  Halaman: FileText,
  Berita: FileText,
  Pengumuman: Megaphone,
  Kegiatan: CalendarDays,
  Galeri: ImageIcon,
  Program: Layers,
  Prestasi: Trophy,
};

function collectPages(): SearchResult[] {
  const out: SearchResult[] = [{ id: "home", title: "Beranda", href: "/", type: "Halaman" }];
  const walk = (items: typeof NAV_ITEMS, prefix = "") => {
    for (const item of items) {
      out.push({ id: prefix + item.href, title: item.label, href: item.href, type: "Halaman" });
      if (item.children) walk(item.children, prefix + item.href + ">");
    }
  };
  walk(NAV_ITEMS);
  out.push({ id: "media-sosial", title: "Media Sosial", href: "/media-sosial", type: "Halaman" });
  return out;
}

export function GlobalSearch({ open, onOpenChange }: { open: boolean; onOpenChange: (v: boolean) => void }) {
  const [query, setQuery] = useState("");
  const pages = useMemo(collectPages, []);

  const results = useMemo<SearchResult[]>(() => {
    const q = query.trim().toLowerCase();
    if (!q) return [];
    const match = (s?: string) => (s ?? "").toLowerCase().includes(q);
    const out: SearchResult[] = [];

    for (const p of pages) if (match(p.title)) out.push(p);

    for (const n of PUBLISHED_NEWS)
      if (match(n.title) || match(n.summary) || match(n.category) || n.tags.some(match))
        out.push({ id: n.id, title: n.title, subtitle: `Berita · ${n.category}`, href: `/berita/${n.slug}`, type: "Berita" });

    for (const a of MOCK_ANNOUNCEMENTS.filter((a) => a.status === "published"))
      if (match(a.title) || match(a.content) || match(a.type))
        out.push({ id: a.id, title: a.title, subtitle: `Pengumuman · ${a.type}`, href: `/pengumuman`, type: "Pengumuman" });

    for (const e of MOCK_EVENTS)
      if (match(e.title) || match(e.category))
        out.push({ id: e.id, title: e.title, subtitle: `Kegiatan · ${e.category}`, href: `/akademik/kalender-akademik`, type: "Kegiatan" });

    for (const p of MOCK_PHOTOS)
      if (match(p.caption) || match(p.category))
        out.push({ id: p.id, title: p.caption, subtitle: `Galeri · ${p.category}`, href: `/galeri`, type: "Galeri" });

    for (const p of MOCK_PROGRAMS)
      if (match(p.title) || match(p.summary) || match(p.category))
        out.push({ id: p.id, title: p.title, subtitle: `Program · ${p.category}`, href: `/program/${p.category === "Intrakurikuler" ? "intrakurikuler" : p.category === "Kokurikuler" ? "kokurikuler" : p.category === "Ekstrakurikuler" ? "ekstrakurikuler" : p.category === "Kegiatan Keagamaan" ? "keagamaan" : p.category === "Pembinaan Karakter" ? "pembinaan-karakter" : p.category === "Kegiatan Sosial" ? "kegiatan-sosial" : "kesehatan-sekolah"}`, type: "Program" });

    for (const a of MOCK_ACHIEVEMENTS.filter((a) => a.status === "published"))
      if (match(a.title) || match(a.studentName) || match(a.category))
        out.push({ id: a.id, title: a.title, subtitle: `Prestasi · ${a.category}`, href: `/prestasi/${a.slug}`, type: "Prestasi" });

    return out.slice(0, 40);
  }, [query, pages]);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="top-[12%] max-w-2xl translate-y-0 gap-0 p-0">
        <DialogTitle className="sr-only">Pencarian global</DialogTitle>
        <div className="flex items-center gap-3 border-b px-4 py-3">
          <Search className="h-5 w-5 shrink-0 text-muted-foreground" aria-hidden />
          <input
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Cari berita, pengumuman, kegiatan, galeri, program, prestasi…"
            aria-label="Kata kunci pencarian"
            className="w-full bg-transparent text-base outline-none placeholder:text-muted-foreground"
          />
          <kbd className="hidden rounded border px-1.5 py-0.5 text-xs text-muted-foreground sm:inline">Esc</kbd>
        </div>
        <div className="max-h-[60vh] overflow-y-auto p-2" role="listbox" aria-label="Hasil pencarian">
          {query.trim() === "" ? (
            <p className="px-3 py-8 text-center text-sm text-muted-foreground">
              Ketik kata kunci untuk mencari di seluruh situs. Tekan <kbd className="rounded border px-1">Ctrl</kbd>+<kbd className="rounded border px-1">K</kbd> kapan saja.
            </p>
          ) : results.length === 0 ? (
            <p className="px-3 py-8 text-center text-sm text-muted-foreground">Tidak ada hasil untuk “{query}”.</p>
          ) : (
            <ul className="grid gap-0.5">
              {results.map((r) => {
                const Icon = ICONS[r.type];
                return (
                  <li key={`${r.type}-${r.id}`}>
                    <Link
                      href={r.href}
                      onClick={() => onOpenChange(false)}
                      className="flex items-center gap-3 rounded-lg px-3 py-2.5 transition-colors hover:bg-accent"
                    >
                      <Icon className="h-4 w-4 shrink-0 text-royal" aria-hidden />
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-sm font-medium">{r.title}</span>
                        {r.subtitle && <span className="block truncate text-xs text-muted-foreground">{r.subtitle}</span>}
                      </span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
