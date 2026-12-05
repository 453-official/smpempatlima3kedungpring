"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import Image from "next/image";
import { Eye, EyeOff, Lock, User, ShieldCheck, KeyRound, Loader2, CheckCircle2, HelpCircle, ArrowLeft, Globe } from "lucide-react";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { signInWithPassword, fetchSession, landingForRole } from "@/lib/supabase/sign-in";

export default function Page() {
  const router = useRouter();
  const [account, setAccount] = useState("");
  const [role, setRole] = useState<"administrator" | "admin_pengelola" | "kepala_sekolah">("administrator");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [twoFactor, setTwoFactor] = useState(false);
  const [code, setCode] = useState("");
  const [captcha, setCaptcha] = useState("");
  const [state, setState] = useState<"idle" | "submitting" | "success" | "error">("idle");
  const [error, setError] = useState<string | null>(null);
  const [canSimulate, setCanSimulate] = useState(false);
  const [loginMode, setLoginMode] = useState<"real" | "simulated">("simulated");
  const configured = isSupabaseConfigured();

  const captchaQ = { a: 3, b: 4, answer: 7 }; // simulasi captcha

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (account.trim().length < 3) { setState("error"); setError("ID/Username/Email admin wajib diisi (minimal 3 karakter)."); return; }
    if (password.length < 4) { setState("error"); setError("Kata sandi salah atau tidak valid."); return; }
    if (twoFactor && !/^\d{6}$/.test(code)) { setState("error"); setError("Kode verifikasi 2FA harus 6 digit."); return; }
    if (captcha.trim() !== String(captchaQ.answer)) { setState("error"); setError("Verifikasi keamanan (captcha) salah."); return; }
    setState("submitting");
    if (configured) {
      // Fase 2: Supabase Auth nyata; peran ditentukan profil server + RLS/middleware.
      const res = await signInWithPassword(account, password);
      if (res?.error) {
        setState("error");
        setError(res.error);
        setCanSimulate(true);
        return;
      }
      const session = await fetchSession();
      const allowed = session?.user?.role === "administrator" || session?.user?.role === "admin_pengelola" || session?.user?.role === "kepala_sekolah";
      if (!session?.user || !allowed) {
        setState("error");
        setError("Akun ini tidak memiliki akses dashboard administrator.");
        if (session?.user) await fetch("/api/auth/session");
        return;
      }
      try { window.localStorage.setItem("smp453.admin.role", session.user.role ?? role); } catch {}
      const userRole = session.user.role;
      setLoginMode("real");
      setState("success");
      setTimeout(() => { window.location.assign(landingForRole(userRole)); }, 700);
      return;
    }
    // Mode simulasi Fase 1.
    await new Promise((r) => setTimeout(r, 1000));
    if (account.trim().toLowerCase() === "salah") { setState("error"); setError("Kredensial salah: ID/Username/Email atau kata sandi tidak cocok."); return; }
    try { window.localStorage.setItem("smp453.admin.role", role); } catch {}
    setLoginMode("simulated");
    setState("success");
    setTimeout(() => router.push("/admin"), 700);
  };

  return (
    <main className="grid min-h-screen w-full place-items-center bg-navy-deep px-4 py-10">
      <div className="w-full max-w-md">
        {/* Identitas sistem */}
        <div className="mb-6 text-center">
          <span className="mx-auto grid h-14 w-14 place-items-center overflow-hidden rounded-2xl bg-white p-1 shadow-lg"><Image src="/images/logo-sekolah.png" alt="Logo sekolah" width={56} height={56} className="h-full w-full object-contain" /></span>
          <h1 className="mt-4 text-xl font-bold text-white">Dashboard Administrator</h1>
          <p className="mt-1 text-sm text-slate-300">Sistem Website Resmi SMP Empat Lima 3 Kedungpring</p>
          <p className="mt-1 inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/5 px-3 py-1 text-xs text-cyan-soft"><ShieldCheck className="h-3.5 w-3.5" aria-hidden /> Akses khusus administrator</p>
        </div>

        <div className="rounded-2xl border border-white/10 bg-white p-7 shadow-xl">
          {configured ? (
            <div className="mb-3 rounded-xl border border-emerald-300 bg-emerald-50 p-3 text-xs text-emerald-900"><strong>Terhubung Supabase.</strong> Gunakan email akun administrator resmi. 2FA/captcha produksi menyusul.</div>
          ) : (
            <div className="mb-3 rounded-xl border border-amber-300 bg-amber-50 p-3 text-xs text-amber-900"><strong>Simulasi Fase 1.</strong> Belum terhubung backend; jangan masukkan kredensial sungguhan. Autentikasi + 2FA + RBAC Fase 2.</div>
          )}

          {state === "success" ? (
            <div role="status" className="rounded-xl border border-emerald-200 bg-emerald-50 p-5 text-center"><CheckCircle2 className="mx-auto h-10 w-10 text-emerald-600" aria-hidden /><p className="mt-2 font-bold text-emerald-900">{loginMode === "real" ? "Login berhasil" : "Login berhasil (simulasi)"}</p><p className="mt-1 text-sm text-emerald-800">Mengarahkan ke dashboard…</p></div>
          ) : (
            <form onSubmit={onSubmit} noValidate className="grid gap-4">
              <label className="grid gap-1.5 text-sm">
                <span className="font-medium text-navy-deep">ID Admin / Username / Email</span>
                <span className="relative"><User className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" aria-hidden /><input autoComplete="username" value={account} onChange={(e) => setAccount(e.target.value)} placeholder="admin / nama@example.invalid" className="w-full rounded-lg border px-9 py-2.5 outline-none focus:border-royal" aria-invalid={state === "error"} /></span>
              </label>
              <label className="grid gap-1.5 text-sm">
                <span className="font-medium text-navy-deep">Kata sandi</span>
                <span className="relative"><Lock className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" aria-hidden /><input type={showPassword ? "text" : "password"} autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="••••••••" className="w-full rounded-lg border px-9 py-2.5 pr-10 outline-none focus:border-royal" aria-invalid={state === "error"} /><button type="button" onClick={() => setShowPassword((s) => !s)} aria-label={showPassword ? "Sembunyikan kata sandi" : "Tampilkan kata sandi"} className="absolute right-2 top-1/2 -translate-y-1/2 rounded p-1.5 text-muted-foreground hover:text-navy-deep">{showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}</button></span>
              </label>

              {/* Keamanan tambahan: 2FA + captcha */}
              <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={twoFactor} onChange={(e) => setTwoFactor(e.target.checked)} className="h-4 w-4 accent-royal" /> Verifikasi dua faktor (2FA)</label>
              {twoFactor && (
                <label className="grid gap-1.5 text-sm"><span className="font-medium text-navy-deep">Kode verifikasi 2FA (6 digit)</span><span className="relative"><KeyRound className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" aria-hidden /><input inputMode="numeric" maxLength={6} value={code} onChange={(e) => setCode(e.target.value.replace(/\D/g, ""))} placeholder="000000" className="w-full rounded-lg border px-9 py-2.5 tracking-widest outline-none focus:border-royal" /></span></label>
              )}
              <div className="grid gap-1.5 text-sm">
                <span className="font-medium text-navy-deep">Verifikasi keamanan: {captchaQ.a} + {captchaQ.b} = ?</span>
                <input inputMode="numeric" value={captcha} onChange={(e) => setCaptcha(e.target.value.replace(/\D/g, ""))} placeholder="Jawaban" className="w-32 rounded-lg border px-3 py-2 outline-none focus:border-royal" aria-label="Jawaban verifikasi keamanan" />
                <span className="text-xs text-muted-foreground">Captcha simulasi; pada produksi diganti layanan captcha nyata.</span>
              </div>

              <label className="grid gap-1.5 text-sm"><span className="font-medium text-navy-deep">Peran</span><select value={role} onChange={(e) => setRole(e.target.value as typeof role)} className="rounded-lg border px-3 py-2"><option value="administrator">Administrator Website (SSO)</option><option value="admin_pengelola">Admin Pengelola Dasar</option><option value="kepala_sekolah">Kepala Sekolah</option></select></label>

              {error && <p role="alert" className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">{error}</p>}
              {configured && canSimulate && (
                <button type="button" onClick={() => { setError(null); setCanSimulate(false); try { window.localStorage.setItem("smp453.admin.role", role); } catch {} setLoginMode("simulated"); setState("success"); setTimeout(() => router.push("/admin"), 700); }} className="text-xs font-semibold text-royal underline">
                  Lanjutkan mode simulasi UI (tanpa backend)
                </button>
              )}

              <button type="submit" disabled={state === "submitting"} className="inline-flex items-center justify-center gap-2 rounded-lg bg-royal px-4 py-2.5 text-sm font-bold text-white hover:bg-royal/90 disabled:opacity-60">
                {state === "submitting" ? <><Loader2 className="h-4 w-4 animate-spin" /> Memproses…</> : <>Masuk</>}
              </button>

              {/* Single Sign-On */}
              <div className="relative my-1 text-center text-xs text-muted-foreground"><span className="bg-white px-2">atau</span><span className="absolute inset-x-0 top-1/2 -z-10 border-t" aria-hidden /></div>
              <button type="button" disabled title="SSO dikerjakan Fase 2" className="inline-flex items-center justify-center gap-2 rounded-lg border px-4 py-2.5 text-sm font-semibold text-navy-deep hover:bg-cream disabled:opacity-60"><Globe className="h-4 w-4 text-royal" aria-hidden /> Masuk dengan SSO <span className="text-xs font-normal text-muted-foreground">(Fase 2)</span></button>

              <div className="flex items-center justify-between text-xs">
                <Link href="/admin/login/lupa-sandi" className="text-royal hover:underline">Lupa kata sandi?</Link>
                <span className="inline-flex items-center gap-1 text-muted-foreground"><HelpCircle className="h-3.5 w-3.5" /> Bantuan sistem</span>
              </div>
            </form>
          )}
        </div>

        <p className="mt-5 text-center text-sm text-slate-400"><Link href="/" className="inline-flex items-center gap-1.5 hover:text-white"><ArrowLeft className="h-4 w-4" /> Kembali ke website utama</Link></p>
      </div>
    </main>
  );
}
