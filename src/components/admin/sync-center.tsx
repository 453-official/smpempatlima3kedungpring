"use client";

import { useMemo, useState } from "react";
import { RefreshCw, X, RotateCcw, Activity, Database, CalendarDays, ClipboardCheck, Award, Plug, Clock, CheckCircle2, XCircle, Loader2, AlertTriangle, History } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { CONNECTED_APPS_SEED, SYNC_LOG_SEED, simulateSync, type ConnectedApp, type SyncLog, type SyncStatus, type AutoSyncConfig } from "@/lib/services/sync-service";
import { SimulatedBadge } from "@/components/school/common";

const STATUS_META: Record<string, { label: string; cls: string; dot: string }> = {
  terhubung: { label: "Terhubung", cls: "bg-emerald-100 text-emerald-800", dot: "bg-emerald-500" },
  terputus: { label: "Terputus", cls: "bg-slate-200 text-slate-700", dot: "bg-slate-400" },
  gangguan: { label: "Gangguan", cls: "bg-red-100 text-red-800", dot: "bg-red-500" },
};
const SYNC_META: Record<SyncStatus, { label: string; cls: string; icon: typeof CheckCircle2 }> = {
  berjalan: { label: "Berjalan", cls: "bg-sky-100 text-sky-800", icon: Loader2 },
  berhasil: { label: "Berhasil", cls: "bg-emerald-100 text-emerald-800", icon: CheckCircle2 },
  gagal: { label: "Gagal", cls: "bg-red-100 text-red-800", icon: XCircle },
};

const COUNT_ICONS: { key: keyof ConnectedApp["syncedCounts"]; label: string; icon: typeof Database }[] = [
  { key: "siswa", label: "Siswa", icon: Database },
  { key: "jadwal", label: "Jadwal", icon: CalendarDays },
  { key: "absensi", label: "Absensi", icon: ClipboardCheck },
  { key: "nilai", label: "Nilai", icon: Award },
];

export function SyncCenter() {
  const [apps] = useState<ConnectedApp[]>(CONNECTED_APPS_SEED);
  const [logs, setLogs] = useState<SyncLog[]>(SYNC_LOG_SEED);
  const [auto, setAuto] = useState<AutoSyncConfig>({ enabled: false, interval: "harian", customMinutes: 60, mappingRules: ["Cocokkan NIS", "Cocokkan kelas", "Lewati record tidak valid", "Jangan timpa data manual admin"] });
  const [running, setRunning] = useState<Record<string, SyncStatus | undefined>>({});
  const [confirm, setConfirm] = useState<{ kind: "massal" | "jadwal"; appId?: string; dataType?: string } | null>(null);
  const [loading, setLoading] = useState(false);

  const totals = useMemo(() => {
    return apps.reduce((acc, a) => ({ siswa: acc.siswa + a.syncedCounts.siswa, jadwal: acc.jadwal + a.syncedCounts.jadwal, absensi: acc.absensi + a.syncedCounts.absensi, nilai: acc.nilai + a.syncedCounts.nilai }), { siswa: 0, jadwal: 0, absensi: 0, nilai: 0 });
  }, [apps]);

  const runSync = async (appId: string | null, dataType = "semua") => {
    const targets = appId ? [appId] : apps.map((a) => a.id);
    for (const id of targets) {
      setRunning((r) => ({ ...r, [id]: "berjalan" }));
      try {
        const log = await simulateSync(id, dataType);
        setRunning((r) => ({ ...r, [id]: log.status }));
        setLogs((l) => [log, ...l]);
      } catch {
        setRunning((r) => ({ ...r, [id]: "gagal" }));
        setLogs((l) => [{ id: `log-${Date.now()}`, time: new Date().toISOString(), sourceApp: id, dataType, status: "gagal", successCount: 0, failedCount: 1, message: "Error simulasi" }, ...l]);
      }
    }
  };

  const retry = (log: SyncLog) => { const app = apps.find((a) => a.name === log.sourceApp); runSync(app?.id ?? null, log.dataType); };
  const cancel = (id: string) => setRunning((r) => ({ ...r, [id]: undefined }));

  const confirmRun = async () => {
    setLoading(true);
    try {
      if (confirm?.kind === "massal") await runSync(confirm.appId ?? null, confirm.dataType ?? "semua");
      if (confirm?.kind === "jadwal") setAuto((a) => ({ ...a, enabled: !a.enabled })); // ubah mode jadwal (simulasi)
    } finally { setLoading(false); setConfirm(null); }
  };

  return (
    <div className="space-y-6">
      <div><SimulatedBadge label="Simulasi Fase 1 — koneksi & log contoh" /></div>

      {/* Ringkasan status sistem & aplikasi terhubung */}
      <section aria-label="Ringkasan status sistem">
        <h2 className="mb-3 text-lg font-bold text-navy-deep">Ringkasan Status Sistem & Aplikasi Terhubung</h2>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {COUNT_ICONS.map((c) => (<Card key={c.key} className="border bg-white p-4"><div className="flex items-center gap-2 text-muted-foreground"><c.icon className="h-4 w-4" aria-hidden /><span className="text-xs font-semibold uppercase">{c.label} tersinkron</span></div><p className="mt-1 text-2xl font-bold text-navy-deep">{totals[c.key]}</p></Card>))}
        </div>

        {apps.length === 0 ? <Card className="mt-3 border border-dashed bg-white p-6 text-center text-sm text-muted-foreground">Belum ada aplikasi terhubung.</Card> : (
          <div className="mt-3 grid gap-3 lg:grid-cols-2">{apps.map((a) => { const st = STATUS_META[a.status]; const run = running[a.id]; return (
            <Card key={a.id} className="border bg-white p-4">
              <div className="flex items-start justify-between gap-2"><div className="flex items-center gap-2"><Plug className="h-4 w-4 text-royal" aria-hidden /><div><p className="font-bold text-navy-deep">{a.name}</p><p className="text-xs text-muted-foreground">{a.kind}</p></div></div><Badge className={`border-0 ${st.cls}`}><span className={`mr-1 inline-block h-2 w-2 rounded-full ${st.dot}`} aria-hidden />{st.label}</Badge></div>
              <div className="mt-3 grid grid-cols-4 gap-2 text-center">{COUNT_ICONS.map((c) => <div key={c.key} className="rounded-lg bg-cream p-2"><p className="text-sm font-bold text-navy-deep">{a.syncedCounts[c.key]}</p><p className="text-[10px] text-muted-foreground">{c.label}</p></div>)}</div>
              <p className="mt-2 flex items-center gap-1.5 text-xs text-muted-foreground"><Clock className="h-3 w-3" aria-hidden /> Sinkronisasi terakhir: {a.lastSyncedAt ? new Date(a.lastSyncedAt).toLocaleString("id-ID") : "belum pernah"}</p>
              <div className="mt-3 flex flex-wrap items-center gap-2">
                {run === "berjalan" ? <><Button size="sm" variant="outline" disabled><Loader2 className="h-3.5 w-3.5 animate-spin" /> Berjalan…</Button><Button size="sm" variant="outline" onClick={() => cancel(a.id)}><X className="h-3.5 w-3.5" /> Batalkan</Button></> : <Button size="sm" onClick={() => setConfirm({ kind: "massal", appId: a.id })}><RefreshCw className="h-3.5 w-3.5" /> Sinkronkan</Button>}
                {run && run !== "berjalan" && <Badge className={`border-0 ${SYNC_META[run].cls}`}>{SYNC_META[run].label}</Badge>}
                {run === "gagal" && <Button size="sm" variant="outline" onClick={() => runSync(a.id)}><RotateCcw className="h-3.5 w-3.5" /> Coba ulang</Button>}
              </div>
            </Card>); })}
          </div>
        )}
      </section>

      {/* Pusat Kontrol Sinkronisasi Data */}
      <section aria-label="Pusat kontrol sinkronisasi">
        <Card className="border bg-white p-5">
          <h2 className="flex items-center gap-2 text-lg font-bold text-navy-deep"><Activity className="h-5 w-5 text-royal" aria-hidden /> Pusat Kontrol Sinkronisasi Data</h2>

          {/* Sinkronisasi otomatis */}
          <div className="mt-4 rounded-xl border p-4">
            <div className="flex items-center justify-between gap-3"><div><p className="font-semibold text-navy-deep">Sinkronisasi otomatis</p><p className="text-xs text-muted-foreground">Jadwal otomatis & aturan pemetaan/filter data.</p></div>
              <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={auto.enabled} onChange={() => setConfirm({ kind: "jadwal" })} className="h-4 w-4 accent-royal" /> {auto.enabled ? "Aktif" : "Nonaktif"}</label></div>
            <div className="mt-3 grid gap-3 sm:grid-cols-2">
              <label className="grid gap-1 text-sm"><span className="font-medium">Interval</span><select value={auto.interval} onChange={(e) => setAuto({ ...auto, interval: e.target.value as AutoSyncConfig["interval"] })} className="rounded-lg border px-3 py-2"><option value="per_jam">Per jam</option><option value="harian">Harian</option><option value="mingguan">Mingguan</option><option value="kustom">Kustom</option></select></label>
              {auto.interval === "kustom" && <label className="grid gap-1 text-sm"><span className="font-medium">Menit kustom</span><input type="number" min={1} value={auto.customMinutes} onChange={(e) => setAuto({ ...auto, customMinutes: Number(e.target.value) })} className="rounded-lg border px-3 py-2" /></label>}
            </div>
            <div className="mt-3"><p className="mb-1 text-sm font-medium">Aturan pemetaan / filter data</p><ul className="grid gap-1 text-sm text-muted-foreground">{auto.mappingRules.map((r) => <li key={r} className="flex gap-2"><CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" aria-hidden />{r}</li>)}</ul><p className="mt-1 text-xs text-muted-foreground">Aturan detail dikelola backend Fase 2.</p></div>
          </div>

          {/* Pemicu manual */}
          <div className="mt-4 flex flex-wrap items-center gap-2">
            <Button onClick={() => setConfirm({ kind: "massal" })}><RefreshCw className="h-4 w-4" /> Sinkronkan seluruh aplikasi terhubung</Button>
            <span className="text-xs text-muted-foreground">Atau sinkronkan per modul di kartu aplikasi.</span>
          </div>
        </Card>
      </section>

      {/* Riwayat log sinkronisasi */}
      <section aria-label="Riwayat log sinkronisasi">
        <Card className="border bg-white p-5">
          <h2 className="flex items-center gap-2 text-lg font-bold text-navy-deep"><History className="h-5 w-5 text-royal" aria-hidden /> Riwayat Log Sinkronisasi</h2>
          {logs.length === 0 ? <div className="mt-3 rounded-xl border border-dashed p-6 text-center text-sm text-muted-foreground">Belum ada riwayat sinkronisasi. Jalankan sinkronisasi manual atau tunggu jadwal otomatis.</div> : (
            <div className="mt-3 overflow-x-auto"><table className="w-full min-w-[640px] text-sm"><thead className="bg-cream"><tr><th className="px-3 py-2 text-left">Waktu</th><th className="px-3 py-2 text-left">Sumber</th><th className="px-3 py-2 text-left">Jenis data</th><th className="px-3 py-2 text-left">Status</th><th className="px-3 py-2 text-right">Berhasil</th><th className="px-3 py-2 text-right">Gagal</th><th className="px-3 py-2 text-left">Pesan</th><th className="px-3 py-2"></th></tr></thead><tbody>{logs.map((l) => { const m = SYNC_META[l.status]; return (<tr key={l.id} className="border-t"><td className="px-3 py-2 whitespace-nowrap">{new Date(l.time).toLocaleString("id-ID")}</td><td className="px-3 py-2">{l.sourceApp}</td><td className="px-3 py-2">{l.dataType}</td><td className="px-3 py-2"><Badge className={`border-0 ${m.cls}`}>{m.label}</Badge></td><td className="px-3 py-2 text-right tabular-nums text-emerald-700">{l.successCount}</td><td className="px-3 py-2 text-right tabular-nums text-red-700">{l.failedCount}</td><td className="px-3 py-2 text-xs text-muted-foreground">{l.message ?? "—"}</td><td className="px-3 py-2">{l.status === "gagal" && <Button size="sm" variant="outline" onClick={() => retry(l)}><RotateCcw className="h-3.5 w-3.5" /></Button>}</td></tr>); })}</tbody></table></div>
          )}
        </Card>
      </section>

      {/* Konfirmasi aksi penting */}
      <Dialog open={!!confirm} onOpenChange={(o) => !o && setConfirm(null)}>
        <DialogContent className="max-w-md">
          <DialogTitle className="flex items-center gap-2"><AlertTriangle className="h-5 w-5 text-amber-500" aria-hidden /> Konfirmasi aksi penting</DialogTitle>
          {confirm?.kind === "massal" ? (
            <p className="text-sm text-muted-foreground">Jalankan <strong>sinkronisasi massal</strong>{confirm.appId ? " untuk aplikasi ini" : " untuk seluruh aplikasi terhubung"}? Data sumber akan ditarik & dicocokkan. (Simulasi.)</p>
          ) : (
            <p className="text-sm text-muted-foreground">Ubah <strong>mode jadwal sinkronisasi otomatis</strong>? Jadwal otomatis akan diperbarui. (Simulasi.)</p>
          )}
          <div className="mt-4 flex justify-end gap-2"><Button variant="outline" onClick={() => setConfirm(null)}>Batal</Button><Button onClick={confirmRun} disabled={loading}>{loading ? <Loader2 className="h-4 w-4 animate-spin" /> : null} Lanjutkan</Button></div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
