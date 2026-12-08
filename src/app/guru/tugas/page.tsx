"use client";

import { useEffect, useState } from "react";
import { GuruShellRoute } from "@/components/guru/guru-shell-route";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { createClient } from "@/lib/supabase/client";
import { getPortalProfile, type PortalProfile } from "@/lib/services/portal-session";

interface AssignmentRow { id: string; subject: string | null; title: string; description: string | null; class_id: string | null; deadline: string | null; max_score: number | null }
interface ClassRow { id: string; name: string }

export default function Page() { return <GuruShellRoute><Inner /></GuruShellRoute>; }

function Inner() {
  const [profile, setProfile] = useState<PortalProfile | null>(null);
  const [loaded, setLoaded] = useState(false);
  const [classes, setClasses] = useState<ClassRow[]>([]);
  const [rows, setRows] = useState<AssignmentRow[]>([]);
  const [counts, setCounts] = useState<Record<string, number>>({});
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [form, setForm] = useState({ subject: "", title: "", description: "", classId: "", deadline: "", maxScore: "100" });

  const load = async (p: PortalProfile | null) => {
    if (!p) return;
    const sb = createClient();
    if (!sb) return;
    const [{ data: cls }, { data: asg }] = await Promise.all([
      sb.from("classes").select("id,name").order("name", { ascending: true }),
      sb.from("assignments").select("*").eq("created_by", p.userId).order("deadline", { ascending: true }),
    ]);
    let allClasses = (cls ?? []) as ClassRow[];
    // Batasi pilihan kelas ke penugasan resmi bila guru sudah ditugaskan (Fase 2).
    try {
      const { data: tRow } = await sb.from("teachers").select("id").eq("user_id", p.userId).maybeSingle();
      if (tRow?.id) {
        const { data: tc } = await sb.from("teacher_classes").select("class_id").eq("teacher_id", tRow.id);
        const assignedIds = new Set(((tc ?? []) as { class_id: string }[]).map((r) => r.class_id));
        if (assignedIds.size > 0) allClasses = allClasses.filter((c) => assignedIds.has(c.id));
      }
    } catch { /* fallback: tampilkan semua kelas */ }
    setClasses(allClasses);
    const list = (asg ?? []) as AssignmentRow[];
    setRows(list);
    if (list.length) {
      const { data: subs } = await sb.from("submissions").select("assignment_id").in("assignment_id", list.map((a) => a.id));
      const map: Record<string, number> = {};
      for (const s2 of (subs ?? []) as { assignment_id: string }[]) map[s2.assignment_id] = (map[s2.assignment_id] ?? 0) + 1;
      setCounts(map);
    }
  };

  useEffect(() => {
    (async () => {
      const p = await getPortalProfile();
      setProfile(p);
      await load(p);
      setLoaded(true);
    })();
  }, []);

  const create = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!profile) return;
    setBusy(true); setError(null);
    try {
      const sb = createClient();
      if (!sb) throw new Error("Supabase belum dikonfigurasi.");
      const { error: err } = await sb.from("assignments").insert({
        subject: form.subject,
        title: form.title,
        description: form.description || null,
        class_id: form.classId || null,
        deadline: form.deadline ? new Date(form.deadline).toISOString() : null,
        assigned_at: new Date().toISOString(),
        max_score: form.maxScore ? Number(form.maxScore) : null,
        created_by: profile.userId,
      });
      if (err) throw new Error(err.message);
      setForm({ subject: "", title: "", description: "", classId: "", deadline: "", maxScore: "100" });
      await load(profile);
    } catch (err) { setError(err instanceof Error ? err.message : "Gagal membuat tugas."); }
    finally { setBusy(false); }
  };

  return (<div className="mx-auto max-w-5xl space-y-4">
    <h1 className="text-xl font-bold text-navy-deep">Tugas</h1>
    {error && <p role="alert" className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">{error}</p>}
    {!loaded ? <Card className="border bg-white p-5 text-sm text-muted-foreground">Memuat…</Card>
      : !profile ? <Card className="border border-dashed bg-white p-8 text-center text-sm text-muted-foreground">Login sebagai guru (Supabase) untuk mengelola tugas sungguhan. Mode saat ini simulasi.</Card>
      : <>
        <Card className="border bg-white p-5">
          <h2 className="mb-3 font-bold text-navy-deep">Buat tugas baru</h2>
          <form className="grid gap-3 sm:grid-cols-2" onSubmit={create}>
            <label className="grid gap-1 text-sm"><span className="font-medium">Mata pelajaran</span><input required value={form.subject} onChange={(e) => setForm({ ...form, subject: e.target.value })} className="rounded-lg border px-3 py-2" /></label>
            <label className="grid gap-1 text-sm"><span className="font-medium">Kelas</span>
              <select required value={form.classId} onChange={(e) => setForm({ ...form, classId: e.target.value })} className="rounded-lg border px-3 py-2">
                <option value="">Pilih kelas…</option>
                {classes.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
              </select>
            </label>
            <label className="grid gap-1 text-sm sm:col-span-2"><span className="font-medium">Judul tugas</span><input required value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} className="rounded-lg border px-3 py-2" /></label>
            <label className="grid gap-1 text-sm sm:col-span-2"><span className="font-medium">Deskripsi</span><textarea rows={3} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} className="rounded-lg border px-3 py-2" /></label>
            <label className="grid gap-1 text-sm"><span className="font-medium">Tenggat</span><input type="datetime-local" value={form.deadline} onChange={(e) => setForm({ ...form, deadline: e.target.value })} className="rounded-lg border px-3 py-2" /></label>
            <label className="grid gap-1 text-sm"><span className="font-medium">Nilai maksimal</span><input type="number" min={0} value={form.maxScore} onChange={(e) => setForm({ ...form, maxScore: e.target.value })} className="rounded-lg border px-3 py-2" /></label>
            <div className="sm:col-span-2"><Button type="submit" disabled={busy}>{busy ? "Membuat…" : "Buat tugas"}</Button></div>
          </form>
        </Card>
        {rows.length === 0 ? <Card className="border bg-white p-5 text-sm text-muted-foreground">Belum ada tugas yang Anda buat.</Card> : (
          <Card className="overflow-hidden border bg-white p-0"><ul className="divide-y">{rows.map((a) => (
            <li key={a.id} className="flex flex-wrap items-center gap-3 p-3">
              <span className="min-w-0 flex-1"><span className="block truncate font-semibold text-navy-deep">{a.title}</span><span className="block truncate text-xs text-muted-foreground">{a.subject ?? "-"} · Tenggat {a.deadline ? new Date(a.deadline).toLocaleString("id-ID") : "-"}</span></span>
              <span className="shrink-0 rounded-full bg-royal/10 px-2 py-0.5 text-[11px] font-semibold text-royal">{counts[a.id] ?? 0} pengumpulan</span>
            </li>))}</ul></Card>
        )}
      </>}
  </div>);
}
