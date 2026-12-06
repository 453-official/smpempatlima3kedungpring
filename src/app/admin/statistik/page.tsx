"use client";

import { useEffect, useState } from "react";
import { AdminPageHeader } from "@/components/admin/admin-kit";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { BarChart, DonutChart, ProgressIndicator } from "@/components/school/charts";
import { SimulatedBadge } from "@/components/school/common";
import { createClient } from "@/lib/supabase/client";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { isUuid } from "@/lib/data/news-db";

type Stat = { id: string; label: string; value: number; note: string; isOfficial: boolean; orderIdx: number };

const SEED: Stat[] = [
  { id: "s1", label: "Peserta Didik", value: 0, note: "Isi data resmi", isOfficial: false, orderIdx: 1 },
  { id: "s2", label: "Guru Tetap Yayasan (GTY)", value: 10, note: "Roster GTY resmi; sesuaikan", isOfficial: true, orderIdx: 2 },
  { id: "s3", label: "Rombongan Belajar", value: 0, note: "Isi data resmi", isOfficial: false, orderIdx: 3 },
  { id: "s4", label: "Prestasi", value: 0, note: "Isi data resmi", isOfficial: false, orderIdx: 4 },
];

export default function Page() {
  const configured = isSupabaseConfigured();
  const [stats, setStats] = useState<Stat[]>(SEED);
  const [loading, setLoading] = useState(configured);
  const [busy, setBusy] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!configured) return;
    const sb = createClient();
    if (!sb) return;
    (async () => {
      const { data, error: err } = await sb.from("school_stats").select("*").order("order_idx", { ascending: true });
      if (!err && data && data.length > 0) {
        setStats(data.map((r: Record<string, unknown>) => ({
          id: String(r.id),
          label: String(r.label ?? ""),
          value: typeof r.value === "number" ? r.value : Number(r.value ?? 0),
          note: String(r.note ?? ""),
          isOfficial: Boolean(r.is_official),
          orderIdx: typeof r.order_idx === "number" ? r.order_idx : 0,
        })));
      }
      setLoading(false);
    })();
  }, [configured]);

  const set = (id: string, patch: Partial<Stat>) => setStats((s) => s.map((x) => (x.id === id ? { ...x, ...patch } : x)));

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaved(false);
    setError(null);
    const sb = createClient();
    if (!sb) { setSaved(true); return; }
    setBusy(true);
    try {
      const next: Stat[] = [];
      for (const s of stats) {
        const row = { label: s.label, value: s.value, note: s.note || null, is_official: s.isOfficial, order_idx: s.orderIdx };
        if (isUuid(s.id)) {
          const { data, error: err } = await sb.from("school_stats").update(row).eq("id", s.id).select("id").maybeSingle();
          if (err) throw err;
          next.push({ ...s, id: (data?.id as string) ?? s.id });
        } else {
          const { data, error: err } = await sb.from("school_stats").insert(row).select("id").single();
          if (err) throw err;
          next.push({ ...s, id: data.id as string });
        }
      }
      setStats(next);
      setSaved(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Gagal menyimpan statistik.");
    } finally {
      setBusy(false);
    }
  };

  return (<><AdminPageHeader title="Statistik sekolah" description="Kelola angka infografis yang tampil di situs." action={!configured ? <SimulatedBadge label="Data contoh" /> : undefined} />
    {configured ? <p className="mb-4 rounded-lg border border-emerald-300 bg-emerald-50 p-3 text-xs text-emerald-900"><strong>Terhubung Supabase.</strong> Perubahan tersimpan ke database.</p> : <p className="mb-4 rounded-lg border border-amber-300 bg-amber-50 p-3 text-xs text-amber-900"><strong>Simulasi.</strong> Supabase belum terkonfigurasi.</p>}
    {error && <p role="alert" className="mb-4 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">{error}</p>}
    <div className="grid gap-6 lg:grid-cols-[1fr_1fr]">
      <Card className="border bg-white p-5">
        <form className="grid gap-3" onSubmit={save}>
          {loading ? <p className="text-sm text-muted-foreground">Memuat…</p> : stats.map((s) => (
            <div key={s.id} className="grid gap-1 sm:grid-cols-[1fr_120px] sm:items-center">
              <label className="text-sm font-medium">{s.label}<span className="ml-2 text-xs font-normal text-muted-foreground">{s.note}</span></label>
              <input type="number" min={0} value={s.value} onChange={(e) => set(s.id, { value: Number(e.target.value) })} className="rounded-lg border px-3 py-2 text-sm" />
            </div>
          ))}
          <div className="flex items-center gap-3">
            <Button type="submit" disabled={busy || loading}>{busy ? "Menyimpan…" : "Simpan"}</Button>
            {saved && <span className="text-sm text-emerald-700">Tersimpan{configured ? "" : " (simulasi)"}.</span>}
          </div>
        </form>
      </Card>
      <div className="grid gap-5">
        <Card className="border bg-white p-5"><DonutChart title="Komposisi (pratinjau)" totalLabel="Total" data={stats.slice(0, 3).map((s, i) => ({ label: s.label, value: s.value, color: ["#1e4fd6", "#5cc8f2", "#f59e42"][i] }))} /></Card>
        <Card className="border bg-white p-5"><BarChart title="Perbandingan (pratinjau)" data={stats.map((s) => ({ label: s.label, value: s.value }))} /></Card>
        <Card className="border bg-white p-5 grid gap-3">{stats.map((s) => <ProgressIndicator key={s.id} label={s.label} value={s.value} max={Math.max(1, ...stats.map((x) => x.value))} />)}</Card>
      </div>
    </div></>);
}
