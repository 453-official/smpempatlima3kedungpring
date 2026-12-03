"use client";
import { useState } from "react";
import { AdminPageHeader } from "@/components/admin/admin-kit";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { BarChart, DonutChart, ProgressIndicator } from "@/components/school/charts";
import { SimulatedBadge } from "@/components/school/common";

type Stat = { id: string; label: string; value: number; note: string };
const SEED: Stat[] = [
  { id: "s1", label: "Peserta Didik", value: 0, note: "Isi data resmi" },
  { id: "s2", label: "Guru Tetap Yayasan (GTY)", value: 10, note: "Roster GTY resmi; sesuaikan" },
  { id: "s3", label: "Rombongan Belajar", value: 0, note: "Isi data resmi" },
  { id: "s4", label: "Prestasi", value: 0, note: "Isi data resmi" },
];
export default function Page() {
  const [stats, setStats] = useState<Stat[]>(SEED); const [saved, setSaved] = useState(false);
  const set = (id: string, patch: Partial<Stat>) => setStats((s) => s.map((x) => (x.id === id ? { ...x, ...patch } : x)));
  return (<><AdminPageHeader title="Statistik sekolah" description="Kelola angka infografis. Data contoh sampai diisi resmi." action={<SimulatedBadge label="Data contoh" />} />
    <div className="grid gap-6 lg:grid-cols-[1fr_1fr]">
      <Card className="border bg-white p-5"><form className="grid gap-3" onSubmit={(e) => { e.preventDefault(); setSaved(true); }}>
        {stats.map((s) => <div key={s.id} className="grid gap-1 sm:grid-cols-[1fr_120px] sm:items-center"><label className="text-sm font-medium">{s.label}</label><input type="number" min={0} value={s.value} onChange={(e) => set(s.id, { value: Number(e.target.value) })} className="rounded-lg border px-3 py-2 text-sm" /></div>)}
        <div className="flex items-center gap-3"><Button type="submit">Simpan</Button>{saved && <span className="text-sm text-emerald-700">Tersimpan (simulasi)</span>}</div>
      </form></Card>
      <div className="grid gap-5">
        <Card className="border bg-white p-5"><DonutChart title="Komposisi (pratinjau)" totalLabel="Total" data={stats.slice(0, 3).map((s, i) => ({ label: s.label, value: s.value, color: ["#1e4fd6", "#5cc8f2", "#f59e42"][i] }))} /></Card>
        <Card className="border bg-white p-5"><BarChart title="Perbandingan (pratinjau)" data={stats.map((s) => ({ label: s.label, value: s.value }))} /></Card>
        <Card className="border bg-white p-5 grid gap-3">{stats.map((s) => <ProgressIndicator key={s.id} label={s.label} value={s.value} max={Math.max(1, ...stats.map((x) => x.value))} />)}</Card>
      </div>
    </div></>);
}
