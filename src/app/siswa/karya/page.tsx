"use client";

import { useEffect, useState } from "react";
import { PenLine, Send, Trash2 } from "lucide-react";
import { useStudent } from "@/components/student/student-context";
import { StudentLoading, StudentEmpty, SectionTitle } from "@/components/student/student-states";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { createClient } from "@/lib/supabase/client";
import { isSupabaseConfigured } from "@/lib/supabase/env";

interface WorkRow {
  id: string; title: string; slug: string; category: string | null; subject: string | null;
  summary: string | null; content_html: string | null; thumbnail_url: string | null;
  status: string; review_status: string | null; review_note: string | null;
  score: number | null; updated_at: string | null;
}

const CATEGORIES = ["Karya Siswa", "Berita Sekolah", "Kegiatan", "Prestasi", "Artikel"];
const REVIEW_LABEL: Record<string, string> = {
  draft: "Draf",
  menunggu_review: "Menunggu review guru",
  revisi: "Perlu revisi",
  ditolak: "Ditolak",
  approved: "Disetujui",
};

const slugify = (s: string) => s.toLowerCase().normalize("NFKD").replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 70);

const EMPTY = { title: "", category: CATEGORIES[0], subject: "", summary: "", content: "", thumbnail: "" };

export default function Page() {
  const { data, loading } = useStudent();
  const [profileId, setProfileId] = useState<string | null>(null);
  const [rows, setRows] = useState<WorkRow[]>([]);
  const [form, setForm] = useState(EMPTY);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const refresh = async (uid: string) => {
    const sb = createClient();
    if (!sb) return;
    const { data: list, error: err } = await sb.from("news").select("*").eq("author_id", uid).eq("is_student_work", true).order("updated_at", { ascending: false });
    if (err) setError(err.message);
    else setRows((list ?? []) as WorkRow[]);
  };

  useEffect(() => {
    (async () => {
      if (!isSupabaseConfigured()) return;
      const sb = createClient();
      if (!sb) return;
      const { data: { user } } = await sb.auth.getUser();
      if (user) { setProfileId(user.id); await refresh(user.id); }
    })();
  }, []);

  if (loading) return <StudentLoading />;
  const studentName = data?.student.name ?? "";

  const save = async (submit: boolean) => {
    if (!profileId) return;
    setBusy(true); setError(null); setNotice(null);
    try {
      const sb = createClient();
      if (!sb) throw new Error("Supabase belum dikonfigurasi.");
      if (form.title.trim().length < 5) throw new Error("Judul minimal 5 karakter.");
      if (form.content.trim().length < 30) throw new Error("Isi karya minimal 30 karakter.");
      const payload: Record<string, unknown> = {
        title: form.title.trim(),
        category: form.category,
        subject: form.subject || null,
        summary: form.summary || form.content.slice(0, 160),
        content_html: form.content,
        thumbnail_url: form.thumbnail || null,
        author_id: profileId,
        author_name: studentName,
        is_student_work: true,
        review_status: submit ? "menunggu_review" : "draft",
        status: "draft",
      };
      if (editingId) {
        const { error: err } = await sb.from("news").update(payload).eq("id", editingId);
        if (err) throw new Error(err.message);
      } else {
        const slug = `${slugify(form.title) || "karya"}-${Date.now().toString(36)}`;
        const { error: err } = await sb.from("news").insert({ ...payload, slug });
        if (err) throw new Error(err.message);
      }
      setForm(EMPTY); setEditingId(null);
      setNotice(submit ? "Karya dikirim ke dewan guru untuk direview." : "Draf tersimpan.");
      await refresh(profileId);
    } catch (e) { setError(e instanceof Error ? e.message : "Gagal menyimpan karya."); }
    finally { setBusy(false); }
  };

  const edit = (r: WorkRow) => {
    setEditingId(r.id);
    setForm({ title: r.title, category: r.category ?? CATEGORIES[0], subject: r.subject ?? "", summary: r.summary ?? "", content: r.content_html ?? "", thumbnail: r.thumbnail_url ?? "" });
    setNotice(null); setError(null);
  };

  const remove = async (r: WorkRow) => {
    if (!confirm(`Hapus karya "${r.title}"?`)) return;
    const sb = createClient();
    if (!sb || !profileId) return;
    const { error: err } = await sb.from("news").delete().eq("id", r.id);
    if (err) setError(err.message); else await refresh(profileId);
  };

  return (<div className="mx-auto max-w-5xl space-y-5">
    <SectionTitle title="Karya & Artikelku" />
    <p className="text-sm text-muted-foreground">Tulis berita/artikel kegiatan. Karya dikirim ke dewan guru mapel untuk direview; setelah disetujui baru diterbitkan dan dinilai.</p>
    {error && <p role="alert" className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">{error}</p>}
    {notice && <p role="status" className="rounded-lg border border-emerald-200 bg-emerald-50 p-3 text-sm text-emerald-800">{notice}</p>}

    {!profileId ? <Card className="border bg-white p-5 text-sm text-muted-foreground">Fitur karya membutuhkan login akun siswa resmi (Supabase). Mode saat ini simulasi.</Card> : <>

      <Card className="border bg-white p-5">
        <h2 className="mb-3 flex items-center gap-2 font-bold text-navy-deep"><PenLine className="h-4 w-4 text-royal" aria-hidden /> {editingId ? "Ubah karya" : "Tulis karya baru"}</h2>
        <div className="grid gap-3">
          <label className="grid gap-1 text-sm"><span className="font-medium">Judul</span><input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} className="rounded-lg border px-3 py-2" /></label>
          <div className="grid gap-3 sm:grid-cols-2">
            <label className="grid gap-1 text-sm"><span className="font-medium">Kategori</span>
              <select value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} className="rounded-lg border px-3 py-2">{CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}</select>
            </label>
            <label className="grid gap-1 text-sm"><span className="font-medium">Mata pelajaran pembina</span><input value={form.subject} onChange={(e) => setForm({ ...form, subject: e.target.value })} placeholder="Mis. Bahasa Indonesia" className="rounded-lg border px-3 py-2" /></label>
          </div>
          <label className="grid gap-1 text-sm"><span className="font-medium">Ringkasan (opsional)</span><input value={form.summary} onChange={(e) => setForm({ ...form, summary: e.target.value })} className="rounded-lg border px-3 py-2" /></label>
          <label className="grid gap-1 text-sm"><span className="font-medium">Isi karya</span><textarea rows={8} value={form.content} onChange={(e) => setForm({ ...form, content: e.target.value })} className="rounded-lg border px-3 py-2" placeholder="Tulis isi artikel/berita kegiatan…" /></label>
          <label className="grid gap-1 text-sm"><span className="font-medium">Foto (URL, opsional)</span><input value={form.thumbnail} onChange={(e) => setForm({ ...form, thumbnail: e.target.value })} placeholder="https://…" className="rounded-lg border px-3 py-2" /></label>
          <div className="flex flex-wrap items-center gap-2">
            <Button variant="outline" onClick={() => save(false)} disabled={busy}>{busy ? "Menyimpan…" : "Simpan draf"}</Button>
            <Button onClick={() => save(true)} disabled={busy}><Send className="h-4 w-4" /> {editingId ? "Kirim ulang untuk review" : "Kirim untuk review"}</Button>
            {editingId && <Button variant="ghost" onClick={() => { setEditingId(null); setForm(EMPTY); }} disabled={busy}>Batal edit</Button>}
          </div>
        </div>
      </Card>

      {rows.length === 0 ? <StudentEmpty title="Belum ada karya" description="Karya yang kamu tulis akan tampil di sini." /> : (
        <Card className="overflow-hidden border bg-white p-0"><ul className="divide-y">{rows.map((r) => (
          <li key={r.id} className="grid gap-2 p-4">
            <div className="flex flex-wrap items-center gap-2">
              <span className="min-w-0 flex-1 font-semibold text-navy-deep">{r.title}</span>
              <span className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ${r.review_status === "approved" ? "bg-emerald-100 text-emerald-800" : r.review_status === "revisi" ? "bg-amber-100 text-amber-800" : r.review_status === "ditolak" ? "bg-red-100 text-red-800" : "bg-sky-100 text-sky-800"}`}>{REVIEW_LABEL[r.review_status ?? "draft"] ?? r.review_status}</span>
              {r.score != null && <span className="rounded-full bg-royal/10 px-2 py-0.5 text-[11px] font-bold text-royal">Nilai {r.score}</span>}
            </div>
            <p className="text-xs text-muted-foreground">{r.category ?? "-"}{r.subject ? ` · ${r.subject}` : ""} · diperbarui {r.updated_at ? new Date(r.updated_at).toLocaleString("id-ID") : "-"}</p>
            {r.review_note && <p className="rounded-lg bg-cream p-2 text-xs text-navy-deep"><strong>Catatan guru:</strong> {r.review_note}</p>}
            <div className="flex flex-wrap gap-2">
              {(r.review_status === "draft" || r.review_status === "revisi") && <Button size="sm" variant="outline" onClick={() => edit(r)}>Ubah</Button>}
              {(r.status === "draft") && <Button size="sm" variant="ghost" className="text-red-600" onClick={() => remove(r)}><Trash2 className="h-3.5 w-3.5" /> Hapus</Button>}
            </div>
          </li>))}</ul></Card>
      )}
    </>}
  </div>);
}
