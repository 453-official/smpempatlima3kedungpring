"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { Clock, Search } from "lucide-react";
import type { NewsArticle } from "@/types";
import { NEWS_CATEGORIES } from "@/lib/site";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { EmptyState } from "./common";

const PAGE_SIZE = 6;

export function NewsBrowser({ articles }: { articles: NewsArticle[] }) {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("Semua");
  const [year, setYear] = useState("Semua");
  const [page, setPage] = useState(1);

  const categories = useMemo(() => ["Semua", ...Array.from(new Set([...NEWS_CATEGORIES, ...articles.map((a) => a.category)]))], [articles]);
  const years = useMemo(() => ["Semua", ...Array.from(new Set(articles.map((a) => new Date(a.publishedAt).getFullYear()).filter((y) => !isNaN(y)))).sort((a, b) => b - a).map(String)], [articles]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return articles.filter((a) => {
      const matchesQ = !q || a.title.toLowerCase().includes(q) || a.summary.toLowerCase().includes(q) || a.author.toLowerCase().includes(q) || a.tags.some((t) => t.toLowerCase().includes(q)) || a.category.toLowerCase().includes(q);
      const matchesCat = category === "Semua" || a.category === category;
      const matchesYear = year === "Semua" || String(new Date(a.publishedAt).getFullYear()) === year;
      return matchesQ && matchesCat && matchesYear;
    });
  }, [articles, query, category, year]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const current = Math.min(page, totalPages);
  const pageItems = filtered.slice((current - 1) * PAGE_SIZE, current * PAGE_SIZE);

  const reset = () => setPage(1);

  return (
    <div>
      {/* Filters */}
      <div className="mb-6 grid gap-3 rounded-2xl border bg-card p-4 sm:grid-cols-[1fr_auto_auto]">
        <div className="relative">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" aria-hidden />
          <input
            type="search"
            value={query}
            onChange={(e) => { setQuery(e.target.value); reset(); }}
            placeholder="Cari berita…"
            aria-label="Pencarian berita"
            className="w-full rounded-lg border bg-background py-2.5 pl-9 pr-3 text-sm outline-none focus:border-royal"
          />
        </div>
        <label className="sr-only" htmlFor="news-cat">Kategori</label>
        <select id="news-cat" value={category} onChange={(e) => { setCategory(e.target.value); reset(); }} className="rounded-lg border bg-background px-3 py-2.5 text-sm">
          {categories.map((c) => <option key={c} value={c}>{c}</option>)}
        </select>
        <label className="sr-only" htmlFor="news-year">Tahun</label>
        <select id="news-year" value={year} onChange={(e) => { setYear(e.target.value); reset(); }} className="rounded-lg border bg-background px-3 py-2.5 text-sm">
          {years.map((y) => <option key={y} value={y}>{y === "Semua" ? "Semua tahun" : y}</option>)}
        </select>
      </div>

      <p className="mb-4 text-sm text-muted-foreground" aria-live="polite">{filtered.length} berita ditemukan</p>

      {pageItems.length === 0 ? (
        <EmptyState title="Tidak ada berita" description="Coba ubah kata kunci atau filter kategori." />
      ) : (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {pageItems.map((n) => (
            <Card key={n.id} className="group overflow-hidden border bg-card p-0 transition-all hover:-translate-y-1 hover:shadow-lg">
              <Link href={`/berita/${n.slug}`} className="block">
                <div className="relative aspect-[16/10] overflow-hidden bg-muted">
                  <Image src={n.thumbnail} alt="" fill sizes="(max-width: 768px) 100vw, 33vw" className="object-cover transition-transform duration-500 group-hover:scale-105" />
                  <span className="absolute left-3 top-3 rounded-full bg-royal px-3 py-1 text-xs font-semibold text-white">{n.category}</span>
                </div>
                <div className="p-5">
                  <p className="flex flex-wrap items-center gap-1.5 text-xs text-muted-foreground">
                    <Clock className="h-3 w-3" aria-hidden />
                    {n.publishedAt ? new Date(n.publishedAt).toLocaleDateString("id-ID", { day: "numeric", month: "long", year: "numeric" }) : "-"}
                    <span aria-hidden>·</span>{n.author}
                  </p>
                  <h3 className="mt-2 font-bold leading-snug text-navy-deep group-hover:text-royal">{n.title}</h3>
                  <p className="mt-2 line-clamp-3 text-sm text-muted-foreground">{n.summary}</p>
                  {n.tags.length > 0 && (
                    <div className="mt-3 flex flex-wrap gap-1.5">{n.tags.slice(0, 3).map((t) => <Badge key={t} variant="outline" className="text-xs">{t}</Badge>)}</div>
                  )}
                </div>
              </Link>
            </Card>
          ))}
        </div>
      )}

      {/* Pagination */}
      {totalPages > 1 && (
        <nav aria-label="Pagination berita" className="mt-8 flex items-center justify-center gap-2">
          <Button variant="outline" size="sm" disabled={current <= 1} onClick={() => setPage(current - 1)}>Sebelumnya</Button>
          <span className="text-sm text-muted-foreground">Halaman {current} dari {totalPages}</span>
          <Button variant="outline" size="sm" disabled={current >= totalPages} onClick={() => setPage(current + 1)}>Berikutnya</Button>
        </nav>
      )}
    </div>
  );
}
