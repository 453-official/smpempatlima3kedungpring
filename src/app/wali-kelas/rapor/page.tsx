"use client";

import { useEffect, useState } from "react";
import { WaliShellRoute } from "@/components/wali-kelas/wali-shell-route";
import { useWali } from "@/components/wali-kelas/wali-context";
import { WaliLoading, WaliTitle } from "@/components/wali-kelas/wali-states";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { createClient } from "@/lib/supabase/client";
import { getPortalProfile } from "@/lib/services/portal-session";

interface ReportForm { average: string; note: string; homeroomNote: string; completion: string }

export default function Page() { return <WaliShellRoute><Inner /></WaliShellRoute>; }

function Inner() {
  const { data, loading, reload } = useWali();
  const [forms, setForms] = useState<Record<string, ReportForm>>({});
  const [reportIds, setReportIds] = useState<Record<string, string>>({});
  const [busyId, setBusyId] = useState<string | null>(null);
  const [savedId, setSavedId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    (async () => {
      const sb = createClient();
      if (!sb || !data || data.wali.isSimulation) return;
      const ids = data.students.map((s) => s.id);
      if (!ids.length) return;
      const { data: reps } = await sb.from("reports").select("*").in("student_id", ids);
      const f: Record<string, ReportForm> = {};
      const rid: Record<string, string> = {};
      for (const s of data.students) {
        const r = ((reps ?? []) as Record<string, unknown>[]).find((x) => String(x.student_id) === s.id);
        f[s.id] = {
          average: r?.average != null ? String(r.average) : "",
          note: r?.note ? String(r.note) : "",
          homeroomNote: r?.homeroom_note ? String(r.homeroom_note) : "",
          completion: r?.completion != null ? String(r.completion) : "0",
        };
        if (r?.id) rid[s.id] = String(r.id);
      }
      setForms(f); setReportIds(rid);
    })();
  }, [data]);

  if (loading) return <WaliLoading />;
  const isReal = Boolean(data && !data.wali.isSimulation);

  const save = async (studentId: string, academicYear: string) => {
    const f = forms[studentId];
    if (!f) return;
    setBusyId(studentId); setSavedId(null); setError(null);
    try {
      const sb = createClient();
      if (!sb) throw new Error("Supabase belum dikonfigurasi.");
      const payload = {
        student_id: studentId,
        academic_year: academicYear || null,
        average: f.average.trim() === "" ? null : Number(f.average),
        note: f.note || null,
        homeroom_note: f.homeroomNote || null,
        completion: f.completion.trim() === "" ? 0 : Math.max(0, Math.min(100, Number(f.completion))),
      };
      const id = reportIds[studentId];
      const { error: err } = id
        ? await sb.from("reports").update(payload).eq("id", id)
        : await sb.from("reports").insert(payload);
      if (err) throw new Error(err.message);
      setSavedId(studentId);
      await getPortalProfile();
      reload();
    } catch (e) { setError(e instanceof Error ? e.message : "Gagal menyimpan rapor."); }
    finally { setBusyId(null); }
  };

  const setForm = (id: string, patch: Partial<ReportForm>) => setForms((m) => ({ ...m, [id]: { ...m[id], ...patch } }));

  return (<div className="mx-auto max-w-4xl space-y-4">
    <WaliTitle title="Rapor & Catatan Perkembangan" />
    {error && <p role="alert" className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">{error}</p>}
    {!isReal ? <Card className="border border-dashed bg-white p-8 text-center text-sm text-muted-foreground">Login sebagai wali kelas (Supabase) agar rapor tersimpan. Mode saat ini simulasi.</Card>
      : data!.students.length === 0 ? <Card className="border bg-white p-5 text-sm text-muted-foreground">Belum ada siswa di kelas binaan.</Card>
      : data!.students.map((s) => {
          const f = forms[s.id] ?? { average: "", note: "", homeroomNote: "", completion: "0" };
          return (
            <Card key={s.id} className="border bg-white p-4">
              <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                <p className="font-bold text-navy-deep">{s.name}</p>
                <span className="text-xs text-muted-foreground">NIS {s.nis || "-"} · rata-rata nilai {s.averageScore ?? "-"}</span>
              </div>
              <div className="grid gap-2 sm:grid-cols-2">
                <label className="grid gap-1 text-xs"><span className="font-medium">Rata-rata rapor</span><input inputMode="decimal" value={f.average} onChange={(e) => setForm(s.id, { average: e.target.value })} className="rounded-lg border px-2 py-1.5 text-sm" /></label>
                <label className="grid gap-1 text-xs"><span className="font-medium">Kelengkapan rapor (%)</span><input inputMode="numeric" value={f.completion} onChange={(e) => setForm(s.id, { completion: e.target.value })} className="rounded-lg border px-2 py-1.5 text-sm" /></label>
                <label className="grid gap-1 text-xs sm:col-span-2"><span className="font-medium">Catatan akademik</span><textarea rows={2} value={f.note} onChange={(e) => setForm(s.id, { note: e.target.value })} className="rounded-lg border px-2 py-1.5 text-sm" /></label>
                <label className="grid gap-1 text-xs sm:col-span-2"><span className="font-medium">Catatan wali kelas</span><textarea rows={2} value={f.homeroomNote} onChange={(e) => setForm(s.id, { homeroomNote: e.target.value })} className="rounded-lg border px-2 py-1.5 text-sm" /></label>
              </div>
              <div className="mt-2 flex items-center gap-3">
                <Button size="sm" onClick={() => save(s.id, data!.academicYear)} disabled={busyId === s.id}>{busyId === s.id ? "Menyimpan…" : "Simpan rapor"}</Button>
                {savedId === s.id && <span className="text-xs text-emerald-700">Tersimpan.</span>}
              </div>
            </Card>
          );
        })}
  </div>);
}
