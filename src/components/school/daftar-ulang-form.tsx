"use client";

import { useState } from "react";
import { CheckCircle2, Loader2, Paperclip, Send } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { compressAttachmentImage } from "@/lib/supabase/upload-media";

interface FormState {
  fullName: string; nisn: string; currentClass: string; gender: string;
  birthPlace: string; birthDate: string; address: string;
  parentName: string; parentPhone: string; academicYear: string;
}

const EMPTY: FormState = {
  fullName: "", nisn: "", currentClass: "", gender: "", birthPlace: "", birthDate: "",
  address: "", parentName: "", parentPhone: "", academicYear: "2026/2027",
};

export function DaftarUlangForm() {
  const [form, setForm] = useState<FormState>(EMPTY);
  const [consent, setConsent] = useState(false);
  const [files, setFiles] = useState<File[]>([]);
  const [fileError, setFileError] = useState<string | null>(null);
  const [compressing, setCompressing] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [state, setState] = useState<"idle" | "submitting" | "success" | "error">("idle");
  const [simulated, setSimulated] = useState(false);

  const set = <K extends keyof FormState>(k: K, v: FormState[K]) => setForm((f) => ({ ...f, [k]: v }));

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

  const validate = (): boolean => {
    const e: Record<string, string> = {};
    if (form.fullName.trim().length < 3) e.fullName = "Nama lengkap minimal 3 karakter.";
    if (!form.currentClass) e.currentClass = "Kelas saat ini wajib dipilih.";
    if (!form.gender) e.gender = "Jenis kelamin wajib dipilih.";
    if (form.address.trim().length < 5) e.address = "Alamat wajib diisi.";
    if (form.parentName.trim().length < 3) e.parentName = "Nama orang tua/wali wajib diisi.";
    if (!/^\+?[0-9]{8,15}$/.test(form.parentPhone.replace(/\s|-/g, ""))) e.parentPhone = "Nomor HP orang tua valid (8–15 digit).";
    if (!consent) e.consent = "Centang pernyataan kesediaan daftar ulang.";
    if (files.length === 0) e.files = "Minimal 1 berkas pendukung wajib diunggah.";
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const onSubmit = async (ev: React.FormEvent) => {
    ev.preventDefault();
    if (compressing) return;
    if (!validate()) {
      if (files.length === 0) document.getElementById("duFiles")?.focus({ preventScroll: false });
      return;
    }
    setState("submitting");
    try {
      let res: Response;
      const payload = { ...form, consent: String(consent) };
      if (files.length) {
        const fd = new FormData();
        for (const [k, v] of Object.entries(payload)) fd.set(k, String(v ?? ""));
        fd.set("documents", JSON.stringify([]));
        // Jaring pengaman: kompres sekali lagi bila ada foto besar yang lolos.
        const toUpload = await Promise.all(files.map((f) => compressAttachmentImage(f)));
        toUpload.forEach((f) => fd.append("files", f));
        res = await fetch("/api/daftar-ulang", { method: "POST", body: fd });
      } else {
        res = await fetch("/api/daftar-ulang", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ...payload, documents: [] }) });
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
        <h3 className="mt-3 text-lg font-bold text-emerald-900">{simulated ? "Pengiriman tercatat (simulasi)" : "Daftar ulang terkirim"}</h3>
        <p className="mt-2 text-sm text-emerald-800">
          {simulated
            ? "Backend belum terkonfigurasi; data belum tersimpan. Silakan hubungi sekolah melalui kontak resmi."
            : "Terima kasih. Data daftar ulang Anda telah tersimpan dan akan diverifikasi oleh panitia sekolah."}
        </p>
        <Button className="mt-5" variant="outline" onClick={() => { setForm(EMPTY); setConsent(false); setFiles([]); setState("idle"); }}>Isi lagi</Button>
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} noValidate className="grid gap-5">
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Nama Lengkap Siswa Aktif *" error={errors.fullName} id="duFullName"><Input id="duFullName" value={form.fullName} onChange={(e) => set("fullName", e.target.value)} aria-invalid={!!errors.fullName} placeholder="Nama lengkap siswa" /></Field>
        <Field label="NIS / NISN (jika ada)" id="duNisn"><Input id="duNisn" value={form.nisn} onChange={(e) => set("nisn", e.target.value)} inputMode="numeric" placeholder="Nomor induk siswa" /></Field>
        <Field label="Kelas Saat Ini *" error={errors.currentClass} id="duClass">
          <Select value={form.currentClass} onValueChange={(v) => set("currentClass", v ?? "")}><SelectTrigger id="duClass"><SelectValue placeholder="Pilih kelas" /></SelectTrigger><SelectContent><SelectItem value="VII">Kelas VII</SelectItem><SelectItem value="VIII">Kelas VIII</SelectItem><SelectItem value="IX">Kelas IX</SelectItem></SelectContent></Select>
        </Field>
        <Field label="Tahun Pelajaran Daftar Ulang" id="duYear">
          <Select value={form.academicYear} onValueChange={(v) => set("academicYear", v ?? form.academicYear)}><SelectTrigger id="duYear"><SelectValue /></SelectTrigger><SelectContent><SelectItem value="2025/2026">2025/2026</SelectItem><SelectItem value="2026/2027">2026/2027</SelectItem><SelectItem value="2027/2028">2027/2028</SelectItem></SelectContent></Select>
        </Field>
        <Field label="Jenis Kelamin *" error={errors.gender} id="duGender">
          <Select value={form.gender} onValueChange={(v) => set("gender", v ?? "")}><SelectTrigger id="duGender"><SelectValue placeholder="Pilih" /></SelectTrigger><SelectContent><SelectItem value="Laki-laki">Laki-laki</SelectItem><SelectItem value="Perempuan">Perempuan</SelectItem></SelectContent></Select>
        </Field>
        <Field label="Tempat, Tanggal Lahir" id="duBirth">
          <div className="grid grid-cols-2 gap-2">
            <Input aria-label="Tempat lahir" value={form.birthPlace} onChange={(e) => set("birthPlace", e.target.value)} placeholder="Tempat lahir" />
            <Input aria-label="Tanggal lahir" type="date" value={form.birthDate} onChange={(e) => set("birthDate", e.target.value)} />
          </div>
        </Field>
      </div>

      <Field label="Alamat Lengkap *" error={errors.address} id="duAddress"><Textarea id="duAddress" value={form.address} onChange={(e) => set("address", e.target.value)} rows={2} /></Field>

      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Nama Orang Tua / Wali *" error={errors.parentName} id="duParent"><Input id="duParent" value={form.parentName} onChange={(e) => set("parentName", e.target.value)} /></Field>
        <Field label="Nomor HP Orang Tua / Wali *" error={errors.parentPhone} id="duPhone"><Input id="duPhone" type="tel" value={form.parentPhone} onChange={(e) => set("parentPhone", e.target.value)} placeholder="08xxxxxxxxxx" /></Field>
      </div>

      <div className="grid gap-1.5">
        <Label htmlFor="duFiles">Unggah Berkas Pendukung *</Label>
        <div className="rounded-xl border-2 border-dashed border-royal/25 bg-cream/60 p-4">
          <input id="duFiles" type="file" accept=".pdf,image/jpeg,image/png,image/webp" multiple className="w-full text-sm" disabled={compressing} onChange={(e) => { void pickFiles(e.target.files); }} aria-describedby="duFilesHint" />
          <p id="duFilesHint" className="mt-2 flex items-center gap-1.5 text-xs text-muted-foreground">
            <Paperclip className="h-3.5 w-3.5" aria-hidden />
            Minimal 1 berkas wajib diunggah. PDF atau gambar (JPG/PNG/WebP), maks. 5 berkas; foto besar otomatis dikompresi agar tetap bisa diunggah, PDF maks. 10 MB.
          </p>
          {compressing && <p className="mt-1.5 flex items-center gap-1.5 text-xs font-medium text-royal" role="status"><Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden /> Mengompresi foto besar…</p>}
          {files.length > 0 && <ul className="mt-2 grid gap-1 text-xs text-navy-deep">{files.map((f) => <li key={f.name + f.size}>• {f.name} ({fmtSize(f.size)})</li>)}</ul>}
          {fileError && <p className="mt-1 text-xs text-red-600" role="alert">{fileError}</p>}
          {errors.files && <p className="mt-1 text-xs text-red-600" role="alert">{errors.files}</p>}
        </div>
      </div>

      <label className="flex items-start gap-2.5 rounded-xl border bg-cream/60 px-4 py-3 text-sm">
        <input type="checkbox" className="mt-0.5 h-4 w-4 shrink-0 accent-royal" checked={consent} onChange={(e) => setConsent(e.target.checked)} aria-invalid={!!errors.consent} />
        <span>Saya menyatakan bersedia melakukan <strong>daftar ulang</strong> sebagai siswa aktif SMP Empat Lima 3 Kedungpring untuk tahun pelajaran yang dipilih, dan data yang saya isi adalah benar.</span>
      </label>
      {errors.consent && <p className="text-xs text-red-600" role="alert">{errors.consent}</p>}

      <Button type="submit" size="lg" disabled={state === "submitting" || compressing} className="w-full sm:w-auto">
        {state === "submitting" ? <><Loader2 className="h-4 w-4 animate-spin" /> Mengirim…</> : compressing ? <><Loader2 className="h-4 w-4 animate-spin" /> Mengompresi foto…</> : <><Send className="h-4 w-4" /> Kirim Daftar Ulang</>}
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
