"use client";

import { Suspense, useEffect, useState } from "react";
import Image from "next/image";
import { useSearchParams } from "next/navigation";
import { KeyRound, Loader2, ShieldCheck } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { SITE } from "@/lib/site";

function safeNext(raw: string | null): string {
  if (!raw) return "/admin";
  if (!raw.startsWith("/") || raw.startsWith("//") || raw.startsWith("/admin/mfa-challenge")) return "/admin";
  return raw;
}

/** Tantangan verifikasi dua langkah Super Administrator setelah login kata sandi. */
function Inner() {
  const params = useSearchParams();
  const next = safeNext(params.get("next"));
  const [checking, setChecking] = useState(true);
  const [code, setCode] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    (async () => {
      const sb = isSupabaseConfigured() ? createClient() : null;
      if (!sb) { window.location.assign("/admin"); return; }
      const { data: { user } } = await sb.auth.getUser();
      if (!user) { window.location.assign("/admin/login"); return; }
      try {
        const { data: aal } = await sb.auth.mfa.getAuthenticatorAssuranceLevel();
        if (!aal || aal.nextLevel !== "aal2" || aal.currentLevel === "aal2") {
          window.location.assign(next);
          return;
        }
      } catch { /* lanjutkan ke formulir kode */ }
      setChecking(false);
    })();
  }, [next]);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const clean = code.replace(/\D/g, "");
    if (clean.length !== 6) { setError("Masukkan kode 6 digit dari aplikasi authenticator."); return; }
    setBusy(true); setError(null);
    try {
      const sb = createClient();
      if (!sb) throw new Error("Supabase belum dikonfigurasi.");
      const { data: factors } = await sb.auth.mfa.listFactors();
      const factor = (factors?.totp ?? []).find((f) => f.status === "verified");
      if (!factor) throw new Error("Faktor verifikasi tidak ditemukan.");
      const { data: challenge, error: chErr } = await sb.auth.mfa.challenge({ factorId: factor.id });
      if (chErr || !challenge) throw new Error(chErr?.message ?? "Gagal membuat tantangan kode.");
      const { error: vErr } = await sb.auth.mfa.verify({ factorId: factor.id, challengeId: challenge.id, code: clean });
      if (vErr) throw new Error(vErr.message);
      window.location.assign(next);
    } catch (err) { setError(err instanceof Error ? err.message : "Kode tidak cocok. Coba lagi."); }
    finally { setBusy(false); }
  };

  return (
    <main className="grid min-h-screen w-full place-items-center bg-navy-deep px-4 py-10">
      <div className="w-full max-w-md">
        <div className="mb-6 text-center">
          <span className="mx-auto grid h-14 w-14 place-items-center overflow-hidden rounded-2xl bg-white p-1 shadow-lg"><Image src="/images/logo-sekolah.png" alt={`Logo ${SITE.name}`} width={56} height={56} className="h-full w-full object-contain" /></span>
          <h1 className="mt-4 text-xl font-bold text-white">Verifikasi Dua Langkah</h1>
          <p className="mt-1 text-sm text-slate-300">Login Super Administrator — satu langkah terakhir</p>
        </div>
        <div className="rounded-2xl border border-white/10 bg-white p-7 shadow-xl">
          {checking ? (
            <p className="flex items-center justify-center gap-2 py-6 text-sm text-muted-foreground"><Loader2 className="h-4 w-4 animate-spin" aria-hidden /> Memeriksa sesi…</p>
          ) : (
            <form onSubmit={submit} className="grid gap-4">
              <p className="flex items-start gap-2 rounded-xl bg-royal/5 p-3 text-sm text-navy-deep">
                <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-royal" aria-hidden />
                <span>Masukkan kode 6 digit dari aplikasi authenticator yang terdaftar pada akun Super Administrator ini.</span>
              </p>
              {error && <p role="alert" className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">{error}</p>}
              <label className="grid gap-1.5 text-sm">
                <span className="font-medium text-navy-deep">Kode verifikasi</span>
                <span className="relative">
                  <KeyRound className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" aria-hidden />
                  <input autoFocus value={code} onChange={(e) => setCode(e.target.value.replace(/[^\d]/g, "").slice(0, 6))} inputMode="numeric" autoComplete="one-time-code" placeholder="123456" className="w-full rounded-lg border py-2.5 pl-9 pr-3 text-center text-lg font-mono tracking-[0.3em] outline-none focus:border-royal" aria-label="Kode verifikasi 6 digit" />
                </span>
              </label>
              <button type="submit" disabled={busy || code.length !== 6} className="inline-flex items-center justify-center gap-2 rounded-lg bg-royal px-4 py-2.5 text-sm font-bold text-white hover:bg-royal/90 disabled:opacity-60">
                {busy ? <><Loader2 className="h-4 w-4 animate-spin" aria-hidden /> Memeriksa…</> : "Verifikasi & Masuk Dashboard"}
              </button>
              <p className="text-center text-xs text-muted-foreground">Kehilangan akses authenticator? Hubungi pemilik akun Super Administrator lain untuk menonaktifkan 2FA dari Pengaturan Website.</p>
            </form>
          )}
        </div>
      </div>
    </main>
  );
}

export default function Page() {
  return (
    <Suspense fallback={<main className="grid min-h-screen place-items-center bg-navy-deep px-4"><p className="flex items-center gap-2 text-sm text-white/80"><Loader2 className="h-4 w-4 animate-spin" aria-hidden /> Memuat…</p></main>}>
      <Inner />
    </Suspense>
  );
}
