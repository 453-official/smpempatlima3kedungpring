"use client";

import { useState } from "react";
import { CheckCircle2, Loader2, Paperclip, Send } from "lucide-react";
import type { PpdbSubmission } from "@/types";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { compressAttachmentImage } from "@/lib/supabase/upload-media";

const DOCS = ["Kartu Keluarga", "Akta Kelahiran", "Rapor semester sebelumnya", "Ijazah/SKL (jika ada)", "Pas foto", "KTP orang tua/wali", "Surat keterangan sehat (jika ada)"];

const EMPTY: PpdbSubmission = { fullName: "", nisn: "", birthPlace: "", birthDate: "", gender: "", address: "", parentName: "", parentPhone: "", previousSchool: "", documents: [] };

export function PpdbForm({ docs = DOCS }: { docs?: string[] } = {}) {
  const [form, setForm] = useState<PpdbSubmission>(EMPTY);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [state, setState] = useState<"idle" | "submitting" | "success" | "error">("idle");
  const [simulated, setSimulated] = useState(false);
  const [files, setFiles] = useState<File[]>([]);
  const [fileError, setFileError] = useState<string | null>(null);
  const [compressing, setCompressing] = useState(false);

  // Foto besar dikompresi otomatis di perangkat sebelum diunggah — bukan ditolak.
  // PDF tidak bisa dikompresi browser, batasnya 10 MB.
  const pickFiles = async (list: FileList | null) => {
    const next = list ? Array.from(list) : [];
    if (next.length > 5) { setFileError("Maksimal 5 berkas."); return; }
    const wrongType = next.find((f) => !["application/pdf", "image/jpeg", "image/png", "image/webp"].includes(f.type));
    if (wrongType) { setFileError(`Berkas "${wrongType.name}" harus berupa PDF atau gambar (JPG/PNG/WebP).`); return; }
    const bigPdf = next.find((f) => f.type === "application/pdf" && f.size > 10 * 1024 * 1024);
    if (bigPdf) { setFileError(`Berkas "${bigPdf.name}" adalah PDF lebih dari 10 MB. Perkecil ukuran PDF lalu unggah kembali.`); return; }
    setFileError(null);
    setErrors((prev) => { const n = { ...prev }; delete n.files; return n; });
    setCompressing(true);
    try {
      const processed = await Promise.all(next.map((f) => compressAttachmentImage(f)));
      setFiles(processed);
    } finally { setCompressing(false); }
  };

  const fmtSize = (bytes: number) => (bytes >= 1024 * 1024 ? `${(bytes / (1024 * 1024)).toFixed(1)} MB` : `${Math.round(bytes / 1024)} KB`);

  const set = <K extends keyof PpdbSubmission>(k: K, v: PpdbSubmission[K]) => setForm((f) => ({ ...f, [k]: v }));

  const validate = (): boolean => {
    const e: Record<string, string> = {};
    if (form.fullName.trim().length < 3) e.fullName = "Nama lengkap minimal 3 karakter.";
    if (form.nisn && !/^\d{6,12}$/.test(form.nisn)) e.nisn = "NISN berupa angka 6–12 digit.";
    if (!form.birthPlace.trim()) e.birthPlace = "Tempat lahir wajib diisi.";
    if (!form.birthDate) e.birthDate = "Tanggal lahir wajib diisi.";
    if (!form.gender) e.gender = "Jenis kelamin wajib dipilih.";
    if (form.address.trim().length < 5) e.address = "Alamat wajib diisi.";
    if (form.parentName.trim().length < 3) e.parentName = "Nama orang tua/wali wajib diisi.";
    if (!/^\+?[0-9]{8,15}$/.test(form.parentPhone.replace(/\s|-/g, ""))) e.parentPhone = "Nomor HP orang tua valid (8–15 digit).";
    if (!form.previousSchool.trim()) e.previousSchool = "Sekolah asal wajib diisi.";
    if (files.length === 0) e.files = "Minimal 1 berkas wajib diunggah (mis. Kartu Keluarga atau Akta Kelahiran).";
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const onSubmit = async (ev: React.FormEvent) => {
    ev.preventDefault();
    if (compressing) return;
    if (!validate()) {
      if (files.length === 0) document.getElementById("ppdbFiles")?.focus({ preventScroll: false });
      return;
    }
    setState("submitting");
    try {
      let res: Response;
      if (files.length) {
        const fd = new FormData();
        for (const [k, v] of Object.entries(form)) fd.set(k, k === "documents" ? JSON.stringify(v) : String(v ?? ""));
        // Jaring pengaman: kompres sekali lagi bila ada foto besar yang lolos.
        const toUpload = await Promise.all(files.map((f) => compressAttachmentImage(f)));
        toUpload.forEach((f) => fd.append("files", f));
        res = await fetch("/api/ppdb", { method: "POST", body: fd });
      } else {
        res = await fetch("/api/ppdb", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(form) });
      }
      if (!res.ok) throw new Error("gagal");
      const data = await res.json().catch(() => ({}));
      setSimulated(Boolean(data?.simulated));
      setState("success");
    } catch { setState("error"); }
  };

  if (state === "success") {
    return (
      <div role="status" className="rounded-2xl border border-emerald-200 bg-emerald-50 p-8 text-center">
        <CheckCircle2 className="mx-auto h-12 w-12 text-emerald-600" aria-hidden />
        <h3 className="mt-3 text-lg font-bold text-emerald-900">{simulated ? "Pengiriman tercatat (simulasi)" : "Pendaftaran terkirim"}</h3>
        <p className="mt-2 text-sm text-emerald-800">
          {simulated
            ? "Backend belum terkonfigurasi; data belum tersimpan. Silakan hubungi sekolah melalui kontak resmi."
            : "Terima kasih. Data pendaftaran Anda telah tersimpan dan akan diverifikasi oleh panitia PPDB sekolah."}
        </p>
        <Button className="mt-5" variant="outline" onClick={() => { setForm(EMPTY); setFiles([]); setState("idle"); }}>Isi lagi</Button>
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} noValidate className="grid gap-5">

      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Nama Lengkap *" error={errors.fullName} id="fullName"><Input id="fullName" value={form.fullName} onChange={(e) => set("fullName", e.target.value)} aria-invalid={!!errors.fullName} placeholder="Nama lengkap calon siswa" /></Field>
        <Field label="NISN (jika ada)" error={errors.nisn} id="nisn"><Input id="nisn" value={form.nisn} onChange={(e) => set("nisn", e.target.value)} inputMode="numeric" placeholder="Nomor Induk Siswa Nasional" /></Field>
        <Field label="Tempat Lahir *" error={errors.birthPlace} id="birthPlace"><Input id="birthPlace" value={form.birthPlace} onChange={(e) => set("birthPlace", e.target.value)} /></Field>
        <Field label="Tanggal Lahir *" error={errors.birthDate} id="birthDate"><Input id="birthDate" type="date" value={form.birthDate} onChange={(e) => set("birthDate", e.target.value)} /></Field>
        <Field label="Jenis Kelamin *" error={errors.gender} id="gender">
          <Select value={form.gender} onValueChange={(v) => set("gender", v ?? "")}><SelectTrigger id="gender"><SelectValue placeholder="Pilih" /></SelectTrigger><SelectContent><SelectItem value="Laki-laki">Laki-laki</SelectItem><SelectItem value="Perempuan">Perempuan</SelectItem></SelectContent></Select>
        </Field>
        <Field label="Sekolah Asal *" error={errors.previousSchool} id="previousSchool"><Input id="previousSchool" value={form.previousSchool} onChange={(e) => set("previousSchool", e.target.value)} placeholder="Nama sekolah asal" /></Field>
      </div>

      <Field label="Alamat Lengkap *" error={errors.address} id="address"><Textarea id="address" value={form.address} onChange={(e) => set("address", e.target.value)} rows={2} /></Field>

      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Nama Orang Tua / Wali *" error={errors.parentName} id="parentName"><Input id="parentName" value={form.parentName} onChange={(e) => set("parentName", e.target.value)} /></Field>
        <Field label="Nomor HP Orang Tua / Wali *" error={errors.parentPhone} id="parentPhone"><Input id="parentPhone" type="tel" value={form.parentPhone} onChange={(e) => set("parentPhone", e.target.value)} placeholder="08xxxxxxxxxx" /></Field>
      </div>

      <fieldset>
        <legend className="mb-2 text-sm font-medium">Dokumen yang Disiapkan</legend>
        <div className="grid gap-2 sm:grid-cols-2">
          {docs.map((d) => (
            <label key={d} className="flex items-center gap-2 rounded-lg border bg-card px-3 py-2 text-sm">
              <input type="checkbox" className="h-4 w-4 accent-royal" checked={form.documents.includes(d)} onChange={(e) => set("documents", e.target.checked ? [...form.documents, d] : form.documents.filter((x) => x !== d))} />
              {d}
            </label>
          ))}
        </div>
      </fieldset>

      <div className="grid gap-1.5">
        <Label htmlFor="ppdbFiles">Unggah Berkas *</Label>
        <div className="rounded-xl border-2 border-dashed border-royal/25 bg-cream/60 p-4">
          <input id="ppdbFiles" type="file" accept=".pdf,image/jpeg,image/png,image/webp" multiple className="w-full text-sm" disabled={compressing} onChange={(e) => { void pickFiles(e.target.files); }} aria-describedby="ppdbFilesHint" />
          <p id="ppdbFilesHint" className="mt-2 flex items-center gap-1.5 text-xs text-muted-foreground">
            <Paperclip className="h-3.5 w-3.5" aria-hidden />
            Minimal 1 berkas wajib diunggah. PDF atau gambar (JPG/PNG/WebP), maks. 5 berkas; foto besar otomatis dikompresi agar tetap bisa diunggah, PDF maks. 10 MB.
          </p>
          {compressing && <p className="mt-1.5 flex items-center gap-1.5 text-xs font-medium text-royal" role="status"><Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden /> Mengompresi foto besar…</p>}
          {files.length > 0 && <ul className="mt-2 grid gap-1 text-xs text-navy-deep">{files.map((f) => <li key={f.name + f.size}>• {f.name} ({fmtSize(f.size)})</li>)}</ul>}
          {fileError && <p className="mt-1 text-xs text-red-600" role="alert">{fileError}</p>}
          {errors.files && <p className="mt-1 text-xs text-red-600" role="alert">{errors.files}</p>}
        </div>
      </div>

      <Button type="submit" size="lg" disabled={state === "submitting" || compressing} className="w-full sm:w-auto">
        {state === "submitting" ? <><Loader2 className="h-4 w-4 animate-spin" /> Mengirim…</> : compressing ? <><Loader2 className="h-4 w-4 animate-spin" /> Mengompresi foto…</> : <><Send className="h-4 w-4" /> Kirim Pendaftaran</>}
      </Button>
      {state === "error" && <p role="alert" className="text-sm text-red-600">Terjadi kesalahan. Coba lagi.</p>}
    </form>
  );
}

function Field({ label, error, id, children }: { label: string; error?: string; id: string; children: React.ReactNode }) {
  return (
    <div className="grid gap-1.5">
      <Label htmlFor={id}>{label}</Label>
      {children}
      {error && <p className="text-xs text-red-600" role="alert">{error}</p>}
    </div>
  );
}
