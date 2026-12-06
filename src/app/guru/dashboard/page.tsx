"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { Users, BookOpen, Layers, CalendarDays, ClipboardList, CheckCircle2, Thermometer, CalendarCheck, Ban, RefreshCw, ArrowRight } from "lucide-react";
import { GuruShellRoute } from "@/components/guru/guru-shell-route";
import { Card } from "@/components/ui/card";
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
      <Card className="border bg-white p-4"><div className="flex items-center gap-1.5 text-xs text-muted-foreground"><Layers className="h-3.5 w-3.5" /> Kelas diampu</div><p className="mt-1 text-2xl font-bold text-navy-deep">{sum?.totalClasses ?? 0}</p></Card>
      <Card className="border bg-white p-4"><div className="flex items-center gap-1.5 text-xs text-muted-foreground"><BookOpen className="h-3.5 w-3.5" /> Mata pelajaran</div><p className="mt-1 text-2xl font-bold text-navy-deep">{sum?.totalSubjects ?? 0}</p></Card>
      <Card className="border bg-white p-4"><div className="flex items-center gap-1.5 text-xs text-muted-foreground"><Users className="h-3.5 w-3.5" /> Total siswa</div><p className="mt-1 text-2xl font-bold text-navy-deep">{sum?.totalStudents ?? 0}</p></Card>
      <Card className="border bg-white p-4"><div className="flex items-center gap-1.5 text-xs text-muted-foreground"><ClipboardList className="h-3.5 w-3.5" /> Belum dinilai</div><p className="mt-1 text-2xl font-bold text-navy-deep">{sum?.assignmentsToGrade ?? 0}</p></Card>
    </div>
    {/* kehadiran ringkas */}
    <div className="grid gap-3 sm:grid-cols-4"><Card className="border bg-white p-3"><div className="flex items-center gap-1.5 text-xs text-muted-foreground"><CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" /> Hadir</div><p className="mt-1 font-bold">{a.hadir}</p></Card><Card className="border bg-white p-3"><div className="flex items-center gap-1.5 text-xs text-muted-foreground"><Thermometer className="h-3.5 w-3.5 text-amber-600" /> Sakit</div><p className="mt-1 font-bold">{a.sakit}</p></Card><Card className="border bg-white p-3"><div className="flex items-center gap-1.5 text-xs text-muted-foreground"><CalendarCheck className="h-3.5 w-3.5 text-sky-600" /> Izin</div><p className="mt-1 font-bold">{a.izin}</p></Card><Card className="border bg-white p-3"><div className="flex items-center gap-1.5 text-xs text-muted-foreground"><Ban className="h-3.5 w-3.5 text-red-600" /> Alpa</div><p className="mt-1 font-bold">{a.alpa}</p></Card></div>
    {/* jadwal hari ini */}
    <Card className="border bg-white p-4"><div className="flex items-center justify-between"><h3 className="font-bold text-navy-deep flex items-center gap-2"><CalendarDays className="h-4 w-4 text-royal" /> Jadwal Mengajar Hari Ini</h3><Link href="/guru/jadwal" className="text-sm font-semibold text-royal hover:underline">Lihat semua</Link></div>{(sum?.scheduleToday.length ?? 0) === 0 ? <p className="mt-2 text-sm text-muted-foreground">Tidak ada jadwal / belum disinkronkan.</p> : <ul className="mt-2 grid gap-1.5">{sum!.scheduleToday.map((s) => <li key={s.id} className="text-sm">{s.startTime} {s.subject} · {s.className} · {s.room}</li>)}</ul>}</Card>
    <Card className="flex flex-wrap items-center gap-2 border bg-white p-3 text-sm"><RefreshCw className="h-4 w-4 text-royal" /><span className="text-muted-foreground">Sistem terhubung:</span><span className={sum?.syncConnected ? "font-semibold text-emerald-700" : "font-semibold text-slate-600"}>{sum?.syncConnected ? "Terhubung" : "Belum terhubung"}</span></Card>
    {/* shortcuts */}
    <div className="grid gap-3 sm:grid-cols-3"><Link href="/guru/tugas" className="flex items-center justify-between rounded-xl border bg-white p-4 font-semibold text-navy-deep hover:bg-cream"><span>Buat tugas / lihat pengumpulan</span><ArrowRight className="h-4 w-4 text-royal" /></Link><Link href="/guru/kehadiran" className="flex items-center justify-between rounded-xl border bg-white p-4 font-semibold text-navy-deep hover:bg-cream"><span>Catat kehadiran</span><ArrowRight className="h-4 w-4 text-royal" /></Link><Link href="/guru/nilai" className="flex items-center justify-between rounded-xl border bg-white p-4 font-semibold text-navy-deep hover:bg-cream"><span>Input nilai</span><ArrowRight className="h-4 w-4 text-royal" /></Link></div>
  </div>);
}
