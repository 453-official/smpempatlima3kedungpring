"use client";

import { useState } from "react";
import { CheckCircle2, Loader2, Send } from "lucide-react";
import type { ContactMessage } from "@/types";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

const EMPTY: ContactMessage = { name: "", email: "", phone: "", subject: "", message: "" };

export function ContactForm() {
  const [form, setForm] = useState<ContactMessage>(EMPTY);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [state, setState] = useState<"idle" | "submitting" | "success" | "error">("idle");
  const [simulated, setSimulated] = useState(false);

  const set = (k: keyof ContactMessage, v: string) => setForm((f) => ({ ...f, [k]: v }));

  const validate = () => {
    const e: Record<string, string> = {};
    if (form.name.trim().length < 2) e.name = "Nama wajib diisi.";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) e.email = "Email valid wajib diisi.";
    if (form.subject.trim().length < 3) e.subject = "Subjek wajib diisi.";
    if (form.message.trim().length < 10) e.message = "Pesan minimal 10 karakter.";
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const onSubmit = async (ev: React.FormEvent) => {
    ev.preventDefault();
    if (!validate()) return;
    setState("submitting");
    try {
      const res = await fetch("/api/contact", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(form) });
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
        <h3 className="mt-3 text-lg font-bold text-emerald-900">{simulated ? "Pesan terkirim (simulasi)" : "Pesan terkirim"}</h3>
        <p className="mt-2 text-sm text-emerald-800">{simulated ? "Backend belum terkonfigurasi; pesan belum disimpan. Coba lagi setelah administrator menyelesaikan pengaturan." : "Terima kasih. Pesan Anda telah tersimpan dan akan dibaca administrator sekolah."}</p>
        <Button className="mt-5" variant="outline" onClick={() => { setForm(EMPTY); setState("idle"); }}>Kirim pesan lain</Button>
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} noValidate className="grid gap-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="grid gap-1.5"><Label htmlFor="c-name">Nama *</Label><Input id="c-name" value={form.name} onChange={(e) => set("name", e.target.value)} aria-invalid={!!errors.name} />{errors.name && <p className="text-xs text-red-600" role="alert">{errors.name}</p>}</div>
        <div className="grid gap-1.5"><Label htmlFor="c-email">Email *</Label><Input id="c-email" type="email" value={form.email} onChange={(e) => set("email", e.target.value)} aria-invalid={!!errors.email} />{errors.email && <p className="text-xs text-red-600" role="alert">{errors.email}</p>}</div>
      </div>
      <div className="grid gap-1.5"><Label htmlFor="c-phone">Nomor HP (opsional)</Label><Input id="c-phone" type="tel" value={form.phone} onChange={(e) => set("phone", e.target.value)} /></div>
      <div className="grid gap-1.5"><Label htmlFor="c-subject">Subjek *</Label><Input id="c-subject" value={form.subject} onChange={(e) => set("subject", e.target.value)} aria-invalid={!!errors.subject} />{errors.subject && <p className="text-xs text-red-600" role="alert">{errors.subject}</p>}</div>
      <div className="grid gap-1.5"><Label htmlFor="c-message">Pesan *</Label><Textarea id="c-message" rows={5} value={form.message} onChange={(e) => set("message", e.target.value)} aria-invalid={!!errors.message} />{errors.message && <p className="text-xs text-red-600" role="alert">{errors.message}</p>}</div>
      <Button type="submit" disabled={state === "submitting"} className="w-full sm:w-auto">{state === "submitting" ? <><Loader2 className="h-4 w-4 animate-spin" /> Mengirim…</> : <><Send className="h-4 w-4" /> Kirim Pesan (Simulasi)</>}</Button>
    </form>
  );
}
