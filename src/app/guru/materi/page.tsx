"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { FileText, Trash2 } from "lucide-react";
import { GuruShellRoute } from "@/components/guru/guru-shell-route";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { createClient } from "@/lib/supabase/client";
import { getPortalProfile, type PortalProfile } from "@/lib/services/portal-session";
import { uploadMediaFile } from "@/lib/supabase/upload-media";

interface MaterialRow { id: string; title: string; subject: string | null; class_id: string | null; description: string | null; file_url: string | null; file_name: string | null; created_at: string | null }
interface ClassRow { id: string; name: string }

export default function Page() { return <GuruShellRoute><Inner /></GuruShellRoute>; }

async function uploadMaterialFile(sb: NonNullable<ReturnType<typeof createClient>>, file: File): Promise<{ url: string; name: string }> {
  if (file.type.startsWith("image/") || file.type.startsWith("video/")) {
    const up = await uploadMediaFile(file, "materials");
    if (up.simulated) throw new Error("Penyimpanan media belum tersedia.");
    return { url: up.url, name: file.name };
  }
  if (file.size > 10 * 1024 * 1024) throw new Error(`Berkas "${file.name}" lebih dari 10 MB. Perkecil ukuran berkas lalu unggah kembali.`);
  const ext = (file.name.split(".").pop() || "pdf").toLowerCase().replace(/[^a-z0-9]/g, "") || "pdf";
  const path = `materials/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;
  const up = await sb.storage.from("media").upload(path, file, { cacheControl: "3600", upsert: false, contentType: file.type });
  if (up.error) throw new Error(`Gagal mengunggah berkas "${file.name}".`);
  return { url: sb.storage.from("media").getPublicUrl(path).data.publicUrl, name: file.name };
}

function Inner() {
  const [profile, setProfile] = useState<PortalProfile | null>(null);
  const [loaded, setLoaded] = useState(false);
  const [classes, setClasses] = useState<ClassRow[]>([]);
  const [rows, setRows] = useState<MaterialRow[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [form, setForm] = useState({ title: "", subject: "", description: "", classId: "" });
  const fileRef = useRef<HTMLInputElement | null>(null);

  const load = useCallback(async (p: PortalProfile | null) => {
    if (!p) return;
    const sb = createClient();
    if (!sb) return;
    const [{ data: cls }, { data: mat }] = await Promise.all([
      sb.from("classes").select("id,name").order("name", { ascending: true }),
      sb.from("materials").select("*").eq("created_by", p.userId).order("created_at", { ascending: false }),
    ]);
    setClasses((cls ?? []) as ClassRow[]);
    setRows((mat ?? []) as MaterialRow[]);
  }, []);

  useEffect(() => {
    (async () => {
      const p = await getPortalProfile();
      setProfile(p);
      await load(p);
      setLoaded(true);
    })();
  }, [load]);

  const create = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!profile) return;
    const file = fileRef.current?.files?.[0] ?? null;
    setBusy(true); setError(null);
    try {
      const sb = createClient();
      if (!sb) throw new Error("Supabase belum dikonfigurasi.");
      let fileUrl: string | null = null;
      let fileName: string | null = null;
      if (file) {
        const up = await uploadMaterialFile(sb, file);
        fileUrl = up.url; fileName = up.name;
      }
      const { error: err } = await sb.from("materials").insert({
        title: form.title.trim(),
        subject: form.subject.trim() || null,
        description: form.description.trim() || null,
        class_id: form.classId || null,
        file_url: fileUrl,
        file_name: fileName,
        created_by: profile.userId,
      });
      if (err) throw new Error(err.message);
      setForm({ title: "", subject: "", description: "", classId: "" });
      if (fileRef.current) fileRef.current.value = "";
      await load(profile);
    } catch (err) { setError(err instanceof Error ? err.message : "Gagal menerbitkan materi."); }
    finally { setBusy(false); }
  };

  const remove = async (id: string) => {
    if (!window.confirm("Hapus materi ini? Siswa tidak lagi dapat membuka berkasnya dari portal.")) return;
    const sb = createClient();
    if (!sb || !profile) return;
    await sb.from("materials").delete().eq("id", id).eq("created_by", profile.userId);
    await load(profile);
  };

  return (<div className="mx-auto max-w-5xl space-y-4">
    <h1 className="text-xl font-bold text-navy-deep">Materi Ajar</h1>
    <p className="text-sm text-muted-foreground">Terbitkan materi per kelas — siswa sekelas dapat membuka berkasnya dari portal siswa. Foto besar dikompresi otomatis; PDF maks. 10 MB.</p>
    {error && <p role="alert" className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">{error}</p>}
    {!loaded ? <Card className="border bg-white p-5 text-sm text-muted-foreground">Memuat…</Card>
      : !profile ? <Card className="border border-dashed bg-white p-8 text-center text-sm text-muted-foreground">Login sebagai guru (Supabase) untuk mengelola materi sungguhan.</Card>
      : <>
        <Card className="border bg-white p-5">
          <h2 className="mb-3 font-bold text-navy-deep">Terbitkan materi baru</h2>
          <form className="grid gap-3 sm:grid-cols-2" onSubmit={create}>
            <label className="grid gap-1 text-sm"><span className="font-medium">Judul materi *</span><input required value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} className="rounded-lg border px-3 py-2" placeholder="cth. Bab 1 — Bilangan Bulat" /></label>
            <label className="grid gap-1 text-sm"><span className="font-medium">Mata pelajaran</span><input value={form.subject} onChange={(e) => setForm({ ...form, subject: e.target.value })} className="rounded-lg border px-3 py-2" placeholder="cth. Matematika" /></label>
            <label className="grid gap-1 text-sm"><span className="font-medium">Kelas tujuan</span>
              <select value={form.classId} onChange={(e) => setForm({ ...form, classId: e.target.value })} className="rounded-lg border px-3 py-2">
                <option value="">Semua kelas (umum)</option>
                {classes.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
              </select>
            </label>
            <label className="grid gap-1 text-sm"><span className="font-medium">Berkas materi (opsional)</span><input ref={fileRef} type="file" accept="image/*,video/*,.pdf" className="rounded-lg border px-2 py-1.5" /></label>
            <label className="grid gap-1 text-sm sm:col-span-2"><span className="font-medium">Keterangan</span><textarea rows={2} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} className="rounded-lg border px-3 py-2" placeholder="Petunjuk singkat untuk siswa…" /></label>
            <div className="sm:col-span-2"><Button type="submit" disabled={busy}>{busy ? "Menerbitkan…" : "Terbitkan materi"}</Button></div>
          </form>
        </Card>
        {rows.length === 0 ? <Card className="border bg-white p-5 text-sm text-muted-foreground">Belum ada materi yang Anda terbitkan.</Card> : (
          <Card className="overflow-hidden border bg-white p-0"><ul className="divide-y">{rows.map((m) => (
            <li key={m.id} className="flex flex-wrap items-center gap-3 p-3">
              <span className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-royal/10 text-royal"><FileText className="h-4 w-4" aria-hidden /></span>
              <span className="min-w-0 flex-1">
                <span className="block truncate font-semibold text-navy-deep">{m.title}</span>
                <span className="block truncate text-xs text-muted-foreground">{m.subject ?? "-"} · {classes.find((c) => c.id === m.class_id)?.name ?? "Umum"}{m.created_at ? ` · ${new Date(m.created_at).toLocaleDateString("id-ID", { day: "numeric", month: "short", year: "numeric" })}` : ""}</span>
              </span>
              {m.file_url && <a href={m.file_url} target="_blank" rel="noopener noreferrer" className="shrink-0 text-sm font-semibold text-royal hover:underline">Buka berkas</a>}
              <Button type="button" variant="outline" size="sm" onClick={() => void remove(m.id)}><Trash2 className="mr-1 h-3.5 w-3.5" aria-hidden /> Hapus</Button>
            </li>))}</ul></Card>
        )}
      </>}
  </div>);
}
