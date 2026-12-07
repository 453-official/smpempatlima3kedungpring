"use client";
import Link from "next/link";
import { ArrowRight, Clock, BookOpen, ClipboardList, Megaphone, Settings, Bell } from "lucide-react";
import { useStudent } from "@/components/student/student-context";
import { StudentAvatar } from "@/components/student/student-shell";
import { StudentLoading, StudentEmpty, StudentError, StatCard, SectionTitle } from "@/components/student/student-states";
import { Card } from "@/components/ui/card";

export default function Page() {
  const { data, loading, error, reload } = useStudent();

  if (loading) return <StudentLoading label="Memuat dashboard siswa…" />;
  if (error) return <StudentError message={error} onRetry={reload} />;
  if (!data) return <StudentEmpty title="Tidak ada data siswa" description="Akun siswa belum terhubung ke sistem." />;

  const s = data.student;
  const pending = data.assignments.filter((a) => a.status === "belum" || a.status === "terlambat");
  const unsubmitted = data.assignmentsPendingCount || pending.length;

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      {/* Simulasi note */}
      {s.isSimulation && (<div className="rounded-xl border border-amber-300 bg-amber-50 p-3 text-sm text-amber-900">
        <strong>Simulasi Fase 1.</strong> Data di bawah ini contoh & difilter khusus siswa sesi aktif; belum terhubung backend. Data siswa sungguhan tidak ditampilkan.
      </div>)}

      {/* Header profil singkat siswa */}
      <Card className="theme-hero-band overflow-hidden border-0 p-5 text-white shadow-xl shadow-navy-deep/25">
        <div className="flex flex-wrap items-center gap-4">
          <StudentAvatar student={s} size={56} />
          <div className="min-w-0 flex-1">
            <h1 className="truncate text-xl font-extrabold text-white">{s.name}</h1>
            <p className="mt-1 text-sm text-cyan-100/90">NIS <strong className="text-white">{s.nis}</strong> · NISN <strong className="text-white">{s.nisn}</strong> · <strong className="text-white">{s.className}</strong> · Tahun Ajaran <strong className="text-white">{s.academicYear}</strong></p>
            {s.homeroomTeacher && <p className="text-xs text-cyan-100/80">Wali kelas: {s.homeroomTeacher}</p>}
          </div>
          <Link href="/siswa/pengumuman" className="relative grid h-10 w-10 place-items-center rounded-lg border border-white/25 bg-white/10 text-white hover:bg-white/20" aria-label="Notifikasi">
            <Bell className="h-5 w-5" aria-hidden />
            {data.notifications.length > 0 && <span className="absolute -right-1 -top-1 grid h-5 min-w-5 place-items-center rounded-full bg-orange-soft px-1 text-[10px] font-bold text-navy-deep">{data.notifications.length}</span>}
          </Link>
          <Link href="/siswa/pengaturan" className="grid h-10 w-10 place-items-center rounded-lg border border-white/25 bg-white/10 text-white hover:bg-white/20" aria-label="Pengaturan akun"><Settings className="h-5 w-5" aria-hidden /></Link>
        </div>
      </Card>

      {/* Ringkasan cepat pribadi */}
      <section aria-label="Ringkasan cepat">
        <SectionTitle title="Ringkasan Cepat" />
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <StatCard label="Hadir" value={data.attendance.hadir} accent="emerald-600" hint="total kehadiranmu" />
          <StatCard label="Sakit" value={data.attendance.sakit} accent="amber-600" />
          <StatCard label="Izin" value={data.attendance.izin} accent="sky-600" />
          <StatCard label="Alpa" value={data.attendance.alpa} accent="red-600" />
        </div>
        <div className="mt-3 grid gap-3 sm:grid-cols-2">
          <StatCard label="Tugas belum dikumpulkan" value={unsubmitted} accent="orange-600" hint="milikmu yang belum disubmit" />
          <StatCard label="Mata pelajaran" value={data.subjects.length} accent="royal" hint="yang kamu ikuti" />
        </div>
      </section>

      {/* Jadwal hari ini */}
      <section aria-label="Jadwal hari ini">
        <SectionTitle title="Jadwal Pelajaran Hari Ini" action={<Link href="/siswa/jadwal" className="text-sm font-semibold text-royal hover:underline">Lihat semua</Link>} />
        {data.scheduleToday.length === 0 ? <StudentEmpty title="Tidak ada jadwal hari ini" /> : (
          <Card className="overflow-hidden border bg-white p-0"><ul className="divide-y">{data.scheduleToday.map((sch) => (
            <li key={sch.id} className="flex items-center gap-3 p-3">
              <span className="w-20 shrink-0 rounded-lg bg-royal/10 px-2 py-1 text-center text-xs font-semibold text-royal"><Clock className="mr-1 inline h-3 w-3" aria-hidden />{sch.startTime}</span>
              <span className="min-w-0 flex-1"><span className="block truncate font-semibold text-navy-deep">{sch.subject}</span><span className="block truncate text-xs text-muted-foreground">{sch.teacher} · {sch.room}</span></span>
              <span className="shrink-0 text-xs text-muted-foreground">{sch.endTime}</span>
            </li>
          ))}</ul></Card>
        )}
      </section>

      {/* Mata pelajaran */}
      <section aria-label="Mata pelajaran">
        <SectionTitle title="Mata Pelajaran" action={<Link href="/siswa/mata-pelajaran" className="text-sm font-semibold text-royal hover:underline">Semua</Link>} />
        {data.subjects.length === 0 ? <StudentEmpty title="Belum ada mata pelajaran" description="Mata pelajaran akan tampil setelah diisi sistem." /> : (
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">{data.subjects.map((sub) => (
            <Card key={sub.id} className="border bg-white p-4">
              <div className="flex items-center gap-2"><BookOpen className="h-4 w-4 text-royal" aria-hidden /><h3 className="font-bold text-navy-deep">{sub.name}</h3></div>
              <p className="mt-1 text-xs text-muted-foreground">{sub.teacher}</p>
              <div className="mt-3 flex flex-wrap gap-2 text-xs">
                <Link href={`/siswa/mata-pelajaran#${sub.id}`} className="rounded-md border px-2 py-1 hover:bg-cream">Materi {sub.materialsCount}</Link>
                <Link href={`/siswa/tugas`} className="rounded-md border px-2 py-1 hover:bg-cream">Tugas {sub.assignmentsPending}</Link>
                <Link href={`/siswa/mata-pelajaran#${sub.id}`} className="rounded-md border px-2 py-1 hover:bg-cream">Kuis/Ujian {sub.quizzesCount}</Link>
              </div>
            </Card>
          ))}</div>
        )}
      </section>

      {/* Tugas belum dikumpulkan */}
      <section aria-label="Tugas">
        <SectionTitle title="Tugas Milikmu Belum Dikumpulkan" action={<Link href="/siswa/tugas" className="text-sm font-semibold text-royal hover:underline">Semua</Link>} />
        {pending.length === 0 ? <StudentEmpty title="Tidak ada tugas tertunda" description="Semua tugasmu sudah dikumpulkan atau belum ada tugas baru." /> : (
          <Card className="overflow-hidden border bg-white p-0"><ul className="divide-y">{pending.slice(0, 5).map((a) => <AssignmentRow key={a.id} a={a} />)}</ul></Card>
        )}
      </section>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Nilai + rapor */}
        <section aria-label="Nilai">
          <SectionTitle title="Nilai & Capaian Belajar" action={<Link href="/siswa/nilai" className="text-sm font-semibold text-royal hover:underline">Detail</Link>} />
          {data.grades.length === 0 ? <StudentEmpty title="Belum ada nilai" description="Nilai tugas/ulangan akan tampil setelah dinilai." /> : (
            <Card className="border bg-white p-4"><p className="text-sm text-muted-foreground">Rerata sementara <strong className="text-navy-deep">{data.report.average}</strong></p></Card>
          )}
          <Link href="/siswa/nilai" className="mt-2 inline-flex items-center gap-1 text-sm font-semibold text-royal hover:underline">Rekap nilai & rapor <ArrowRight className="h-4 w-4" /></Link>
        </section>
        {/* Papan pengumuman sekolah */}
        <section aria-label="Pengumuman">
          <SectionTitle title="Papan Pengumuman Sekolah" action={<Link href="/siswa/pengumuman" className="text-sm font-semibold text-royal hover:underline">Semua</Link>} />
          {data.announcements.length === 0 ? <StudentEmpty title="Belum ada pengumuman" /> : (
            <Card className="border bg-white p-4"><ul className="grid gap-2">{data.announcements.slice(0, 4).map((a) => <li key={a.id} className="flex gap-2 text-sm"><Megaphone className="mt-0.5 h-4 w-4 shrink-0 text-royal" aria-hidden /><span><span className="block font-semibold text-navy-deep">{a.title}</span><span className="text-xs text-muted-foreground">{a.body}</span></span></li>)}</ul></Card>
          )}
        </section>
      </div>

      {/* Kehadiran link + pengaturan */}
      <div className="grid gap-3 sm:grid-cols-3">
        <Link href="/siswa/kehadiran" className="flex items-center justify-between rounded-2xl border border-royal/15 bg-gradient-to-r from-white to-cyan-soft/10 p-4 font-semibold text-navy-deep shadow-sm transition-all duration-300 hover:-translate-y-0.5 hover:shadow-lg hover:shadow-royal/15"><span className="font-semibold text-navy-deep">Kehadiran pribadi</span><ArrowRight className="h-4 w-4 text-royal" /></Link>
        <Link href="/siswa/nilai" className="flex items-center justify-between rounded-2xl border border-royal/15 bg-gradient-to-r from-white to-cyan-soft/10 p-4 font-semibold text-navy-deep shadow-sm transition-all duration-300 hover:-translate-y-0.5 hover:shadow-lg hover:shadow-royal/15"><span className="font-semibold text-navy-deep">Catatan wali kelas</span><ArrowRight className="h-4 w-4 text-royal" /></Link>
        <Link href="/siswa/pengaturan" className="flex items-center justify-between rounded-2xl border border-royal/15 bg-gradient-to-r from-white to-cyan-soft/10 p-4 font-semibold text-navy-deep shadow-sm transition-all duration-300 hover:-translate-y-0.5 hover:shadow-lg hover:shadow-royal/15"><span className="font-semibold text-navy-deep">Pengaturan akun</span><ArrowRight className="h-4 w-4 text-royal" /></Link>
      </div>
    </div>
  );
}

function AssignmentRow({ a }: { a: { id: string; title: string; subject: string; deadline: string; status: string } }) {
  const overdue = a.status === "terlambat" || (a.status === "belum" && new Date(a.deadline).getTime() < Date.now());
  return (
    <li className="flex items-center gap-3 p-3">
      <span className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-orange-soft/15 text-orange-700"><ClipboardList className="h-4 w-4" aria-hidden /></span>
      <span className="min-w-0 flex-1"><span className="block truncate font-semibold text-navy-deep">{a.title}</span><span className="block truncate text-xs text-muted-foreground">{a.subject} · Tenggat {new Date(a.deadline).toLocaleString("id-ID")}</span></span>
      <span className={`shrink-0 rounded-full px-2 py-0.5 text-[11px] font-semibold ${overdue ? "bg-red-100 text-red-800" : "bg-amber-100 text-amber-800"}`}>{overdue ? "Terlambat" : "Belum dikumpulkan"}</span>
    </li>
  );
}
