"use client";

import { useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Star, Trophy, Search } from "lucide-react";
import { ACHIEVEMENT_CATEGORIES } from "@/lib/site";
import { SimulatedBadge, EmptyState } from "@/components/school/common";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import type { Achievement } from "@/types";

export function AchievementBrowser({ achievements, source }: { achievements: Achievement[]; source: "supabase" | "mock" }) {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("Semua");
  const [year, setYear] = useState("Semua");

  const published = achievements.filter((a) => a.status === "published");
  const years = useMemo(() => ["Semua", ...Array.from(new Set(published.map((a) => a.academicYear).filter(Boolean))).sort().reverse()], [published]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return published.filter((a) =>
      (!q || a.title.toLowerCase().includes(q) || a.studentName.toLowerCase().includes(q)) &&
      (category === "Semua" || a.category === category) &&
      (year === "Semua" || a.academicYear === year)
    );
  }, [query, category, year, published]);

  return (
    <div>
      {source === "mock" ? (
        <div className="mb-5"><SimulatedBadge label="Konten contoh — prestasi resmi dikelola administrator" /></div>
      ) : published.length === 0 ? (
        <div className="mb-5 rounded-xl border bg-card p-4 text-sm text-muted-foreground">Belum ada prestasi yang diterbitkan. Prestasi resmi akan tampil di sini setelah dipublikasikan.</div>
      ) : null}

      <div className="mb-5 grid gap-3 rounded-2xl border bg-card p-4 sm:grid-cols-[1fr_1fr_1fr]">
        <div className="relative"><Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" aria-hidden /><input type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Cari prestasi…" aria-label="Cari prestasi" className="w-full rounded-lg border bg-background py-2.5 pl-9 pr-3 text-sm" /></div>
        <label className="sr-only" htmlFor="ach-cat">Kategori</label>
        <select id="ach-cat" value={category} onChange={(e) => setCategory(e.target.value)} className="rounded-lg border bg-background px-3 py-2.5 text-sm"><option value="Semua">Semua kategori</option>{ACHIEVEMENT_CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}</select>
        <label className="sr-only" htmlFor="ach-year">Tahun pelajaran</label>
        <select id="ach-year" value={year} onChange={(e) => setYear(e.target.value)} className="rounded-lg border bg-background px-3 py-2.5 text-sm">{years.map((y) => <option key={y} value={y}>{y === "Semua" ? "Semua tahun" : y}</option>)}</select>
      </div>

      {filtered.length === 0 ? <EmptyState title="Belum ada prestasi" description="Konten prestasi resmi akan ditampilkan di sini." /> : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((a) => (
            <Card key={a.id} className="group h-full overflow-hidden border bg-[linear-gradient(180deg,#ffffff,#fff8ec)] p-0 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-lg active:scale-[0.99]">
              <Link href={`/prestasi/${a.slug}`} className="flex h-full flex-col">
                <div className="relative aspect-[16/9] shrink-0 bg-muted">
                  <Image src={a.photo} alt="" fill sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw" className="object-cover transition-transform duration-500 group-hover:scale-105" />
                  <span className="absolute bottom-2.5 left-2.5 grid h-9 w-9 place-items-center rounded-full bg-[linear-gradient(135deg,#f59e42,#d9a521)] text-navy-deep shadow-md ring-4 ring-white/90" aria-hidden><Trophy className="h-4 w-4" /></span>
                </div>
                <div className="flex flex-1 flex-col p-4">
                  {a.category && <span><Badge variant="outline" className="border-orange-soft/50 bg-[linear-gradient(90deg,rgba(245,158,66,0.22),rgba(217,165,33,0.10))] text-[11px] font-semibold text-orange-700">{a.category}</Badge></span>}
                  <h3 className="mt-2 line-clamp-2 text-[15px] font-bold leading-snug text-navy-deep group-hover:text-royal">{a.title}</h3>
                  {(a.studentName || a.level) && (
                    <p className="mt-1 flex items-center gap-1.5 text-[13px] font-medium text-royal">
                      <Star className="h-3.5 w-3.5 shrink-0 fill-orange-soft text-orange-soft" aria-hidden />
                      <span className="truncate">{a.studentName}{a.studentName && a.level ? " · " : ""}{a.level}</span>
                    </p>
                  )}
                  {a.date && <p className="mt-0.5 text-[11px] text-muted-foreground">{new Date(a.date).toLocaleDateString("id-ID", { day: "numeric", month: "short", year: "numeric" })}</p>}
                  <span className="mt-auto inline-flex items-center gap-1 pt-3 text-xs font-semibold text-royal">Lihat prestasi <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" aria-hidden /></span>
                </div>
              </Link>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
