"use client";

import { useEffect, useState } from "react";
import { CalendarDays, Clock, Megaphone } from "lucide-react";
import { GuruShellRoute } from "@/components/guru/guru-shell-route";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { createClient } from "@/lib/supabase/client";
import { AnnouncementContent } from "@/components/school/announcement-content";

interface AnnouncementRow { id: string; title: string; type: string | null; content: string | null; priority: boolean | null; starts_at: string | null; ends_at: string | null; published_at: string | null }

export default function Page() { return <GuruShellRoute><Inner /></GuruShellRoute>; }

function Inner() {
  const [rows, setRows] = useState<AnnouncementRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    (async () => {
      try {
        const sb = createClient();
        if (!sb) throw new Error("Supabase belum dikonfigurasi.");
        const { data, error: err } = await sb.from("announcements").select("id,title,type,content,priority,starts_at,ends_at,published_at").eq("status", "published").order("published_at", { ascending: false }).limit(20);
        if (err) throw new Error(err.message);
        setRows((data ?? []) as AnnouncementRow[]);
      } catch (e) { setError(e instanceof Error ? e.message : "Gagal memuat pengumuman."); }
      finally { setLoading(false); }
    })();
  }, []);

  return (<div className="mx-auto max-w-5xl space-y-4">
    <h1 className="text-xl font-bold text-navy-deep">Pengumuman Sekolah</h1>
    <p className="text-sm text-muted-foreground">Pengumuman resmi sekolah yang terbit untuk seluruh warga sekolah. Pengelolaan isi pengumuman dilakukan administrator melalui dashboard admin.</p>
    {error && <p role="alert" className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">{error}</p>}
    {loading ? <Card className="border bg-white p-5 text-sm text-muted-foreground">Memuat…</Card>
      : rows.length === 0 ? <Card className="border bg-white p-5 text-sm text-muted-foreground">Belum ada pengumuman yang diterbitkan.</Card>
      : <ul className="grid gap-3">{rows.map((a) => (
        <li key={a.id} className={`flex gap-3 rounded-xl border bg-white p-4 shadow-sm ${a.priority ? "border-orange-soft ring-1 ring-orange-soft/40" : ""}`}>
          <span className={`grid h-10 w-10 shrink-0 place-items-center rounded-lg ${a.priority ? "bg-orange-soft text-navy-deep" : "bg-royal/10 text-royal"}`}><Megaphone className="h-[18px] w-[18px]" aria-hidden /></span>
          <span className="min-w-0 flex-1">
            <span className="flex flex-wrap items-center gap-1.5">
              {a.priority && <Badge className="border-0 bg-orange-soft px-2 py-0 text-[11px] text-navy-deep">Prioritas</Badge>}
              {a.type && <Badge variant="outline" className="px-2 py-0 text-[11px]">{a.type}</Badge>}
            </span>
            <span className="mt-1.5 block text-[15px] font-bold leading-snug text-navy-deep">{a.title}</span>
            <span className="mt-1.5 block"><AnnouncementContent content={a.content ?? ""} /></span>
            <span className="mt-2.5 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted-foreground">
              <span className="inline-flex items-center gap-1"><CalendarDays className="h-3 w-3" aria-hidden /> Dipublikasi {a.published_at ? new Date(a.published_at).toLocaleDateString("id-ID", { day: "numeric", month: "short", year: "numeric", timeZone: "Asia/Jakarta" }) : "-"}</span>
              {(a.starts_at || a.ends_at) && <span className="inline-flex items-center gap-1"><Clock className="h-3 w-3" aria-hidden /> Berlaku {a.starts_at ? new Date(a.starts_at).toLocaleDateString("id-ID", { day: "numeric", month: "short", year: "numeric", timeZone: "Asia/Jakarta" }) : "…"} – {a.ends_at ? new Date(a.ends_at).toLocaleDateString("id-ID", { day: "numeric", month: "short", year: "numeric", timeZone: "Asia/Jakarta" }) : "…"}</span>}
            </span>
          </span>
        </li>
      ))}</ul>}
  </div>);
}
