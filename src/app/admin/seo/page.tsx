"use client";

import { useEffect, useState } from "react";
import { AdminPageHeader } from "@/components/admin/admin-kit";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { getJsonSetting, saveJsonSetting } from "@/lib/services/settings-store";

interface SeoForm { title: string; description: string; keywords: string; ogImage: string; canonical: string; sitemap: string; robots: string }
const EMPTY: SeoForm = { title: "", description: "", keywords: "", ogImage: "", canonical: "", sitemap: "/sitemap.xml", robots: "index,follow" };

export default function Page() {
  const [f, setF] = useState<SeoForm>(EMPTY);
  const [id, setId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    getJsonSetting<SeoForm>("seo_settings", "global").then(({ id, data }) => { setF({ ...EMPTY, ...data }); setId(id); }).finally(() => setLoading(false));
  }, []);

  const set = (k: keyof SeoForm, v: string) => setF((x) => ({ ...x, [k]: v }));

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true); setSaved(false); setError(null);
    try { await saveJsonSetting("seo_settings", f, { id, scope: "global" }); setSaved(true); }
    catch (err) { setError(err instanceof Error ? err.message : "Gagal menyimpan."); }
    finally { setBusy(false); }
  };

  return (<><AdminPageHeader title="Pengaturan SEO" description="Kelola meta SEO, Open Graph, canonical, sitemap, robots. Tersimpan ke Supabase." />
    {error && <p role="alert" className="mb-3 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">{error}</p>}
    <Card className="max-w-3xl border bg-white p-5">
      <form className="grid gap-3" onSubmit={save}>
        <label className="grid gap-1 text-sm"><span className="font-medium">SEO title</span><input value={f.title} onChange={(e) => set("title", e.target.value)} className="rounded-lg border px-3 py-2" disabled={loading} /></label>
        <label className="grid gap-1 text-sm"><span className="font-medium">Meta description</span><textarea value={f.description} onChange={(e) => set("description", e.target.value)} rows={3} className="rounded-lg border px-3 py-2" disabled={loading} /></label>
        <label className="grid gap-1 text-sm"><span className="font-medium">Keywords</span><input value={f.keywords} onChange={(e) => set("keywords", e.target.value)} className="rounded-lg border px-3 py-2" disabled={loading} /></label>
        <label className="grid gap-1 text-sm"><span className="font-medium">Open Graph image</span><input value={f.ogImage} onChange={(e) => set("ogImage", e.target.value)} className="rounded-lg border px-3 py-2" placeholder="URL gambar OG" disabled={loading} /></label>
        <label className="grid gap-1 text-sm"><span className="font-medium">Canonical base URL</span><input value={f.canonical} onChange={(e) => set("canonical", e.target.value)} className="rounded-lg border px-3 py-2" disabled={loading} /></label>
        <div className="grid gap-3 sm:grid-cols-2">
          <label className="grid gap-1 text-sm"><span className="font-medium">Sitemap</span><input value={f.sitemap} onChange={(e) => set("sitemap", e.target.value)} className="rounded-lg border px-3 py-2" disabled={loading} /></label>
          <label className="grid gap-1 text-sm"><span className="font-medium">Robots</span><select value={f.robots} onChange={(e) => set("robots", e.target.value)} className="rounded-lg border px-3 py-2" disabled={loading}><option value="index,follow">index,follow</option><option value="noindex,nofollow">noindex,nofollow</option></select></label>
        </div>
        <div className="flex items-center gap-3"><Button type="submit" disabled={busy || loading}>{busy ? "Menyimpan…" : "Simpan"}</Button>{saved && <span className="text-sm text-emerald-700">Tersimpan ke Supabase.</span>}</div>
      </form>
    </Card></>);
}
