"use client";

import { useEffect, useState } from "react";
import { GuruShellRoute } from "@/components/guru/guru-shell-route";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { createClient } from "@/lib/supabase/client";
import { getPortalProfile, recapAttendance, type PortalProfile } from "@/lib/services/portal-session";

interface ClassRow { id: string; name: string }
interface StudentRow { id: string; name: string }

const KINDS = ["hadir", "sakit", "izin", "alpa"] as const;
type Kind = (typeof KINDS)[number];

export default function Page() { return <GuruShellRoute><Inner /></GuruShellRoute>; }

function Inner() {
  const [profile, setProfile] = useState<PortalProfile | null>(null);
  const [loaded, setLoaded] = useState(false);
  const [classes, setClasses] = useState<ClassRow[]>([]);
  const [classId, setClassId] = useState("");
  const [date, setDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [students, setStudents] = useState<StudentRow[]>([]);
  const [statuses, setStatuses] = useState<Record<string, Kind>>({});
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    (async () => {
      const p = await getPortalProfile();
      setProfile(p);
      const sb = createClient();
      if (p && sb) {
        const { data } = await sb.from("classes").select("id,name").order("name", { ascending: true });
        const list = (data ?? []) as ClassRow[];
        setClasses(list);
        if (list.length) setClassId(p.classId && list.some((c) => c.id === p.classId) ? p.classId : list[0].id);
      }
      setLoaded(true);
    })();
  }, []);

  useEffect(() => {
    (async () => {
      const sb = createClient();
      if (!sb || !classId) { setStudents([]); return; }
      setSaved(false);
      const [{ data: studs }, { data: att }] = await Promise.all([
        sb.from("students").select("id,name").eq("class_id", classId).eq("active", true).order("name", { ascending: true }),
        sb.from("attendance").select("student_id,status").eq("class_id", classId).eq("date", date),
      ]);
      const list = (studs ?? []) as StudentRow[];
      setStudents(list);
      const map: Record<string, Kind> = {};
      for (const a of (att ?? []) as { student_id: string; status: string }[]) {
        map[a.student_id] = (KINDS.includes(a.status as Kind) ? a.status : "hadir") as Kind;
      }
      setStatuses(Object.fromEntries(list.map((s) => [s.id, map[s.id] ?? "hadir"])));
    })();
  }, [classId, date]);

  const save = async () => {
    if (!profile) return;
    setBusy(true); setError(null); setSaved(false);
    try {
      const sb = createClient();
      if (!sb) throw new Error("Supabase belum dikonfigurasi.");
      const del = await sb.from("attendance").delete().eq("class_id", classId).eq("date", date);
      if (del.error) throw new Error(del.error.message);
      const rows = students.map((s) => ({ student_id: s.id, class_id: classId, date, status: statuses[s.id] ?? "hadir", recorded_by: profile.userId }));
      if (rows.length) {
        const { error: err } = await sb.from("attendance").insert(rows);
        if (err) throw new Error(err.message);
      }
      setSaved(true);
    } catch (e) { setError(e instanceof Error ? e.message : "Gagal menyimpan kehadiran."); }
    finally { setBusy(false); }
  };

  const recap = recapAttendance(students.map((s) => statuses[s.id] ?? "hadir"));

  return (<div className="mx-auto max-w-5xl space-y-4">
    <h1 className="text-xl font-bold text-navy-deep">Kehadiran</h1>
    {error && <p role="alert" className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">{error}</p>}
    {!loaded ? <Card className="border bg-white p-5 text-sm text-muted-foreground">Memuat…</Card>
      : !profile ? <Card className="border border-dashed bg-white p-8 text-center text-sm text-muted-foreground">Login sebagai guru/wali (Supabase) untuk mencatat kehadiran sungguhan. Mode saat ini simulasi.</Card>
      : <>
        <Card className="border bg-white p-5">
          <div className="flex flex-wrap gap-3">
            <label className="grid gap-1 text-sm"><span className="font-medium">Kelas</span>
              <select value={classId} onChange={(e) => setClassId(e.target.value)} className="rounded-lg border px-3 py-2">
                {classes.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
              </select>
            </label>
            <label className="grid gap-1 text-sm"><span className="font-medium">Tanggal</span><input type="date" value={date} onChange={(e) => setDate(e.target.value)} className="rounded-lg border px-3 py-2" /></label>
          </div>
          <p className="mt-3 text-xs text-muted-foreground">Hadir {recap.hadir} · Sakit {recap.sakit} · Izin {recap.izin} · Alpa {recap.alpa} (dari {students.length} siswa)</p>
        </Card>
        {students.length === 0 ? <Card className="border bg-white p-5 text-sm text-muted-foreground">Belum ada siswa aktif di kelas ini.</Card> : (
          <Card className="border bg-white p-5">
            <ul className="grid gap-2">
              {students.map((s) => (
                <li key={s.id} className="flex flex-wrap items-center justify-between gap-2 border-b py-2 last:border-0">
                  <span className="text-sm font-medium text-navy-deep">{s.name}</span>
                  <span className="flex gap-1">{KINDS.map((k) => (
                    <button key={k} type="button" onClick={() => setStatuses({ ...statuses, [s.id]: k })} aria-pressed={(statuses[s.id] ?? "hadir") === k} className={`rounded-full px-2.5 py-1 text-[11px] font-semibold capitalize ${(statuses[s.id] ?? "hadir") === k ? "bg-royal text-white" : "bg-cream text-navy-deep hover:bg-royal/10"}`}>{k}</button>
                  ))}</span>
                </li>
              ))}
            </ul>
            <div className="mt-4 flex items-center gap-3"><Button onClick={save} disabled={busy}>{busy ? "Menyimpan…" : "Simpan kehadiran"}</Button>{saved && <span className="text-sm text-emerald-700">Tersimpan.</span>}</div>
          </Card>
        )}
      </>}
  </div>);
}
