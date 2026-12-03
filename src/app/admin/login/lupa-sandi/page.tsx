"use client";
import { useState } from "react";
import Link from "next/link";
import { CheckCircle2, ArrowLeft } from "lucide-react";
export default function Page() {
  const [sent, setSent] = useState(false);
  return (
    <main className="grid min-h-screen place-items-center bg-navy-deep px-4"><div className="w-full max-w-md rounded-2xl border border-white/10 bg-white p-7">
      <h1 className="text-xl font-bold text-navy-deep">Lupa kata sandi admin</h1>
      <p className="mt-1.5 text-sm text-muted-foreground">Tautan reset dikirim ke email admin terdaftar (simulasi Fase 1).</p>
      {sent ? <div role="status" className="mt-5 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-center"><CheckCircle2 className="mx-auto h-8 w-8 text-emerald-600" /><p className="mt-1 font-semibold text-emerald-900">Permintaan dikirim (simulasi)</p></div> : <form className="mt-5 grid gap-3" onSubmit={(e) => { e.preventDefault(); setSent(true); }}><label className="grid gap-1 text-sm"><span className="font-medium">Email admin</span><input type="email" required className="rounded-lg border px-3 py-2" placeholder="nama@example.invalid" /></label><button className="rounded-lg bg-royal px-4 py-2.5 text-sm font-bold text-white">Kirim</button></form>}
      <p className="mt-4"><Link href="/admin/login" className="inline-flex items-center gap-1.5 text-sm font-semibold text-royal hover:underline"><ArrowLeft className="h-4 w-4" /> Kembali</Link></p>
    </div></main>
  );
}
