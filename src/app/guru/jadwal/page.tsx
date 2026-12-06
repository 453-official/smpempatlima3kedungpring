"use client";

import { useEffect, useState } from "react";
import { GuruShellRoute } from "@/components/guru/guru-shell-route";
import { Card } from "@/components/ui/card";
import { createClient } from "@/lib/supabase/client";
import { getPortalProfile, hhmm, type PortalProfile } from "@/lib/services/portal-session";

interface ScheduleRow { id: string; class_id: string | null; subject: string | null; teacher_name: string | null; day: string | null; start_time: string | null; end_time: string | null; room: string | null }
const DAYS = ["Senin", "Selasa", "Rabu", "Kamis", "Jumat", "Sabtu"];

export default function Page() { return <GuruShellRoute><Inner /></GuruShellRoute>; }

function Inner() {
  const [profile, setProfile] = useState<PortalProfile | null>(null);
  const [loaded, setLoaded] = useState(false);
  const [rows, setRows] = useState<ScheduleRow[]>([]);
  const [className, setClassName] = useState<Record<string, string>>({});
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    (async () => {
      const p = await getPortalProfile();
      setProfile(p);
      const sb = createClient();
      if (p && sb) {
        const { data: asg } = await sb.from("assignments").select("class_id").eq("created_by", p.userId);
        const classIds = [...new Set(((asg ?? []) as { class_id: string | null }[]).map((a) => a.class_id).filter(Boolean))] as string[];
        if (classIds.length) {
          const [{ data: sched, error: err }, { data: cls }] = await Promise.all([
            sb.from("class_schedules").select("*").in("class_id", classIds).order("start_time", { ascending: true }),
            sb.from("classes").select("id,name").in("id", classIds),
          ]);
          if (err) setError(err.message);
          setRows((sched ?? []) as ScheduleRow[]);
          setClassName(Object.fromEntries(((cls ?? []) as { id: string; name: string }[]).map((c) => [c.id, c.name])));
        }
      }
      setLoaded(true);
    })();
  }, []);

  return (<div className="mx-auto max-w-5xl space-y-4">
    <h1 className="text-xl font-bold text-navy-deep">Jadwal Mengajar</h1>
    {error && <p role="alert" className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">{error}</p>}
    {!loaded ? <Card className="border bg-white p-5 text-sm text-muted-foreground">Memuat…</Card>
      : !profile ? <Card className="border border-dashed bg-white p-8 text-center text-sm text-muted-foreground">Login sebagai guru (Supabase) untuk melihat jadwal mengajar. Jadwal dikelola administrator di menu Jadwal pelajaran.</Card>
      : rows.length === 0 ? <Card className="border bg-white p-5 text-sm text-muted-foreground">Belum ada jadwal untuk kelas yang Anda ajar. Administrator mengisi jadwal di dashboard.</Card>
      : DAYS.map((day) => {
          const list = rows.filter((r) => r.day === day);
          if (!list.length) return null;
          return (
            <Card key={day} className="border bg-white p-0">
              <h2 className="border-b px-4 py-2 font-bold text-navy-deep">{day}</h2>
              <ul className="divide-y">{list.map((r) => (
                <li key={r.id} className="flex flex-wrap items-center gap-3 px-4 py-2.5 text-sm">
                  <span className="w-28 shrink-0 rounded-lg bg-royal/10 px-2 py-1 text-center text-xs font-semibold text-royal">{hhmm(r.start_time)}–{hhmm(r.end_time)}</span>
                  <span className="min-w-0 flex-1"><span className="block truncate font-semibold text-navy-deep">{r.subject ?? "-"}</span><span className="block truncate text-xs text-muted-foreground">{className[r.class_id ?? ""] ?? "-"}{r.room ? ` · ${r.room}` : ""}</span></span>
                </li>))}
              </ul>
            </Card>
          );
        })}
  </div>);
}
