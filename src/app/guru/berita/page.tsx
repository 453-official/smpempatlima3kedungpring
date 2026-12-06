"use client";

import { useEffect, useState } from "react";
import { CheckCircle2, Newspaper, RotateCcw, XCircle } from "lucide-react";
import { GuruShellRoute } from "@/components/guru/guru-shell-route";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { createClient } from "@/lib/supabase/client";
import { getPortalProfile, type PortalProfile } from "@/lib/services/portal-session";

interface NewsRow {
  id: string; title: string; slug: string; category: string | null; subject: string | null; author_id: string | null; author_name: string | null;
  summary: string | null; content_html: string | null; thumbnail_url: string | null; status: string;
  review_status: string | null; review_note: string | null; score: number | null; updated_at: string | null; published_at: string | null;
  is_student_work: boolean | null;
}

const REVIEW_LABEL: Record<string, string> = { draft: "Draf", menunggu_review: "Menunggu review", revisi: "Revisi", ditolak: "Ditolak", approved: "Disetujui" };
const slugify = (s: string) => s.toLowerCase().normalize("NFKD").replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 70);
const EMPTY = { title: "", category: "Berita Sekolah", summary: "", content: "", thumbnail: "" };

export default function Page() { return <GuruShellRoute><Inner /></GuruShellRoute>; }

function Inner() {
  const [profile, setProfile] = useState<PortalProfile | null>(null);
  const [loaded, setLoaded] = useState(false);
  const [works, setWorks] = useState<NewsRow[]>([]);
  const [mine, setMine] = useState<NewsRow[]>([]);
  const [scores, setScores] = useState<Record<string, string>>({});
  const [notes, setNotes] = useState<Record<string, string>>({});
  const [busyId, setBusyId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [form, setForm] = useState(EMPTY);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const refresh = async (p: PortalProfile) => {
    const sb = createClient();
    if (!sb) return;
    const [{ data: all, error: err }, { data: own }] = await Promise.all([
      sb.from("news").select("*").eq("is_student_work", true).order("updated_at", { ascending: false }),
      sb.from("news").select("*").eq("author_id", p.userId).eq("is_student_work", false).order("updated_at", { ascending: false }),
    ]);
    if (err) setError(err.message);
    else setWorks((all ?? []) as NewsRow[]);
    setMine((own ?? []) as NewsRow[]);
  };

  useEffect(() => {
    (async () => {
      const p = await getPortalProfile();
      setProfile(p);
      if (p) await refresh(p);
      setLoaded(true);
    })();
  }, []);

  const review = async (row: NewsRow, action: "approve" | "revise" | "reject") => {
    if (!profile) return;
    const score = scores[row.id]?.trim() ? Number(scores[row.id]) : null;
    if (action === "approve" && score === null) { setError("Isi nilai terlebih dahulu sebelum menyetujui karya."); return; }
    setBusyId(row.id); setError(null);
    try {
      const sb = createClient();
      if (!sb) throw new Error("Supabase belum dikonfigurasi.");
      const patch: Record<string, unknown> = {
        reviewer_id: profile.userId,
        review_note: notes[row.id]?.trim() || null,
        review_status: action === "approve" ? "approved" : action === "revise" ? "revisi" : "ditolak",
      };
      if (action === "approve") {
        patch.status = "published";
        patch.published_at = new Date().toISOString();
        patch.score = score;
        patch.scored_by = profile.userId;
        patch.scored_at = new Date().toISOString();
      }
      const { error: err } = await sb.from("news").update(patch).eq("id", row.id);
      if (err) throw new Error(err.message);
      await refresh(profile);
    } catch (e) { setError(e instanceof Error ? e.message : "Gagal menyimpan review."); }
    finally { setBusyId(null); }
  };

  const saveNews = async (publish: boolean) => {
    if (!profile) return;
    setBusy(true); setError(null);
    try {
      const sb = createClient();
      if (!sb) throw new Error("Supabase belum dikonfigurasi.");
      if (form.title.trim().length < 5) throw new Error("Judul minimal 5 karakter.");
      if (form.content.trim().length < 30) throw new Error("Isi berita minimal 30 karakter.");
      const payload: Record<string, unknown> = {
        title: form.title.trim(),
        category: form.category,
        summary: form.summary || form.content.slice(0, 160),
        content_html: form.content,
        thumbnail_url: form.thumbnail || null,
        author_id: profile.userId,
        author_name: profile.name,
        is_student_work: false,
        review_status: "approved",
        status: publish ? "published" : "draft",
        published_at: publish ? new Date().toISOString() : null,
      };
      if (editingId) {
        const { error: err } = await sb.from("news").update(payload).eq("id", editingId);
        if (err) throw new Error(err.message);
      } else {
        const { error: err } = await sb.from("news").insert({ ...payload, slug: `${slugify(form.title) || "berita"}-${Date.now().toString(36)}` });
        if (err) throw new Error(err.message);
      }
      setForm(EMPTY); setEditingId(null);
      await refresh(profile);
    } catch (e) { setError(e instanceof Error ? e.message : "Gagal menyimpan berita."); }
    finally { setBusy(false); }
  };

  const pending = works.filter((w) => (w.review_status ?? "draft") === "menunggu_review");

  return (<div className="mx-auto max-w-5xl space-y-5">
    <h1 className="text-xl font-bold text-navy-deep">Berita & Karya Siswa</h1>
    {error && <p role="alert" className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">{error}</p>}
    {!loaded ? <Card className="border bg-white p-5 text-sm text-muted-foreground">Memuat…</Card>
      : !profile ? <Card className="border border-dashed bg-white p-8 text-center text-sm text-muted-foreground">Login sebagai guru (Supabase) untuk mereview karya siswa dan menulis berita.</Card>
      : <>
        <Card className="border bg-white p-5">
          <h2 className="mb-1 flex items-center gap-2 font-bold text-navy-deep"><Newspaper className="h-4 w-4 text-royal" aria-hidden /> {editingId ? "Ubah berita" : "Tulis berita sekolah"}</h2>
          <p className="mb-3 text-xs text-muted-foreground">Dewan guru dapat menulis dan memperbarui berita kegiatan sekolah.</p>
          <div className="grid gap-3">
            <label className="grid gap-1 text-sm"><span className="font-medium">Judul</span><input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} className="rounded-lg border px-3 py-2" /></label>
            <div className="grid gap-3 sm:grid-cols-2">
              <label className="grid gap-1 text-sm"><span className="font-medium">Kategori</span><input value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} className="rounded-lg border px-3 py-2" /></label>
              <label className="grid gap-1 text-sm"><span className="font-medium">Foto (URL)</span><input value={form.thumbnail} onChange={(e) => setForm({ ...form, thumbnail: e.target.value })} className="rounded-lg border px-3 py-2" /></label>
            </div>
            <label className="grid gap-1 text-sm"><span className="font-medium">Ringkasan</span><input value={form.summary} onChange={(e) => setForm({ ...form, summary: e.target.value })} className="rounded-lg border px-3 py-2" /></label>
            <label className="grid gap-1 text-sm"><span className="font-medium">Isi berita</span><textarea rows={6} value={form.content} onChange={(e) => setForm({ ...form, content: e.target.value })} className="rounded-lg border px-3 py-2" /></label>
            <div className="flex flex-wrap gap-2">
              <Button variant="outline" onClick={() => saveNews(false)} disabled={busy}>Simpan draf</Button>
              <Button onClick={() => saveNews(true)} disabled={busy}>Terbitkan</Button>
              {editingId && <Button variant="ghost" onClick={() => { setEditingId(null); setForm(EMPTY); }}>Batal</Button>}
            </div>
          </div>
        </Card>

        {mine.length > 0 && (
          <Card className="border bg-white p-5">
            <h2 className="mb-3 font-bold text-navy-deep">Berita saya</h2>
            <ul className="grid gap-2">{mine.map((n) => (
              <li key={n.id} className="flex flex-wrap items-center gap-2 border-b pb-2 text-sm last:border-0">
                <span className="min-w-0 flex-1 truncate">{n.title}</span>
                <span className="text-xs text-muted-foreground">{n.status === "published" ? "Terbit" : "Draf"}</span>
                <Button size="sm" variant="outline" onClick={() => { setEditingId(n.id); setForm({ title: n.title, category: n.category ?? "Berita Sekolah", summary: n.summary ?? "", content: n.content_html ?? "", thumbnail: n.thumbnail_url ?? "" }); window.scrollTo({ top: 0, behavior: "smooth" }); }}>Ubah</Button>
              </li>))}</ul>
          </Card>
        )}

        <Card className="border bg-white p-5">
          <h2 className="mb-1 font-bold text-navy-deep">Karya siswa untuk direview</h2>
          <p className="mb-3 text-xs text-muted-foreground">{pending.length} menunggu · {works.length} total karya. Beri nilai sebelum menyetujui.</p>
          {works.length === 0 ? <p className="text-sm text-muted-foreground">Belum ada karya siswa.</p> : (
            <ul className="grid gap-3">{works.map((w) => (
              <li key={w.id} className="rounded-xl border p-3">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="min-w-0 flex-1 font-semibold text-navy-deep">{w.title}</span>
                  <span className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ${w.review_status === "approved" ? "bg-emerald-100 text-emerald-800" : w.review_status === "revisi" ? "bg-amber-100 text-amber-800" : w.review_status === "ditolak" ? "bg-red-100 text-red-800" : "bg-sky-100 text-sky-800"}`}>{REVIEW_LABEL[w.review_status ?? "draft"] ?? w.review_status}</span>
                  {w.score != null && <span className="rounded-full bg-royal/10 px-2 py-0.5 text-[11px] font-bold text-royal">Nilai {w.score}</span>}
                </div>
                <p className="mt-1 text-xs text-muted-foreground">{w.author_name ?? "Siswa"}{w.subject ? ` · ${w.subject}` : ""}{w.category ? ` · ${w.category}` : ""}</p>
                <details className="mt-2"><summary className="cursor-pointer text-xs font-semibold text-royal">Lihat isi karya</summary><div className="mt-2 whitespace-pre-wrap rounded-lg bg-cream p-3 text-sm">{w.content_html ?? "-"}</div></details>
                {w.review_note && <p className="mt-2 rounded bg-cream p-2 text-xs"><strong>Catatan sebelumnya:</strong> {w.review_note}</p>}
                <div className="mt-3 grid gap-2 sm:grid-cols-[120px_1fr]">
                  <input inputMode="numeric" placeholder="Nilai 0–100" value={scores[w.id] ?? (w.score != null ? String(w.score) : "")} onChange={(e) => setScores({ ...scores, [w.id]: e.target.value })} aria-label="Nilai karya" className="rounded-lg border px-2 py-1.5 text-sm" />
                  <input placeholder="Catatan review untuk siswa…" value={notes[w.id] ?? (w.review_note ?? "")} onChange={(e) => setNotes({ ...notes, [w.id]: e.target.value })} aria-label="Catatan review" className="rounded-lg border px-2 py-1.5 text-sm" />
                </div>
                <div className="mt-2 flex flex-wrap gap-2">
                  <Button size="sm" onClick={() => review(w, "approve")} disabled={busyId === w.id}><CheckCircle2 className="h-3.5 w-3.5" /> Setujui &amp; terbitkan</Button>
                  <Button size="sm" variant="outline" onClick={() => review(w, "revise")} disabled={busyId === w.id}><RotateCcw className="h-3.5 w-3.5" /> Minta revisi</Button>
                  <Button size="sm" variant="ghost" className="text-red-600" onClick={() => review(w, "reject")} disabled={busyId === w.id}><XCircle className="h-3.5 w-3.5" /> Tolak</Button>
                </div>
              </li>))}</ul>
          )}
        </Card>
      </>}
  </div>);
}
