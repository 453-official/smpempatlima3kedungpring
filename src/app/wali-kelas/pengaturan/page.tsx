"use client";
import { useState } from "react";
import { Loader2, CheckCircle2 } from "lucide-react";
import { useWali } from "@/components/wali-kelas/wali-context";
import { WaliShellRoute } from "@/components/wali-kelas/wali-shell-route";
import { WaliLoading, WaliTitle } from "@/components/wali-kelas/wali-states";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { changeWaliPasswordSimulated } from "@/lib/services/wali-kelas-service";
import { TurnstileWidget, turnstileEnabled } from "@/components/school/turnstile-widget";
export default function Page() { return <WaliShellRoute><Inner /></WaliShellRoute>; }
function Inner() {
  const { data, loading } = useWali(); const w = data?.wali; const [pw, setPw] = useState({ c: "", n: "", k: "" }); const [captchaToken, setCaptchaToken] = useState<string | null>(null); const [captchaReset, setCaptchaReset] = useState(0); const [st, setSt] = useState<"idle" | "submitting" | "done">("idle"); const [msg, setMsg] = useState<string | null>(null); const [saved, setSaved] = useState(false);
  if (loading) return <WaliLoading />;
  const err = pw.n.length > 0 && pw.n.length < 8 ? "Password baru minimal 8 karakter." : pw.k.length > 0 && pw.n !== pw.k ? "Konfirmasi tidak cocok." : null;
  return (<div className="mx-auto max-w-3xl space-y-6"><WaliTitle title="Pengaturan Akun" />
    <div className="rounded-xl border border-amber-300 bg-amber-50 p-3 text-sm text-amber-900"><strong>Catatan.</strong> Perubahan profil belum tersimpan ke server. Ganti kata sandi tersimpan bila akun terhubung Supabase.</div>
    <Card className="border bg-white p-5"><h3 className="font-bold text-navy-deep">Data dasar wali kelas</h3><dl className="mt-3 grid gap-2 text-sm sm:grid-cols-2"><div><dt className="text-muted-foreground">Nama</dt><dd className="font-medium">{w?.name ?? "—"}</dd></div><div><dt className="text-muted-foreground">Username</dt><dd className="font-medium">{w?.username ?? "—"}</dd></div><div><dt className="text-muted-foreground">Kelas binaan</dt><dd className="font-medium">{w?.className ?? "—"}</dd></div><div><dt className="text-muted-foreground">Tahun ajaran</dt><dd className="font-medium">{w?.academicYear ?? "—"}</dd></div></dl><Button size="sm" className="mt-4" onClick={() => setSaved(true)}>Simpan (simulasi)</Button>{saved && <span className="ml-3 text-sm text-emerald-700">Tersimpan (simulasi)</span>}</Card>
    <Card className="border bg-white p-5"><h3 className="font-bold text-navy-deep">Ganti password</h3><form className="mt-3 grid gap-3" onSubmit={async (e) => { e.preventDefault(); setSt("submitting"); const r = turnstileEnabled() && !captchaToken ? { ok: false, message: "Selesaikan verifikasi keamanan (CAPTCHA) terlebih dahulu." } : await changeWaliPasswordSimulated(pw.c, pw.n, captchaToken); setCaptchaToken(null); setCaptchaReset((x: number) => x + 1); setSt("done"); setMsg(r.message); setPw({ c: "", n: "", k: "" }); }}><label className="grid gap-1.5 text-sm"><span className="font-medium">Password saat ini</span><input type="password" value={pw.c} onChange={(e) => setPw({ ...pw, c: e.target.value })} className="rounded-lg border px-3 py-2" /></label><label className="grid gap-1.5 text-sm"><span className="font-medium">Password baru</span><input type="password" value={pw.n} onChange={(e) => setPw({ ...pw, n: e.target.value })} className="rounded-lg border px-3 py-2" /></label><label className="grid gap-1.5 text-sm"><span className="font-medium">Konfirmasi password baru</span><input type="password" value={pw.k} onChange={(e) => setPw({ ...pw, k: e.target.value })} className="rounded-lg border px-3 py-2" /></label>{err && <p className="text-xs text-red-600" role="alert">{err}</p>}<TurnstileWidget onToken={setCaptchaToken} resetSignal={captchaReset} /><Button type="submit" size="sm" disabled={st === "submitting" || !pw.c || !pw.n || !pw.k || !!err}>{st === "submitting" ? <Loader2 className="h-4 w-4 animate-spin" /> : null} Ganti password</Button>{msg && <p role="status" className="flex items-center gap-2 text-sm text-emerald-700"><CheckCircle2 className="h-4 w-4" /> {msg}</p>}</form></Card>
  </div>);
}
