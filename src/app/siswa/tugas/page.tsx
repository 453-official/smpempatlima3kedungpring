"use client";

import { useRef, useState } from "react";
import { ClipboardList } from "lucide-react";
import { useStudent } from "@/components/student/student-context";
import { StudentLoading, StudentEmpty, StudentError, SectionTitle } from "@/components/student/student-states";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { createClient } from "@/lib/supabase/client";
import { useSessionProfile } from "@/hooks/use-session-profile";
import { uploadMediaFile } from "@/lib/supabase/upload-media";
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
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [chosenFiles, setChosenFiles] = useState<Record<string, File | null>>({});
  const fileRefs = useRef<Record<string, HTMLInputElement | null>>({});
  const session = useSessionProfile();
  const isAlumniActive = session?.activeCategoryCode === "ALUMNI";

  if (loading) return <StudentLoading />; if (error) return <StudentError message={error} onRetry={reload} />;
  const list = data?.assignments ?? [];
  const isReal = Boolean(data && !data.student.isSimulation);

  const submit = async (assignmentId: string) => {
    if (!data) return;
    setBusyId(assignmentId); setSubmitError(null);
    try {
      const sb = createClient();
      if (!sb) throw new Error("Supabase belum dikonfigurasi.");
      const answerText = (answers[assignmentId] ?? "").trim();
      const file = chosenFiles[assignmentId] ?? null;
      if (!answerText && !file) throw new Error("Isi jawaban atau pilih berkas pengumpulan terlebih dahulu.");
      let fileUrl: string | null = null;
      let fileName: string | null = null;
      if (file) {
        if (file.type.startsWith("image/") || file.type.startsWith("video/")) {
          const up = await uploadMediaFile(file, "submissions");
          if (up.simulated) throw new Error("Penyimpanan berkas belum tersedia.");
          fileUrl = up.url; fileName = file.name;
        } else {
          if (file.size > 10 * 1024 * 1024) throw new Error("Berkas lebih dari 10 MB. Perkecil ukuran berkas lalu coba kembali.");
          const ext = (file.name.split(".").pop() || "pdf").toLowerCase().replace(/[^a-z0-9]/g, "") || "pdf";
          const path = `submissions/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;
          const up = await sb.storage.from("media").upload(path, file, { cacheControl: "3600", upsert: false, contentType: file.type });
          if (up.error) throw new Error(`Gagal mengunggah berkas "${file.name}".`);
          fileUrl = sb.storage.from("media").getPublicUrl(path).data.publicUrl; fileName = file.name;
        }
      }
      const { error: err } = await sb.from("submissions").insert({
        assignment_id: assignmentId,
        student_id: data.student.id,
        submitted_at: new Date().toISOString(),
        status: "terkumpul",
        content: answerText || (file ? `Berkas: ${fileName}` : "Dikumpulkan melalui portal siswa"),
        file_url: fileUrl,
        file_name: fileName,
      });
      if (err) throw new Error(err.message);
      void fetch("/api/push/notify", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ kind: "assignment_submitted", assignmentId }) }).catch(() => {});
      setAnswers({ ...answers, [assignmentId]: "" });
      setChosenFiles({ ...chosenFiles, [assignmentId]: null });
      const input = fileRefs.current[assignmentId];
      if (input) input.value = "";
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
          {isReal && !isAlumniActive && (a.status === "belum" || a.status === "terlambat") && (
            <span className="w-full sm:w-auto">
              <span className="grid gap-2">
                <textarea value={answers[a.id] ?? ""} onChange={(e) => setAnswers({ ...answers, [a.id]: e.target.value })} rows={2} placeholder="Jawaban / ringkasan pengerjaan…" className="w-full rounded-lg border px-3 py-2 text-sm" aria-label={`Jawaban untuk ${a.title}`} />
                <span className="flex flex-wrap items-center gap-2">
                  <input ref={(el) => { fileRefs.current[a.id] = el; }} type="file" accept="image/*,video/*,.pdf" className="max-w-[240px] text-xs" aria-label={`Berkas pengumpulan ${a.title}`} onChange={(e) => setChosenFiles({ ...chosenFiles, [a.id]: e.target.files?.[0] ?? null })} />
                  <Button size="sm" onClick={() => submit(a.id)} disabled={busyId === a.id}>{busyId === a.id ? "Mengumpulkan…" : "Kumpulkan"}</Button>
                </span>
                {chosenFiles[a.id] && <span className="text-xs text-muted-foreground">Berkas terpilih: {chosenFiles[a.id]!.name}</span>}
              </span>
            </span>
          )}
        </li>); })}</ul></Card>
    )}
  </div>);
}
