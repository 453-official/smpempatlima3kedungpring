"use client";

import { useEffect, useState } from "react";
import { AdminPageHeader } from "@/components/admin/admin-kit";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { getJsonSetting, saveJsonSetting } from "@/lib/services/settings-store";

const SECTIONS = [["showStats","Statistik & infografis"],["showNews","Berita terbaru"],["showGallery","Galeri"],["showPrograms","Program unggulan"],["showAchievements","Prestasi"],["showAnnouncements","Pengumuman"],["showSocial","Media sosial"],["showCalendar","Kalender"],["showMap","Lokasi"]] as const;

interface Form { heroTitle: string; heroSubtitle: string; heroImage: string; ctaPrimaryLabel: string; ctaPrimaryHref: string; ctaSecondaryLabel: string; ctaSecondaryHref: string }
interface TimelineItem { year: string; title: string; description: string }
const EMPTY: Form = { heroTitle: "", heroSubtitle: "", heroImage: "", ctaPrimaryLabel: "", ctaPrimaryHref: "", ctaSecondaryLabel: "", ctaSecondaryHref: "" };

export default function Page() {
  const [f, setF] = useState<Form>(EMPTY);
  const [sections, setSections] = useState<Record<string, boolean>>(Object.fromEntries(SECTIONS.map(([k]) => [k, true])) as Record<string, boolean>);
  const [timeline, setTimeline] = useState<TimelineItem[]>([]);
  const [id, setId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    getJsonSetting<Form & { sections?: Record<string, boolean>; timeline?: TimelineItem[] }>("homepage_settings").then(({ id, data }) => {
      const { sections: s, timeline: t, ...rest } = data;
      setF({ ...EMPTY, ...rest });
      if (s) setSections((prev) => ({ ...prev, ...s }));
      if (Array.isArray(t)) setTimeline(t.map((x) => ({ year: String(x.year ?? ""), title: String(x.title ?? ""), description: String(x.description ?? "") })));
      setId(id);
    }).finally(() => setLoading(false));
  }, []);

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true); setSaved(false); setError(null);
    try {
      await saveJsonSetting("homepage_settings", { ...f, sections, timeline: timeline.filter((t) => t.year.trim() || t.title.trim()) }, { id });
      setSaved(true);
    } catch (err) { setError(err instanceof Error ? err.message : "Gagal menyimpan."); }
    finally { setBusy(false); }
  };

  return (<><AdminPageHeader title="Pengaturan homepage" description="Kelola konten hero & tampilan seksi beranda. Tersimpan ke Supabase (administrator penuh)." />
    {error && <p role="alert" className="mb-3 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">{error}</p>}
    <Card className="max-w-3xl border bg-white p-5">
      <form className="grid gap-4" onSubmit={save}>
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
        <fieldset><legend className="mb-2 text-sm font-medium">Tampilkan seksi</legend><div className="grid gap-2 sm:grid-cols-3">{SECTIONS.map(([k, label]) => <label key={k} className="flex items-center gap-2 text-sm"><input type="checkbox" checked={sections[k] ?? true} onChange={(e) => setSections({ ...sections, [k]: e.target.checked })} className="h-4 w-4 accent-royal" disabled={loading} />{label}</label>)}</div></fieldset>
        <div className="flex items-center gap-3"><Button type="submit" disabled={busy || loading}>{busy ? "Menyimpan…" : "Simpan"}</Button>{saved && <span className="text-sm text-emerald-700">Tersimpan ke Supabase.</span>}</div>
      </form>
    </Card></>);
}
