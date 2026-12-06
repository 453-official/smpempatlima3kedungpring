"use client";

import { useEffect, useState } from "react";
import { AdminPageHeader } from "@/components/admin/admin-kit";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { getJsonSetting, saveJsonSetting } from "@/lib/services/settings-store";

interface SiteForm { siteName: string; tagline: string; email: string; whatsapp: string; mapEmbedUrl: string; maintenanceMode: boolean }

const EMPTY: SiteForm = { siteName: "", tagline: "", email: "", whatsapp: "", mapEmbedUrl: "", maintenanceMode: false };

export default function Page() {
  const [f, setF] = useState<SiteForm>(EMPTY);
  const [id, setId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    getJsonSetting<SiteForm>("site_settings").then(({ id, data, maintenanceMode }) => {
      setF({ ...EMPTY, ...data, maintenanceMode: maintenanceMode ?? false });
      setId(id);
    }).finally(() => setLoading(false));
  }, []);

  const set = (k: keyof SiteForm, v: string | boolean) => setF((x) => ({ ...x, [k]: v }));

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true); setSaved(false); setError(null);
    try {
      const { maintenanceMode, ...data } = f;
      await saveJsonSetting("site_settings", data, { id, maintenanceMode });
      setSaved(true);
    } catch (err) { setError(err instanceof Error ? err.message : "Gagal menyimpan."); }
    finally { setBusy(false); }
  };

  return (<><AdminPageHeader title="Pengaturan website" description="Pengaturan umum situs. Tersimpan ke Supabase." />
    {error && <p role="alert" className="mb-3 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">{error}</p>}
    <Card className="max-w-3xl border bg-white p-5">
      <form className="grid gap-3" onSubmit={save}>
        <label className="grid gap-1 text-sm"><span className="font-medium">Nama situs</span><input value={f.siteName} onChange={(e) => set("siteName", e.target.value)} className="rounded-lg border px-3 py-2" disabled={loading} /></label>
        <label className="grid gap-1 text-sm"><span className="font-medium">Tagline</span><input value={f.tagline} onChange={(e) => set("tagline", e.target.value)} className="rounded-lg border px-3 py-2" disabled={loading} /></label>
        <label className="grid gap-1 text-sm"><span className="font-medium">Email resmi</span><input value={f.email} onChange={(e) => set("email", e.target.value)} className="rounded-lg border px-3 py-2" disabled={loading} /></label>
        <label className="grid gap-1 text-sm"><span className="font-medium">WhatsApp resmi</span><input value={f.whatsapp} onChange={(e) => set("whatsapp", e.target.value)} className="rounded-lg border px-3 py-2" placeholder="62xxxxxxxxxx" disabled={loading} /></label>
        <label className="grid gap-1 text-sm"><span className="font-medium">Peta (embed URL)</span><input value={f.mapEmbedUrl} onChange={(e) => set("mapEmbedUrl", e.target.value)} className="rounded-lg border px-3 py-2" placeholder="https://www.google.com/maps?q=…&output=embed" disabled={loading} /></label>
        <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={f.maintenanceMode} onChange={(e) => set("maintenanceMode", e.target.checked)} className="h-4 w-4 accent-royal" disabled={loading} />Mode pemeliharaan</label>
        <div className="flex items-center gap-3"><Button type="submit" disabled={busy || loading}>{busy ? "Menyimpan…" : "Simpan"}</Button>{saved && <span className="text-sm text-emerald-700">Tersimpan ke Supabase.</span>}</div>
      </form>
    </Card></>);
}
