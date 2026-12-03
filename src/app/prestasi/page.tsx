"use client";

import { useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Trophy, Search } from "lucide-react";
import { ACHIEVEMENT_CATEGORIES } from "@/lib/site";
import { MOCK_ACHIEVEMENTS } from "@/lib/data/content";
import { Container, PageHero, SimulatedBadge, EmptyState } from "@/components/school/common";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

export default function Page() {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("Semua");
  const [year, setYear] = useState("Semua");
  const published = MOCK_ACHIEVEMENTS.filter((a) => a.status === "published");
  const years = useMemo(() => ["Semua", ...Array.from(new Set(published.map((a) => a.academicYear))).sort().reverse()], [published]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return published.filter((a) =>
      (!q || a.title.toLowerCase().includes(q) || a.studentName.toLowerCase().includes(q)) &&
      (category === "Semua" || a.category === category) &&
      (year === "Semua" || a.academicYear === year)
    );
  }, [query, category, year, published]);

  return (
    <>
      <PageHero kicker="Prestasi" title="Prestasi" description="Prestasi akademik, olahraga, seni, keagamaan, ekstrakurikuler, dan sekolah." crumbs={[{ label: "Prestasi" }]} image="/images/achievement.svg" />
      <Container className="py-12">
        <div className="mb-5"><SimulatedBadge label="Konten contoh — prestasi resmi dikelola administrator" /></div>
        <div className="mb-6 grid gap-3 rounded-2xl border bg-card p-4 sm:grid-cols-[1fr_1fr_1fr]">
          <div className="relative"><Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" aria-hidden /><input type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Cari prestasi…" aria-label="Cari prestasi" className="w-full rounded-lg border bg-background py-2.5 pl-9 pr-3 text-sm" /></div>
          <label className="sr-only" htmlFor="ach-cat">Kategori</label>
          <select id="ach-cat" value={category} onChange={(e) => setCategory(e.target.value)} className="rounded-lg border bg-background px-3 py-2.5 text-sm"><option value="Semua">Semua kategori</option>{ACHIEVEMENT_CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}</select>
          <label className="sr-only" htmlFor="ach-year">Tahun pelajaran</label>
          <select id="ach-year" value={year} onChange={(e) => setYear(e.target.value)} className="rounded-lg border bg-background px-3 py-2.5 text-sm">{years.map((y) => <option key={y} value={y}>{y === "Semua" ? "Semua tahun" : y}</option>)}</select>
        </div>

        {filtered.length === 0 ? <EmptyState title="Belum ada prestasi" description="Konten prestasi resmi akan ditampilkan setelah diisi administrator." /> : (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {filtered.map((a) => (
              <Card key={a.id} className="group overflow-hidden border bg-card p-0 transition-all hover:-translate-y-1 hover:shadow-lg">
                <Link href={`/prestasi/${a.slug}`} className="block">
                  <div className="relative aspect-[16/10] bg-muted"><Image src={a.photo} alt="" fill sizes="(max-width: 768px) 100vw, 33vw" className="object-cover" /><span className="absolute left-3 top-3 grid h-8 w-8 place-items-center rounded-lg bg-orange-soft text-navy-deep"><Trophy className="h-4 w-4" aria-hidden /></span></div>
                  <div className="p-5">
                    <Badge variant="outline" className="mb-2 border-royal/30 text-royal">{a.category}</Badge>
                    <h3 className="font-bold leading-snug text-navy-deep group-hover:text-royal">{a.title}</h3>
                    <p className="mt-1.5 text-sm text-muted-foreground">{a.studentName}</p>
                    <p className="mt-1 text-xs text-muted-foreground">{a.level} · {new Date(a.date).toLocaleDateString("id-ID", { day: "numeric", month: "long", year: "numeric" })}</p>
                  </div>
                </Link>
              </Card>
            ))}
          </div>
        )}
      </Container>
    </>
  );
}
