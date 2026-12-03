"use client";
import { useState } from "react";
import Link from "next/link";
import { GraduationCap, Mail, CheckCircle2, ArrowLeft } from "lucide-react";
export default function Page() {
  const [email, setEmail] = useState(""); const [sent, setSent] = useState(false);
  return (
    <main className="flex min-h-screen items-center justify-center bg-cream px-4">
      <div className="w-full max-w-md rounded-2xl border bg-white p-7 shadow-sm">
        <div className="mb-5 flex items-center gap-3"><span className="grid h-10 w-10 place-items-center rounded-xl bg-royal text-white"><GraduationCap className="h-5 w-5" aria-hidden /></span><p className="font-bold text-navy-deep">Portal Akun Terpadu</p></div>
        <h1 className="text-xl font-bold text-navy-deep">Lupa kata sandi</h1>
        <p className="mt-1.5 text-sm text-muted-foreground">Masukkan email akun; tautan reset akan dikirim (simulasi Fase 1).</p>
        {sent ? (
          <div role="status" className="mt-5 rounded-xl border border-emerald-200 bg-emerald-50 p-5 text-center"><CheckCircle2 className="mx-auto h-9 w-9 text-emerald-600" aria-hidden /><p className="mt-2 font-semibold text-emerald-900">Permintaan dikirim (simulasi)</p><p className="mt-1 text-xs text-emerald-800">Pengiriman email reset terhubung pada Fase 2.</p></div>
        ) : (
          <form className="mt-5 grid gap-3" onSubmit={(e) => { e.preventDefault(); setSent(true); }}>
            <label className="grid gap-1.5 text-sm"><span className="font-medium">Email</span><span className="relative"><Mail className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" aria-hidden /><input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} className="w-full rounded-lg border py-2.5 pl-9 pr-3" placeholder="nama@example.invalid" /></span></label>
            <button type="submit" className="rounded-lg bg-royal px-4 py-2.5 text-sm font-bold text-white hover:bg-royal/90">Kirim tautan reset</button>
          </form>
        )}
        <p className="mt-5"><Link href="/login" className="inline-flex items-center gap-1.5 text-sm font-semibold text-royal hover:underline"><ArrowLeft className="h-4 w-4" /> Kembali ke masuk</Link></p>
      </div>
    </main>
  );
}
