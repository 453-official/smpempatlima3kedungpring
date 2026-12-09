"use client";

import { useEffect, useState } from "react";
import { GuruShellRoute } from "@/components/guru/guru-shell-route";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { createClient } from "@/lib/supabase/client";
import { getPortalProfile, type PortalProfile } from "@/lib/services/portal-session";

interface SubRow { id: string; assignment_id: string; student_id: string; submitted_at: string | null; status: string | null; content: string | null; file_url: string | null; file_name: string | null }

export default function Page() { return <GuruShellRoute><Inner /></GuruShellRoute>; }

function Inner() {
  const [profile, setProfile] = useState<PortalProfile | null>(null);
  const [loaded, setLoaded] = useState(false);
  const [rows, setRows] = useState<SubRow[]>([]);
  const [meta, setMeta] = useState<Record<string, { title: string; subject: string; maxScore: number }>>({});
  const [studentNames, setStudentNames] = useState<Record<string, string>>({});
  const [graded, setGraded] = useState<Record<string, number>>({});
  const [scores, setScores] = useState<Record<string, string>>({});
  const [error, setError] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);

  const load = async (p: PortalProfile | null) => {
    if (!p) return;
    const sb = createClient();
    if (!sb) return;
    const { data: asg } = await sb.from("assignments").select("id,title,subject,max_score").eq("created_by", p.userId);
    const list = (asg ?? []) as { id: string; title: string; subject: string | null; max_score: number | null }[];
    setMeta(Object.fromEntries(list.map((a) => [a.id, { title: a.title, subject: a.subject ?? "-", maxScore: a.max_score ?? 100 }])));
    if (!list.length) { setRows([]); return; }
    const [{ data: subs }, { data: studs }, { data: grd }] = await Promise.all([
      sb.from("submissions").select("*").in("assignment_id", list.map((a) => a.id)).order("submitted_at", { ascending: false }),
      sb.from("students").select("id,name"),
      sb.from("grades").select("student_id,title,score"),
    ]);
    setRows((subs ?? []) as SubRow[]);
    setStudentNames(Object.fromEntries(((studs ?? []) as { id: string; name: string }[]).map((s) => [s.id, s.name])));
    const gmap: Record<string, number> = {};
    for (const g of (grd ?? []) as { student_id: string; title: string; score: number }[]) gmap[`${g.student_id}|${g.title}`] = g.score;
    setGraded(gmap);
  };

  useEffect(() => {
    (async () => {
      const p = await getPortalProfile();
      setProfile(p);
      await load(p);
      setLoaded(true);
    })();
  }, []);

  const grade = async (sub: SubRow) => {
    if (!profile) return;
    const score = Number(scores[sub.id]);
    if (Number.isNaN(score)) { setError("Isi nilai angka terlebih dahulu."); return; }
    const m = meta[sub.assignment_id];
    setBusyId(sub.id); setError(null);
    try {
      const sb = createClient();
      if (!sb) throw new Error("Supabase belum dikonfigurasi.");
      const { error: err } = await sb.from("grades").insert({
        student_id: sub.student_id,
        subject: m?.subject ?? "-",
        title: m?.title ?? "Tugas",
        kind: "tugas",
        score,
        max_score: m?.maxScore ?? 100,
        date: new Date().toISOString().slice(0, 10),
        recorded_by: profile.userId,
      });
      if (err) throw new Error(err.message);
      await sb.from("submissions").update({ status: "dinilai" }).eq("id", sub.id);
      void fetch("/api/push/notify", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ kind: "grade", studentId: sub.student_id, subject: m?.subject ?? "-", title: m?.title ?? "Tugas", score }) }).catch(() => {});
      await load(profile);
    } catch (e) { setError(e instanceof Error ? e.message : "Gagal menyimpan nilai."); }
    finally { setBusyId(null); }
  };

  return (<div className="mx-auto max-w-5xl space-y-4">
    <h1 className="text-xl font-bold text-navy-deep">Nilai Tugas</h1>
    {error && <p role="alert" className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">{error}</p>}
    {!loaded ? <Card className="border bg-white p-5 text-sm text-muted-foreground">Memuat…</Card>
      : !profile ? <Card className="border border-dashed bg-white p-8 text-center text-sm text-muted-foreground">Login sebagai guru (Supabase) untuk menilai tugas sungguhan. Mode saat ini simulasi.</Card>
      : rows.length === 0 ? <Card className="border bg-white p-5 text-sm text-muted-foreground">Belum ada pengumpulan dari tugas Anda.</Card>
      : <Card className="overflow-hidden border bg-white p-0"><ul className="divide-y">{rows.map((s2) => {
          const m = meta[s2.assignment_id];
          const g = graded[`${s2.student_id}|${m?.title ?? ""}`];
          return (
            <li key={s2.id} className="flex flex-wrap items-center gap-3 p-3">
              <span className="min-w-0 flex-1">
                <span className="block truncate font-semibold text-navy-deep">{studentNames[s2.student_id] ?? "Siswa"}</span>
                <span className="block truncate text-xs text-muted-foreground">{m?.title ?? "-"} · {m?.subject ?? "-"}{s2.submitted_at ? ` · ${new Date(s2.submitted_at).toLocaleString("id-ID")}` : ""}</span>
                {s2.content && <span className="block truncate text-xs text-muted-foreground">{s2.content}</span>}
                {s2.file_url && <a href={s2.file_url} target="_blank" rel="noopener noreferrer" className="mt-0.5 inline-block text-xs font-semibold text-royal underline decoration-royal/30 underline-offset-2">Buka berkas pengumpulan{s2.file_name ? `: ${s2.file_name}` : ""}</a>}
              </span>
              {g != null ? <span className="shrink-0 rounded-full bg-emerald-100 px-2 py-0.5 text-[11px] font-semibold text-emerald-800">Nilai {g}</span> : (
                <span className="flex shrink-0 items-center gap-2">
                  <input inputMode="numeric" placeholder={`0–${m?.maxScore ?? 100}`} value={scores[s2.id] ?? ""} onChange={(e) => setScores({ ...scores, [s2.id]: e.target.value })} className="w-20 rounded-lg border px-2 py-1.5 text-sm" aria-label="Nilai" />
                  <Button size="sm" onClick={() => grade(s2)} disabled={busyId === s2.id}>{busyId === s2.id ? "Menyimpan…" : "Nilai"}</Button>
                </span>
              )}
            </li>);
        })}</ul></Card>}
  </div>);
}
