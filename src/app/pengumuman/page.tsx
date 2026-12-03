"use client";

import { useMemo, useState } from "react";
import { CalendarDays, Clock, Megaphone, Search } from "lucide-react";
import { ANNOUNCEMENT_TYPES } from "@/lib/site";
import { MOCK_ANNOUNCEMENTS } from "@/lib/data/content";
import { Container, PageHero, SimulatedBadge, EmptyState } from "@/components/school/common";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

export default function Page() {
  const [query, setQuery] = useState("");
  const [type, setType] = useState("Semua");
  const [priorityOnly, setPriorityOnly] = useState(false);

  const published = MOCK_ANNOUNCEMENTS.filter((a) => a.status === "published" && !(a.status as string).match(/draft|archived/));
  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return published
      .filter((a) => (!q || a.title.toLowerCase().includes(q) || a.content.toLowerCase().includes(q)) && (type === "Semua" || a.type === type) && (!priorityOnly || a.priority))
      .sort((a, b) => Number(b.priority) - Number(a.priority) || (a.publishedAt < b.publishedAt ? 1 : -1));
  }, [query, type, priorityOnly, published]);

  return (
    <>
      <PageHero kicker="Papan Informasi Digital" title="Pengumuman" description="Pengumuman umum, ujian, jadwal kegiatan, PPDB, libur, dan informasi penting." crumbs={[{ label: "Pengumuman" }]} image="/images/announcement.svg" />
      <Container className="py-12">
        <div className="mb-5"><SimulatedBadge label="Konten contoh — pengumuman resmi dikelola administrator" /></div>
        <div className="mb-6 grid gap-3 rounded-2xl border bg-card p-4 sm:grid-cols-[1fr_1fr_auto]">
          <div className="relative"><Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" aria-hidden /><input type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Cari pengumuman…" aria-label="Cari pengumuman" className="w-full rounded-lg border bg-background py-2.5 pl-9 pr-3 text-sm" /></div>
          <label className="sr-only" htmlFor="ann-type">Jenis</label>
          <select id="ann-type" value={type} onChange={(e) => setType(e.target.value)} className="rounded-lg border bg-background px-3 py-2.5 text-sm"><option value="Semua">Semua jenis</option>{ANNOUNCEMENT_TYPES.map((t) => <option key={t} value={t}>{t}</option>)}</select>
          <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={priorityOnly} onChange={(e) => setPriorityOnly(e.target.checked)} className="h-4 w-4 accent-royal" />Prioritas</label>
        </div>

        {filtered.length === 0 ? <EmptyState title="Tidak ada pengumuman" description="Coba ubah kata kunci atau filter." /> : (
          <ul className="grid gap-3">
            {filtered.map((a) => (
              <li key={a.id}>
                <Card className={`border bg-card p-5 ${a.priority ? "border-orange-soft ring-1 ring-orange-soft/40" : ""}`}>
                  <div className="flex flex-col gap-3 sm:flex-row sm:items-start">
                    <span className={`grid h-11 w-11 shrink-0 place-items-center rounded-lg ${a.priority ? "bg-orange-soft text-navy-deep" : "bg-royal/10 text-royal"}`}><Megaphone className="h-5 w-5" aria-hidden /></span>
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        {a.priority && <Badge className="border-0 bg-orange-soft text-navy-deep">Prioritas</Badge>}
                        <Badge variant="outline">{a.type}</Badge>
                      </div>
                      <h3 className="mt-1.5 font-bold text-navy-deep">{a.title}</h3>
                      <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">{a.content}</p>
                      <div className="mt-2.5 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted-foreground">
                        <span className="inline-flex items-center gap-1"><CalendarDays className="h-3 w-3" aria-hidden /> Dipublikasi {a.publishedAt ? new Date(a.publishedAt).toLocaleDateString("id-ID") : "-"}</span>
                        {(a.startsAt || a.endsAt) && <span className="inline-flex items-center gap-1"><Clock className="h-3 w-3" aria-hidden /> Berlaku {a.startsAt ? new Date(a.startsAt).toLocaleDateString("id-ID") : "…"} – {a.endsAt ? new Date(a.endsAt).toLocaleDateString("id-ID") : "…"}</span>}
                      </div>
                    </div>
                  </div>
                </Card>
              </li>
            ))}
          </ul>
        )}
      </Container>
    </>
  );
}
