"use client";

import { useState } from "react";
import { ClipboardList } from "lucide-react";
import { useStudent } from "@/components/student/student-context";
import { StudentLoading, StudentEmpty, StudentError, SectionTitle } from "@/components/student/student-states";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { createClient } from "@/lib/supabase/client";
import type { AssignmentStatus } from "@/types/student";

const STATUS: Record<AssignmentStatus, { label: string; cls: string }> = {
  belum: { label: "Belum dikumpulkan", cls: "bg-amber-100 text-amber-800" },
  dikumpulkan: { label: "Dikumpulkan", cls: "bg-sky-100 text-sky-800" },
  terlambat: { label: "Terlambat", cls: "bg-red-100 text-red-800" },
  dinilai: { label: "Dinilai", cls: "bg-emerald-100 text-emerald-800" },
};

export default function Page() {
  const { data, loading, error, reload } = useStudent();
  const [busyId, setBusyId] = useState<string | null>(null);
  const [submitError, setSubmitError] = useState<string | null>(null);

  if (loading) return <StudentLoading />; if (error) return <StudentError message={error} onRetry={reload} />;
  const list = data?.assignments ?? [];
  const isReal = Boolean(data && !data.student.isSimulation);

  const submit = async (assignmentId: string) => {
    if (!data) return;
    setBusyId(assignmentId); setSubmitError(null);
    try {
      const sb = createClient();
      if (!sb) throw new Error("Supabase belum dikonfigurasi.");
      const { error: err } = await sb.from("submissions").insert({
        assignment_id: assignmentId,
        student_id: data.student.id,
        submitted_at: new Date().toISOString(),
        status: "terkumpul",
        content: "Dikumpulkan melalui portal siswa",
      });
      if (err) throw new Error(err.message);
      reload();
    } catch (e) { setSubmitError(e instanceof Error ? e.message : "Gagal mengumpulkan tugas."); }
    finally { setBusyId(null); }
  };

  return (<div className="mx-auto max-w-5xl space-y-4">
    <SectionTitle title="Tugas Milikmu" />
    <p className="text-sm text-muted-foreground">Hanya tugas siswa sesi aktif, dengan tenggat & status pengumpulanmu.{data?.student.isSimulation ? " (Simulasi.)" : ""}</p>
    {submitError && <p role="alert" className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">{submitError}</p>}
    {list.length === 0 ? <StudentEmpty title="Tidak ada tugas" description="Tugas yang ditugaskan ke kelas & kamu akan tampil di sini." /> : (
      <Card className="overflow-hidden border bg-white p-0"><ul className="divide-y">{list.map((a) => { const st = STATUS[a.status]; return (
        <li key={a.id} className="flex flex-wrap items-center gap-3 p-3">
          <span className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-royal/10 text-royal"><ClipboardList className="h-4 w-4" aria-hidden /></span>
          <span className="min-w-0 flex-1"><span className="block truncate font-semibold text-navy-deep">{a.title}</span><span className="block truncate text-xs text-muted-foreground">{a.subject} · Tenggat {a.deadline ? new Date(a.deadline).toLocaleString("id-ID") : "-"}{a.maxScore ? ` · maks ${a.maxScore}` : ""}</span></span>
          <span className={`shrink-0 rounded-full px-2 py-0.5 text-[11px] font-semibold ${st.cls}`}>{st.label}</span>
          {a.grade != null && <span className="shrink-0 text-xs font-semibold text-royal">Nilai {a.grade}</span>}
          {isReal && (a.status === "belum" || a.status === "terlambat") && (
            <Button size="sm" onClick={() => submit(a.id)} disabled={busyId === a.id}>{busyId === a.id ? "Mengumpulkan…" : "Kumpulkan"}</Button>
          )}
        </li>); })}</ul></Card>
    )}
  </div>);
}
