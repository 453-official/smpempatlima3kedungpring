"use client";

import { useCallback, useEffect, useState } from "react";
import { HelpCircle, Plus, Trash2, X } from "lucide-react";
import { GuruShellRoute } from "@/components/guru/guru-shell-route";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { createClient } from "@/lib/supabase/client";
import { getPortalProfile, type PortalProfile } from "@/lib/services/portal-session";

interface QuizRow { id: string; title: string; subject: string | null; class_id: string | null; questions: unknown; created_at: string | null }
interface ClassRow { id: string; name: string }
interface DraftQuestion { q: string; options: string[]; answer: number }

const emptyQuestion = (): DraftQuestion => ({ q: "", options: ["", ""], answer: 0 });

export default function Page() { return <GuruShellRoute><Inner /></GuruShellRoute>; }

function Inner() {
  const [profile, setProfile] = useState<PortalProfile | null>(null);
  const [loaded, setLoaded] = useState(false);
  const [classes, setClasses] = useState<ClassRow[]>([]);
  const [rows, setRows] = useState<QuizRow[]>([]);
  const [attempts, setAttempts] = useState<Record<string, { count: number; best: number | null }>>({});
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [form, setForm] = useState({ title: "", subject: "", classId: "" });
  const [draft, setDraft] = useState<DraftQuestion[]>([emptyQuestion()]);

  const load = useCallback(async (p: PortalProfile | null) => {
    if (!p) return;
    const sb = createClient();
    if (!sb) return;
    const [{ data: cls }, { data: qz }] = await Promise.all([
      sb.from("classes").select("id,name").order("name", { ascending: true }),
      sb.from("quizzes").select("*").eq("created_by", p.userId).order("created_at", { ascending: false }),
    ]);
    setClasses((cls ?? []) as ClassRow[]);
    const list = (qz ?? []) as QuizRow[];
    setRows(list);
    if (list.length) {
      const { data: att } = await sb.from("quiz_attempts").select("quiz_id,score").in("quiz_id", list.map((q) => q.id));
      const map: Record<string, { count: number; best: number | null }> = {};
      for (const a of (att ?? []) as { quiz_id: string; score: number | null }[]) {
        const cur = map[a.quiz_id] ?? { count: 0, best: null };
        cur.count += 1;
        cur.best = cur.best == null ? (a.score ?? null) : Math.max(cur.best, a.score ?? 0);
        map[a.quiz_id] = cur;
      }
      setAttempts(map);
    } else setAttempts({});
  }, []);

  useEffect(() => {
    (async () => {
      const p = await getPortalProfile();
      setProfile(p);
      await load(p);
      setLoaded(true);
    })();
  }, [load]);

  const updateQuestion = (index: number, patch: Partial<DraftQuestion>) =>
    setDraft((d) => d.map((item, i) => (i === index ? { ...item, ...patch } : item)));

  const updateOption = (index: number, optIndex: number, value: string) =>
    setDraft((d) => d.map((item, i) => (i === index ? { ...item, options: item.options.map((o, oi) => (oi === optIndex ? value : o)) } : item)));

  const create = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!profile) return;
    const questions = draft
      .map((item) => ({ q: item.q.trim(), options: item.options.map((o) => o.trim()).filter(Boolean), answer: item.answer }))
      .filter((item) => item.q && item.options.length >= 2)
      .map((item) => ({ ...item, answer: Math.min(Math.max(0, item.answer), item.options.length - 1) }));
    if (questions.length === 0) { setError("Isi minimal satu soal lengkap (pertanyaan + sedikitnya dua pilihan)."); return; }
    setBusy(true); setError(null);
    try {
      const sb = createClient();
      if (!sb) throw new Error("Supabase belum dikonfigurasi.");
      const { error: err } = await sb.from("quizzes").insert({
        title: form.title.trim(),
        subject: form.subject.trim() || null,
        class_id: form.classId || null,
        questions,
        created_by: profile.userId,
      });
      if (err) throw new Error(err.message);
      setForm({ title: "", subject: "", classId: "" });
      setDraft([emptyQuestion()]);
      await load(profile);
    } catch (err) { setError(err instanceof Error ? err.message : "Gagal membuat kuis."); }
    finally { setBusy(false); }
  };

  const remove = async (id: string) => {
    if (!window.confirm("Hapus kuis ini? Percobaan siswa atas kuis ini juga ikut terhapus.")) return;
    const sb = createClient();
    if (!sb || !profile) return;
    await sb.from("quizzes").delete().eq("id", id).eq("created_by", profile.userId);
    await load(profile);
  };

  return (<div className="mx-auto max-w-5xl space-y-4">
    <h1 className="text-xl font-bold text-navy-deep">Kuis</h1>
    <p className="text-sm text-muted-foreground">Buat kuis pilihan ganda per kelas — siswa mengerjakan dari portal siswa dan nilainya tersimpan otomatis. Kunci jawaban hanya tersimpan di server, tidak ditampilkan ke siswa.</p>
    {error && <p role="alert" className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">{error}</p>}
    {!loaded ? <Card className="border bg-white p-5 text-sm text-muted-foreground">Memuat…</Card>
      : !profile ? <Card className="border border-dashed bg-white p-8 text-center text-sm text-muted-foreground">Login sebagai guru (Supabase) untuk membuat kuis sungguhan.</Card>
      : <>
        <Card className="border bg-white p-5">
          <h2 className="mb-3 font-bold text-navy-deep">Buat kuis baru</h2>
          <form className="grid gap-3 sm:grid-cols-3" onSubmit={create}>
            <label className="grid gap-1 text-sm sm:col-span-2"><span className="font-medium">Judul kuis *</span><input required value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} className="rounded-lg border px-3 py-2" placeholder="cth. Kuis Bab 1 — Bilangan Bulat" /></label>
            <label className="grid gap-1 text-sm"><span className="font-medium">Kelas</span>
              <select value={form.classId} onChange={(e) => setForm({ ...form, classId: e.target.value })} className="rounded-lg border px-3 py-2">
                <option value="">Semua kelas (umum)</option>
                {classes.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
              </select>
            </label>
            <label className="grid gap-1 text-sm sm:col-span-3"><span className="font-medium">Mata pelajaran</span><input value={form.subject} onChange={(e) => setForm({ ...form, subject: e.target.value })} className="rounded-lg border px-3 py-2" placeholder="cth. Matematika" /></label>

            <div className="grid gap-4 sm:col-span-3">
              {draft.map((item, qi) => (
                <fieldset key={qi} className="grid gap-2 rounded-2xl border bg-cream/60 p-3.5">
                  <legend className="px-1 text-sm font-bold text-navy-deep">Soal {qi + 1}</legend>
                  <div className="flex items-start gap-2">
                    <input value={item.q} onChange={(e) => updateQuestion(qi, { q: e.target.value })} className="min-w-0 flex-1 rounded-lg border bg-white px-3 py-2 text-sm" placeholder="Tulis pertanyaan…" aria-label={`Pertanyaan nomor ${qi + 1}`} />
                    {draft.length > 1 && (
                      <Button type="button" variant="outline" size="sm" onClick={() => setDraft(draft.filter((_, i) => i !== qi))} aria-label={`Hapus soal ${qi + 1}`}><Trash2 className="h-4 w-4" aria-hidden /></Button>
                    )}
                  </div>
                  <div className="grid gap-2 sm:grid-cols-2">
                    {item.options.map((opt, oi) => (
                      <label key={oi} className="flex items-center gap-2 text-sm">
                        <input type="radio" name={`correct-${qi}`} checked={item.answer === oi} onChange={() => updateQuestion(qi, { answer: oi })} className="h-4 w-4 accent-royal" aria-label={`Jadikan pilihan ${String.fromCharCode(65 + oi)} jawaban benar soal ${qi + 1}`} />
                        <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-white text-[11px] font-bold text-royal ring-1 ring-royal/25">{String.fromCharCode(65 + oi)}</span>
                        <input value={opt} onChange={(e) => updateOption(qi, oi, e.target.value)} className="min-w-0 flex-1 rounded-lg border bg-white px-2.5 py-1.5" aria-label={`Pilihan ${String.fromCharCode(65 + oi)} soal ${qi + 1}`} />
                        {item.options.length > 2 && (
                          <button type="button" onClick={() => setDraft(draft.map((it, i) => i === qi ? { ...it, options: it.options.filter((_, o) => o !== oi), answer: Math.min(it.answer, it.options.length - 2) } : it))} className="shrink-0 rounded-lg border bg-white p-1.5 text-muted-foreground hover:text-red-600" aria-label={`Hapus pilihan ${String.fromCharCode(65 + oi)}`}><X className="h-3.5 w-3.5" aria-hidden /></button>
                        )}
                      </label>
                    ))}
                  </div>
                  <div>
                    <Button type="button" variant="outline" size="sm" onClick={() => updateQuestion(qi, { options: [...item.options, ""] })} disabled={item.options.length >= 6}><Plus className="mr-1 h-3.5 w-3.5" aria-hidden /> Tambah pilihan</Button>
                    <span className="ml-2 text-xs text-muted-foreground">Klik lingkaran di kiri pilihan untuk menandai jawaban benar.</span>
                  </div>
                </fieldset>
              ))}
            </div>

            <div className="flex flex-wrap items-center gap-3 sm:col-span-3">
              <Button type="button" variant="outline" onClick={() => setDraft([...draft, emptyQuestion()])}><Plus className="mr-1 h-4 w-4" aria-hidden /> Tambah soal</Button>
              <Button type="submit" disabled={busy}>{busy ? "Menyimpan…" : "Simpan kuis"}</Button>
            </div>
          </form>
        </Card>
        {rows.length === 0 ? <Card className="border bg-white p-5 text-sm text-muted-foreground">Belum ada kuis yang Anda buat.</Card> : (
          <Card className="overflow-hidden border bg-white p-0"><ul className="divide-y">{rows.map((q) => {
            const count = Array.isArray(q.questions) ? q.questions.length : 0;
            const att = attempts[q.id];
            return (
            <li key={q.id} className="flex flex-wrap items-center gap-3 p-3">
              <span className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-royal/10 text-royal"><HelpCircle className="h-4 w-4" aria-hidden /></span>
              <span className="min-w-0 flex-1">
                <span className="block truncate font-semibold text-navy-deep">{q.title}</span>
                <span className="block truncate text-xs text-muted-foreground">{q.subject ?? "-"} · {count} soal · {classes.find((c) => c.id === q.class_id)?.name ?? "Umum"}{att ? ` · ${att.count} percobaan (terbaik ${att.best ?? "-"})` : ""}</span>
              </span>
              <Button type="button" variant="outline" size="sm" onClick={() => void remove(q.id)}><Trash2 className="mr-1 h-3.5 w-3.5" aria-hidden /> Hapus</Button>
            </li>); })}</ul></Card>
        )}
      </>}
  </div>);
}
