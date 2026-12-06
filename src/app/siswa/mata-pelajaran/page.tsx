"use client";
import { BookOpen, FileText, ClipboardList, HelpCircle } from "lucide-react";
import { useStudent } from "@/components/student/student-context";
import { StudentLoading, StudentEmpty, StudentError, SectionTitle } from "@/components/student/student-states";
import { Card } from "@/components/ui/card";
export default function Page() {
  const { data, loading, error, reload } = useStudent();
  if (loading) return <StudentLoading />; if (error) return <StudentError message={error} onRetry={reload} />;
  const subs = data?.subjects ?? [];
  return (<div className="mx-auto max-w-5xl space-y-4">
    <SectionTitle title="Mata Pelajaran yang Kamu Ikuti" />
    <p className="text-sm text-muted-foreground">Hanya mata pelajaran siswa sesi aktif. Akses cepat: materi, tugas + tenggat, kuis/ujian. {data?.student.isSimulation ? " (Simulasi.)" : ""}</p>
    {subs.length === 0 ? <StudentEmpty title="Belum ada mata pelajaran" description="Mata pelajaran akan tampil setelah disinkronkan." /> : (
      <div className="grid gap-3 sm:grid-cols-2">{subs.map((s) => <Card key={s.id} id={s.id} className="border bg-white p-4">
        <div className="flex items-center gap-2"><BookOpen className="h-4 w-4 text-royal" aria-hidden /><h3 className="font-bold text-navy-deep">{s.name}</h3></div>
        <p className="mt-1 text-xs text-muted-foreground">{s.teacher}{s.room ? ` · ${s.room}` : ""}{s.schedule ? ` · ${s.schedule}` : ""}</p>
        <div className="mt-3 grid gap-1.5">
          <a href={`#${s.id}`} className="flex items-center gap-2 rounded-lg border px-3 py-2 text-sm hover:bg-cream"><FileText className="h-4 w-4 text-royal" aria-hidden /> Materi ({s.materialsCount})</a>
          <a href="/siswa/tugas" className="flex items-center gap-2 rounded-lg border px-3 py-2 text-sm hover:bg-cream"><ClipboardList className="h-4 w-4 text-royal" aria-hidden /> Tugas belum ({s.assignmentsPending}) + tenggat</a>
          <a href={`#${s.id}`} className="flex items-center gap-2 rounded-lg border px-3 py-2 text-sm hover:bg-cream"><HelpCircle className="h-4 w-4 text-royal" aria-hidden /> Kuis / Ujian ({s.quizzesCount})</a>
        </div>
      </Card>)}</div>
    )}
  </div>);
}
