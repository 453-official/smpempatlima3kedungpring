"use client";

import { useMemo, useState } from "react";
import { CalendarDays, Clock, Megaphone, Search } from "lucide-react";
import { ANNOUNCEMENT_TYPES } from "@/lib/site";
import { SimulatedBadge, EmptyState } from "@/components/school/common";
import { AnnouncementContent } from "@/components/school/announcement-content";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import type { Announcement } from "@/types";

export function AnnouncementBrowser({ announcements, source }: { announcements: Announcement[]; source: "supabase" | "mock" }) {
  const [query, setQuery] = useState("");
  const [type, setType] = useState("Semua");
  const [priorityOnly, setPriorityOnly] = useState(false);

  const published = announcements.filter((a) => a.status === "published");
  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return published
      .filter((a) => (!q || a.title.toLowerCase().includes(q) || a.content.toLowerCase().includes(q)) && (type === "Semua" || a.type === type) && (!priorityOnly || a.priority))
      .sort((a, b) => Number(b.priority) - Number(a.priority) || (a.publishedAt < b.publishedAt ? 1 : -1));
  }, [query, type, priorityOnly, published]);

  return (
    <div>
      {source === "mock" ? (
        <div className="mb-5"><SimulatedBadge label="Konten contoh — pengumuman resmi sekolah" /></div>
      ) : published.length === 0 ? (
        <div className="mb-5 rounded-xl border bg-card p-4 text-sm text-muted-foreground">Belum ada pengumuman yang diterbitkan. Pengumuman resmi akan tampil di sini setelah dipublikasikan.</div>
      ) : null}

      <div className="mb-5 grid gap-3 rounded-2xl border bg-card p-4 sm:grid-cols-[1fr_1fr_auto]">
        <div className="relative"><Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" aria-hidden /><input type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Cari pengumuman…" aria-label="Cari pengumuman" className="w-full rounded-lg border bg-background py-2.5 pl-9 pr-3 text-sm" /></div>
        <label className="sr-only" htmlFor="ann-type">Jenis</label>
        <select id="ann-type" value={type} onChange={(e) => setType(e.target.value)} className="rounded-lg border bg-background px-3 py-2.5 text-sm"><option value="Semua">Semua jenis</option>{ANNOUNCEMENT_TYPES.map((t) => <option key={t} value={t}>{t}</option>)}</select>
        <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={priorityOnly} onChange={(e) => setPriorityOnly(e.target.checked)} className="h-4 w-4 accent-royal" />Prioritas</label>
      </div>

      {filtered.length === 0 ? <EmptyState title="Tidak ada pengumuman" description="Coba ubah kata kunci atau filter." /> : (
        <ul className="grid gap-3">
          {filtered.map((a) => (
            <li key={a.id}>
              <Card className={`border bg-card p-4 shadow-sm ${a.priority ? "border-orange-soft ring-1 ring-orange-soft/40" : ""}`}>
                <div className="flex gap-3">
                  <span className={`grid h-10 w-10 shrink-0 place-items-center rounded-lg ${a.priority ? "bg-orange-soft text-navy-deep" : "bg-royal/10 text-royal"}`}><Megaphone className="h-[18px] w-[18px]" aria-hidden /></span>
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-1.5">
                      {a.priority && <Badge className="border-0 bg-orange-soft px-2 py-0 text-[11px] text-navy-deep">Prioritas</Badge>}
                      <Badge variant="outline" className="px-2 py-0 text-[11px]">{a.type}</Badge>
                    </div>
                    <h3 className="mt-1.5 text-[15px] font-bold leading-snug text-navy-deep [text-wrap:balance]">{a.title}</h3>
                    <div className="mt-1.5">
                      <AnnouncementContent content={a.content} />
                    </div>
                    <div className="mt-2.5 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted-foreground">
                      <span className="inline-flex items-center gap-1"><CalendarDays className="h-3 w-3" aria-hidden /> Dipublikasi {a.publishedAt ? new Date(a.publishedAt).toLocaleDateString("id-ID", { day: "numeric", month: "short", year: "numeric" }) : "-"}</span>
                      {(a.startsAt || a.endsAt) && <span className="inline-flex items-center gap-1"><Clock className="h-3 w-3" aria-hidden /> Berlaku {a.startsAt ? new Date(a.startsAt).toLocaleDateString("id-ID", { day: "numeric", month: "short", year: "numeric" }) : "…"} – {a.endsAt ? new Date(a.endsAt).toLocaleDateString("id-ID", { day: "numeric", month: "short", year: "numeric" }) : "…"}</span>}
                    </div>
                  </div>
                </div>
              </Card>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
