"use client";
import { useState } from "react";
import { Loader2, CheckCircle2 } from "lucide-react";
import { useStudent } from "@/components/student/student-context";
import { StudentLoading, SectionTitle } from "@/components/student/student-states";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { changePasswordSimulated } from "@/lib/services/student-service";
import { TurnstileWidget, turnstileEnabled } from "@/components/school/turnstile-widget";

export default function Page() {
  const { data, loading } = useStudent();
  const s = data?.student;
  const [profile, setProfile] = useState({ name: s?.name ?? "", photoUrl: s?.photoUrl ?? "" });
  const [pw, setPw] = useState({ current: "", next: "", confirm: "" });
  const [pwState, setPwState] = useState<"idle" | "submitting" | "done">("idle");
  const [pwMsg, setPwMsg] = useState<string | null>(null);
  const [profileSaved, setProfileSaved] = useState(false);
  const [captchaToken, setCaptchaToken] = useState<string | null>(null);
  const [captchaReset, setCaptchaReset] = useState(0);

  if (loading) return <StudentLoading />;

  const pwError =
    pw.next.length > 0 && pw.next.length < 8 ? "Kata sandi baru minimal 8 karakter." :
    pw.confirm.length > 0 && pw.next !== pw.confirm ? "Konfirmasi kata sandi tidak cocok." : null;

  const submitPassword = async (e: React.FormEvent) => {
    e.preventDefault(); setPwState("submitting"); setPwMsg(null);
    if (turnstileEnabled() && !captchaToken) { setPwMsg("Selesaikan verifikasi keamanan (CAPTCHA) terlebih dahulu."); setPwState("idle"); return; }
    const res = await changePasswordSimulated(pw.current, pw.next, captchaToken);
    setCaptchaToken(null); setCaptchaReset((r) => r + 1);
    setPwState("done"); setPwMsg(res.message); setPw({ current: "", next: "", confirm: "" });
  };

  return (<div className="mx-auto max-w-3xl space-y-6">
    <SectionTitle title="Pengaturan Akun" />
    <div className="rounded-xl border border-amber-300 bg-amber-50 p-3 text-sm text-amber-900"><strong>Catatan.</strong> Perubahan profil belum tersimpan ke server. Ganti kata sandi tersimpan bila akun terhubung Supabase.</div>

    {/* Data basis */}
    <Card className="border bg-white p-5">
      <h3 className="font-bold text-navy-deep">Data dasar</h3>
      <p className="mt-1 text-xs text-muted-foreground">Identitas resmi (NIS/NISN/kelas/tahun ajaran) dikelola sekolah; hanya kolom tertentu yang diizinkan diperbarui. (Fase 2 dengan izin backend.)</p>
      <dl className="mt-3 grid gap-2 text-sm sm:grid-cols-2">
        <div><dt className="text-muted-foreground">NIS</dt><dd className="font-medium">{s?.nis ?? "—"}</dd></div>
        <div><dt className="text-muted-foreground">NISN</dt><dd className="font-medium">{s?.nisn ?? "—"}</dd></div>
        <div><dt className="text-muted-foreground">Kelas</dt><dd className="font-medium">{s?.className ?? "—"}</dd></div>
        <div><dt className="text-muted-foreground">Tahun ajaran aktif</dt><dd className="font-medium">{s?.academicYear ?? "—"}</dd></div>
      </dl>
      <form className="mt-4 grid gap-3" onSubmit={(e) => { e.preventDefault(); setProfileSaved(true); }}>
        <label className="grid gap-1.5 text-sm"><span className="font-medium">Nama tampilan</span><input value={profile.name} onChange={(e) => setProfile({ ...profile, name: e.target.value })} className="rounded-lg border px-3 py-2" /></label>
        <label className="grid gap-1.5 text-sm"><span className="font-medium">Foto profil (URL)</span><input value={profile.photoUrl} onChange={(e) => setProfile({ ...profile, photoUrl: e.target.value })} className="rounded-lg border px-3 py-2" placeholder="https://…" /></label>
        <div className="flex items-center gap-3"><Button type="submit" size="sm">Simpan (simulasi)</Button>{profileSaved && <span className="text-sm text-emerald-700">Tersimpan (simulasi)</span>}</div>
      </form>
    </Card>

    {/* Ganti password */}
    <Card className="border bg-white p-5">
      <h3 className="font-bold text-navy-deep">Ganti kata sandi</h3>
      <form className="mt-3 grid gap-3" onSubmit={submitPassword}>
        <label className="grid gap-1.5 text-sm"><span className="font-medium">Kata sandi saat ini</span><input type="password" autoComplete="current-password" value={pw.current} onChange={(e) => setPw({ ...pw, current: e.target.value })} className="rounded-lg border px-3 py-2" /></label>
        <label className="grid gap-1.5 text-sm"><span className="font-medium">Kata sandi baru</span><input type="password" autoComplete="new-password" value={pw.next} onChange={(e) => setPw({ ...pw, next: e.target.value })} className="rounded-lg border px-3 py-2" /></label>
        <label className="grid gap-1.5 text-sm"><span className="font-medium">Konfirmasi kata sandi baru</span><input type="password" autoComplete="new-password" value={pw.confirm} onChange={(e) => setPw({ ...pw, confirm: e.target.value })} className="rounded-lg border px-3 py-2" /></label>
        {pwError && <p className="text-xs text-red-600" role="alert">{pwError}</p>}
        <TurnstileWidget onToken={setCaptchaToken} resetSignal={captchaReset} />
        <Button type="submit" size="sm" disabled={pwState === "submitting" || !pw.current || !pw.next || !pw.confirm || !!pwError}>{pwState === "submitting" ? <><Loader2 className="h-4 w-4 animate-spin" /> Memproses…</> : "Ganti kata sandi"}</Button>
        {pwMsg && <p role="status" className="flex items-center gap-2 text-sm text-emerald-700"><CheckCircle2 className="h-4 w-4" /> {pwMsg}</p>}
      </form>
    </Card>
  </div>);
}
