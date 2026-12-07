"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { Users, BookOpen, Layers, CalendarDays, ClipboardList, CheckCircle2, Thermometer, CalendarCheck, Ban, RefreshCw, ArrowRight } from "lucide-react";
import { GuruShellRoute } from "@/components/guru/guru-shell-route";
import { Card } from "@/components/ui/card";
import { StatCard } from "@/components/dashboard/stat-card";
import { fetchGuruSummary } from "@/lib/services/guru-service";
import type { GuruSummary } from "@/types/guru";
export default function Page() { return <GuruShellRoute><Inner /></GuruShellRoute>; }
function Inner() {
  const [sum, setSum] = useState<GuruSummary | null>(null); const [loading, setLoading] = useState(true);
  useEffect(() => { fetchGuruSummary().then(setSum).finally(() => setLoading(false)); }, []);
  if (loading) return <div role="status" className="flex items-center justify-center gap-3 rounded-2xl border bg-white p-8 text-sm text-muted-foreground"><span className="h-4 w-4 animate-spin rounded-full border-2 border-royal border-t-transparent" />Memuat…</div>;
  const a = sum?.attendance ?? { hadir: 0, sakit: 0, izin: 0, alpa: 0 };
  return (<div className="mx-auto max-w-6xl space-y-6">
    {!sum?.syncConnected && (<div className="rounded-xl border border-amber-300 bg-amber-50 p-3 text-sm text-amber-900"><strong>Simulasi Fase 1.</strong> Data kelas/mapel diampu contoh & difilter guru; belum terhubung backend. Tidak ada data sungguhan dikarang.</div>)}
    <div><h1 className="text-xl font-bold text-navy-deep">Ringkasan Guru</h1><p className="text-sm text-muted-foreground">Kelas diampu, jadwal, materi, tugas, kuis, kehadiran, nilai.</p></div>
    <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
      <StatCard icon={Layers} label="Kelas diampu" value={sum?.totalClasses ?? 0} tone="royal" />
      <StatCard icon={BookOpen} label="Mata pelajaran" value={sum?.totalSubjects ?? 0} tone="sky" />
      <StatCard icon={Users} label="Total siswa" value={sum?.totalStudents ?? 0} tone="orange" />
      <StatCard icon={ClipboardList} label="Belum dinilai" value={sum?.assignmentsToGrade ?? 0} tone="amber" />
    </div>
    {/* kehadiran ringkas */}
    <div className="grid gap-3 sm:grid-cols-4"><StatCard icon={CheckCircle2} label="Hadir" value={a.hadir} tone="emerald" /><StatCard icon={Thermometer} label="Sakit" value={a.sakit} tone="amber" /><StatCard icon={CalendarCheck} label="Izin" value={a.izin} tone="sky" /><StatCard icon={Ban} label="Alpa" value={a.alpa} tone="red" /></div>
    {/* jadwal hari ini */}
    <Card className="border bg-white p-4"><div className="flex items-center justify-between"><h3 className="font-bold text-navy-deep flex items-center gap-2"><CalendarDays className="h-4 w-4 text-royal" /> Jadwal Mengajar Hari Ini</h3><Link href="/guru/jadwal" className="text-sm font-semibold text-royal hover:underline">Lihat semua</Link></div>{(sum?.scheduleToday.length ?? 0) === 0 ? <p className="mt-2 text-sm text-muted-foreground">Tidak ada jadwal / belum disinkronkan.</p> : <ul className="mt-2 grid gap-1.5">{sum!.scheduleToday.map((s) => <li key={s.id} className="text-sm">{s.startTime} {s.subject} · {s.className} · {s.room}</li>)}</ul>}</Card>
    <Card className="flex flex-wrap items-center gap-2 border bg-white p-3 text-sm"><RefreshCw className="h-4 w-4 text-royal" /><span className="text-muted-foreground">Sistem terhubung:</span><span className={sum?.syncConnected ? "font-semibold text-emerald-700" : "font-semibold text-slate-600"}>{sum?.syncConnected ? "Terhubung" : "Belum terhubung"}</span></Card>
    {/* shortcuts */}
    <div className="grid gap-3 sm:grid-cols-3"><Link href="/guru/tugas" className="flex items-center justify-between rounded-2xl border border-royal/15 bg-gradient-to-r from-white to-cyan-soft/10 p-4 font-semibold text-navy-deep shadow-sm transition-all duration-300 hover:-translate-y-0.5 hover:shadow-lg hover:shadow-royal/15"><span>Buat tugas / lihat pengumpulan</span><ArrowRight className="h-4 w-4 text-royal" /></Link><Link href="/guru/kehadiran" className="flex items-center justify-between rounded-2xl border border-royal/15 bg-gradient-to-r from-white to-cyan-soft/10 p-4 font-semibold text-navy-deep shadow-sm transition-all duration-300 hover:-translate-y-0.5 hover:shadow-lg hover:shadow-royal/15"><span>Catat kehadiran</span><ArrowRight className="h-4 w-4 text-royal" /></Link><Link href="/guru/nilai" className="flex items-center justify-between rounded-2xl border border-royal/15 bg-gradient-to-r from-white to-cyan-soft/10 p-4 font-semibold text-navy-deep shadow-sm transition-all duration-300 hover:-translate-y-0.5 hover:shadow-lg hover:shadow-royal/15"><span>Input nilai</span><ArrowRight className="h-4 w-4 text-royal" /></Link></div>
  </div>);
}
