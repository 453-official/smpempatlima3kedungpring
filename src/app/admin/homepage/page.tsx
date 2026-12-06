"use client";

import { useEffect, useState } from "react";
import { AdminPageHeader } from "@/components/admin/admin-kit";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { HomepagePreview, type HomepageDraft } from "@/components/admin/homepage-preview";
import { HOMEPAGE_SECTIONS } from "@/lib/homepage-sections";
import { getJsonSetting, saveJsonSetting } from "@/lib/services/settings-store";

interface Form { heroTitle: string; heroSubtitle: string; heroImage: string; ctaPrimaryLabel: string; ctaPrimaryHref: string; ctaSecondaryLabel: string; ctaSecondaryHref: string }
interface TimelineItem { year: string; title: string; description: string }
const EMPTY: Form = { heroTitle: "", heroSubtitle: "", heroImage: "", ctaPrimaryLabel: "", ctaPrimaryHref: "", ctaSecondaryLabel: "", ctaSecondaryHref: "" };

export default function Page() {
  const [f, setF] = useState<Form>(EMPTY);
  const [sections, setSections] = useState<Record<string, boolean>>(Object.fromEntries(HOMEPAGE_SECTIONS.map((s) => [s.key, true])) as Record<string, boolean>);
  const [timeline, setTimeline] = useState<TimelineItem[]>([]);
  const [id, setId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [previewOpen, setPreviewOpen] = useState(false);

  useEffect(() => {
    getJsonSetting<Form & { sections?: Record<string, boolean>; timeline?: TimelineItem[] }>("homepage_settings").then(({ id, data }) => {
      const { sections: s, timeline: t, ...rest } = data;
      setF({ ...EMPTY, ...rest });
      if (s) setSections((prev) => ({ ...prev, ...s }));
      if (Array.isArray(t)) setTimeline(t.map((x) => ({ year: String(x.year ?? ""), title: String(x.title ?? ""), description: String(x.description ?? "") })));
      setId(id);
    }).finally(() => setLoading(false));
  }, []);

  const draft: HomepageDraft = { ...f, sections, timeline: timeline.filter((t) => t.year.trim() || t.title.trim()) };

  const save = async () => {
    setBusy(true); setSaved(false); setError(null);
    try {
      await saveJsonSetting("homepage_settings", draft, { id });
      setSaved(true);
      setPreviewOpen(false);
    } catch (err) { setError(err instanceof Error ? err.message : "Gagal menyimpan."); }
    finally { setBusy(false); }
  };

  const onSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSaved(false);
    setPreviewOpen(true);
  };

  const visibleCount = HOMEPAGE_SECTIONS.filter((s) => sections[s.key] !== false).length;

  return (<><AdminPageHeader title="Pengaturan homepage" description="Atur hero, timeline, dan seksi mana yang tampil di beranda publik. Setiap perubahan ditinjau lewat pratinjau publik sebelum disimpan." />
    {error && <p role="alert" className="mb-3 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">{error}</p>}
    <Card className="max-w-3xl border bg-white p-5">
      <form className="grid gap-4" onSubmit={onSubmit}>
        <div className="grid gap-1.5 text-sm"><span className="font-medium">Judul hero</span><input value={f.heroTitle} onChange={(e) => setF({ ...f, heroTitle: e.target.value })} className="rounded-lg border px-3 py-2" disabled={loading} /></div>
        <div className="grid gap-1.5 text-sm"><span className="font-medium">Subjudul</span><input value={f.heroSubtitle} onChange={(e) => setF({ ...f, heroSubtitle: e.target.value })} className="rounded-lg border px-3 py-2" disabled={loading} /></div>
        <div className="grid gap-1.5 text-sm"><span className="font-medium">Foto hero (URL)</span><input value={f.heroImage} onChange={(e) => setF({ ...f, heroImage: e.target.value })} className="rounded-lg border px-3 py-2" disabled={loading} /></div>
        <div className="grid gap-3 sm:grid-cols-2">
          <div className="grid gap-1.5 text-sm"><span className="font-medium">Tombol utama</span><input value={f.ctaPrimaryLabel} onChange={(e) => setF({ ...f, ctaPrimaryLabel: e.target.value })} className="rounded-lg border px-3 py-2" disabled={loading} /><input value={f.ctaPrimaryHref} onChange={(e) => setF({ ...f, ctaPrimaryHref: e.target.value })} className="rounded-lg border px-3 py-2 text-xs" disabled={loading} placeholder="Tautan" /></div>
          <div className="grid gap-1.5 text-sm"><span className="font-medium">Tombol sekunder</span><input value={f.ctaSecondaryLabel} onChange={(e) => setF({ ...f, ctaSecondaryLabel: e.target.value })} className="rounded-lg border px-3 py-2" disabled={loading} /><input value={f.ctaSecondaryHref} onChange={(e) => setF({ ...f, ctaSecondaryHref: e.target.value })} className="rounded-lg border px-3 py-2 text-xs" disabled={loading} placeholder="Tautan" /></div>
        </div>
        <fieldset className="grid gap-2">
          <legend className="mb-2 text-sm font-medium">Timeline beranda</legend>
          {timeline.map((t, i) => (
            <div key={i} className="grid gap-1.5 rounded-lg border p-2 sm:grid-cols-[110px_1fr_1fr_auto] sm:items-center">
              <input value={t.year} onChange={(e) => setTimeline((arr) => arr.map((x, j) => (j === i ? { ...x, year: e.target.value } : x)))} placeholder="2025/2026" aria-label="Tahun" className="rounded border px-2 py-1.5 text-sm" disabled={loading} />
              <input value={t.title} onChange={(e) => setTimeline((arr) => arr.map((x, j) => (j === i ? { ...x, title: e.target.value } : x)))} placeholder="Judul kegiatan" aria-label="Judul" className="rounded border px-2 py-1.5 text-sm" disabled={loading} />
              <input value={t.description} onChange={(e) => setTimeline((arr) => arr.map((x, j) => (j === i ? { ...x, description: e.target.value } : x)))} placeholder="Deskripsi singkat" aria-label="Deskripsi" className="rounded border px-2 py-1.5 text-sm" disabled={loading} />
              <button type="button" onClick={() => setTimeline((arr) => arr.filter((_, j) => j !== i))} className="text-sm text-red-600 hover:underline">Hapus</button>
            </div>
          ))}
          <div><Button type="button" variant="outline" size="sm" onClick={() => setTimeline((arr) => [...arr, { year: "", title: "", description: "" }])} disabled={loading}>+ Entri timeline</Button></div>
        </fieldset>
        <fieldset>
          <legend className="mb-2 flex flex-wrap items-center gap-2 text-sm font-medium">Tampilkan di beranda publik <span className="rounded-full bg-royal/10 px-2 py-0.5 text-[11px] font-bold text-royal">{visibleCount}/{HOMEPAGE_SECTIONS.length} tampil</span></legend>
          <div className="grid gap-2 sm:grid-cols-2">{HOMEPAGE_SECTIONS.map((s) => (
            <label key={s.key} className={`flex items-center gap-2 rounded-lg border px-2.5 py-2 text-sm ${sections[s.key] !== false ? "" : "bg-cream text-muted-foreground"}`}>
              <input type="checkbox" checked={sections[s.key] !== false} onChange={(e) => setSections({ ...sections, [s.key]: e.target.checked })} className="h-4 w-4 accent-royal" disabled={loading} />
              {s.label}
            </label>
          ))}</div>
        </fieldset>
        <div className="flex flex-wrap items-center gap-3">
          <Button type="submit" disabled={busy || loading}>Pratinjau publik &amp; simpan</Button>
          {saved && <span className="text-sm text-emerald-700">Tersimpan ke Supabase.</span>}
        </div>
        <p className="text-xs text-muted-foreground">Perubahan belum berlaku sampai Anda menekan “Simpan sekarang” di jendela pratinjau.</p>
      </form>
    </Card>

    <Dialog open={previewOpen} onOpenChange={setPreviewOpen}>
      <DialogContent className="max-h-[88vh] max-w-2xl overflow-y-auto">
        <DialogTitle>Pratinjau publik beranda</DialogTitle>
        <p className="text-sm text-muted-foreground">Beginilah tampilan yang akan dilihat pengunjung. Periksa sebelum menyimpan.</p>
        <HomepagePreview draft={draft} />
        <div className="flex flex-wrap justify-end gap-2">
          <Button variant="outline" onClick={() => setPreviewOpen(false)} disabled={busy}>Batal</Button>
          <Button onClick={save} disabled={busy}>{busy ? "Menyimpan…" : "Simpan sekarang"}</Button>
        </div>
      </DialogContent>
    </Dialog></>);
}
