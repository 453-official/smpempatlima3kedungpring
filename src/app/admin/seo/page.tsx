"use client";
import { useState } from "react";
import { AdminPageHeader } from "@/components/admin/admin-kit";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { SITE } from "@/lib/site";
export default function Page() {
  const [f, setF] = useState({ title: `${SITE.name} — Website Resmi Sekolah`, description: SITE.description, keywords: "SMP Empat Lima 3 Kedungpring, SMP Lamongan, PPDB", ogImage: "", canonical: SITE.url, sitemap: "/sitemap.xml", robots: "index,follow" }); const [saved, setSaved] = useState(false);
  const set = (k: string, v: string) => setF((x) => ({ ...x, [k]: v }));
  return (<><AdminPageHeader title="Pengaturan SEO" description="Kelola meta SEO, Open Graph, canonical, sitemap, robots." />
    <Card className="max-w-3xl border bg-white p-5 grid gap-3">
      <label className="grid gap-1 text-sm"><span className="font-medium">SEO title</span><input value={f.title} onChange={(e)=>set("title",e.target.value)} className="rounded-lg border px-3 py-2" /></label>
      <label className="grid gap-1 text-sm"><span className="font-medium">Meta description</span><textarea value={f.description} onChange={(e)=>set("description",e.target.value)} rows={3} className="rounded-lg border px-3 py-2" /></label>
      <label className="grid gap-1 text-sm"><span className="font-medium">Keywords</span><input value={f.keywords} onChange={(e)=>set("keywords",e.target.value)} className="rounded-lg border px-3 py-2" /></label>
      <label className="grid gap-1 text-sm"><span className="font-medium">Open Graph image</span><input value={f.ogImage} onChange={(e)=>set("ogImage",e.target.value)} className="rounded-lg border px-3 py-2" placeholder="URL gambar OG" /></label>
      <label className="grid gap-1 text-sm"><span className="font-medium">Canonical base URL</span><input value={f.canonical} onChange={(e)=>set("canonical",e.target.value)} className="rounded-lg border px-3 py-2" /></label>
      <div className="grid gap-3 sm:grid-cols-2">
        <label className="grid gap-1 text-sm"><span className="font-medium">Sitemap</span><input value={f.sitemap} onChange={(e)=>set("sitemap",e.target.value)} className="rounded-lg border px-3 py-2" /></label>
        <label className="grid gap-1 text-sm"><span className="font-medium">Robots</span><select value={f.robots} onChange={(e)=>set("robots",e.target.value)} className="rounded-lg border px-3 py-2"><option value="index,follow">index,follow</option><option value="noindex,nofollow">noindex,nofollow</option></select></label>
      </div>
      <div className="flex items-center gap-3"><Button onClick={()=>setSaved(true)}>Simpan</Button>{saved && <span className="text-sm text-emerald-700">Tersimpan (simulasi)</span>}</div>
    </Card></>);
}
